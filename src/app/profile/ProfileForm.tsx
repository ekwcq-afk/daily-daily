"use client";
import { useActionState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { updateProfile, type ProfileFormState } from "./actions";

export function ProfileForm({ username, displayName, avatarUrl }: { username: string; displayName: string; avatarUrl: string }) {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(updateProfile, {});
  const { refreshProfile } = useAuth();
  useEffect(() => {
    if (state.ok) refreshProfile(); // update the header avatar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  const field = "chunky-sm w-full bg-card px-3 py-2 outline-none focus:ring-4 focus:ring-close";
  return (
    <form action={action} className="chunky space-y-3 p-5">
      <h2 className="font-display text-lg font-semibold">Edit profile</h2>
      <label className="block text-sm font-medium">
        Username
        <input name="username" defaultValue={username} required pattern="[a-z0-9_]{3,20}" className={field} />
      </label>
      <label className="block text-sm font-medium">
        Display name
        <input name="display_name" defaultValue={displayName} maxLength={40} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Avatar URL
        <input name="avatar_url" defaultValue={avatarUrl} type="url" placeholder="https://…" className={field} />
      </label>
      <button disabled={pending} className="press rounded-xl bg-ink px-5 py-2 text-sm font-semibold text-paper disabled:opacity-60">{pending ? "Saving…" : "Save"}</button>
      {state.error && <p className="text-sm font-semibold text-bad">{state.error}</p>}
      {state.ok && <p className="text-sm font-semibold text-good">Saved ✓</p>}
    </form>
  );
}
