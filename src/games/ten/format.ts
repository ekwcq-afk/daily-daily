/** 10070 → "10.07" */
export const secs = (ms: number) => (Math.round(ms / 10) / 100).toFixed(2);
/** +70 → "+0.07s", -30 → "−0.03s", 0 → "±0.00s" */
export function signedOff(offMs: number) {
  const r = Math.round(offMs / 10) / 100;
  if (r === 0) return "±0.00s";
  return `${r > 0 ? "+" : "−"}${Math.abs(r).toFixed(2)}s`;
}
