export const slug = (s: string) =>
  s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const kr = (n: number) => `${n.toLocaleString("nb-NO")} kr`;
export const mins = (n: number) => (n >= 60 ? `${Math.floor(n / 60)} t${n % 60 ? ` ${n % 60} min` : ""}` : `${n} min`);
export function groupBy<T>(rows: T[], key: (r: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const r of rows) { const k = key(r); (m.get(k) ?? m.set(k, []).get(k)!).push(r); }
  return [...m.entries()];
}
