"use client";
import Link from "next/link";
import { siteConfig } from "@config";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";

interface Props {
  /** Shown in the middle (game name). Omit on non-game pages. */
  title?: string;
  subtitle?: string;
  onHelp?: () => void;
  onStats?: () => void;
}

export function Header({ title, subtitle, onHelp, onStats }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-3">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 font-display text-lg font-extrabold" aria-label={`${siteConfig.name} home`}>
          <span className="grid h-8 w-8 place-items-center rounded-lg border-2 border-ink bg-bad text-base shadow-[2px_2px_0_0_var(--line)]">{siteConfig.logoEmoji}</span>
          <span className={title ? "hidden sm:inline" : ""}>{siteConfig.name}</span>
        </Link>
        <div className="min-w-0 flex-1 text-center">
          {title && (
            <>
              <div className="truncate font-display text-lg font-extrabold leading-tight">{title}</div>
              {subtitle && <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{subtitle}</div>}
            </>
          )}
        </div>
        <nav className="flex shrink-0 items-center gap-1">
          {onHelp && (
            <button onClick={onHelp} aria-label="How to play" className="icon-btn">?</button>
          )}
          {onStats && (
            <button onClick={onStats} aria-label="Statistics" className="icon-btn">📊</button>
          )}
          <Link href="/leaderboard" aria-label="Leaderboards" className="icon-btn">🏆</Link>
          <ThemeToggle />
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
