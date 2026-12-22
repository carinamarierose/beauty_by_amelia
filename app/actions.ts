"use server";
import { db, init, q, getSettings, type Service } from "@/lib/db";
import { availability } from "@/lib/availability";
import { addMinutes, nowOslo, prettyDate } from "@/lib/time";
import { sendMail } from "@/lib/mail";

export async function getAvailability(from: string, to: string, duration: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return {};
  return availability(from, to, Math.max(5, Math.min(480, Math.round(duration))));
}

export type BookingInput = {
  serviceIds: number[]; date: string; time: string;
  name: string; phone: string; email: string; note: string; website?: string;
};
export type BookingResult = { ok: true; start: string; total: number; minutes: number } | { ok: false; error: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export async function createBooking(input: BookingInput): Promise<BookingResult> {
  await init();
  if (input.website) return { ok: false, error: "Noe gikk galt." }; // honeypot
  const name = input.name.trim().slice(0, 100), phone = input.phone.trim().slice(0, 30);
  const email = input.email.trim().slice(0, 120), note = input.note.trim().slice(0, 600);
  if (!name) return { ok: false, error: "Skriv inn navnet ditt." };
  if (!/^[+\d][\d\s-]{6,}$/.test(phone)) return { ok: false, error: "Skriv inn et gyldig mobilnummer." };
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "E-postadressen ser ikke riktig ut." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !/^\d{2}:\d{2}$/.test(input.time)) return { ok: false, error: "Ugyldig tidspunkt." };

  const ids = [...new Set(input.serviceIds.map(Number).filter(Boolean))].slice(0, 12);
  if (!ids.length) return { ok: false, error: "Velg minst én behandling." };
  const services = await q<Service>(`SELECT * FROM services WHERE active=1 AND id IN (${ids.map(() => "?").join(",")})`, ids);
  if (services.length !== ids.length) return { ok: false, error: "En av behandlingene er ikke lenger tilgjengelig." };
  if (services.every((s) => s.is_product)) return { ok: false, error: "Velg minst én behandling (produkter kan legges til i tillegg)." };

  const minutes = services.reduce((a, s) => a + s.duration, 0);
  const total = services.reduce((a, s) => a + s.price, 0);
  const start = `${input.date} ${input.time}`, end = addMinutes(start, minutes);

  // Sjekk at tiden fortsatt er ledig – og sett inn i samme transaksjon, så to kunder ikke får samme time.
  const free = (await availability(input.date, input.date, minutes))[input.date] ?? [];
  if (!free.includes(input.time)) return { ok: false, error: "Beklager, den tiden ble nettopp tatt. Velg en annen." };

  const tx = await db.transaction("write");
  try {
    const clash = await tx.execute({
      sql: `SELECT (SELECT COUNT(*) FROM bookings WHERE status='confirmed' AND start_at < ? AND end_at > ?)
                 + (SELECT COUNT(*) FROM blocks WHERE start_at < ? AND end_at > ?) AS c`,
      args: [end, start, end, start],
    });
    if (Number(clash.rows[0].c) > 0) { await tx.rollback(); return { ok: false, error: "Beklager, den tiden ble nettopp tatt. Velg en annen." }; }
    await tx.execute({
      sql: `INSERT INTO bookings(start_at,end_at,services,total_price,total_min,name,phone,email,note,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)`,
      args: [start, end, JSON.stringify(services.map((s) => ({ id: s.id, name: s.name, price: s.price }))), total, minutes, name, phone, email, note, nowOslo()],
    });
    await tx.commit();
  } catch (e) { await tx.rollback(); throw e; } finally { tx.close(); }

  const list = services.map((s) => `<li>${esc(s.name)} – ${s.price} kr</li>`).join("");
  const when = `${prettyDate(input.date)} kl. ${input.time}`;
  const s = await getSettings();
  const owner = process.env.OWNER_EMAIL || s.email;
  void sendMail(owner, `Ny booking: ${name}, ${when}`,
    `<p><b>${esc(name)}</b> (${esc(phone)}${email ? ", " + esc(email) : ""}) har booket <b>${when}</b>.</p><ul>${list}</ul><p>Totalt ${total} kr · ${minutes} min</p>${note ? `<p>Melding: ${esc(note)}</p>` : ""}`);
  if (email) void sendMail(email, "Bekreftelse på timen din hos Beauty by Amelia",
    `<p>Hei ${esc(name)}!</p><p>Timen din er bekreftet: <b>${when}</b>.</p><ul>${list}</ul><p>Totalt ${total} kr · ca. ${minutes} min.<br>Adresse: ${esc(s.address || "")}</p><p>Må du avbestille eller endre? Ring eller send melding til Amelia.</p>`);
  return { ok: true, start, total, minutes };
}
