import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/Page";
import { getGame } from "@/games/registry";
import { getGameServer } from "@/lib/puzzles";
import { adminPageAccess } from "../../guard";
import { NoAccess } from "../../NoAccess";
import { deleteItem } from "../../actions";
import { ItemForm } from "./ItemForm";

export const metadata: Metadata = { title: "Edit content", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EditItemPage({ params }: { params: Promise<{ game: string; id: string }> }) {
  const access = await adminPageAccess();
  if (!access.ok) return <NoAccess reason={access.reason} />;
  const { db } = access;
  const { game, id: rawId } = await params;
  const id = decodeURIComponent(rawId);
  const meta = getGame(game);
  const server = getGameServer(game);
  if (!meta || !server) notFound();
  const isNew = id === "new";

  let row: { id: string; data: Record<string, unknown>; active: boolean; sort_order: number } | null = null;
  if (!isNew) {
    const { data } = await db.from("content_items").select("id, data, active, sort_order").eq("game", game).eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data;
  } else {
    const { data: last } = await db.from("content_items").select("sort_order").eq("game", game).order("sort_order", { ascending: false }).limit(1).maybeSingle();
    row = { id: `${game.slice(0, 2)}${Date.now().toString(36)}`, data: {}, active: true, sort_order: (last?.sort_order ?? 0) + 1 };
  }

  return (
    <Page>
      <Link href={`/admin?game=${game}`} className="text-sm font-bold underline">← {meta.name}</Link>
      <h1 className="mb-5 mt-2 font-display text-3xl font-bold">{isNew ? `New ${meta.contentLabel.toLowerCase()}` : `Edit ${meta.contentLabel.toLowerCase()}`}</h1>
      <ItemForm game={game} isNew={isNew} fields={server.fields} row={row} />
      {!isNew && (
        <form action={deleteItem} className="mt-8 border-t border-line pt-4">
          <input type="hidden" name="game" value={game} />
          <input type="hidden" name="id" value={id} />
          <p className="mb-2 text-sm text-muted">Prefer switching it “Off” — past puzzles that used this item will stop loading for late players if you delete it.</p>
          <button className="chunky-sm press bg-bad px-4 py-2 text-sm font-bold text-white">Delete permanently</button>
        </form>
      )}
    </Page>
  );
}
