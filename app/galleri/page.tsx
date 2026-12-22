import Link from "next/link";
import { q } from "@/lib/db";
import { SITE } from "@/lib/site";
import InstagramFeed from "@/components/InstagramFeed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Galleri – Beauty by Amelia" };

export default async function Galleri({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const all = await q<{ id: number; caption: string; category: string }>("SELECT id, caption, category FROM images WHERE kind='gallery' ORDER BY sort DESC");
  const cats = [...new Set(all.map((i) => i.category).filter(Boolean))];
  const active = type && cats.includes(type) ? type : "";
  const images = active ? all.filter((i) => i.category === active) : all;
  return (
    <section>
      <div className="wrap">
        <div className="center" style={{ marginBottom: "2rem" }}>
          <span className="eyebrow">Galleri</span>
          <h1>Arbeider</h1>
          <p className="muted">Flere bilder finner du på <a href={SITE.instagramUrl} target="_blank" rel="noopener">Instagram</a>.</p>
        </div>
        {cats.length > 0 && (
          <div className="chips">
            <Link href="/galleri" className={`chip ${!active ? "on" : ""}`}>Alle</Link>
            {cats.map((c) => <Link key={c} href={`/galleri?type=${encodeURIComponent(c)}`} className={`chip ${active === c ? "on" : ""}`}>{c}</Link>)}
          </div>
        )}
        {images.length ? (
          <div className="gallery">
            {images.map((im) => (
              <figure key={im.id}>{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/img/${im.id}`} alt={im.caption || im.category || "Arbeid fra Beauty by Amelia"} loading="lazy" />
                {im.caption && <figcaption>{im.caption}</figcaption>}
              </figure>
            ))}
          </div>
        ) : !process.env.BEHOLD_FEED_URL ? <div className="empty">Bildene kommer snart!</div> : null}
        <InstagramFeed />
      </div>
    </section>
  );
}
