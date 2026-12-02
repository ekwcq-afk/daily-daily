import type { Metadata } from "next";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";

export const metadata: Metadata = { alternates: { canonical: "/privacy" }, title: "Privacy policy" };

// TODO: have this reviewed before launch — it's a sensible starting point, not legal advice.
export default function PrivacyPage() {
  const n = siteConfig.name;
  return (
    <Page>
      <article className="chunky space-y-4 p-6 leading-relaxed [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold">
        <h1 className="font-display text-3xl font-bold">Privacy policy</h1>
        <p className="text-sm text-muted">Last updated: December 2, 2026</p>
        <p>{n} is a set of free daily games. This page explains what data we collect and why.</p>

        <h2>Playing without an account</h2>
        <p>
          If you don&apos;t sign in, your progress, stats, streaks and theme preference are stored only in your browser&apos;s local storage. We don&apos;t
          receive them. Clearing your browser data deletes them.
        </p>

        <h2>Accounts</h2>
        <p>
          If you sign in with Google or an email link, we store your email address (to sign you in), the name and profile photo Google provides (you can
          change both on your profile), a username, and your game results (date, game, guesses, score). Your username, display name, avatar and game
          stats are public on your profile page and on leaderboards. Your email address is never shown publicly. When you first sign in, results you
          played on this device as a guest are added to your account.
        </p>
        <p>Authentication and the database are provided by Supabase; the site is hosted on Vercel.</p>

        <h2>Friend leagues</h2>
        <p>Anyone with a league&apos;s invite link can join it and see the members&apos; usernames and scores for that league.</p>

        <h2>Advertising and cookies</h2>
        <p>
          We may show ads served by Google AdSense. Google and its partners use cookies to serve ads based on your prior visits to this and other
          websites. You can opt out of personalized advertising at{" "}
          <a className="underline" href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>, or visit{" "}
          <a className="underline" href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>. See{" "}
          <a className="underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses data from partner sites</a>.
          Where required (e.g. EEA/UK), we ask for consent before personalized ads are shown.
        </p>
        <p>Signing in sets cookies that keep you logged in.</p>

        <h2>Analytics</h2>
        <p>
          We use Vercel Web Analytics to count page views and see which games people play. It doesn&apos;t use cookies and doesn&apos;t track you
          across other websites.
        </p>

        <h2>Content</h2>
        <p>
          Our games are for entertainment. Real quotes come from Wikiquote, where each is listed with its source; quotes marked as AI-generated are
          invented and not attributed to any real person. Facts in Ranked come from Wikidata. Company details in Unicorn are summaries of public
          information and may contain mistakes; tell us and we&apos;ll fix them.
        </p>

        <h2>Deleting your data</h2>
        <p>
          Email <a className="underline" href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> from the address on your account and
          we&apos;ll delete your account and all game results.
        </p>

        <h2>Children</h2>
        <p>{n} is not directed to children under 13 and we don&apos;t knowingly collect their data.</p>

        <h2>Contact</h2>
        <p>
          Questions? <a className="underline" href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
        </p>
      </article>
    </Page>
  );
}
