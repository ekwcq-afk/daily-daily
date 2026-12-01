"use client";
import { useActionState } from "react";
import { createLeague } from "./actions";

export function CreateLeague() {
  const [state, action, pending] = useActionState(createLeague, {});
  return (
    <form action={action} className="chunky space-y-3 p-5">
      <h2 className="font-display text-lg font-extrabold">Start a league</h2>
      <p className="text-sm text-muted">Get a private invite link to share with friends, coworkers or the group chat.</p>
      <div className="flex gap-2">
        <input name="name" required minLength={2} maxLength={40} placeholder="e.g. The Office Degens" className="chunky-sm min-w-0 flex-1 bg-card px-3 py-2 outline-none focus:ring-4 focus:ring-close" />
        <button disabled={pending} className="chunky-sm press bg-ink px-4 font-bold text-paper disabled:opacity-60">{pending ? "…" : "Create"}</button>
      </div>
      {state.error && <p className="text-sm font-semibold text-bad">{state.error}</p>}
    </form>
  );
}
