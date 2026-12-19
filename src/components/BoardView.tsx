/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { games } from "@/games/registry";
import { ALL_GAMES, BOARDS, MIN_PLAYS_FOR_WINPCT, type Board, type BoardRow } from "@/lib/leaderboard";
import { GameIcon } from "./GameIcon";
import { ShareTotal } from "./ShareTotal";

interface Props {
  game: string;
  board: Board;
  rows: BoardRow[];
  /** Path the tabs link to, e.g. "/leaderboard". */
  basePath: string;
  meId?: string | null;
}

const MEDAL = ["bg-amber-400 text-amber-950", "bg-slate-300 text-slate-800", "bg-orange-300 text-orange-950"];

export function BoardView({ game, board, rows, basePath, meId }: Props) {
  const href = (g: string, b: Board) => `${basePath}?game=${g}&board=${b}`;
  const all = game === ALL_GAMES;
  const meta = games.find((g) => g.slug === game);
  return (
    <div className="space-y-4">
      {/* Game picker: one scrollable row of chips */}
      <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-2 pb-1">
          <Link
            href={href(ALL_GAMES, board)}
            scroll={false}
            aria-current={all ? "page" : undefined}
            className={`flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${all ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink/30"}`}
          >
            Total
          </Link>
          {games.map((g) => (
            <Link
              key={g.slug}
              href={href(g.slug, board)}
              scroll={false}
              aria-current={g.slug === game ? "page" : undefined}
              className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-sm font-medium transition ${g.slug === game ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink/30"}`}
            >
              <GameIcon game={g} size={22} />
              {g.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1 rounded-xl bg-ink/[0.05] p-1">
        {BOARDS.map((b) => (
          <Link
            key={b.id}
            href={href(game, b.id)}
            scroll={false}
            aria-current={b.id === board ? "page" : undefined}
            className={`rounded-lg py-1.5 text-center text-sm font-medium transition ${b.id === board ? "bg-card shadow-sm" : "text-muted hover:text-ink"}`}
          >
            {b.label}
          </Link>
        ))}
      </div>
      {board === "winpct" && <p className="text-center text-xs text-muted">Players with at least {MIN_PLAYS_FOR_WINPCT} games.</p>}
      {all && board !== "winpct" && board !== "streak" && <p className="text-center text-xs text-muted">Every game scores 0–5. A win is 3 to 5. Total adds them up.</p>}
      {all && board === "streak" && <p className="text-center text-xs text-muted">Days in a row with at least one game played.</p>}
      {all && <ShareTotal />}

      {rows.length === 0 ? (
        <div className="chunky p-8 text-center">
          {meta && <GameIcon game={meta} size={44} />}
          <p className={`${meta ? "mt-3" : ""} font-medium`}>No one here yet. Be the first!</p>
          {meta && <Link href={`/${game}`} className="press mt-4 inline-block rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper">Play {meta.name}</Link>}
        </div>
      ) : (
        <ol className="chunky divide-y divide-line overflow-hidden">
          {rows.map((r, i) => {
            const me = r.user.id === meId;
            return (
              <li key={r.user.id} className={`flex items-center gap-3 px-4 py-3 ${me ? "bg-ink/[0.04]" : ""}`}>
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums ${i < 3 ? MEDAL[i] : "text-muted"}`}>{i + 1}</span>
                {r.user.avatar_url ? (
                  <img src={r.user.avatar_url} alt={`${r.user.display_name || r.user.username} avatar`} referrerPolicy="no-referrer" className="h-9 w-9 rounded-full object-cover ring-1 ring-line" />
                ) : (
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-ink/[0.06] text-sm font-semibold">{r.user.username[0].toUpperCase()}</span>
                )}
                <Link href={`/u/${r.user.username}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                  {r.user.display_name || r.user.username}
                  {me && <span className="ml-1.5 rounded-full bg-ink px-1.5 py-0.5 align-middle text-[10px] font-semibold text-paper">You</span>}
                  <span className="block truncate text-xs font-normal text-muted">@{r.user.username}</span>
                </Link>
                <span className="text-right">
                  <span className="block font-display font-semibold tabular-nums">{r.primary}</span>
                  <span className="block text-xs text-muted">{r.secondary}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

export function parseBoardParams(sp: Record<string, string | string[] | undefined>) {
  const raw = typeof sp.game === "string" ? sp.game : "";
  const g = raw === ALL_GAMES || games.some((x) => x.slug === raw) ? raw : ALL_GAMES;
  const b = (BOARDS.find((x) => x.id === sp.board)?.id ?? "today") as Board;
  return { game: g, board: b };
}
