import Link from "next/link";
import { q, getSettings, type Service } from "@/lib/db";
import { groupBy, slug, kr } from "@/lib/util";
import { SITE } from "@/lib/site";
import Reviews, { RatingBadge } from "@/components/Reviews";
import Hours from "@/components/Hours";
import GalleryGrid from "@/components/GalleryGrid";
import { getGallery } from "@/lib/gallery";

export const dynamic = "force-dynamic";

const BLURB: Record<string, string> = {
  "Hender og negler": "Gelenegler, gelelakk og IBX – skreddersydd til deg",
  "Vipper og bryn": "Koreansk vippeløft og brynlaminering",
  "Farge og forming": "Henna, farge og forming av bryn og vipper",
  "Fotbehandling": "Spa pedikyr og fotpleie",
  "Voksing": "Skånsom hårfjerning for alle hudtyper",
  "Hudpleie": "Babor ansiktsbehandling",
};

export default async function Home() {
  const [services, gallery, s] = await Promise.all([
    q<Service>("SELECT * FROM services WHERE active=1 AND is_product=0 ORDER BY sort"),
    getGallery(),
    getSettings(),
  ]);
  // Utvalg til forsiden: egne opplastinger først, så bilder merket "featured", ellers de første enkeltbildene
  const singles = gallery.filter((g) => g.src);
  const picks = [...singles.filter((g) => g.key.startsWith("db")), ...singles.filter((g) => g.featured)];
  const images = [...new Map([...picks, ...singles].map((g) => [g.key, g])).values()].slice(0, 8);
  const campaign = services.filter((x) => /kampanje/i.test(x.category));
  const cats = groupBy(services.filter((x) => !/kampanje/i.test(x.category)), (x) => x.category);

  return (
    <>
      <section className="hero">
        <div className="blob b1" /><div className="blob b2" />
        <div className="wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-logo" src="/logo.png" alt="Beauty by Amelia – manikyr, pedikyr, bryn og vippebehandlinger, kroppsvoks" width={1080} height={1080} />
          <p className="lead">Timen skreddersys til deg. Kom inn, sett deg ned – vil du ha en kopp kaffe eller te?</p>
          <div className="cta">
            <Link href="/book" className="btn rose">Book time</Link>
            <Link href="/priser" className="btn ghost">Se priser</Link>
            <Link href="/finn-behandling" className="btn ghost">Hva skal jeg bestille?</Link>
          </div>
          <RatingBadge />
        </div>
      </section>

      {campaign.length > 0 && (
        <section style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="card" style={{ background: "linear-gradient(135deg, var(--blush), var(--lav))", textAlign: "center", padding: "2rem 1.5rem" }}>
              <span className="eyebrow">Kampanje</span>
              <h2 style={{ marginBottom: ".8rem" }}>{campaign[0].category.replace(/^Kampanje /i, "Kampanje · ")}</h2>
              <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "1.2rem" }}>
                {campaign.map((c) => (
                  <Link key={c.id} href={`/book?service=${c.id}`} style={{ textDecoration: "none" }}>
                    <div className="script" style={{ fontSize: "1.9rem" }}>{c.name}</div>
                    <div className="price">{kr(c.price)}</div>
                  </Link>
                ))}
              </div>
              <Link href="/book" className="btn small">Book kampanjen</Link>
            </div>
          </div>
        </section>
      )}

      <section className="soft">
        <div className="wrap">
          <div className="center" style={{ marginBottom: "2.5rem" }}>
            <span className="eyebrow">Behandlinger</span>
            <h2>Hva kan jeg hjelpe deg med?</h2>
          </div>
          <div className="grid cats">
            {cats.map(([name, list]) => (
              <Link key={name} href={`/priser#${slug(name)}`} className="cat">
                <h3>{name}</h3>
                <span>{BLURB[name] ?? `${list.length} behandlinger`}</span>
                <em>fra {kr(Math.min(...list.map((x) => x.price)))} →</em>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="center" style={{ marginBottom: "2.5rem" }}>
            <span className="eyebrow">Galleri</span>
            <h2>Et lite innblikk</h2>
          </div>
          {images.length ? (
            <GalleryGrid items={images} />
          ) : (
            <div className="empty">Bildene kommer snart! Følg meg på Instagram i mellomtiden.</div>
          )}
          <p className="center" style={{ marginTop: "1.6rem" }}>
            <Link href="/galleri" className="btn ghost small">Se mer</Link>{" "}
            <a href={SITE.instagramUrl} target="_blank" rel="noopener" className="btn ghost small">Instagram</a>
          </p>
        </div>
      </section>

      <section className="lavender"><div className="wrap"><Reviews /></div></section>

      <section>
        <div className="wrap">
          <div className="center" style={{ marginBottom: "2.5rem" }}>
            <span className="eyebrow">Besøk meg</span>
            <h2>Finn frem</h2>
          </div>
          <div className="visit">
            <div>
              <h3>Adresse</h3>
              <p>{s.address}</p>
              <p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`} target="_blank" rel="noopener">Åpne i kart →</a>
              </p>
              <Link href="/book" className="btn rose" style={{ marginTop: ".5rem" }}>Book time</Link>
            </div>
            <div>
              <h3>Åpningstider</h3>
              <Hours settings={s} />
              <p className="muted" style={{ fontSize: ".85rem", marginTop: ".8rem" }}>Ledige tider ser du når du booker.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
