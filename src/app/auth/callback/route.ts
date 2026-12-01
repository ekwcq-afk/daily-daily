import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * Every sign-in lands here:
 *  • Google OAuth → ?code=…
 *  • Magic link email → ?token_hash=…&type=email (works on any device/browser;
 *    requires the email template change described in the README)
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const nextParam = url.searchParams.get("next") ?? "/";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";
  const fail = (msg: string) => NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(msg)}&next=${encodeURIComponent(next)}`, url.origin));

  const sb = await getServerSupabase();
  if (!sb) return fail("Accounts are not configured");

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  if (code) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (error) return fail(error.message);
  } else if (tokenHash) {
    const type = (url.searchParams.get("type") ?? "email") as EmailOtpType;
    const { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return fail(error.message);
  } else {
    return fail(url.searchParams.get("error_description") ?? "Sign-in failed");
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
