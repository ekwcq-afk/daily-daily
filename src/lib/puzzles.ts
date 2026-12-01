import "server-only";
import { gameServers } from "@/games/server-registry";
import type { ContentData, GameServer } from "@/games/types";
import { getAdminSupabase } from "./supabase/admin";
import { puzzleNumberForDate } from "./date";

const cache = new Map<string, { at: number; items: ContentData[] }>();
const TTL = 5 * 60_000;

export function getGameServer(slug: string): GameServer<unknown, unknown, ContentData> | null {
  return gameServers[slug] ?? null;
}

/**
 * The content item(s) for one game on one date.
 *
 * With Supabase: the first request for a date "pins" items into daily_puzzles
 * (unused items first, in sort order), so editing content later never changes
 * a puzzle that has already been served.
 * Without Supabase (local dev): rotates through /data JSON in file order.
 *
 * `assign: false` = only return an existing pin (used when verifying past plays).
 */
export async function getDailyItems(
  slug: string,
  date: string,
  { assign = true }: { assign?: boolean } = {},
): Promise<ContentData[] | null> {
  const game = getGameServer(slug);
  if (!game) return null;
  const key = `${slug}:${date}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.items;

  const db = getAdminSupabase();
  let items: ContentData[] | null;
  if (!db) {
    items = rotate(game.seed, puzzleNumberForDate(date) - 1, game.itemsPerDay);
  } else {
    items = await fromDatabase(game, date, assign);
  }
  if (items) cache.set(key, { at: Date.now(), items });
  return items;
}

function rotate<T>(list: T[], dayIndex: number, count: number): T[] {
  if (!list.length) return [];
  const start = Math.max(0, dayIndex) * count;
  return Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
}

async function fromDatabase(game: GameServer<unknown, unknown, ContentData>, date: string, assign: boolean) {
  const db = getAdminSupabase()!;
  const slug = game.slug;

  const pinned = await db.from("daily_puzzles").select("content_ids").eq("game", slug).eq("puzzle_date", date).maybeSingle();
  if (pinned.error) throw pinned.error;
  let ids: string[] | null = pinned.data?.content_ids ?? null;

  if (!ids) {
    if (!assign) return null;
    const { data: pool, error } = await db
      .from("content_items")
      .select("id")
      .eq("game", slug)
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw error;
    if (!pool?.length) {
      // Nothing imported yet — fall back to the bundled seed so the site still works.
      return rotate(game.seed, puzzleNumberForDate(date) - 1, game.itemsPerDay);
    }
    const { data: history } = await db
      .from("daily_puzzles")
      .select("content_ids, puzzle_date")
      .eq("game", slug)
      .order("puzzle_date", { ascending: true });
    const lastUsed = new Map<string, string>();
    for (const h of history ?? []) for (const id of h.content_ids as string[]) lastUsed.set(id, h.puzzle_date);
    const order = pool.map((p, i) => ({ id: p.id as string, i }));
    // Never-used first (in sort order), then least-recently-used.
    order.sort((a, b) => {
      const la = lastUsed.get(a.id) ?? "";
      const lb = lastUsed.get(b.id) ?? "";
      return la === lb ? a.i - b.i : la < lb ? -1 : 1;
    });
    const chosen = order.slice(0, game.itemsPerDay).map((o) => o.id);
    // Unique (game, puzzle_date): if two requests race, the first one wins.
    await db.from("daily_puzzles").upsert({ game: slug, puzzle_date: date, content_ids: chosen }, { onConflict: "game,puzzle_date", ignoreDuplicates: true });
    const again = await db.from("daily_puzzles").select("content_ids").eq("game", slug).eq("puzzle_date", date).single();
    if (again.error) throw again.error;
    ids = again.data.content_ids as string[];
  }

  const { data: rows, error } = await db.from("content_items").select("id, data").eq("game", slug).in("id", ids);
  if (error) throw error;
  const byId = new Map((rows ?? []).map((r) => [r.id as string, { ...(r.data as object), id: r.id } as ContentData]));
  const items = ids.map((id) => byId.get(id)).filter(Boolean) as ContentData[];
  return items.length === ids.length ? items : null;
}

const poolCache = new Map<string, { at: number; items: ContentData[] }>();

/** Every active content item for a game (only fetched for games with usesPool). */
export async function getContentPool(slug: string): Promise<ContentData[]> {
  const game = getGameServer(slug);
  if (!game?.usesPool) return [];
  const hit = poolCache.get(slug);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  const db = getAdminSupabase();
  let items: ContentData[] = game.seed;
  if (db) {
    const { data, error } = await db.from("content_items").select("id, data").eq("game", slug).eq("active", true);
    if (error) throw error;
    if (data?.length) items = data.map((r) => ({ ...(r.data as object), id: r.id }) as ContentData);
  }
  poolCache.set(slug, { at: Date.now(), items });
  return items;
}

/** Call after admin edits so changes show up immediately on this server instance. */
export function clearPuzzleCaches() {
  cache.clear();
  poolCache.clear();
}
