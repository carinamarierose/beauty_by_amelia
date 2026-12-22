"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { passwordOk, startSession, endSession, requireAdmin } from "@/lib/auth";
import { q, run, setSetting, getSettings, parseHours, type Hours } from "@/lib/db";
import { addDays, nowOslo, weekday } from "@/lib/time";

export async function login(_: unknown, fd: FormData) {
  await new Promise((r) => setTimeout(r, 600));
  if (!passwordOk(String(fd.get("password") || ""))) return { error: "Feil passord." };
  await startSession();
  redirect("/admin");
}
export async function logout() { await endSession(); redirect("/admin"); }

const refresh = () => { revalidatePath("/", "layout"); };

/* ---------- Kalender ---------- */
export type BookingRow = { id: number; start_at: string; end_at: string; services: string; name: string; phone: string; email: string; note: string; total_price: number; status: string };
export type BlockRow = { id: number; start_at: string; end_at: string; note: string };
export type OpeningRow = { id: number; start_at: string; end_at: string };
export type DayData = {
  hours: { open: string; close: string } | null; step: number;
  bookings: BookingRow[]; blocks: BlockRow[]; openings: OpeningRow[];
};
export async function getDay(date: string): Promise<DayData> {
  await requireAdmin();
  const s = await getSettings();
  const lo = `${date} 00:00`, hi = `${addDays(date, 1)} 00:00`;
  return {
    hours: parseHours(s)[String(weekday(date))] ?? null,
    step: Number(s.step) || 30,
    bookings: await q<BookingRow>("SELECT * FROM bookings WHERE status='confirmed' AND start_at < ? AND end_at > ? ORDER BY start_at", [hi, lo]),
    blocks: await q<BlockRow>("SELECT * FROM blocks WHERE start_at < ? AND end_at > ? ORDER BY start_at", [hi, lo]),
    openings: await q<OpeningRow>("SELECT * FROM openings WHERE start_at < ? AND end_at > ? ORDER BY start_at", [hi, lo]),
  };
}
export async function addBlock(startAt: string, endAt: string, note = "") {
  await requireAdmin();
  if (!(startAt < endAt)) throw new Error("Sluttid må være etter starttid");
  await run("INSERT INTO blocks(start_at,end_at,note) VALUES(?,?,?)", [startAt, endAt, note.slice(0, 200)]);
}
export async function addOpening(startAt: string, endAt: string) {
  await requireAdmin();
  if (!(startAt < endAt)) throw new Error("Sluttid må være etter starttid");
  await run("INSERT INTO openings(start_at,end_at) VALUES(?,?)", [startAt, endAt]);
}
export async function removeOpenings(ids: number[]) {
  await requireAdmin();
  for (const id of ids) await run("DELETE FROM openings WHERE id=?", [id]);
}
export async function blockDay(date: string) { await addBlock(`${date} 00:00`, `${addDays(date, 1)} 00:00`, "Stengt"); }
export async function removeBlock(id: number) { await requireAdmin(); await run("DELETE FROM blocks WHERE id=?", [id]); }
export async function cancelBooking(id: number) { await requireAdmin(); await run("UPDATE bookings SET status='cancelled' WHERE id=?", [id]); }
export async function upcoming() {
  await requireAdmin();
  const now = nowOslo();
  return {
    bookings: await q<BookingRow>("SELECT * FROM bookings WHERE status='confirmed' AND end_at > ? ORDER BY start_at LIMIT 100", [now]),
    openings: await q<OpeningRow>("SELECT * FROM openings WHERE end_at > ? ORDER BY start_at LIMIT 400", [now]),
    blocks: await q<BlockRow>("SELECT * FROM blocks WHERE end_at > ? AND (julianday(end_at) - julianday(start_at)) > 0.2 ORDER BY start_at LIMIT 100", [now]),
  };
}

/* ---------- Tjenester ---------- */
export async function saveService(f: { id?: number; category: string; name: string; description: string; details: string; price: number; duration: number; is_product: boolean; active: boolean }) {
  await requireAdmin();
  const a = [f.category.trim(), f.name.trim(), f.description.trim(), f.details.trim(), Math.max(0, Math.round(f.price)), Math.max(5, Math.round(f.duration)), f.is_product ? 1 : 0, f.active ? 1 : 0];
  if (f.id) await run("UPDATE services SET category=?,name=?,description=?,details=?,price=?,duration=?,is_product=?,active=? WHERE id=?", [...a, f.id]);
  else {
    const m = await q<{ m: number }>("SELECT COALESCE(MAX(sort),0)+1 m FROM services");
    await run("INSERT INTO services(category,name,description,details,price,duration,is_product,active,sort) VALUES(?,?,?,?,?,?,?,?,?)", [...a, m[0].m]);
  }
  refresh();
}
export async function deleteService(id: number) { await requireAdmin(); await run("DELETE FROM services WHERE id=?", [id]); refresh(); }

/* ---------- Innstillinger ---------- */
export async function saveHours(hours: Hours, notice: number, maxDays: number, step: number) {
  await requireAdmin();
  await setSetting("hours", JSON.stringify(hours));
  await setSetting("notice_hours", String(Math.max(0, notice)));
  await setSetting("max_days", String(Math.max(7, maxDays)));
  await setSetting("step", String([15, 30, 60].includes(step) ? step : 30));
  refresh();
}
export async function saveContact(f: { address: string; phone: string; email: string }) {
  await requireAdmin();
  for (const [k, v] of Object.entries(f)) await setSetting(k, v.trim());
  refresh();
}

/* ---------- Om meg og diplomer ---------- */
export async function saveAbout(text: string) { await requireAdmin(); await setSetting("about_text", text); refresh(); }
export async function saveQual(f: { id?: number; title: string; place: string; year: string; description: string; image_id?: number | null }) {
  await requireAdmin();
  const a = [f.title.trim(), f.place.trim(), f.year.trim(), f.description.trim(), f.image_id ?? null];
  if (f.id) await run("UPDATE qualifications SET title=?,place=?,year=?,description=?,image_id=? WHERE id=?", [...a, f.id]);
  else {
    const m = await q<{ m: number }>("SELECT COALESCE(MAX(sort),0)+1 m FROM qualifications");
    await run("INSERT INTO qualifications(title,place,year,description,image_id,sort) VALUES(?,?,?,?,?,?)", [...a, m[0].m]);
  }
  refresh();
}
export async function deleteQual(id: number) { await requireAdmin(); await run("DELETE FROM qualifications WHERE id=?", [id]); refresh(); }

/* ---------- Bilder ---------- */
export async function uploadImage(kind: "gallery" | "diploma" | "portrait", dataUrl: string, caption = "", category = ""): Promise<number> {
  await requireAdmin();
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw new Error("Ugyldig bilde");
  if (m[2].length > 4_000_000) throw new Error("Bildet er for stort");
  const mx = await q<{ m: number }>("SELECT COALESCE(MAX(sort),0)+1 m FROM images");
  const r = await run("INSERT INTO images(kind,mime,data,caption,category,sort,created_at) VALUES(?,?,?,?,?,?,?)", [kind, m[1], m[2], caption.slice(0, 200), category.slice(0, 60), mx[0].m, nowOslo()]);
  refresh();
  return Number(r.lastInsertRowid);
}
export async function deleteImage(id: number) {
  await requireAdmin();
  await run("UPDATE qualifications SET image_id=NULL WHERE image_id=?", [id]);
  await run("DELETE FROM images WHERE id=?", [id]);
  refresh();
}
export async function setPortrait(dataUrl: string) {
  await requireAdmin();
  const old = (await getSettings()).about_image_id;
  const id = await uploadImage("portrait", dataUrl);
  await setSetting("about_image_id", String(id));
  if (old) await run("DELETE FROM images WHERE id=?", [Number(old)]);
  refresh();
}
export async function saveCaption(id: number, caption: string) { await requireAdmin(); await run("UPDATE images SET caption=? WHERE id=?", [caption.slice(0, 200), id]); refresh(); }
export async function setImageCategory(id: number, category: string) { await requireAdmin(); await run("UPDATE images SET category=? WHERE id=?", [category.slice(0, 60), id]); refresh(); }
export async function listImages(kind: "gallery" | "diploma") {
  await requireAdmin();
  return q<{ id: number; caption: string }>("SELECT id, caption FROM images WHERE kind=? ORDER BY sort DESC", [kind]);
}
