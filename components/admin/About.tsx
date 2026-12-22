"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteQual, saveAbout, saveQual, uploadImage, deleteImage, setPortrait } from "@/app/admin/actions";
import { resizeImage } from "./imageUtil";
import type { Img, Qual } from "./AdminApp";

type Form = { id?: number; title: string; place: string; year: string; description: string; image_id: number | null };
const blank: Form = { title: "", place: "", year: "", description: "", image_id: null };

export default function About({ settings, quals, diplomas }: { settings: Record<string, string>; quals: Qual[]; diplomas: Img[] }) {
  const router = useRouter();
  const [text, setText] = useState(settings.about_text || "");
  const [edit, setEdit] = useState<Form | null>(null);
  const [busy, start] = useTransition();
  const [ok, setOk] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const portrait = useRef<HTMLInputElement>(null);
  const flash = (t: string) => { setOk(t); setTimeout(() => setOk(""), 2500); router.refresh(); };

  const onFile = (f?: File) => f && start(async () => {
    const id = await uploadImage("diploma", await resizeImage(f, 1800, 0.86));
    setEdit((e) => e && { ...e, image_id: id });
    if (file.current) file.current.value = "";
  });

  return (
    <>
      {ok && <div className="toast">{ok}</div>}
      <div className="card">
        <h3>Portrettbilde</h3>
        <p className="muted" style={{ fontSize: ".92rem" }}>Bildet av deg øverst på «Om meg».</p>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={settings.about_image_id ? `/api/img/${settings.about_image_id}` : "/amelia.jpg"} alt="" style={{ width: 90, height: 110, objectFit: "cover", objectPosition: "22% 20%", borderRadius: 45 }} />
          <input ref={portrait} type="file" accept="image/*" style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) start(async () => { await setPortrait(await resizeImage(f, 1400, 0.86)); flash("Bildet er byttet"); }); }} />
          <button className="btn small" disabled={busy} onClick={() => portrait.current?.click()}>{busy ? "Laster opp …" : "Bytt bilde"}</button>
        </div>
      </div>

      <div className="card">
        <h3>Tekst på «Om meg»</h3>
        <p className="muted" style={{ fontSize: ".92rem" }}>Fortell hvem du er. Linjeskift beholdes.</p>
        <textarea style={{ minHeight: 200 }} value={text} onChange={(e) => setText(e.target.value)} />
        <p><button className="btn" disabled={busy} onClick={() => start(async () => { await saveAbout(text); flash("Teksten er lagret"); })}>Lagre tekst</button></p>
      </div>

      <div className="card">
        <h3>Utdanning, kurs og diplomer</h3>
        <p className="muted" style={{ fontSize: ".92rem" }}>Legg til alt du har – sertifiseringer, kurs, utdanning. Du kan legge ved bilde av diplomet.</p>
        {!edit && <button className="btn small" onClick={() => setEdit(blank)}>+ Legg til</button>}
        {edit && (
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: "1rem", marginTop: ".5rem" }}>
            <div className="field"><label>Tittel (f.eks. «Autorisert neglteknolog»)</label><input type="text" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></div>
            <div className="row2">
              <div className="field"><label>Skole / kursholder</label><input type="text" value={edit.place} onChange={(e) => setEdit({ ...edit, place: e.target.value })} /></div>
              <div className="field"><label>År</label><input type="text" value={edit.year} onChange={(e) => setEdit({ ...edit, year: e.target.value })} /></div>
            </div>
            <div className="field"><label>Beskrivelse (valgfritt)</label><textarea value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></div>
            <div className="field">
              <label>Bilde av diplom (valgfritt)</label>
              <input ref={file} type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} disabled={busy} />
              {edit.image_id && <div className="thumbs" style={{ marginTop: ".6rem", gridTemplateColumns: "140px" }}><div className="thumb">{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/img/${edit.image_id}`} alt="Diplom" /><button aria-label="Fjern bilde" onClick={() => setEdit({ ...edit, image_id: null })}>✕</button></div></div>}
            </div>
            <button className="btn" disabled={busy || !edit.title.trim()} onClick={() => start(async () => { await saveQual(edit); setEdit(null); flash("Lagret"); })}>Lagre</button>{" "}
            <button className="btn ghost" onClick={() => setEdit(null)}>Avbryt</button>
          </div>
        )}
      </div>

      {quals.map((x) => (
        <div className="qual with-img" key={x.id} style={{ gridTemplateColumns: x.image_id ? "90px 1fr auto" : "1fr auto" }}>
          {x.image_id && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/api/img/${x.image_id}`} alt="" style={{ width: 90 }} />}
          <div><h3 style={{ fontSize: "1.15rem" }}>{x.title}</h3><div className="meta">{[x.place, x.year].filter(Boolean).join(" · ")}</div></div>
          <div style={{ display: "flex", flexDirection: "column", gap: ".4rem" }}>
            <button className="btn ghost small" onClick={() => { setEdit(x); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Rediger</button>
            <button className="btn danger small" disabled={busy} onClick={() => confirm(`Slette «${x.title}»?`) && start(async () => { await deleteQual(x.id); if (x.image_id) await deleteImage(x.image_id); router.refresh(); })}>Slett</button>
          </div>
        </div>
      ))}
    </>
  );
}
