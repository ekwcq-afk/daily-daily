import { Page } from "@/components/Page";

/** Shows instantly while a leaderboard loads, so tabs feel responsive. */
export default function Loading() {
  return (
    <Page>
      <div className="mb-5 h-9 w-48 animate-pulse rounded-lg bg-ink/[0.06]" />
      <div className="mb-4 flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-9 w-28 shrink-0 animate-pulse rounded-full bg-ink/[0.06]" />)}
      </div>
      <div className="mb-4 h-9 animate-pulse rounded-xl bg-ink/[0.05]" />
      <div className="chunky divide-y divide-line">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="h-7 w-7 animate-pulse rounded-full bg-ink/[0.06]" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-ink/[0.06]" />
            <div className="h-4 flex-1 animate-pulse rounded bg-ink/[0.06]" />
          </div>
        ))}
      </div>
    </Page>
  );
}
