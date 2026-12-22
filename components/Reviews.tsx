import { SITE, TIMMA_REVIEWS } from "@/lib/site";

export function RatingBadge() {
  return (
    <a className="rating-badge" href={SITE.timmaUrl} target="_blank" rel="noopener">
      <b>{SITE.timma.rating.toFixed(1).replace(".", ",")}</b>
      <span className="stars" aria-label="5 av 5 stjerner">★★★★★</span>
      <span>{SITE.timma.count} omtaler på Timma</span>
    </a>
  );
}

type GReview = { rating: number; text?: { text: string }; authorAttribution?: { displayName: string }; relativePublishTimeDescription?: string };

async function googleData(): Promise<{ rating: number; count: number; reviews: GReview[] } | null> {
  const id = process.env.GOOGLE_PLACE_ID, key = process.env.GOOGLE_PLACES_API_KEY;
  if (!id || !key) return null;
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${id}?languageCode=no`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews" },
      next: { revalidate: 86400 },
    });
    if (!r.ok) return null;
    const j = await r.json();
    return { rating: j.rating, count: j.userRatingCount, reviews: (j.reviews ?? []).filter((x: GReview) => x.rating >= 4 && x.text?.text) };
  } catch { return null; }
}

export default async function Reviews() {
  const g = await googleData();
  const gUrl = process.env.GOOGLE_REVIEW_URL;
  return (
    <>
      <div className="center" style={{ marginBottom: "2.5rem" }}>
        <span className="eyebrow">Fornøyde kunder</span>
        <h2>Det sier de som har vært her</h2>
        <RatingBadge />
        {g && (
          <div style={{ marginTop: ".8rem" }}>
            <span className="rating-badge" style={{ marginTop: 0 }}>
              <b>{g.rating.toFixed(1).replace(".", ",")}</b><span className="stars">★★★★★</span><span>{g.count} omtaler på Google</span>
            </span>
          </div>
        )}
      </div>
      <div className="reviews">
        {(g?.reviews.slice(0, 3) ?? []).map((r, i) => (
          <blockquote className="review" key={"g" + i} style={{ margin: "0 0 1.2rem" }}>
            <span className="stars">{"★".repeat(r.rating)}</span>
            <p>«{r.text!.text}»</p>
            <footer><b>{r.authorAttribution?.displayName}</b> · Google</footer>
          </blockquote>
        ))}
        {TIMMA_REVIEWS.slice(0, g ? 4 : 6).map((r) => (
          <blockquote className="review" key={r.name + r.text.slice(0, 8)} style={{ margin: "0 0 1.2rem" }}>
            <span className="stars">★★★★★</span>
            <p>«{r.text}»</p>
            <footer><b>{r.name}</b> · {r.service} · Timma</footer>
          </blockquote>
        ))}
      </div>
      <p className="center" style={{ marginTop: "1.5rem" }}>
        <a className="btn ghost small" href={SITE.timmaUrl} target="_blank" rel="noopener">Les alle omtaler på Timma</a>
        {gUrl && <> <a className="btn ghost small" href={gUrl} target="_blank" rel="noopener">Skriv en omtale på Google</a></>}
      </p>
    </>
  );
}
