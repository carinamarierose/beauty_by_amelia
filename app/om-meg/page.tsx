import Link from "next/link";
import { q, getSettings } from "@/lib/db";
import { RatingBadge } from "@/components/Reviews";

export const dynamic = "force-dynamic";
export const metadata = { title: "Om meg – Beauty by Amelia" };

type Qual = { id: number; title: string; place: string; year: string; description: string; image_id: number | null };

export default async function OmMeg() {
  const [s, quals] = await Promise.all([getSettings(), q<Qual>("SELECT * FROM qualifications ORDER BY sort")]);
  return (
    <section>
      <div className="narrow">
        <div className="center" style={{ marginBottom: "2.5rem" }}>
          <span className="eyebrow">Om meg</span>
          <h1>Hei, jeg er <span className="script" style={{ fontSize: "1.3em" }}>Amelia</span></h1>
        </div>
        <div className="about-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="portrait" src={s.about_image_id ? `/api/img/${s.about_image_id}` : "/amelia.jpg"} alt="Amelia" width={440} height={540} />
          <p className="pre" style={{ fontSize: "1.12rem" }}>{s.about_text}</p>
        </div>
        <div className="center"><RatingBadge /></div>

        {quals.length > 0 && (
          <div style={{ marginTop: "4rem" }}>
            <div className="divider">✦</div>
            <h2 className="center">Utdanning og kvalifikasjoner</h2>
            <p className="center muted" style={{ marginBottom: "2rem" }}>Trykk på et diplom for å se det i full størrelse.</p>
            {quals.map((x) => (
              <div className={`qual ${x.image_id ? "with-img" : ""}`} key={x.id}>
                {x.image_id && (
                  <a href={`/api/img/${x.image_id}`} target="_blank" rel="noopener">{/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/img/${x.image_id}`} alt={`Diplom: ${x.title}`} loading="lazy" /></a>
                )}
                <div>
                  <h3>{x.title}</h3>
                  {(x.place || x.year) && <div className="meta">{[x.place, x.year].filter(Boolean).join(" · ")}</div>}
                  {x.description && <p className="pre" style={{ margin: 0 }}>{x.description}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="center" style={{ marginTop: "3rem" }}><Link href="/book" className="btn rose">Book time hos meg</Link></p>
      </div>
    </section>
  );
}
