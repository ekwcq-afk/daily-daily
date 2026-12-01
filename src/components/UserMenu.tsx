"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useAuth } from "./AuthProvider";

export function Avatar({ url, name, size = 32 }: { url?: string | null; name?: string | null; size?: number }) {
  const letter = (name ?? "?").slice(0, 1).toUpperCase();
  return url ? (
    <img src={url} alt="" width={size} height={size} referrerPolicy="no-referrer" className="rounded-full border-2 border-ink object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid place-items-center rounded-full border-2 border-ink bg-close font-display font-extrabold text-onbright" style={{ width: size, height: size, fontSize: size * 0.45 }}>
      {letter}
    </span>
  );
}

export function UserMenu() {
  const { enabled, loading, user, profile } = useAuth();
  if (!enabled) return null;
  if (loading) return <span className="icon-btn opacity-40">·</span>;
  if (!user)
    return (
      <Link href="/login" className="chunky-sm press bg-ink px-3 py-1.5 text-sm font-extrabold text-paper">
        Sign in
      </Link>
    );
  return (
    <Link href="/profile" aria-label="Your profile" className="shrink-0">
      <Avatar url={profile?.avatar_url} name={profile?.username ?? user.email} />
    </Link>
  );
}
