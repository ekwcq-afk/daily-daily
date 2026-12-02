"use client";
import { getBrowserSupabase } from "./supabase/client";

/**
 * Today's guesses already stored on the account, or null if this game
 * hasn't been finished (or accounts are off). Read-only: scores are written
 * only by POST /api/plays after the server re-scores the guesses.
 */
export async function fetchOwnPlay(game: string, date: string): Promise<unknown[] | null> {
  const sb = getBrowserSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from("plays").select("guesses").eq("game", game).eq("puzzle_date", date).maybeSingle();
  if (error) throw error;
  return Array.isArray(data?.guesses) ? (data.guesses as unknown[]) : null;
}
