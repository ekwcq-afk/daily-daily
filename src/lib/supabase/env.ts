/**
 * Supabase settings, tidied so common copy-paste mistakes don't break the site:
 * stray spaces, a trailing "/", or the "…/rest/v1" endpoint instead of the
 * Project URL. Only the origin (https://<ref>.supabase.co) is kept.
 */
function cleanUrl(raw: string | undefined): string {
  const value = (raw ?? "").trim();
  if (!value) return "";
  try {
    return new URL(value).origin;
  } catch {
    return value.replace(/\/+$/, "");
  }
}

export const SUPABASE_URL = cleanUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
/** False in local dev until you add Supabase keys: games still work from /data JSON, accounts are hidden. */
export const accountsEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
