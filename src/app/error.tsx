"use client";
import { useEffect } from "react";
import Link from "next/link";

/** Shown instead of a blank "Application error" page. The message helps us debug. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted">Sorry about that. Try again, or head back to the games.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="press rounded-xl bg-ink px-5 py-2 text-sm font-semibold text-paper">Try again</button>
        <Link href="/" className="press rounded-xl border border-line px-5 py-2 text-sm font-semibold">All games</Link>
      </div>
      <p className="mt-8 break-words font-mono text-[11px] text-muted">{error.message}{error.digest ? ` (${error.digest})` : ""}</p>
    </main>
  );
}
