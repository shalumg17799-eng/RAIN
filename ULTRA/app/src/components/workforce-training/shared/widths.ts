/** The width style for a 0–100 fill; one place, so every bar draws it the same way. */
export function pctWidth(pct: number): { width: string } {
  return { width: `${Math.max(0, Math.min(100, pct))}%` };
}
