"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { ThemeToggle } from "./ThemeToggle";
import { UserIcon } from "./icons";

/** Safe label for avatar images. Never use an email address in alt text. */
export function avatarAlt(name?: string | null) {
  const label = name?.trim() ?? "";
  if (!label || label.includes("@")) return "User avatar";
  return `${label} avatar`;
}

export function Avatar({ url, name, size = 32 }: { url?: string | null; name?: string | null; size?: number }) {
  const safeName = name?.trim() && !name.includes("@") ? name.trim() : null;
  const letter = (safeName ?? "?").slice(0, 1).toUpperCase();
  return url ? (
    <img src={url} alt={avatarAlt(safeName)} width={size} height={size} referrerPolicy="no-referrer" className="rounded-full border border-line object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid place-items-center rounded-full border border-line bg-close font-display font-bold text-onbright" style={{ width: size, height: size, fontSize: size * 0.45 }}>
      {letter}
    </span>
  );
}

/** Theme and sign-in, only on small screens, so the game name has room. */
function PhoneMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative sm:hidden">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Theme and sign in" aria-expanded={open} className="icon-btn">
        <UserIcon />
      </button>
      {open && (
        <div className="chunky absolute right-0 top-full z-40 mt-2 w-44 space-y-1 p-2 text-left shadow-[var(--shadow-lift)]">
          <div className="flex items-center justify-between px-1.5 py-1">
            <span className="text-sm font-medium">Theme</span>
            <ThemeToggle />
          </div>
          <Link href="/login" className="block rounded-lg px-1.5 py-2 text-sm font-semibold hover:bg-ink/[0.05]">
            Sign in
          </Link>
        </div>
      )}
    </div>
  );
}

export function UserMenu({ onOpen, open }: { onOpen?: () => void; open?: boolean }) {
  const { enabled, loading, user, profile } = useAuth();
  if (!enabled) return null;
  if (loading) return <span className="icon-btn opacity-40">·</span>;
  if (!user)
    return (
      <>
        <Link href="/login" className="press sign-in hidden rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-paper sm:inline-block">
          Sign in
        </Link>
        <PhoneMenu />
      </>
    );
  if (onOpen)
    return (
      <button onClick={onOpen} aria-label="Your stats and profile" aria-expanded={open} className={`shrink-0 rounded-full transition ${open ? "ring-2 ring-ink/20 ring-offset-2 ring-offset-paper" : ""}`}>
        <Avatar url={profile?.avatar_url} name={profile?.username} />
      </button>
    );
  return (
    <Link href="/profile" aria-label="Your profile" className="shrink-0">
      <Avatar url={profile?.avatar_url} name={profile?.username} />
    </Link>
  );
}
