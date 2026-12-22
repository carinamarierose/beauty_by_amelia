// All tider lagres som lokal norsk tid: dato "YYYY-MM-DD", tid "HH:mm", samlet "YYYY-MM-DD HH:mm".
export const TZ = "Europe/Oslo";

export function nowOslo(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(new Date()).replace(",", "");
}
export const todayOslo = () => nowOslo().slice(0, 10);

export const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const fromMin = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

function utc(d: string) { const [y, m, dd] = d.split("-").map(Number); return new Date(Date.UTC(y, m - 1, dd)); }
export function addDays(d: string, n: number): string {
  const x = utc(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10);
}
export const weekday = (d: string) => utc(d).getUTCDay(); // 0 = søndag
export const diffDays = (a: string, b: string) => Math.round((utc(b).getTime() - utc(a).getTime()) / 86400000);

/** "2026-12-22 14:30" + 90 min => "2026-12-22 16:00" */
export function addMinutes(dt: string, mins: number): string {
  const [d, t] = dt.split(" ");
  let total = toMin(t) + mins; let day = d;
  while (total >= 1440) { total -= 1440; day = addDays(day, 1); }
  return `${day} ${fromMin(total)}`;
}

const DAGER = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];
const MND = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
export const dagNavn = (d: string) => DAGER[weekday(d)];
export const mndNavn = (m: number) => MND[m]; // 0-indeksert
export function prettyDate(d: string) {
  const [, m, dd] = d.split("-").map(Number);
  return `${dagNavn(d)} ${dd}. ${MND[m - 1]}`;
}
