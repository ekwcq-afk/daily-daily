import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Terms of use",
  description: `The rules for playing ${siteConfig.name}: free daily games, accounts, leaderboards, sourced puzzles, and ads.`,
  path: "/terms",
});

const textLink = "underline underline-offset-4";

// Plain-language terms for this site, not a substitute for legal advice.
export default function TermsPage() {
  const n = siteConfig.name;
  return (
    <Page>
      <article className="chunky space-y-4 p-6 text-[15px] leading-relaxed">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Terms of use</h1>
        <p className="text-sm text-muted">Last updated: December 18, 2026</p>
        <p>
          By using {n} you agree to these terms. If you do not agree, do not use the site. The <Link href="/privacy" className={textLink}>privacy policy</Link> explains the data side and is part of using an account.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">The games</h2>
        <p>
          {n} is free and for entertainment. Nothing on the site is financial, medical, legal, or other professional advice. Scores are points from 0 to 5 inside the game. They are not a prize, a ranking outside the site, or a claim that a close guess was a factual achievement. We try to keep sourced answers accurate and to correct mistakes, and the content can still be wrong or can change when a source is fixed.
        </p>
        <p>
          Each game has one puzzle per Pacific day, shared by everyone playing that date. Guesses are checked on the server. A finished game stays finished until the next puzzle.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Accounts and leaderboards</h2>
        <p>
          You are responsible for the account you sign in with. Usernames and display names must not impersonate someone else or be abusive. We may change or remove them. Do not cheat a leaderboard, scrape the site in a way that spoils the day&apos;s puzzle for other players, overload the service, or try to read someone else&apos;s account. We may remove results or accounts that break these rules.
        </p>
        <p>
          Guest play stores stats on your device only. Signing in is what puts a result on a leaderboard.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Content and credits</h2>
        <p>
          Quotations taken from Wikiquote stay credited to their sources and are used under the license on that source, including CC BY-SA where Wikiquote applies it. Facts from Wikidata are used under CC0. Openly licensed photos keep the credit shown in the game. Other writing on the site, the game rules, and the games themselves belong to {n}. Invented lines in Who Said It are not quotations and must not be repeated as if a real person said them.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Ads</h2>
        <p>
          The site may show ads so it can stay free. Units are manual placements on the home page and on game pages, not on the sign-in page or on error pages. The <Link href="/privacy" className={textLink}>privacy policy</Link> describes how the ad partner uses cookies and how to opt out of personalized ads. Blocking ads does not block the games.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">The service as it stands</h2>
        <p>
          The games are provided as they are. A puzzle can fail to load, a fact can be outdated until we fix it, and a feature can change. To the extent the law allows, we are not liable for losses that come from using a free entertainment site, including a wrong sourced answer or time spent on a bug. Some places do not allow that limit, and in those places it applies only as far as it legally can.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Changes</h2>
        <p>We may update these terms. The date at the top is the version in force. Continuing to use the site after that date means you accept the current terms.</p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Contact</h2>
        <p>
          <a className={textLink} href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
          {" "}· <Link href="/contact" className={textLink}>Contact page</Link>
        </p>
      </article>
    </Page>
  );
}
