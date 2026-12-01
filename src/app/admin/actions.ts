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
