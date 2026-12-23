import Link from "next/link";
import { SITE } from "@/lib/site";
import { getGallery, categoriesOf } from "@/lib/gallery";
import GalleryGrid from "@/components/GalleryGrid";
import InstagramFeed from "@/components/InstagramFeed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Galleri – Beauty by Amelia" };
const PAGE = 24;

export default async function Galleri({ searchParams }: { searchParams: Promise<{ type?: string; n?: string }> }) {
  const { type, n } = await searchParams;
  const all = await getGallery();
  const cats = categoriesOf(all);
  const active = type && cats.includes(type) ? type : "";
  const list = active ? all.filter((i) => i.category === active) : all;
  const limit = Math.max(PAGE, Math.min(500, Number(n) || PAGE));
  const shown = list.slice(0, limit);
  const qs = (extra: Record<string, string>) => "?" + new URLSearchParams({ ...(active ? { type: active } : {}), ...extra }).toString();
  return (
    <section>
      <div className="wrap">
        <div className="center" style={{ marginBottom: "2rem" }}>
          <span className="eyebrow">Galleri</span>
          <h1>Arbeider</h1>
          <p className="muted">Se flere bilder på <a href={SITE.instagramUrl} target="_blank" rel="noopener">Instagram</a>.</p>
        </div>
        {cats.length > 0 && (
          <div className="chips">
            <Link href="/galleri" className={`chip ${!active ? "on" : ""}`}>Alle</Link>
            {cats.map((c) => <Link key={c} href={`/galleri?type=${encodeURIComponent(c)}`} className={`chip ${active === c ? "on" : ""}`}>{c}</Link>)}
          </div>
        )}
        {shown.length ? <GalleryGrid items={shown} /> : !process.env.BEHOLD_FEED_URL ? <div className="empty">Bildene kommer snart!</div> : null}
        {list.length > shown.length && (
          <p className="center" style={{ marginTop: "2rem" }}>
            <Link href={`/galleri${qs({ n: String(limit + PAGE) })}`} scroll={false} className="btn ghost">Vis flere ({list.length - shown.length} igjen)</Link>
          </p>
        )}
        <InstagramFeed />
      </div>
    </section>
  );
}
