import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@config";
import { Page } from "@/components/Page";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description: `Contact ${siteConfig.name} about a wrong answer, an account deletion, or a privacy question. Email ${siteConfig.contactEmail}.`,
  path: "/contact",
});

const mail = (subject: string) => `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(subject)}`;

export default function ContactPage() {
  const email = siteConfig.contactEmail;
  return (
    <Page>
      <article className="chunky space-y-4 p-6 text-[15px] leading-relaxed">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Contact</h1>
        <p>
          The mailbox is <a className="font-medium underline underline-offset-4" href={`mailto:${email}`}>{email}</a>.
          We read it. There is no phone line and no live chat. Say which game you mean, and the date you played if a puzzle is involved. Dates are Pacific time.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">A wrong answer</h2>
        <p>
          Who Said It, Ranked, How Old?, Crowd Guess, and Halfway use published sources. If a fact, a quotation, a birth date, or a percent is wrong, email the game, the puzzle date, and the source you checked. We will correct it.
        </p>
        <p>
          The skill games are generated from the date and scored on the server. A dispute about which tap should have counted is usually a rules question, which <Link href="/guide" className="underline underline-offset-4">How to play</Link> answers. A display that is actually broken is useful with the device and the browser named.
        </p>
        <p>
          <a className="font-medium underline underline-offset-4" href={mail("Puzzle correction")}>Email a correction</a>
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Your account</h2>
        <p>
          To change a username, display name, or photo, sign in and open your profile. To delete an account and the results stored with it, email us from the address on the account. Guest stats never reach us. They live in that browser until you clear the site&apos;s data.
        </p>
        <p>
          <a className="font-medium underline underline-offset-4" href={mail("Delete my account")}>Email a deletion request</a>
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Privacy and ads</h2>
        <p>
          Privacy requests use the same address. The <Link href="/privacy" className="underline underline-offset-4">privacy policy</Link> describes what an account stores, what stays on your device, and how Google AdSense cookies work when ads are turned on. The <Link href="/terms" className="underline underline-offset-4">terms</Link> are the rules for using the site.
        </p>

        <h2 className="pt-2 font-display text-xl font-semibold tracking-tight">Anything else</h2>
        <p>
          Ideas are welcome, especially when they are specific. \"On the Dot&apos;s hidden timer is hard to track with a screen reader\" is something we can act on. A request to add a thirteenth game will get a reading, not a promise.
        </p>
      </article>
    </Page>
  );
}
