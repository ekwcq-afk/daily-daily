import { NextResponse } from "next/server";
import { siteConfig } from "@config";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Sends the sign-in email ourselves (through Resend) instead of using Supabase's
 * email templates. Supabase still creates and checks the code (admin generateLink);
 * the email just comes from here, so its look lives in this file.
 *
 * Needs RESEND_API_KEY in Vercel. Without it this returns 501 and the sign-in page
 * falls back to Supabase's own email.
 */
const recent = new Map<string, number>(); // email/IP → last send (best effort, per server instance)
const WAIT_MS = 45_000;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY?.trim();
  const db = getAdminSupabase();
  if (!key || !db) return NextResponse.json({ error: "not configured" }, { status: 501 });

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const nextRaw = typeof body?.next === "string" ? body.next : "/";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/";
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  const now = Date.now();
  for (const k of [email, `ip:${ip}`]) {
    if (now - (recent.get(k) ?? 0) < WAIT_MS) return NextResponse.json({ error: "Please wait a moment before asking for another code." }, { status: 429 });
  }
  recent.set(email, now);
  recent.set(`ip:${ip}`, now);
  if (recent.size > 5000) recent.clear();

  // Creates the account if it's new, and returns the code + link token without sending anything.
  const { data, error } = await db.auth.admin.generateLink({ type: "magiclink", email });
  if (error || !data?.properties?.email_otp) {
    console.error("generateLink", error);
    return NextResponse.json({ error: "Couldn't create a sign-in code. Try again, or use Google." }, { status: 500 });
  }
  const code = data.properties.email_otp;
  const link = `${siteConfig.url}/auth/callback?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=email&next=${encodeURIComponent(next)}`;

  const html = `<div style="font-family:Georgia,serif;max-width:420px;margin:0 auto;padding:24px;color:#2c1a12;background:#f6efe0">
  <h2 style="margin:0 0 8px;font-size:22px">Sign in to ${esc(siteConfig.name)}</h2>
  <p style="margin:0 0 12px;color:#7a5644">Your sign-in code:</p>
  <p style="margin:0 0 20px;font-size:32px;font-weight:700;letter-spacing:8px">${esc(code)}</p>
  <p style="margin:0 0 20px;color:#7a5644">Type it on the sign-in page, or tap the button. Both work once and expire in an hour.</p>
  <a href="${esc(link)}" style="display:inline-block;background:#e86a1a;color:#fff8ef;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:700;border:2px solid #2c1a12">Sign in</a>
  <p style="margin:20px 0 0;font-size:13px;color:#7a5644">Didn't ask for this? You can ignore this email.</p>
</div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `${siteConfig.name} <${siteConfig.contactEmail}>`,
      to: [email],
      subject: `Your ${siteConfig.name} code: ${code}`,
      html,
      text: `Your ${siteConfig.name} sign-in code: ${code}\n\nOr open this link to sign in: ${link}\n\nDidn't ask for this? You can ignore this email.`,
    }),
  });
  if (!res.ok) {
    console.error("resend", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: "Couldn't send the email. Try again, or use Google." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
