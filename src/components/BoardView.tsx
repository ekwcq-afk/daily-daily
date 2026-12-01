/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { games } from "@/games/registry";
import { BOARDS, MIN_PLAYS_FOR_WINPCT, type Board, type BoardRow } from "@/lib/leaderboard";

interface Props {
  game: string;
  board: Board;
  rows: BoardRow[];
  /** Path the tabs link to, e.g. "/leaderboard" or "/leagues/abc". */
  basePath: string;
  meId?: string | null;
}

export function BoardView({ game, board, rows, basePath, meId }: Props) {
  const href = (g: string, b: Board) => `${basePath}?game=${g}&board=${b}`;
  const meta = games.find((g) => g.slug === game)!;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {games.map((g) => (
          <Link key={g.slug} href={href(g.slug, board)} className={`chunky-sm press px-2 py-2 text-center font-display text-sm font-extrabold ${g.slug === game ? `bg-gradient-to-r ${g.gradient} text-white` : "bg-card"}`}>
            {g.emoji} {g.name}
          </Link>
        ))}
      </div>
      <div className="flex gap-1 rounded-xl border-2 border-ink bg-card p-1">
        {BOARDS.map((b) => (
          <Link key={b.id} href={href(game, b.id)} className={`flex-1 rounded-lg py-1.5 text-center text-sm font-extrabold ${b.id === board ? "bg-ink text-paper" : ""}`}>
            {b.label}
          </Link>
        ))}
      </div>
      {board === "winpct" && <p className="text-center text-xs text-muted">Minimum {MIN_PLAYS_FOR_WINPCT} games played.</p>}

      {rows.length === 0 ? (
        <div className="chunky p-8 text-center">
          <div className="text-4xl">🏁</div>
          <p className="mt-2 font-semibold">No one here yet. Be the first!</p>
          <Link href={`/${game}`} className="chunky-sm press mt-4 inline-block bg-ink px-4 py-2 font-bold text-paper">Play {meta.name}</Link>
        </div>
      ) : (
        <ol className="chunky divide-y-2 divide-ink/10 overflow-hidden">
          {rows.map((r, i) => (
            <li key={r.user.id} className={`flex items-center gap-3 px-4 py-3 ${r.user.id === meId ? "bg-close/40" : ""}`}>
              <span className="w-7 text-center font-display text-lg font-extrabold">{i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span>
              {r.user.avatar_url ? (
                <img src={r.user.avatar_url} alt="" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full border-2 border-ink object-cover" />
              ) : (
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-close font-extrabold text-onbright">{r.user.username[0].toUpperCase()}</span>
              )}
              <Link href={`/u/${r.user.username}`} className="min-w-0 flex-1 truncate font-bold hover:underline">
                {r.user.display_name || r.user.username}
                <span className="ml-1 text-sm font-semibold text-muted">@{r.user.username}</span>
              </Link>
              <span className="text-right">
                <span className="block font-display font-extrabold">{r.primary}</span>
                <span className="block text-xs text-muted">{r.secondary}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function parseBoardParams(sp: Record<string, string | string[] | undefined>) {
  const g = typeof sp.game === "string" && games.some((x) => x.slug === sp.game) ? sp.game : games[0].slug;
  const b = (BOARDS.find((x) => x.id === sp.board)?.id ?? "today") as Board;
  return { game: g, board: b };
}
