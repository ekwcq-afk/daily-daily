import { NextResponse } from "next/server";
import { SUPABASE_URL } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/**
 * Connection check: can the server reach Supabase? Shows no secrets, only
 * which settings are present and what each request returned.
 * Open /api/health in a browser.
 */
export async function GET() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const out: Record<string, unknown> = {
    supabaseHost: SUPABASE_URL ? new URL(SUPABASE_URL).host : null,
    hasAnonKey: Boolean(anon),
    serviceKeyShape: !key ? "missing" : key.startsWith("sb_secret_") ? "sb_secret_ key" : key.startsWith("eyJ") ? "JWT key" : `unexpected (starts "${key.slice(0, 3)}…")`,
    serviceKeyHasSpacesOrQuotes: /[\s"']/.test(process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""),
  };
  const probe = async (label: string, url: string, headers: Record<string, string>) => {
    const t = Date.now();
    try {
      const r = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
      out[label] = { status: r.status, ms: Date.now() - t, body: (await r.text()).slice(0, 160) };
    } catch (e) {
      const err = e as Error & { cause?: { message?: string; code?: string } };
      out[label] = { failed: err.message, cause: err.cause?.message ?? null, code: err.cause?.code ?? null, ms: Date.now() - t };
    }
  };
  if (SUPABASE_URL) {
    await probe("authHealth", `${SUPABASE_URL}/auth/v1/health`, { apikey: anon });
    if (key) await probe("database", `${SUPABASE_URL}/rest/v1/content_items?select=id&limit=1`, { apikey: key, Authorization: `Bearer ${key}` });
  }
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}
