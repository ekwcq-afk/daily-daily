import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy policy",
  description: `What ${siteConfig.name} stores, how sign-in works, and how Google AdSense cookies are used if ads are shown.`,
  path: "/privacy",
});

const textLink = "underline underline-offset-4";

// A plain-language policy for this site, not a substitute for legal advice.
export default function PrivacyPage() {
  const n = siteConfig.name;
  const email = siteConfig.contactEmail;
  const pub = siteConfig.adsense.clientId;
  return (
    <Page>
      <article className="chunky space-y-4 p-6 text-[15px] leading-relaxed">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Privacy policy</h1>
        <p className="text-sm text-muted">Last updated: December 18, 2026</p>
        <p>
          {n} ({siteConfig.url.replace(/^https?:\/\//, "")}) is a set of free daily browser games. This page says what we collect, what stays on your device, and how advertising works if ads are turned on. Questions go to <a className={textLink} href={`mailto:${email}`}>{email}</a> or the <Link href="/contact" className={textLink}>contact page</Link>.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Playing without an account</h2>
        <p>
          If you do not sign in, your progress, stats, streaks, and theme preference are stored only in your browser&apos;s local storage. We do not receive them. Clearing site data for this domain deletes them. A guest cannot appear on a leaderboard, because there is no account to attach the result to.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Accounts</h2>
        <p>
          You can sign in with Google or with an email code. We store the email address used to sign you in, the name and profile photo Google provides (you can change both on your profile), a username, and your game results: the date, the game, the guesses, and the score. When you first sign in, finished games stored on that device as a guest are added to the account and checked again on the server.
        </p>
        <p>
          Your username, display name, avatar, and game stats are public on your profile and on leaderboards. Your email address is not shown publicly. We do not sell personal information.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Who processes the data</h2>
        <p>
          The site is hosted on Vercel. Accounts and the database are provided by Supabase. If you sign in with Google, Google handles that sign-in. If ads are enabled, Google AdSense serves them. Those companies process data as needed to provide those services. Vercel Web Analytics counts page views without using cookies and without following you across other websites.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Advertising and cookies</h2>
        <p>
          {n} may show ads through Google AdSense{pub ? ` (publisher ${pub})` : ""}. The authorized sellers file is at <Link href="/ads.txt" className={textLink}>/ads.txt</Link>. Google uses cookies and similar identifiers to serve ads, to measure them, and, where the law and your settings allow, to tailor them from visits to this site and other sites. Signing in also sets cookies that keep your session.
        </p>
        <p>
          You can turn off personalized ads in <a className={textLink} href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google&apos;s Ads Settings</a>. Industry opt-out pages include <a className={textLink} href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a> and <a className={textLink} href="https://www.youronlinechoices.com" target="_blank" rel="noopener noreferrer">Your Online Choices</a>. <a className={textLink} href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data from sites that use its services</a> describes the same thing from Google&apos;s side.
        </p>
        <p>
          Where a region requires a choice before personalized ads, including the EEA, the UK, and Switzerland, that choice is collected with Google&apos;s consent message, which is switched on in AdSense before personalized ads are requested there. You can change the choice later in Google&apos;s ad settings. The games remain usable if you reject personalized ads.
        </p>
        <p>
          Ad units, once their ids are configured, are placed in the editorial section of the home page and below the play area on a game page, including under a finished result. They are not placed on top of the controls. They are not rendered on the sign-in page, account pages, the admin pages, or error pages. Until a unit&apos;s id is set, that space is not drawn, so you will not see an empty box.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Cookies we set, and cookies partners set</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Session cookies, if you sign in, so the site knows it is you. These come from the sign-in provider and are required for the account.</li>
          <li>Advertising cookies, only if an ad is requested. Google sets these to serve and measure ads. Their names change over time. Google&apos;s policy linked above is the current list.</li>
          <li>No analytics cookie. The traffic count does not use one.</li>
        </ul>
        <p>
          Guest game data is local storage, not a cookie. The theme preference is local storage too.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Content</h2>
        <p>
          The games are for entertainment. Real quotes come from Wikiquote with their sources. Lines marked as written for the game are not quotations and are not attributed to any real person. Ranked facts come from Wikidata. How Old? pairs a birth date with the date of an openly licensed photo. Crowd Guess cites the survey or dataset after you answer. Tell us about a wrong sourced answer and we will correct it.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">How long we keep it</h2>
        <p>
          Account data and game results are kept until you ask us to delete them, or until we delete an account that breaks the <Link href="/terms" className={textLink}>terms</Link>. Guest data stays on your device until you remove it. Server logs kept by the host are kept on the host&apos;s normal schedule, not by us as a separate archive.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Deleting your data</h2>
        <p>
          Email <a className={textLink} href={`mailto:${email}?subject=${encodeURIComponent("Delete my account")}`}>{email}</a> from the address on the account and we will delete the account and the game results stored with it. Profile pages are public until that deletion. After deletion, a search engine may still show an old copy until it recrawls.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Children</h2>
        <p>{n} is not directed at children under 13, and we do not knowingly collect their personal information. If you believe a child has signed up, email us and we will delete the account.</p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Changes</h2>
        <p>If this policy changes, the date above changes with it. Continued use of the site after that date means the new policy applies.</p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Contact</h2>
        <p>
          <a className={textLink} href={`mailto:${email}`}>{email}</a>
          {" "}· <Link href="/contact" className={textLink}>Contact page</Link>
        </p>
      </article>
    </Page>
  );
}
