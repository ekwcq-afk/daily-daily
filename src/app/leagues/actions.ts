"use server";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";

export async function createLeague(_: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const sb = await getServerSupabase();
  const user = sb && (await sb.auth.getUser()).data.user;
  if (!sb || !user) return { error: "Please sign in" };
  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 40) return { error: "Name must be 2–40 characters" };
  const { data, error } = await sb.from("leagues").insert({ name, owner_id: user.id }).select("id").single();
  if (error) return { error: error.message };
  redirect(`/leagues/${data.id}`);
}

export async function leaveLeague(form: FormData) {
  const sb = await getServerSupabase();
  const user = sb && (await sb.auth.getUser()).data.user;
  if (!sb || !user) redirect("/login");
  await sb.from("league_members").delete().eq("league_id", String(form.get("id"))).eq("user_id", user.id);
  redirect("/leagues");
}

export async function deleteLeague(form: FormData) {
  const sb = await getServerSupabase();
  if (!sb) redirect("/");
  // RLS: only the owner can delete.
  await sb.from("leagues").delete().eq("id", String(form.get("id")));
  redirect("/leagues");
}
