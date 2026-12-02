"use client";
import Link from "next/link";
import { siteConfig } from "@config";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { ChartIcon, HelpIcon, TrophyIcon } from "./icons";

interface Props {
  /** Shown in the middle (game name). Omit on non-game pages. */
  title?: string;
  subtitle?: string;
  onHelp?: () => void;
  onStats?: () => void;
}

export function Header({ title, subtitle, onHelp, onStats }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-[17px] font-semibold" aria-label={`${siteConfig.name} home`}>
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[13px] font-bold text-paper">D</span>
          <span className={title ? "hidden sm:inline" : ""}>{siteConfig.name}</span>
        </Link>
        <div className="min-w-0 flex-1 text-center">
          {title && (
            <>
              <div className="truncate font-display text-[17px] font-semibold leading-tight">{title}</div>
              {subtitle && <div className="text-[11px] font-medium tabular-nums text-muted">{subtitle}</div>}
            </>
          )}
        </div>
        <nav className="flex shrink-0 items-center gap-1">
          {onHelp && (
            <button onClick={onHelp} aria-label="How to play" className="icon-btn"><HelpIcon /></button>
          )}
          {onStats && (
            <button onClick={onStats} aria-label="Statistics" className="icon-btn"><ChartIcon /></button>
          )}
          <Link href="/leaderboard" aria-label="Leaderboards" className="icon-btn"><TrophyIcon /></Link>
          <ThemeToggle />
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
