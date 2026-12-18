import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";
import { games } from "@/games/registry";
import { GameIcon } from "@/components/GameIcon";
import { formatSiteDate, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About",
  description: `${siteConfig.name} is twelve free browser games with one shared puzzle each day at midnight Pacific time. How scoring, streaks, and accounts work.`,
  path: "/about",
});

const textLink = "underline underline-offset-4";

export default function AboutPage() {
  const n = siteConfig.name;
  const skill = games.filter((g) => (g.group ?? "skill") === "skill");
  const trivia = games.filter((g) => g.group === "trivia");
  return (
    <Page>
      <article className="chunky space-y-4 p-6 text-[15px] leading-relaxed">
        <h1 className="font-display text-3xl font-semibold tracking-tight">About {n}</h1>
        <p>
          {n} is an independent site of {games.length} free browser games. Each one takes about a minute. There is no download, no account required to play, and nothing to buy. The games are the product. The pages around them explain how they work.
        </p>
        <p>
          A new puzzle for every game arrives at midnight Pacific time. Puzzle number 1 was {formatSiteDate(siteConfig.launchDate)}. Everyone who plays on a given date gets the same puzzle, which is the point: you can compare a result with a friend without first explaining a different board.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">The games</h2>
        <p>
          Seven are skill games: {skill.map((g) => g.name).join(", ")}. They are timing, memory, and spatial judgment, generated for the day and scored on the server. Five are trivia: {trivia.map((g) => g.name).join(", ")}. Those use quotations, facts, photos, surveys, or dated events, and they show a source once you have answered.
        </p>
        <ul className="space-y-3">
          {games.map((g) => (
            <li key={g.slug}>
              <Link href={`/${g.slug}`} className="flex items-start gap-3">
                <GameIcon game={g} size={36} />
                <span>
                  <span className="block font-semibold">{g.name}</span>
                  <span className="block text-sm text-muted">{g.howToPlay[0]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p>
          Rules, scoring bands, and tips for each game are collected on <Link href="/guide" className={textLink}>How to play</Link>.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Scoring</h2>
        <p>
          Every finished game is worth 0 to 5 points. A win is 3, 4, or 5. The same bands paint the squares in a share, so a color and a result cannot disagree. Leaderboards rank those points. The exact threshold is different in each game. Shade wins at 70% match. On the Dot wins within a quarter of a second. How Old? and Halfway win only on an exact answer. The game page states the line you are playing to.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Streaks</h2>
        <p>
          Each game keeps a streak of Pacific days you finish it. A loss still counts. Skipping a day breaks that game&apos;s streak. The number on the home page is stricter: it is the run of days you finished all {games.length}. If today is not complete yet, yesterday&apos;s run is still alive.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Accounts</h2>
        <p>
          You can play as a guest. Stats and streaks then stay in this browser&apos;s local storage, and clearing site data clears them. We do not receive that history. Sign in with Google or an email code to keep results across devices and to appear on the leaderboards. Your username, display name, avatar, and game stats are public on your profile. Your email address is not.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Where the puzzles come from</h2>
        <p>
          Who Said It uses real quotations from Wikiquote, each with a source, beside lines written for the game. Those invented lines are labeled as such and are never attributed to a real person. Ranked uses facts from Wikidata and links the source on every answer. How Old? uses birth dates from Wikidata and openly licensed photos. Crowd Guess uses published survey and census figures, and only figures that have been checked against the source are allowed into the day. Halfway pairs dated events. The skill games are produced from the date, so two people playing the same day face the same sculpture, the same speeds, or the same shapes.
        </p>
        <p>
          If a sourced answer is wrong, <Link href="/contact" className={textLink}>write with the game and the date</Link> and we will correct it.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Contact</h2>
        <p>
          <a className={textLink} href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
          {" "}or the <Link href="/contact" className={textLink}>contact page</Link>. The <Link href="/privacy" className={textLink}>privacy policy</Link> and <Link href="/terms" className={textLink}>terms</Link> are on the site, linked from every page.
        </p>
      </article>
    </Page>
  );
}
