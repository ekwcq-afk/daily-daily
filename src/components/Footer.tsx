import Link from "next/link";
import { siteConfig } from "@config";

const links = [
  ["/", "Games"],
  ["/guide", "How to play"],
  ["/leaderboard", "Leaderboards"],
  ["/archive", "Archive"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
] as const;

export function Footer() {
  return (
    <footer className="mx-auto max-w-xl px-4 pb-10 pt-8 text-center text-sm text-muted">
      <nav className="mb-3 flex flex-wrap justify-center gap-x-5 gap-y-1.5 font-medium">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="hover:text-ink">{label}</Link>
        ))}
      </nav>
      © {new Date().getFullYear()} {siteConfig.name}. Free daily games, just for fun.
    </footer>
  );
}
