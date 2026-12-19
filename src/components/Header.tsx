"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@config";
import { games } from "@/games/registry";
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

const NAV = [
  { href: "/", label: "Games" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/archive", label: "Archive" },
] as const;

export function Header({ title, subtitle, onHelp, onStats }: Props) {
  const { enabled, user } = useAuth();
  const pathname = usePathname();
  const [card, setCard] = useState<null | "logo" | "avatar">(null);
  const [menu, setMenu] = useState(false);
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
    if (!card && !menu) return;
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) {
        setCard(null);
        setMenu(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [card, menu]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setMenu(false), [pathname]);

  const gamesActive = pathname === "/" || games.some((g) => pathname === `/${g.slug}` || pathname.startsWith(`/${g.slug}/`));

  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-ink bg-paper/95 backdrop-blur-md">
      <div ref={wrap} className="relative mx-auto flex h-16 max-w-5xl items-center gap-3 px-3 sm:px-4">
        {card && (
          <div
            className={`absolute top-full z-40 mt-2 ${card === "logo" ? "left-3" : "right-3"}`}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={card === "logo" ? hoverClose : undefined}
          >
            <StatsCard onClose={close} />
          </div>
        )}
        <Link href="/" onMouseEnter={hoverOpen} onMouseLeave={hoverClose} className="flex shrink-0 items-center gap-2 font-display text-[20px] font-bold sm:text-[22px]" aria-label={`${siteConfig.name} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-96.png" alt="" width={36} height={36} className="pixel h-9 w-9" />
          <span className={title ? "hidden sm:inline" : ""}>{siteConfig.name}</span>
        </Link>
        <div className="min-w-0 flex-1 text-center">
          {title && (
            <>
              <div className="truncate font-display text-[16px] font-semibold leading-tight sm:text-[17px]">{title}</div>
              {subtitle && <div className="text-[11px] font-medium tabular-nums text-muted">{subtitle}</div>}
            </>
          )}
        </div>
        <nav className="hidden items-center gap-5 md:flex">
          {NAV.map((item) => {
            const active = item.href === "/" ? gamesActive : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-display text-[17px] font-semibold ${active ? "border-b-[3px] border-accent pb-0.5 text-ink" : "text-ink/80 hover:text-ink"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          {onHelp && (
            <button onClick={onHelp} aria-label="How to play" className="icon-btn"><HelpIcon /></button>
          )}
          {onStats && (
            <button onClick={onStats} aria-label="Statistics" className="icon-btn"><ChartIcon /></button>
          )}
          <span className="hidden sm:contents">
            <ThemeToggle />
          </span>
          <UserMenu open={card === "avatar"} onOpen={user ? () => setCard((c) => (c === "avatar" ? null : "avatar")) : undefined} />
          <button
            type="button"
            className="icon-btn md:hidden"
            aria-label="Open menu"
            aria-expanded={menu}
            onClick={() => setMenu((v) => !v)}
          >
            <span className="flex flex-col gap-1" aria-hidden>
              <span className="block h-0.5 w-4 bg-ink" />
              <span className="block h-0.5 w-4 bg-ink" />
              <span className="block h-0.5 w-4 bg-ink" />
            </span>
          </button>
        </div>
        {menu && (
          <div className="chunky absolute right-3 top-full z-40 mt-2 w-48 space-y-1 p-2 md:hidden">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="block rounded-lg px-2 py-2 font-display font-semibold hover:bg-ink/[0.06]">
                {item.label}
              </Link>
            ))}
            <div className="flex items-center justify-between px-2 py-1 sm:hidden">
              <span className="text-sm font-medium">Theme</span>
              <ThemeToggle />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
