"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { siteConfig } from "@config";
import { getBrowserSupabase } from "@/lib/supabase/client";

/** Only allow same-site relative redirects. */
const safeNext = (n: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/");

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(params.get("error"));

  const callback = () => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function google() {
    setError(null);
    const { error } = await getBrowserSupabase()!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
    if (error) setError(error.message);
  }

  async function magic(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError(null);
    const { error } = await getBrowserSupabase()!.auth.signInWithOtp({ email, options: { emailRedirectTo: callback(), shouldCreateUser: true } });
    if (error) {
      setError(error.message);
      setState("idle");
    } else setState("sent");
  }

  return (
    <div className="chunky mx-auto max-w-sm p-6">
      <h1 className="font-display text-3xl font-extrabold">Sign in</h1>
      <p className="mt-1 text-muted">Save your streaks across devices, get on the leaderboards and start a league with friends. Results you already played here come with you.</p>

      <button onClick={google} className="chunky-sm press mt-6 flex w-full items-center justify-center gap-3 bg-card py-3 font-bold">
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase text-muted">
        <span className="h-0.5 flex-1 bg-ink/15" /> or <span className="h-0.5 flex-1 bg-ink/15" />
      </div>

      {state === "sent" ? (
        <div className="rounded-xl border-2 border-ink bg-good/30 p-4 text-center font-semibold">
          📬 Check <b>{email}</b> for a sign-in link. You can close this tab.
        </div>
      ) : (
        <form onSubmit={magic} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Email address"
            className="chunky-sm w-full bg-card px-4 py-3 outline-none focus:ring-4 focus:ring-close"
          />
          <button disabled={state === "sending"} className="chunky-sm press w-full bg-ink py-3 font-bold text-paper disabled:opacity-60">
            {state === "sending" ? "Sending…" : "Email me a magic link"}
          </button>
        </form>
      )}
      {error && <p className="mt-3 text-sm font-semibold text-bad">{error}</p>}
      <p className="mt-5 text-xs text-muted">
        By signing in you agree to our <a href="/privacy" className="underline">privacy policy</a>. Guests can keep playing on {siteConfig.name} without an account.
      </p>
    </div>
  );
}
