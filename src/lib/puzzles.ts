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
    items = rotate(game.seed as ContentData[], puzzleNumberForDate(date) - 1, game.itemsPerDay, game.takeDaily);
  } else {
    items = await fromDatabase(game, date, assign);
  }
  if (items) cache.set(key, { at: Date.now(), items });
  return items;
}

function rotate<T>(list: T[], dayIndex: number, count: number, take?: (ordered: T[], count: number) => T[]): T[] {
  if (!list.length) return [];
  if (!take) {
    const start = Math.max(0, dayIndex) * count;
    return Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
  }
  // Walk day by day so a skipped item (same author) is still available tomorrow.
  let unused = list.slice();
  let picked: T[] = [];
  for (let day = 0; day <= Math.max(0, dayIndex); day++) {
    picked = take(unused, count);
    const chosen = new Set(picked);
    unused = unused.filter((item) => !chosen.has(item));
    if (!unused.length) unused = list.slice();
  }
  return picked;
}

/** Point sort_order at the seed file index. Does not change row data or pinned days. */
async function syncSeedSortOrder(db: NonNullable<ReturnType<typeof getAdminSupabase>>, game: GameServer<unknown, unknown, ContentData>) {
  const want = new Map(game.seed.map((item, i) => [item.id, i]));
  const { data, error } = await db.from("content_items").select("id, sort_order").eq("game", game.slug);
  if (error) throw error;
  const changed = (data ?? []).filter((row) => want.has(row.id as string) && row.sort_order !== want.get(row.id as string));
  // Update only sort_order. An upsert would try to insert `data` and fail the NOT NULL check.
  for (let i = 0; i < changed.length; i += 40) {
    const slice = changed.slice(i, i + 40);
    const results = await Promise.all(slice.map((row) => db.from("content_items").update({ sort_order: want.get(row.id as string) }).eq("game", game.slug).eq("id", row.id)));
    const failed = results.find((r) => r.error);
    if (failed?.error) throw failed.error;
  }
}

async function fromDatabase(game: GameServer<unknown, unknown, ContentData>, date: string, assign: boolean) {
  const db = getAdminSupabase()!;
  const slug = game.slug;

  // Who Said It: rewrite sort_order to the seed file before choosing a new day.
  // Pinned daily_puzzles rows are left alone.
  // Only the production deployment may write. Preview uses the same database,
  // and a preview request must not reshuffle live rows.
  if (slug === "who-said-it" && process.env.VERCEL_ENV === "production") await syncSeedSortOrder(db, game);

  const pinned = await db.from("daily_puzzles").select("content_ids").eq("game", slug).eq("puzzle_date", date).maybeSingle();
  if (pinned.error) throw pinned.error;
  let ids: string[] | null = pinned.data?.content_ids ?? null;

  if (!ids) {
    if (!assign) return null;
    const listed = game.takeDaily
      ? await db.from("content_items").select("id, data, sort_order").eq("game", slug).eq("active", true).order("sort_order", { ascending: true }).order("created_at", { ascending: true })
      : await db.from("content_items").select("id").eq("game", slug).eq("active", true).order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (listed.error) throw listed.error;
    const pool = listed.data;
    if (!pool?.length) {
      // Nothing imported yet — fall back to the bundled seed so the site still works.
      return rotate(game.seed as ContentData[], puzzleNumberForDate(date) - 1, game.itemsPerDay, game.takeDaily);
    }
    const { data: history } = await db
      .from("daily_puzzles")
      .select("content_ids, puzzle_date")
      .eq("game", slug)
      .order("puzzle_date", { ascending: true });
    const lastUsed = new Map<string, string>();
    for (const h of history ?? []) for (const id of h.content_ids as string[]) lastUsed.set(id, h.puzzle_date);
    const order = pool.map((p, i) => ({ id: p.id as string, i, data: "data" in p ? (p.data as object) : undefined }));
    // Never-used first (in sort order), then least-recently-used.
    order.sort((a, b) => {
      const la = lastUsed.get(a.id) ?? "";
      const lb = lastUsed.get(b.id) ?? "";
      return la === lb ? a.i - b.i : la < lb ? -1 : 1;
    });
    const chosen = game.takeDaily
      ? game.takeDaily(order.map((o) => ({ ...(o.data as object), id: o.id }) as ContentData), game.itemsPerDay).map((item) => item.id)
      : order.slice(0, game.itemsPerDay).map((o) => o.id);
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

/** Games whose daily puzzle comes from content rows (not generated from the date). Cached briefly. */
let contentGamesCache: { at: number; slugs: Set<string> } | null = null;
async function gamesWithContent(): Promise<Set<string>> {
  if (contentGamesCache && Date.now() - contentGamesCache.at < TTL) return contentGamesCache.slugs;
  const db = getAdminSupabase();
  const slugs = new Set<string>();
  if (db) {
    const counts = await Promise.all(
      Object.keys(gameServers).map(async (slug) => {
        const { count, error } = await db.from("content_items").select("id", { count: "exact", head: true }).eq("game", slug);
        if (error) throw error;
        return [slug, count ?? 0] as const;
      }),
    );
    for (const [slug, n] of counts) if (n > 0) slugs.add(slug);
  }
  contentGamesCache = { at: Date.now(), slugs };
  return slugs;
}

/**
 * A PAST day's puzzle for the archive. Never pins a new day: a content game
 * only has an archive puzzle for days someone actually played it live, so the
 * archive can't use up content meant for future days. Games generated from the
 * date (no content rows) have every day.
 */
export async function getArchiveItems(slug: string, date: string): Promise<ContentData[] | null> {
  const game = getGameServer(slug);
  if (!game) return null;
  if (!getAdminSupabase() || !(await gamesWithContent()).has(slug)) return getDailyItems(slug, date);
  return getDailyItems(slug, date, { assign: false });
}

/**
 * Which past days each game can be replayed on.
 * "all" = generated from the date; otherwise the set of pinned dates.
 */
export async function getArchiveAvailability(): Promise<Record<string, "all" | Set<string>>> {
  const db = getAdminSupabase();
  const out: Record<string, "all" | Set<string>> = {};
  const withContent = await gamesWithContent();
  for (const slug of Object.keys(gameServers)) out[slug] = db && withContent.has(slug) ? new Set() : "all";
  if (db) {
    const { data, error } = await db.from("daily_puzzles").select("game, puzzle_date");
    if (error) throw error;
    for (const row of data ?? []) {
      const s = out[row.game as string];
      if (s && s !== "all") s.add(row.puzzle_date as string);
    }
  }
  return out;
}
