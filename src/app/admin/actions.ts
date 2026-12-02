"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getGameServer, clearPuzzleCaches } from "@/lib/puzzles";
import { requireAdmin } from "./guard";

function parseFields(game: string, form: FormData) {
  const server = getGameServer(game);
  if (!server) throw new Error("Unknown game");
  const data: Record<string, unknown> = {};
  const errors: string[] = [];
  for (const f of server.fields) {
    const raw = form.get(f.name);
    let v: unknown;
    switch (f.type) {
      case "number": {
        const s = String(raw ?? "").trim();
        v = s === "" ? null : Number(s);
        if (v !== null && !Number.isFinite(v)) errors.push(`${f.label} must be a number`);
        break;
      }
      case "boolean":
        v = raw === "on";
        break;
      case "list":
        v = String(raw ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
        break;
      default:
        v = String(raw ?? "").trim();
        if (f.type === "url" && v && !/^(https?:\/\/|\/)\S+$/.test(v as string)) errors.push(`${f.label} must be a URL`);
    }
    const empty = v === null || v === "" || (Array.isArray(v) && v.length === 0);
    if (f.required && empty) errors.push(`${f.label} is required`);
    data[f.name] = v ?? (f.type === "number" ? null : "");
  }
  return { data, errors };
}

export interface SaveState {
  error?: string;
}

export async function saveItem(_: SaveState, form: FormData): Promise<SaveState> {
  const { db } = await requireAdmin();
  const game = String(form.get("_game"));
  const isNew = form.get("_new") === "1";
  const id = String(form.get("_id") ?? "").trim();
  if (!/^[a-zA-Z0-9_-]{1,40}$/.test(id)) return { error: "ID: letters, numbers, - and _ only" };
  const { data, errors } = parseFields(game, form);
  if (errors.length) return { error: errors.join(" · ") };
  const row = {
    game,
    id,
    data: { ...data, id },
    active: form.get("_active") === "on",
    sort_order: Number(form.get("_sort_order") ?? 0) || 0,
    updated_at: new Date().toISOString(),
  };
  const { error } = isNew ? await db.from("content_items").insert(row) : await db.from("content_items").update(row).eq("game", game).eq("id", id);
  if (error) return { error: error.code === "23505" ? "That ID already exists" : error.message };
  clearPuzzleCaches();
  revalidatePath("/admin");
  redirect(`/admin?game=${game}&saved=${encodeURIComponent(id)}`);
}

export async function deleteItem(form: FormData) {
  const { db } = await requireAdmin();
  const game = String(form.get("game"));
  await db.from("content_items").delete().eq("game", game).eq("id", String(form.get("id")));
  clearPuzzleCaches();
  redirect(`/admin?game=${game}`);
}

export async function toggleActive(form: FormData) {
  const { db } = await requireAdmin();
  const game = String(form.get("game"));
  await db.from("content_items").update({ active: form.get("active") !== "true", updated_at: new Date().toISOString() }).eq("game", game).eq("id", String(form.get("id")));
  clearPuzzleCaches();
  revalidatePath("/admin");
}

/** Corrections already in the live database. New ids are inserted; these six are overwritten from the seed. */
const CROWD_GUESS_CORRECTIONS = new Set(["c001", "c009", "c010", "c026", "c034", "c037"]);

function sameCrowdData(seedItem: { [k: string]: unknown }, stored: { [k: string]: unknown }) {
  for (const key of ["question", "answer", "source", "year", "url", "checked"]) {
    const a = seedItem[key] ?? null;
    const b = stored[key] ?? null;
    if (a !== b) return false;
  }
  return true;
}

/**
 * Apply the verified Crowd Guess seed: insert rows that are not in the database yet,
 * and refresh the six corrected questions. Does not touch daily_puzzles.
 * Preview deploys share the production database, so this refuses to write unless
 * it is actually running on production.
 */
export async function updateCrowdGuess() {
  const { db } = await requireAdmin();
  if (process.env.VERCEL_ENV !== "production") {
    redirect("/admin?game=crowd-guess&note=preview");
  }
  const server = getGameServer("crowd-guess");
  if (!server) return;
  const { data: existing, error } = await db.from("content_items").select("id, data").eq("game", "crowd-guess");
  if (error) throw error;
  const have = new Map((existing ?? []).map((row) => [row.id as string, (row.data ?? {}) as { [k: string]: unknown }]));
  const toInsert: { game: string; id: string; data: unknown; active: boolean; sort_order: number }[] = [];
  let updated = 0;
  for (let i = 0; i < server.seed.length; i++) {
    const item = server.seed[i];
    const active = server.isPlayable ? server.isPlayable(item) : true;
    const stored = have.get(item.id);
    if (!stored) {
      toInsert.push({ game: "crowd-guess", id: item.id, data: item, active, sort_order: i });
      continue;
    }
    if (!CROWD_GUESS_CORRECTIONS.has(item.id) || sameCrowdData(item, stored)) continue;
    const { error: upErr } = await db
      .from("content_items")
      .update({ data: item, active, updated_at: new Date().toISOString() })
      .eq("game", "crowd-guess")
      .eq("id", item.id);
    if (upErr) throw upErr;
    updated += 1;
  }
  for (let i = 0; i < toInsert.length; i += 500) {
    const { error: insErr } = await db.from("content_items").insert(toInsert.slice(i, i + 500));
    if (insErr) throw insErr;
  }
  clearPuzzleCaches();
  revalidatePath("/admin");
  redirect(`/admin?game=crowd-guess&updated=${updated}&added=${toInsert.length}`);
}

/** Copy /data/*.json seed rows into the database. Never overwrites rows you've edited. */
export async function importSeed(form: FormData) {
  const { db } = await requireAdmin();
  const game = String(form.get("game"));
  const server = getGameServer(game);
  if (!server) return;
  const rows = server.seed.map((item, i) => ({ game, id: item.id, data: item, active: server.isPlayable ? server.isPlayable(item) : true, sort_order: i }));
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from("content_items").upsert(rows.slice(i, i + 500), { onConflict: "game,id", ignoreDuplicates: true });
    if (error) throw error;
  }
  clearPuzzleCaches();
  redirect(`/admin?game=${game}`);
}
