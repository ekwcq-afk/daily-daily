"use server";
import { revalidatePath } from "next/cache";
import { getServerSupabase } from "@/lib/supabase/server";

export interface ProfileFormState {
  error?: string;
  ok?: boolean;
}

export async function updateProfile(_: ProfileFormState, form: FormData): Promise<ProfileFormState> {
  const sb = await getServerSupabase();
  if (!sb) return { error: "Accounts disabled" };
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return { error: "Please sign in again" };

  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const display_name = String(form.get("display_name") ?? "").trim().slice(0, 40) || null;
  const avatar_url = String(form.get("avatar_url") ?? "").trim() || null;
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: "Username: 3–20 lowercase letters, numbers or _" };
  if (avatar_url && !/^https:\/\/\S+$/.test(avatar_url)) return { error: "Avatar must be an https:// URL" };

  // RLS: this only succeeds for the signed-in user's own row.
  const { error } = await sb.from("profiles").update({ username, display_name, avatar_url }).eq("id", auth.user.id);
  if (error) return { error: error.code === "23505" ? "That username is taken" : error.message };
  revalidatePath("/profile");
  return { ok: true };
}
