"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteImage, saveCaption, setImageCategory, uploadImage } from "@/app/admin/actions";
import { resizeImage } from "./imageUtil";
import type { Img } from "./AdminApp";

export default function Images({ gallery, cats }: { gallery: Img[]; cats: string[] }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState("");
  const [cat, setCat] = useState("");

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    start(async () => {
      let n = 0;
      for (const f of Array.from(files)) {
        try { setMsg(`Laster opp ${++n} av ${files.length} …`); await uploadImage("gallery", await resizeImage(f), "", cat); }
        catch { setMsg("Noe gikk galt med et av bildene."); }
      }
      setMsg(""); if (ref.current) ref.current.value = ""; router.refresh();
    });
  };

  const Select = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} style={{ padding: ".45rem .6rem", fontSize: ".85rem" }}>
      <option value="">Ingen kategori</option>
      {cats.map((c) => <option key={c} value={c}>{c}</option>)}
    </select>
  );

  return (
    <>
      <div className="card">
        <h3>Galleri</h3>
        <p className="muted">Bildene vises på forsiden og i galleriet, de nyeste først. Velg hvilken behandling bildene gjelder, så kan kundene filtrere på det. Bildene skaleres ned automatisk.</p>
        <div className="field" style={{ maxWidth: 320 }}><label>Behandling for nye bilder</label><Select value={cat} onChange={setCat} /></div>
        <input ref={ref} type="file" accept="image/*" multiple onChange={(e) => onFiles(e.target.files)} style={{ display: "none" }} />
        <button className="btn" disabled={busy} onClick={() => ref.current?.click()}>{busy ? msg || "Laster opp …" : "+ Legg til bilder"}</button>
      </div>
      {gallery.length === 0 ? <div className="empty">Ingen bilder ennå.</div> : (
        <div className="thumbs">
          {gallery.map((g) => (
            <div className="thumb" key={g.id}>{/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/img/${g.id}`} alt={g.caption} />
              <button aria-label="Slett bilde" onClick={() => confirm("Slette dette bildet?") && start(async () => { await deleteImage(g.id); router.refresh(); })}>✕</button>
              <select defaultValue={g.category || ""} onChange={(e) => start(async () => { await setImageCategory(g.id, e.target.value); router.refresh(); })}
                style={{ borderRadius: 0, border: 0, borderTop: "1px solid var(--line)", padding: ".45rem .6rem", fontSize: ".82rem" }}>
                <option value="">Ingen kategori</option>
                {cats.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="text" defaultValue={g.caption} placeholder="Bildetekst (valgfritt)" onBlur={(e) => e.target.value !== g.caption && saveCaption(g.id, e.target.value)} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
