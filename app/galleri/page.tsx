import { q } from "@/lib/db";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Galleri – Beauty by Amelia" };

export default async function Galleri() {
  const images = await q<{ id: number; caption: string }>("SELECT id, caption FROM images WHERE kind='gallery' ORDER BY sort DESC");
  return (
    <section>
      <div className="wrap">
        <div className="center" style={{ marginBottom: "2.5rem" }}>
          <span className="eyebrow">Galleri</span>
          <h1>Arbeider</h1>
          <p className="muted">Flere bilder finner du på <a href={SITE.instagramUrl} target="_blank" rel="noopener">Instagram</a>.</p>
        </div>
        {images.length ? (
          <div className="gallery">
            {images.map((im) => (
              <figure key={im.id}>{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/img/${im.id}`} alt={im.caption || "Arbeid fra Beauty by Amelia"} loading="lazy" />
                {im.caption && <figcaption>{im.caption}</figcaption>}
              </figure>
            ))}
          </div>
        ) : <div className="empty">Bildene kommer snart!</div>}
      </div>
    </section>
  );
}
