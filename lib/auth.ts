import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "amelia_admin";
const secret = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "dev-secret";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");

export function passwordOk(input: string): boolean {
  const real = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== "production" ? "amelia" : "");
  if (!real) return false;
  const a = Buffer.from(input), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function startSession() {
  const exp = String(Date.now() + 1000 * 60 * 60 * 24 * 30);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}
export async function endSession() { (await cookies()).delete(COOKIE); }
export async function isAdmin(): Promise<boolean> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return false;
  const [exp, sig] = c.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return sig.length === good.length && timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}
export async function requireAdmin() { if (!(await isAdmin())) throw new Error("Ikke innlogget"); }
