import type { GalleryItem } from "@/lib/gallery";

function Pic({ img, alt, label }: { img: { file: string; w: number; h: number }; alt: string; label?: string }) {
  return (
    <a href={img.file} target="_blank" rel="noopener" className="gpic" aria-label={`Åpne bildet: ${alt}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img.file} alt={alt} width={img.w} height={img.h} loading="lazy" />
      {label && <span className="gtag">{label}</span>}
    </a>
  );
}

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  return (
    <div className="ggrid">
      {items.map((it) => it.before && it.after ? (
        <figure key={it.key} className="gcell pair">
          <div className="pair-imgs">
            <Pic img={it.before} alt={`Før: ${it.caption}`} label="Før" />
            <Pic img={it.after} alt={`Etter: ${it.caption}`} label="Etter" />
          </div>
          {it.caption && <figcaption>{it.caption}</figcaption>}
        </figure>
      ) : it.src ? (
        <figure key={it.key} className="gcell">
          <Pic img={it.src} alt={it.caption || it.category || "Arbeid fra Beauty by Amelia"} />
          {it.caption && <figcaption>{it.caption}</figcaption>}
        </figure>
      ) : null)}
    </div>
  );
}
