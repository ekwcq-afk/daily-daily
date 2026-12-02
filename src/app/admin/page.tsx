import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { games } from "@/games/registry";
import { getGameServer } from "@/lib/puzzles";
import { todayKey, puzzleNumberForDate } from "@/lib/date";
import type { ContentData } from "@/games/types";
import { adminPageAccess } from "./guard";
import { NoAccess } from "./NoAccess";
import { importSeed, toggleActive } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

async function AdminPageInner({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const access = await adminPageAccess();
  if (!access.ok) return <NoAccess reason={access.reason} />;
  const { db } = access;
  const sp = await searchParams;
  const game = games.find((g) => g.slug === sp.game) ?? games[0];
  const server = getGameServer(game.slug)!;
  const q = (sp.q ?? "").toLowerCase();
  const today = todayKey();

  const [{ data: items }, { data: pins }] = await Promise.all([
    db.from("content_items").select("id, data, active, sort_order").eq("game", game.slug).order("sort_order").order("created_at"),
    db.from("daily_puzzles").select("puzzle_date, content_ids").eq("game", game.slug).order("puzzle_date", { ascending: false }).limit(60),
  ]);
  const lastUsed = new Map<string, string>();
  for (const p of [...(pins ?? [])].reverse()) for (const id of p.content_ids as string[]) lastUsed.set(id, p.puzzle_date);
  const todayIds = new Set((pins ?? []).find((p) => p.puzzle_date === today)?.content_ids ?? []);
  const list = (items ?? []).filter((i) => !q || JSON.stringify(i.data).toLowerCase().includes(q));
  const neverUsed = (items ?? []).filter((i) => i.active && !lastUsed.has(i.id)).length;

  return (
    <Page wide>
      <h1 className="mb-1 font-display text-4xl font-bold">🛠️ Admin</h1>
      <p className="mb-5 text-sm text-muted">Today is {today} (puzzle #{puzzleNumberForDate(today)}). Each day&apos;s puzzle is pinned the first time anyone loads it, so edits only affect future days.</p>

      <div className="mb-5 grid grid-cols-3 gap-2">
        {games.map((g) => (
          <Link key={g.slug} href={`/admin?game=${g.slug}`} className={`chunky-sm press px-2 py-2 text-center font-display text-sm font-bold ${g.slug === game.slug ? `bg-gradient-to-r ${g.gradient} text-white` : "bg-card"}`}>
            {g.emoji} {g.name}
          </Link>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <form className="flex min-w-0 flex-1 gap-2">
          <input type="hidden" name="game" value={game.slug} />
          <input name="q" defaultValue={sp.q} placeholder={`Search ${game.contentLabel.toLowerCase()}s…`} className="chunky-sm min-w-0 flex-1 bg-card px-3 py-2" />
        </form>
        <Link href={`/admin/${game.slug}/new`} className="chunky-sm press bg-good px-4 py-2 font-bold text-onbright">+ New {game.contentLabel.toLowerCase()}</Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-4 text-sm font-semibold">
        <span>{items?.length ?? 0} total</span>
        <span>{(items ?? []).filter((i) => i.active).length} active</span>
        <span className={neverUsed < 7 ? "text-bad" : ""}>{neverUsed} never used{neverUsed < 7 && " — add more soon!"}</span>
      </div>
      {sp.saved && <p className="mb-3 rounded-lg border border-line bg-good/30 px-3 py-2 text-sm font-bold">Saved {sp.saved} ✓</p>}

      {!items?.length ? (
        <form action={importSeed} className="chunky p-6 text-center">
          <input type="hidden" name="game" value={game.slug} />
          <p className="mb-3 font-semibold">No {game.contentLabel.toLowerCase()}s in the database yet. Until you import, the site serves the bundled seed file.</p>
          <button className="chunky-sm press bg-ink px-5 py-2 font-bold text-paper">Import {server.seed.length} seed {game.contentLabel.toLowerCase()}s from /data</button>
        </form>
      ) : (
        <ul className="chunky divide-y-2 divide-ink/10 overflow-hidden">
          {list.map((i) => (
            <li key={i.id} className={`flex items-center gap-3 px-4 py-2.5 ${i.active ? "" : "opacity-50"}`}>
              <code className="w-14 shrink-0 text-xs text-muted">{i.id}</code>
              <Link href={`/admin/${game.slug}/${encodeURIComponent(i.id)}`} className="min-w-0 flex-1 truncate font-semibold hover:underline">
                {server.titleOf({ ...(i.data as object), id: i.id } as ContentData)}
              </Link>
              {todayIds.has(i.id) && <span className="rounded-full bg-close px-2 text-xs font-bold text-onbright">TODAY</span>}
              <span className="hidden w-24 text-right text-xs text-muted sm:block">{lastUsed.get(i.id) ? `used ${lastUsed.get(i.id)}` : "unused"}</span>
              <form action={toggleActive}>
                <input type="hidden" name="game" value={game.slug} />
                <input type="hidden" name="id" value={i.id} />
                <input type="hidden" name="active" value={String(i.active)} />
                <button className="rounded-md border border-line px-2 text-xs font-bold">{i.active ? "Active" : "Off"}</button>
              </form>
            </li>
          ))}
        </ul>
      )}
      {!!items?.length && (
        <form action={importSeed} className="mt-4 text-right">
          <input type="hidden" name="game" value={game.slug} />
          <button className="text-xs font-semibold text-muted underline">Import any new rows from /data seed file (won&apos;t overwrite edits)</button>
        </form>
      )}
    </Page>
  );
}

/** Runs the page body here so a crash shows its real message instead of a hidden production error. */
export default async function AdminPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  try {
    return await AdminPageInner(props);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_")) throw e; // redirects / notFound
    const err = e as Error;
    console.error("AdminPage", e);
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">This page hit an error</h1>
        <p className="mt-4 break-words font-mono text-xs text-muted">{err?.name}: {err?.message}</p>
        <pre className="mt-3 whitespace-pre-wrap break-words text-left font-mono text-[10px] text-muted">{(err?.stack ?? "").split("\n").slice(1, 6).join("\n")}</pre>
      </main>
    );
  }
}
