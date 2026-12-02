import type { Metadata } from "next";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";

export const metadata: Metadata = { alternates: { canonical: "/terms" }, title: "Terms of use" };

// A sensible starting point, not legal advice: have it reviewed before you rely on it.
export default function TermsPage() {
  const n = siteConfig.name;
  return (
    <Page>
      <article className="chunky space-y-4 p-6 leading-relaxed [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Terms of use</h1>
        <p className="text-sm text-muted">Last updated: December 2, 2026</p>
        <p>By using {n} you agree to these terms. If you don&apos;t agree, please don&apos;t use the site.</p>

        <h2>The games</h2>
        <p>
          {n} is free and for entertainment only. Nothing on the site is financial, legal or professional advice. We try to keep facts accurate, but
          content may contain mistakes and may change.
        </p>

        <h2>Accounts</h2>
        <p>
          You&apos;re responsible for your account. Usernames and display names must not impersonate anyone or be offensive; we may change or remove
          them. Don&apos;t try to cheat the leaderboards, overload the site or access other people&apos;s data. We may remove results or accounts that
          break these rules.
        </p>

        <h2>Content and credits</h2>
        <p>
          Quotes from Wikiquote are used under CC BY-SA, with links to their sources. Facts from Wikidata are CC0. Other site content and the games
          themselves belong to {n}.
        </p>

        <h2>Ads</h2>
        <p>The site may show ads to keep it free. See the privacy policy for how ad partners use cookies.</p>

        <h2>Changes</h2>
        <p>We may update these terms; the date above shows the latest version. Continuing to use the site means you accept the current terms.</p>

        <h2>Contact</h2>
        <p>
          <span className="select-all font-medium">{siteConfig.contactEmail}</span>
        </p>
      </article>
    </Page>
  );
}
