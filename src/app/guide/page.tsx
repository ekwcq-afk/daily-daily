import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@config";
import { guideFor } from "@/content/game-guides";
import { Page } from "@/components/Page";
import { GameIcon } from "@/components/GameIcon";
import { games } from "@/games/registry";
import { formatSiteDate, pageMeta } from "@/lib/seo";

const groups = [
  { key: "skill", title: "Skill", lede: "Timing, memory, and spatial judgment. The day's challenge is generated so everyone shares it, and the server scores the taps." },
  { key: "trivia", title: "Trivia", lede: "Short puzzles with a source. You commit to an answer first. The citation, the year, or the true order comes after." },
] as const;

const faq = [
  {
    q: "When does the day change?",
    a: `Midnight in ${siteConfig.timeZone}. Daylight saving is included, because the clock is that time zone rather than a fixed UTC offset. Puzzle 1 was ${formatSiteDate(siteConfig.launchDate)}.`,
  },
  {
    q: "Does everyone get the same puzzle?",
    a: "Yes. A date has one puzzle per game. That is what makes a score comparable. You are not playing a private remix.",
  },
  {
    q: "Do I need an account?",
    a: "No. A guest game keeps its stats in this browser. Sign in with Google or an email code if you want those stats on another device, or if you want to appear on a leaderboard.",
  },
  {
    q: "What do the points mean?",
    a: "Every finished game is worth 0 to 5 points. A win is 3, 4, or 5. The green, yellow, and red marks in a share use the same bands as the score, so the color and the result cannot disagree. The thresholds differ by game and are spelled out below.",
  },
  {
    q: "Does a loss break a streak?",
    a: `Not on its own. Each game's streak is the run of Pacific days you finish that game, win or lose. Missing a day breaks it. The streak on the home page is stricter: it counts only days you finish all ${games.length}, and it stays alive today until the day actually ends.`,
  },
  {
    q: "Does this page spoil today's answer?",
    a: "No. The rules are the same every day. The day's solution is revealed by the game as you play. It is not written out here, and it is not part of the page you first load.",
  },
];

export const metadata: Metadata = pageMeta({
  title: "How to play",
  description: `Rules, scoring, and tips for all twelve ${siteConfig.name} games, from On the Dot and Shade to Who Said It, Ranked, and Halfway.`,
  path: "/guide",
});

export default function GuidePage() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <Page>
      <article className="chunky space-y-4 p-6 text-[15px] leading-relaxed">
        <h1 className="font-display text-3xl font-semibold tracking-tight">How to play</h1>
        <p>
          This is the manual for {siteConfig.name}. The games stay on their own pages, and you can start one without reading any of this. Come here when you want the rule before you tap, or a reminder of what a score means.
        </p>
        <p>
          There are {games.length} games. Each takes about a minute, each has one puzzle a day, and that puzzle rolls over at midnight Pacific time. Play needs no download and no account.
        </p>
        <nav aria-label="Games on this page" className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-sm font-medium">
          {games.map((g) => (
            <a key={g.slug} href={`#${g.slug}`} className="text-muted hover:text-ink">{g.name}</a>
          ))}
        </nav>
      </article>

      <article className="mt-4 chunky space-y-4 p-6 text-[15px] leading-relaxed">
        <h2 className="font-display text-xl font-semibold tracking-tight">Shared rules</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>One puzzle per game per day, the same one for every player.</li>
          <li>Guesses are checked on the server. Finishing a game locks that day in until midnight.</li>
          <li>A result is 0 to 5 points. 3 or higher is a win, on every game.</li>
          <li>On the Dot, Blind Catch, and Sweet Spot, leaving in the middle of a try keeps that try. A reload is not a rewind.</li>
        </ul>
        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Questions</h2>
        <dl className="space-y-3">
          {faq.map((item) => (
            <div key={item.q}>
              <dt className="font-medium">{item.q}</dt>
              <dd className="mt-1 text-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </article>

      {groups.map((group) => {
        const list = games.filter((g) => (g.group ?? "skill") === group.key);
        return (
          <section key={group.key} className="mt-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight">{group.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{group.lede}</p>
            <div className="mt-4 space-y-4">
              {list.map((g) => {
                const guide = guideFor(g.slug);
                return (
                  <article key={g.slug} id={g.slug} className="chunky scroll-mt-20 space-y-3 p-5 text-[15px] leading-relaxed">
                    <div className="flex items-center gap-3">
                      <GameIcon game={g} size={40} />
                      <div>
                        <h3 className="font-display text-lg font-semibold"><Link href={`/${g.slug}`} className="hover:underline">{g.name}</Link></h3>
                        <p className="text-sm text-muted">{g.tagline}</p>
                      </div>
                    </div>
                    <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
                      {g.howToPlay.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                    <p className="text-sm">{guide.scoring}</p>
                    <p className="text-sm">
                      <Link href={`/${g.slug}`} className="font-medium underline underline-offset-4">Play {g.name}</Link>
                      <span className="text-muted"> · </span>
                      <Link href={`/${g.slug}#guide`} className="font-medium underline underline-offset-4">Tips</Link>
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      <p className="mt-8 text-center text-sm text-muted">
        Something in a sourced puzzle looks wrong? <Link href="/contact" className="font-medium text-ink underline underline-offset-4">Tell us the game and the date</Link>.
      </p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    </Page>
  );
}
