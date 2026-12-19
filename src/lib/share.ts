/** One share message: a line per result, then the URL. */
export function formatShare(lines: string[], url: string): string {
  return `${lines.join("\n")}\n${url}`;
}

export type ShareOutcome = "shared" | "copied" | "failed";

export async function shareText(text: string, linkOnly = false): Promise<ShareOutcome> {
  const isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
  if (isTouch && typeof navigator.share === "function") {
    try {
      await navigator.share(linkOnly ? { url: text } : { text });
      return "shared";
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return "shared"; // user closed the sheet
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    // Old-school fallback
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok ? "copied" : "failed";
    } catch {
      return "failed";
    }
  }
}
