import "server-only";
import { notFound, redirect } from "next/navigation";
import { getUser, isAdmin } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

/** Server actions: anything but the admin gets a 404. */
export async function requireAdmin() {
  const user = await getUser();
  const db = getAdminSupabase();
  if (!user || !isAdmin(user) || !db) notFound();
  return { user, db };
}

/**
 * Admin pages: explain what's wrong instead of a bare 404.
 * Signed out → sign in and come back. Wrong account or missing server key → a short message.
 */
export async function adminPageAccess(): Promise<
  | { ok: true; user: NonNullable<Awaited<ReturnType<typeof getUser>>>; db: NonNullable<ReturnType<typeof getAdminSupabase>> }
  | { ok: false; reason: string }
> {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin");
  const db = getAdminSupabase();
  if (!db) return { ok: false, reason: "The server can't reach the database: SUPABASE_SERVICE_ROLE_KEY is missing or wrong in Vercel." };
  if (!user.email_confirmed_at) return { ok: false, reason: `Your email ${user.email} isn't confirmed yet. Open the sign-in link from your inbox first.` };
  if (!isAdmin(user)) return { ok: false, reason: `You're signed in as ${user.email}, which doesn't match ADMIN_EMAIL in Vercel. Fix the variable (no spaces or quotes) and redeploy, or sign in with that email.` };
  return { ok: true, user, db };
}
