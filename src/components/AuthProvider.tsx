"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { accountsEnabled } from "@/lib/supabase/env";
import { getLog, setLog } from "@/lib/stats";

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface AuthState {
  enabled: boolean;
  loading: boolean;
  user: User | null;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
  /** Push unsynced finished games to the account. */
  sync: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  enabled: false,
  loading: false,
  user: null,
  profile: null,
  refreshProfile: async () => {},
  sync: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(accountsEnabled);
  const syncing = useRef(false);

  const loadProfile = useCallback(async (u: User | null) => {
    const sb = getBrowserSupabase();
    if (!sb || !u) return setProfile(null);
    const { data } = await sb.from("profiles").select("id, username, display_name, avatar_url").eq("id", u.id).maybeSingle();
    setProfile((data as Profile) ?? null);
  }, []);

  const sync = useCallback(async () => {
    if (!user || syncing.current) return;
    const pending = getLog().filter((l) => !l.synced);
    if (!pending.length) return;
    syncing.current = true;
    try {
      const res = await fetch("/api/plays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: pending.map(({ game, date, guesses }) => ({ game, date, guesses })) }),
      });
      if (!res.ok) return;
      const { results } = (await res.json()) as { results: { game: string; date: string; status: string }[] };
      const done = new Set(results.map((r) => `${r.game}|${r.date}`)); // saved, duplicate or invalid: stop retrying
      setLog(getLog().map((l) => (done.has(`${l.game}|${l.date}`) ? { ...l, synced: true } : l)));
    } catch {
      /* offline — try again later */
    } finally {
      syncing.current = false;
    }
  }, [user]);

  useEffect(() => {
    const sb = getBrowserSupabase();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      loadProfile(data.user ?? null).finally(() => setLoading(false));
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      const u = session?.user ?? null;
      setUser((prev) => (prev?.id === u?.id ? prev : u));
      if (u) loadProfile(u);
      else setProfile(null);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  // Merge guest history on sign-in, and sync new results as they land.
  useEffect(() => {
    if (!user) return;
    sync();
    const onStore = (e: Event) => (e as CustomEvent).detail === "log" && sync();
    const onOnline = () => sync();
    window.addEventListener("dd-storage", onStore);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("dd-storage", onStore);
      window.removeEventListener("online", onOnline);
    };
  }, [user, sync]);

  return (
    <AuthContext.Provider value={{ enabled: accountsEnabled, loading, user, profile, refreshProfile: () => loadProfile(user), sync }}>
      {children}
    </AuthContext.Provider>
  );
}
