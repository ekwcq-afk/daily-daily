export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** False in local dev until you add Supabase keys: games still work from /data JSON, accounts are hidden. */
export const accountsEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
