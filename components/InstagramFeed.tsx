import { SITE } from "@/lib/site";

type Post = { id: string; permalink: string; mediaType?: string; mediaUrl?: string; thumbnailUrl?: string; caption?: string; sizes?: Record<string, { mediaUrl?: string }> };

/** Henter siste innlegg fra Behold (behold.so), som er koblet til Amelias Instagram. Viser ingenting hvis BEHOLD_FEED_URL mangler eller feeden feiler. */
async function getPosts(): Promise<Post[]> {
  const url = process.env.BEHOLD_FEED_URL;
  if (!url || !/^https:\/\/feeds\.behold\.so\/[\w-]+$/.test(url)) return [];
  try {
    const r = await fetch(url, { next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const j = await r.json();
    const list: Post[] = Array.isArray(j) ? j : j.posts ?? [];
    return list.filter((p) => p.permalink && imgOf(p)).slice(0, 12);
  } catch { return []; }
}
const imgOf = (p: Post) => p.sizes?.medium?.mediaUrl || p.sizes?.large?.mediaUrl || (p.mediaType === "VIDEO" ? p.thumbnailUrl : p.mediaUrl) || p.thumbnailUrl;

export default async function InstagramFeed() {
  const posts = await getPosts();
  if (!posts.length) return null;
  return (
    <div style={{ marginTop: "4rem" }}>
      <div className="center" style={{ marginBottom: "2rem" }}>
        <span className="eyebrow">Instagram</span>
        <h2>Nytt fra Instagram</h2>
        <a href={SITE.instagramUrl} target="_blank" rel="noopener" className="btn ghost small">Følg {SITE.instagramHandle}</a>
      </div>
      <div className="insta">
        {posts.map((p) => (
          <a key={p.id} href={p.permalink} target="_blank" rel="noopener" aria-label={p.caption?.slice(0, 80) || "Se innlegget på Instagram"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgOf(p)} alt={p.caption?.slice(0, 120) || "Innlegg fra Instagram"} loading="lazy" />
            {p.mediaType === "VIDEO" && <span className="play" aria-hidden>▶</span>}
          </a>
        ))}
      </div>
    </div>
  );
}
