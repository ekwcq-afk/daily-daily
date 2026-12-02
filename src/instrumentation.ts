/**
 * Server errors that cross the RSC boundary are redacted before this runs, so
 * message and stack are often the generic production text. `cause` is the
 * original error when the runtime kept it.
 */
export async function register() {}

export function onRequestError(err: unknown, request: { path: string; method: string }, context: { routePath?: string; routeType?: string }) {
  const e = err as Error & { digest?: string; cause?: unknown };
  const cause = e?.cause instanceof Error ? e.cause : undefined;
  console.error(
    `[server error] ${request.method} ${request.path} (${context.routeType ?? "?"} ${context.routePath ?? ""}) digest=${e?.digest ?? "-"}\n` +
      `${e?.name ?? "Error"}: ${e?.message ?? String(err)}\n${(e?.stack ?? "").split("\n").slice(1, 8).join("\n")}` +
      (cause ? `\ncause ${cause.name}: ${cause.message}\n${(cause.stack ?? "").split("\n").slice(1, 8).join("\n")}` : ""),
  );
}
