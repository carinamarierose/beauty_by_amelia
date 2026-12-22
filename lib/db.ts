import { createClient, type InArgs } from "@libsql/client";
import { SEED_SERVICES, SEED_QUALS } from "./seed";
import { DETAILS } from "./details";
import { DEFAULT_HOURS, parseHours, type Hours } from "./hours";
export { DEFAULT_HOURS, parseHours };
export type { Hours };

export const db = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});


const DEFAULT_SETTINGS: Record<string, string> = {
  hours: JSON.stringify(DEFAULT_HOURS),
  step: "30",
  notice_hours: "12",
  max_days: "90",
  address: "Skedsmogata 59, Lillestrøm",
  phone: "",
  email: "",
  about_text:
    "Hei, jeg heter Amelia! Hos meg skreddersys timen til akkurat deg. Kom inn, sett deg ned – vil du ha en kopp kaffe eller te?\n\nJeg brenner for detaljer, god service og et resultat du blir glad i.",
};

let ready: Promise<void> | null = null;
export function init(): Promise<void> {
  ready ??= (async () => {
    await db.batch([
      `CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL, name TEXT NOT NULL,
        description TEXT DEFAULT '', price INTEGER NOT NULL, duration INTEGER NOT NULL,
        is_product INTEGER DEFAULT 0, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS blocks (
        id INTEGER PRIMARY KEY AUTOINCREMENT, start_at TEXT NOT NULL, end_at TEXT NOT NULL, note TEXT DEFAULT '')`,
      `CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT, start_at TEXT NOT NULL, end_at TEXT NOT NULL,
        services TEXT NOT NULL, total_price INTEGER NOT NULL, total_min INTEGER NOT NULL,
        name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT DEFAULT '', note TEXT DEFAULT '',
        status TEXT DEFAULT 'confirmed', created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS qualifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, place TEXT DEFAULT '',
        year TEXT DEFAULT '', description TEXT DEFAULT '', image_id INTEGER, sort INTEGER DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS images (
        id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, mime TEXT NOT NULL,
        data TEXT NOT NULL, caption TEXT DEFAULT '', sort INTEGER DEFAULT 0, created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS openings (
        id INTEGER PRIMARY KEY AUTOINCREMENT, start_at TEXT NOT NULL, end_at TEXT NOT NULL)`,
      `CREATE INDEX IF NOT EXISTS idx_bookings_start ON bookings(start_at)`,
      `CREATE INDEX IF NOT EXISTS idx_blocks_start ON blocks(start_at)`,
    ]);
    try { await db.execute("ALTER TABLE images ADD COLUMN category TEXT DEFAULT ''"); } catch { /* finnes fra før */ }
    let newDetailsCol = false;
    try { await db.execute("ALTER TABLE services ADD COLUMN details TEXT DEFAULT ''"); newDetailsCol = true; } catch { /* finnes fra før */ }
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
      await db.execute({ sql: "INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)", args: [k, v] });
    }
    const n = Number((await db.execute("SELECT COUNT(*) c FROM services")).rows[0].c);
    if (n === 0) {
      let i = 0;
      await db.batch(SEED_SERVICES.map((s) => ({
        sql: "INSERT INTO services(category,name,description,price,duration,is_product,sort) VALUES(?,?,?,?,?,?,?)",
        args: [s.category, s.name, s.description, s.price, s.duration, s.product ? 1 : 0, i++],
      })));
    }
    if (newDetailsCol) {
      // Første gang kolonnen finnes: fyll inn standardforklaringene (overskriver aldri senere endringer)
      await db.batch(Object.entries(DETAILS).map(([name, d]) => ({
        sql: "UPDATE services SET details=? WHERE name=? AND (details IS NULL OR details='')", args: [d, name],
      })));
    }
    const nq = Number((await db.execute("SELECT COUNT(*) c FROM qualifications")).rows[0].c);
    if (nq === 0 && SEED_QUALS.length) {
      let i = 0;
      await db.batch(SEED_QUALS.map((q) => ({
        sql: "INSERT INTO qualifications(title,place,year,description,sort) VALUES(?,?,?,?,?)",
        args: [q.title, q.place, q.year, q.description, i++],
      })));
    }
  })();
  return ready;
}

export async function q<T = Record<string, any>>(sql: string, args: InArgs = []): Promise<T[]> {
  await init();
  const r = await db.execute({ sql, args });
  return r.rows.map((row) => ({ ...row })) as T[];
}
export async function run(sql: string, args: InArgs = []) {
  await init();
  return db.execute({ sql, args });
}

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await q<{ key: string; value: string }>("SELECT key, value FROM settings");
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
export async function setSetting(key: string, value: string) {
  await run("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [key, value]);
}

export type Service = {
  id: number; category: string; name: string; description: string; price: number;
  duration: number; is_product: number; active: number; sort: number; details: string;
};
