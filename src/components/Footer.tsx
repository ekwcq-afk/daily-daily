import Link from "next/link";
import { siteConfig } from "@config";

export function Footer() {
  return (
    <footer className="mx-auto max-w-xl px-4 pb-10 pt-8 text-center text-sm text-muted">
      <nav className="mb-3 flex flex-wrap justify-center gap-x-5 gap-y-1.5 font-medium">
        <Link href="/" className="hover:text-ink">Games</Link>
        <Link href="/leaderboard" className="hover:text-ink">Leaderboards</Link>
        <Link href="/archive" className="hover:text-ink">Archive</Link>
        
        <Link href="/about" className="hover:text-ink">About</Link>
        <Link href="/privacy" className="hover:text-ink">Privacy</Link>
        <Link href="/terms" className="hover:text-ink">Terms</Link>
      </nav>
      © {new Date().getFullYear()} {siteConfig.name}. Free daily games, just for fun.
    </footer>
  );
}
