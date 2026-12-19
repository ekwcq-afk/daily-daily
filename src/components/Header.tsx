"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@config";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { StatsCard } from "./StatsCard";
import { useAuth } from "./AuthProvider";
import { ChartIcon, HelpIcon } from "./icons";

interface Props {
  /** Shown in the middle (game name). Omit on non-game pages. */
  title?: string;
  subtitle?: string;
  onHelp?: () => void;
  onStats?: () => void;
}

export function Header({ title, subtitle, onHelp, onStats }: Props) {
  const pathname = usePathname();
  const { enabled, user } = useAuth();
  // Stats card for signed-in players: hover the logo (mouse) or tap the avatar.
  const [card, setCard] = useState<null | "logo" | "avatar">(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wrap = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setCard(null), []);
  const hoverOpen = () => {
    if (!user || !window.matchMedia("(hover: hover)").matches) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCard((c) => c ?? "logo"), 180);
  };
  const hoverClose = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCard((c) => (c === "logo" ? null : c)), 220);
  };
  useEffect(() => {
    if (!card) return;
    const onDown = (e: PointerEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setCard(null); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [card]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-line bg-paper">
      <div ref={wrap} className="relative mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3">
        {card && (
          <div
            className={`absolute top-full z-40 mt-2 ${card === "logo" ? "left-3" : "right-3"}`}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={card === "logo" ? hoverClose : undefined}
          >
            <StatsCard onClose={close} />
          </div>
        )}
        <Link href="/" onMouseEnter={hoverOpen} onMouseLeave={hoverClose} className="flex shrink-0 items-center gap-2 font-display text-[17px] font-semibold" aria-label={`${siteConfig.name} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-96.png" alt="Morning Glory logo" width={28} height={28} className="size-11" />
          <span className={title ? "hidden sm:inline" : "wordmark"}>{siteConfig.name}</span>
        </Link>
        <div className="min-w-0 flex-1 text-center">
          {title && (
            <>
              <div className="truncate font-display text-[16px] font-semibold leading-tight sm:text-[17px]">{title}</div>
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
          {!title && <div className="desktop-links">
            {Object.entries({ "/": "Games", "/leaderboard": "Leaderboard", "/archive": "Archive" }).map(([href, label]) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
            ))}
          </div>}
          <Link href="/leaderboard" aria-label="Leaderboards" className={title ? "icon-btn" : "icon-btn md:hidden"}><img src="/brand/trophy.png" alt="Leaderboard trophy icon" width="24" height="24" /></Link>
          {/* On a phone the theme toggle lives in the profile card (or the sign-in menu). */}
          <span className={enabled ? "hidden sm:contents" : "contents"}>
            <ThemeToggle />
          </span>
          <UserMenu open={card === "avatar"} onOpen={user ? () => setCard((c) => (c === "avatar" ? null : "avatar")) : undefined} />
        </nav>
      </div>
    </header>
  );
}
