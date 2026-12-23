import Link from "next/link";
import { q, type Service } from "@/lib/db";
import { groupBy, slug, kr, mins } from "@/lib/util";

export const dynamic = "force-dynamic";
export const metadata = { title: "Priser – Beauty by Amelia" };

function Row({ s }: { s: Service }) {
  const head = (
    <>
      <h3>{s.name}{s.is_product ? <span className="tag">Produkt</span> : null}</h3>
      {s.description && <p className="desc">{s.description}</p>}
      <div className="right">
        <span className="price">{kr(s.price)}</span>
        {!s.is_product && <span className="dur">ca. {mins(s.duration)}</span>}
      </div>
    </>
  );
  const book = !s.is_product && <Link className="btn small rose" href={`/book?service=${s.id}`}>Book denne</Link>;
  if (!s.details) {
    return (
      <div className="price-row">
        {head}
        {book && <div style={{ gridColumn: 1 }}>{book}</div>}
      </div>
    );
  }
  return (
    <details className="price-item">
      <summary className="price-row">
        {head}
        <span className="more-hint">Mer om behandlingen</span>
      </summary>
      <div className="more">
        <p className="pre">{s.details}</p>
        {book}
      </div>
    </details>
  );
}

export default async function Priser() {
  const services = await q<Service>("SELECT * FROM services WHERE active=1 ORDER BY sort");
  const cats = groupBy(services, (x) => x.category);
  return (
    <section>
      <div className="narrow">
        <div className="center" style={{ marginBottom: "3rem" }}>
          <span className="eyebrow">Behandlinger</span>
          <h1>Priser</h1>
          <p className="muted">Trykk på en behandling for å lese mer. Alle priser er i norske kroner, og tidene er omtrentlige.</p>
          <p><Link href="/finn-behandling" className="btn ghost small">Usikker på hva du skal velge? Svar på noen spørsmål</Link></p>
        </div>
        {cats.map(([cat, list]) => (
          <div className="price-cat" id={slug(cat)} key={cat}>
            <h2>{cat}</h2>
            {list.map((s) => <Row key={s.id} s={s} />)}
          </div>
        ))}
        <p className="center"><Link href="/book" className="btn rose">Book time</Link></p>
      </div>
    </section>
  );
}
