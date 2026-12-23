import { q, type Service } from "@/lib/db";
import Veiviser from "@/components/Veiviser";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hva skal jeg bestille? – Beauty by Amelia" };

export default async function FinnBehandling() {
  const services = await q<Service>("SELECT * FROM services WHERE active=1 ORDER BY sort");
  return (
    <section>
      <div className="narrow">
        <div className="center" style={{ marginBottom: "2rem" }}>
          <span className="eyebrow">Finn behandling</span>
          <h1>Hva skal jeg bestille?</h1>
          <p className="muted">Svar på noen korte spørsmål, så finner vi behandlingen som passer deg.</p>
        </div>
        <Veiviser services={services} />
      </div>
    </section>
  );
}
