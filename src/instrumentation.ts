/** Prints the full server error (message + stack) to the Vercel logs, which otherwise only show a digest. */
export async function register() {}

export function onRequestError(err: unknown, request: { path: string; method: string }, context: { routePath?: string; routeType?: string }) {
  const e = err as Error & { digest?: string };
  console.error(
    `[server error] ${request.method} ${request.path} (${context.routeType ?? "?"} ${context.routePath ?? ""}) digest=${e?.digest ?? "-"}\n` +
      `${e?.name ?? "Error"}: ${e?.message ?? String(err)}\n${(e?.stack ?? "").split("\n").slice(1, 8).join("\n")}`,
  );
}
