import "server-only";
import { notFound } from "next/navigation";
import { getUser, isAdmin } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

/** 404 for everyone except ADMIN_EMAIL. Re-checked in every server action. */
export async function requireAdmin() {
  const user = await getUser();
  const db = getAdminSupabase();
  if (!user || !isAdmin(user) || !db) notFound();
  return { user, db };
}
