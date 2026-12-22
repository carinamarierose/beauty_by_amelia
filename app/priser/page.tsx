import Link from "next/link";
import { q, type Service } from "@/lib/db";
import { groupBy, slug, kr, mins } from "@/lib/util";

export const dynamic = "force-dynamic";
export const metadata = { title: "Priser – Beauty by Amelia" };

export default async function Priser() {
  const services = await q<Service>("SELECT * FROM services WHERE active=1 ORDER BY sort");
  const cats = groupBy(services, (x) => x.category);
  return (
    <section>
      <div className="narrow">
        <div className="center" style={{ marginBottom: "3rem" }}>
          <span className="eyebrow">Behandlinger</span>
          <h1>Priser</h1>
          <p className="muted">Alle priser er i norske kroner. Tidsangivelsene er omtrentlige.</p>
        </div>
        {cats.map(([cat, list]) => (
          <div className="price-cat" id={slug(cat)} key={cat}>
            <h2>{cat}</h2>
            {list.map((s) => (
              <div className="price-row" key={s.id}>
                <h3>{s.name}{s.is_product ? <span className="tag">Produkt</span> : null}</h3>
                {s.description && <p className="desc">{s.description}</p>}
                <div className="right">
                  <span className="price">{kr(s.price)}</span>
                  {!s.is_product && <span className="dur">ca. {mins(s.duration)}</span>}
                  {!s.is_product && <Link className="book" href={`/book?service=${s.id}`}>Book</Link>}
                </div>
              </div>
            ))}
          </div>
        ))}
        <p className="center"><Link href="/book" className="btn rose">Book time</Link></p>
      </div>
    </section>
  );
}
