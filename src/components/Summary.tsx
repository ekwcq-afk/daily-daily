/**
 * Renders a result summary like "3/5 🟩🟨🟥" or "2/5 ✅✅❌" with the emoji
 * squares drawn as small, even, rounded tiles. The share text keeps the emoji.
 */
const TILE: Record<string, string> = {
  "🟩": "bg-good",
  "✅": "bg-good",
  "🟨": "bg-close",
  "🟥": "bg-bad",
  "❌": "bg-bad",
  "⬜": "bg-ink/15",
};

export function Summary({ text, size = "md", className = "" }: { text: string; size?: "sm" | "md"; className?: string }) {
  const parts: (string | { tile: string })[] = [];
  for (const ch of Array.from(text)) {
    if (TILE[ch]) parts.push({ tile: TILE[ch] });
    else if (typeof parts[parts.length - 1] === "string") parts[parts.length - 1] += ch;
    else parts.push(ch);
  }
  const tile = size === "sm" ? "h-2.5 w-2.5 rounded-[3px]" : "h-4 w-4 rounded-[5px]";
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1 gap-y-1 ${className}`}>
      {parts.map((p, i) =>
        typeof p === "string" ? (
          <span key={i} className="whitespace-pre">{p.replace(/\s+$/, " ").replace(/^\s+/, " ")}</span>
        ) : (
          <span key={i} aria-hidden className={`inline-block ${tile} ${p.tile}`} />
        ),
      )}
    </span>
  );
}
