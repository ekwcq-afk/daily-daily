import { Page } from "@/components/Page";

/** Shown on /admin when the signed-in account can't use it, with what to fix. */
export function NoAccess({ reason }: { reason: string }) {
  return (
    <Page>
      <div className="chunky space-y-2 p-6">
        <h1 className="font-display text-2xl font-semibold">Admin isn&apos;t available</h1>
        <p className="text-muted">{reason}</p>
      </div>
    </Page>
  );
}
