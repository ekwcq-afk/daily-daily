import Link from "next/link";
import { siteConfig } from "@config";
import { games } from "@/games/registry";
import { formatSiteDate } from "@/lib/seo";
import { AdSlot } from "./AdSlot";

const link = "font-medium underline underline-offset-4 decoration-ink/30 hover:decoration-ink";

/** Crawlable explanation under the day's games, so the list itself stays first. */
export function HomeEditorial() {
  const skill = games.filter((g) => (g.group ?? "skill") === "skill");
  const trivia = games.filter((g) => g.group === "trivia");
  return (
    <section className="mx-auto mt-12 max-w-2xl border-t border-line pt-10">
      <article className="chunky space-y-4 p-5 text-[15px] leading-relaxed sm:p-6">
        <h2 className="font-display text-xl font-semibold tracking-tight">What {siteConfig.name} is</h2>
        <p>
          {siteConfig.name} is a set of {games.length} short browser games. Each one is built to be finished in about a minute, compared with a friend, and left until tomorrow. You play on the game's own page, and the puzzle for the day is the same for every visitor.
        </p>
        <AdSlot placement="home" />
        <p>
          A new puzzle for every game arrives at midnight Pacific time. Puzzle 1 was {formatSiteDate(siteConfig.launchDate)}. The number goes up by one each Pacific day, and everyone who plays that date gets the same puzzle. You can play as a guest. Stats then stay in this browser. Sign in only if you want the same history on another device and a place on the leaderboards.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">How a day works</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>One new puzzle per game, at midnight Pacific time.</li>
          <li>The same puzzle for every player on that date.</li>
          <li>Each finished game scores 0 to 5 points. A win is 3 or higher.</li>
          <li>A game&apos;s own streak counts days you finish it, win or lose. The streak on this page counts days you finish all {games.length}.</li>
        </ul>
        <p>
          The skill games are {skill.map((g, i) => (
            <span key={g.slug}>{i > 0 ? (i === skill.length - 1 ? ", and " : ", ") : ""}<Link href={`/${g.slug}`} className={link}>{g.name}</Link></span>
          ))}. They test timing, memory, and spatial judgment. The trivia games are {trivia.map((g, i) => (
            <span key={g.slug}>{i > 0 ? (i === trivia.length - 1 ? ", and " : ", ") : ""}<Link href={`/${g.slug}`} className={link}>{g.name}</Link></span>
          ))}. Those have a source you can check after you answer.
        </p>
        <p>
          <Link href="/guide" className={link}>How to play</Link> has the rules, scoring, and a few tips for each game. <Link href="/about" className={link}>About</Link> covers streaks, accounts, and where the facts come from. Questions and corrections go to <Link href="/contact" className={link}>contact</Link>.
        </p>
      </article>
    </section>
  );
}
