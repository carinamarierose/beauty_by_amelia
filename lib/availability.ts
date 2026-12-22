import { q, getSettings, parseHours } from "./db";
import { addDays, addMinutes, diffDays, fromMin, nowOslo, todayOslo, toMin, weekday } from "./time";

type Win = [number, number];
/** Slår sammen vinduer som overlapper eller henger sammen, så en lang behandling kan gå over to åpne blokker. */
function merge(w: Win[]): Win[] {
  const s = [...w].sort((a, b) => a[0] - b[0]);
  const out: Win[] = [];
  for (const x of s) {
    const l = out[out.length - 1];
    if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else out.push([x[0], x[1]]);
  }
  return out;
}

/**
 * Ledige starttidspunkt per dato for en behandling på `duration` minutter.
 * Åpen tid = faste åpningstider (hvis noen) + tider Amelia har åpnet for enkeltdatoer.
 */
export async function availability(from: string, to: string, duration: number): Promise<Record<string, string[]>> {
  const s = await getSettings();
  const hours = parseHours(s);
  const step = Math.max(5, Number(s.step) || 30);
  const notice = Number(s.notice_hours) || 0;
  const maxDays = Number(s.max_days) || 90;
  const today = todayOslo();
  const earliest = addMinutes(nowOslo(), notice * 60);

  const lo = `${from} 00:00`, hi = `${addDays(to, 1)} 00:00`;
  const busy = [
    ...(await q<{ start_at: string; end_at: string }>(
      "SELECT start_at, end_at FROM bookings WHERE status='confirmed' AND start_at < ? AND end_at > ?", [hi, lo])),
    ...(await q<{ start_at: string; end_at: string }>(
      "SELECT start_at, end_at FROM blocks WHERE start_at < ? AND end_at > ?", [hi, lo])),
  ];
  const openings = await q<{ start_at: string; end_at: string }>(
    "SELECT start_at, end_at FROM openings WHERE start_at < ? AND end_at > ?", [hi, lo]);

  const out: Record<string, string[]> = {};
  for (let d = from, n = 0; d <= to && n < 70; d = addDays(d, 1), n++) {
    if (d < today || diffDays(today, d) > maxDays) { out[d] = []; continue; }
    const wins: Win[] = [];
    const h = hours[String(weekday(d))];
    if (h) wins.push([toMin(h.open), toMin(h.close)]);
    const dayStart = `${d} 00:00`, dayEnd = `${addDays(d, 1)} 00:00`;
    for (const o of openings) {
      if (o.start_at >= dayEnd || o.end_at <= dayStart) continue;
      const a = o.start_at < dayStart ? 0 : toMin(o.start_at.slice(11));
      const b = o.end_at >= dayEnd ? 1440 : toMin(o.end_at.slice(11));
      wins.push([a, b]);
    }
    const slots: string[] = [];
    for (const [ws, we] of merge(wins)) {
      for (let t = ws; t + duration <= we; t += step) {
        const start = `${d} ${fromMin(t)}`;
        const end = addMinutes(start, duration);
        if (start < earliest) continue;
        if (busy.some((b) => b.start_at < end && b.end_at > start)) continue;
        slots.push(fromMin(t));
      }
    }
    out[d] = [...new Set(slots)].sort();
  }
  return out;
}
