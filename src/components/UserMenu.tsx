"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useAuth } from "./AuthProvider";

export function Avatar({ url, name, size = 32 }: { url?: string | null; name?: string | null; size?: number }) {
  const letter = (name ?? "?").slice(0, 1).toUpperCase();
  return url ? (
    <img src={url} alt="" width={size} height={size} referrerPolicy="no-referrer" className="rounded-full border border-line object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid place-items-center rounded-full border border-line bg-close font-display font-bold text-onbright" style={{ width: size, height: size, fontSize: size * 0.45 }}>
      {letter}
    </span>
  );
}

export function UserMenu({ onOpen, open }: { onOpen?: () => void; open?: boolean }) {
  const { enabled, loading, user, profile } = useAuth();
  if (!enabled) return null;
  if (loading) return <span className="icon-btn opacity-40">·</span>;
  if (!user)
    return (
      <Link href="/login" className="press rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-paper">
        Sign in
      </Link>
    );
  if (onOpen)
    return (
      <button onClick={onOpen} aria-label="Your stats and profile" aria-expanded={open} className={`shrink-0 rounded-full transition ${open ? "ring-2 ring-ink/20 ring-offset-2 ring-offset-paper" : ""}`}>
        <Avatar url={profile?.avatar_url} name={profile?.username ?? user.email} />
      </button>
    );
  return (
    <Link href="/profile" aria-label="Your profile" className="shrink-0">
      <Avatar url={profile?.avatar_url} name={profile?.username ?? user.email} />
    </Link>
  );
}
