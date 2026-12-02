import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";
import { games } from "@/games/registry";
import { GameIcon } from "@/components/GameIcon";

export const metadata: Metadata = {
  title: "About",
  description: `${siteConfig.name} is a set of quick, free daily games. A new puzzle for each game every day at midnight Pacific time.`,
};

export default function AboutPage() {
  const n = siteConfig.name;
  return (
    <Page>
      <article className="chunky space-y-4 p-6 leading-relaxed [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold">
        <h1 className="font-display text-3xl font-semibold tracking-tight">About {n}</h1>
        <p>
          {n} is a small collection of free daily games. Each one takes about a minute, there&apos;s a new puzzle for every game each day at
          midnight Pacific time, and everyone gets the same puzzle, so you can compare results with friends.
        </p>

        <h2>The games</h2>
        <ul className="not-prose space-y-3">
          {games.map((g) => (
            <li key={g.slug}>
              <Link href={`/${g.slug}`} className="flex items-start gap-3">
                <GameIcon game={g} size={36} />
                <span>
                  <span className="block font-semibold">{g.name}</span>
                  <span className="block text-muted">{g.howToPlay[0]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <h2>Streaks, stats and leagues</h2>
        <p>
          Your stats and streaks are saved on your device. Sign in to keep them across devices, appear on the leaderboards and start a private league
          with friends. Streaks count the days you play, so a hard puzzle never breaks one.
        </p>

        <h2>Where the content comes from</h2>
        <p>
          Real quotes are taken from Wikiquote with their sources; the fakes are written by AI and never attributed to real people. Ranked uses facts
          from Wikidata, and every answer links to its source. If you spot a mistake, let us know and we&apos;ll correct it.
        </p>

        <h2>Contact</h2>
        <p>
          Ideas, corrections or questions: <span className="select-all font-medium">{siteConfig.contactEmail}</span>
        </p>
      </article>
    </Page>
  );
}
