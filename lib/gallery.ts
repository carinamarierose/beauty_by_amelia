import data from "./gallery.json";
import { q } from "./db";

type Img = { file: string; w: number; h: number };
export type GalleryItem = {
  key: string; category: string; caption: string; featured?: boolean;
  src?: Img;                          // enkeltbilde
  before?: Img; after?: Img;          // før/etter
};
type Row = { id: number; caption: string; category: string };

/** Ferdig sorterte bilder (public/galleri + lib/gallery.json) + bilder Amelia har lastet opp selv i admin. Hennes egne kommer først. */
export async function getGallery(): Promise<GalleryItem[]> {
  const rows = await q<Row>("SELECT id, caption, category FROM images WHERE kind='gallery' ORDER BY sort DESC");
  const own: GalleryItem[] = rows.map((r) => ({
    key: `db${r.id}`, category: r.category || "", caption: r.caption || "",
    src: { file: `/api/img/${r.id}`, w: 1200, h: 1500 },
  }));
  return [...own, ...(data as GalleryItem[])];
}
export const categoriesOf = (items: GalleryItem[]) => [...new Set(items.map((i) => i.category).filter(Boolean))];
