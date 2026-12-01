"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, accountsEnabled } from "./env";

let client: SupabaseClient | null = null;

/** Browser client (anon key, user's session). Null when accounts are disabled. */
export function getBrowserSupabase(): SupabaseClient | null {
  if (!accountsEnabled) return null;
  client ??= createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}
