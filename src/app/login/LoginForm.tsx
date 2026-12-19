"use client";
import Link from "next/link";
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
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  /** Typing the code signs in right here, in this browser (a link can open in a different app's browser). */
  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setVerifying(true);
    setError(null);
    const { error } = await getBrowserSupabase()!.auth.verifyOtp({ email, token: code, type: "email" });
    if (error) {
      setError(error.message.includes("expired") || error.message.includes("invalid") ? "That code didn't work. Check it, or send a new one." : error.message);
      setVerifying(false);
    } else location.assign(next);
  }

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
    // Our own email (with the code) when the server is set up for it; otherwise Supabase's.
    const res = await fetch("/api/auth/send-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, next }) }).catch(() => null);
    let error: { message: string } | null = null;
    if (res?.ok) error = null;
    else if (res && res.status !== 501) error = { message: (await res.json().catch(() => null))?.error ?? "Couldn't send the email." };
    else error = (await getBrowserSupabase()!.auth.signInWithOtp({ email, options: { emailRedirectTo: callback(), shouldCreateUser: true } })).error;
    if (error) {
      setError(error.message);
      setState("idle");
    } else setState("sent");
  }

  return (
    <div className="chunky mx-auto max-w-sm p-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-sm text-muted">Save your streaks across devices and get on the leaderboards. Results you already played here come with you. You stay signed in on this device.</p>

      <button onClick={google} className="press mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-card py-3 text-sm font-semibold hover:border-ink/30">
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>

      {state === "sent" ? (
        <form onSubmit={verify} className="space-y-3">
          <p className="text-sm">
            We emailed <b>{email}</b>. Enter the code from the email, or tap the link in it.
          </p>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Code"
            aria-label="Sign-in code"
            autoFocus
            className="w-full rounded-xl border border-line bg-card px-4 py-3 text-center font-display text-2xl font-semibold tracking-[0.3em] tabular-nums outline-none focus:ring-2 focus:ring-ink/20"
          />
          <button disabled={verifying || code.length < 6} className="press w-full rounded-xl bg-ink py-3 text-sm font-semibold text-paper disabled:opacity-50">
            {verifying ? "Signing in…" : "Sign in"}
          </button>
          <button type="button" onClick={() => { setState("idle"); setCode(""); }} className="w-full text-xs text-muted underline-offset-4 hover:underline">
            Use a different email or resend
          </button>
        </form>
      ) : (
        <form onSubmit={magic} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Email address"
            className="w-full rounded-xl border border-line bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-ink/20"
          />
          <button disabled={state === "sending"} className="press w-full rounded-xl bg-ink py-3 text-sm font-semibold text-paper disabled:opacity-60">
            {state === "sending" ? "Sending…" : "Email me a sign-in code"}
          </button>
        </form>
      )}
      {error && <p className="mt-3 text-sm font-semibold text-bad">{error}</p>}
      <p className="mt-5 text-xs text-muted">
        By signing in you agree to the <Link href="/privacy" className="underline">privacy policy</Link> and <Link href="/terms" className="underline">terms</Link>. Guests can keep playing on {siteConfig.name} without an account.
      </p>
    </div>
  );
}
