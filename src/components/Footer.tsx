import Link from "next/link";
import { siteConfig } from "@config";

export function Footer() {
  return (
    <footer className="mx-auto max-w-xl px-4 pb-10 pt-6 text-center text-sm text-muted">
      <nav className="mb-2 flex flex-wrap justify-center gap-x-4 gap-y-1 font-semibold">
        <Link href="/">Games</Link>
        <Link href="/leaderboard">Leaderboards</Link>
        <Link href="/leagues">Leagues</Link>
        <Link href="/privacy">Privacy</Link>
      </nav>
      © {new Date().getFullYear()} {siteConfig.name}. Just for fun — not financial or real-estate advice.
    </footer>
  );
}
