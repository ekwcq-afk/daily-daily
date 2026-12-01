"use client";
import { useActionState } from "react";
import type { ContentField } from "@/games/types";
import { saveItem } from "../../actions";

interface Props {
  game: string;
  isNew: boolean;
  fields: ContentField[];
  row: { id: string; data: Record<string, unknown>; active: boolean; sort_order: number };
}

const input = "chunky-sm mt-1 w-full bg-card px-3 py-2 font-normal outline-none focus:ring-4 focus:ring-close";

export function ItemForm({ game, isNew, fields, row }: Props) {
  const [state, action, pending] = useActionState(saveItem, {});
  return (
    <form action={action} className="chunky space-y-4 p-5">
      <input type="hidden" name="_game" value={game} />
      <input type="hidden" name="_new" value={isNew ? "1" : "0"} />
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-bold">
          ID
          <input name="_id" defaultValue={row.id} readOnly={!isNew} className={`${input} ${isNew ? "" : "opacity-60"}`} />
        </label>
        <label className="block text-sm font-bold">
          Rotation order
          <input name="_sort_order" type="number" defaultValue={row.sort_order} className={input} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm font-bold">
        <input name="_active" type="checkbox" defaultChecked={row.active} className="h-5 w-5" /> Active (eligible for future puzzles)
      </label>

      {fields.map((f) => {
        const v = row.data[f.name];
        return (
          <label key={f.name} className="block text-sm font-bold">
            {f.type === "boolean" ? (
              <span className="flex items-center gap-2">
                <input name={f.name} type="checkbox" defaultChecked={Boolean(v)} className="h-5 w-5" /> {f.label}
              </span>
            ) : (
              <>
                {f.label}
                {f.required && <span className="text-bad"> *</span>}
                {f.type === "textarea" || f.type === "list" ? (
                  <textarea
                    name={f.name}
                    rows={f.type === "list" ? 4 : 3}
                    defaultValue={Array.isArray(v) ? v.join("\n") : String(v ?? "")}
                    className={input}
                  />
                ) : (
                  <input name={f.name} type={f.type === "number" ? "number" : f.type === "url" ? "text" : "text"} step="any" defaultValue={v == null ? "" : String(v)} className={input} />
                )}
              </>
            )}
            {f.help && <span className="mt-1 block text-xs font-normal text-muted">{f.help}</span>}
          </label>
        );
      })}

      {state.error && <p className="rounded-lg border-2 border-bad px-3 py-2 text-sm font-semibold text-bad">{state.error}</p>}
      <button disabled={pending} className="chunky-sm press bg-ink px-6 py-2.5 font-bold text-paper disabled:opacity-60">
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
