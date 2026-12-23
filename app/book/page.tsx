import { q, getSettings, type Service } from "@/lib/db";
import { todayOslo } from "@/lib/time";
import BookingFlow from "@/components/BookingFlow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Book time – Beauty by Amelia" };

export default async function Book({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [services, s, sp] = await Promise.all([
    q<Service>("SELECT * FROM services WHERE active=1 ORDER BY sort"), getSettings(), searchParams,
  ]);
  return (
    <section style={{ paddingBottom: 0 }}>
      <div className="narrow" style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <span className="eyebrow">Bestilling</span>
        <h1>Book time</h1>
      </div>
      <BookingFlow services={services} today={todayOslo()} initial={(sp.service || "").split(",").map(Number).filter(Boolean)} address={s.address} />
    </section>
  );
}
