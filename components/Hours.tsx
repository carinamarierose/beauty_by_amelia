import { parseHours } from "@/lib/db";
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const NAMES = ["Søndag", "Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag"];
export default function Hours({ settings }: { settings: Record<string, string> }) {
  const h = parseHours(settings);
  return (
    <table className="hours"><tbody>
      {ORDER.map((d) => (
        <tr key={d}><td>{NAMES[d]}</td><td>{h[String(d)] ? `${h[String(d)]!.open}–${h[String(d)]!.close}` : "Stengt"}</td></tr>
      ))}
    </tbody></table>
  );
}
