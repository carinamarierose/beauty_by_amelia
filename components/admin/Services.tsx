"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Service } from "@/lib/db";
import { deleteService, saveService } from "@/app/admin/actions";

type Form = { id?: number; category: string; name: string; description: string; details: string; price: number; duration: number; is_product: boolean; active: boolean };
const blank = (cat = ""): Form => ({ category: cat, name: "", description: "", details: "", price: 0, duration: 60, is_product: false, active: true });

export default function Services({ services }: { services: Service[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<Form | null>(null);
  const [busy, start] = useTransition();
  const cats = [...new Set(services.map((s) => s.category))];
  const save = () => start(async () => { await saveService(edit!); setEdit(null); router.refresh(); });

  return (
    <>
      <p className="muted">Her endrer du priser, tider og tekster. Kunden ser endringene med en gang. «Skjult» fjerner tjenesten fra nettsiden uten å slette den (nyttig for kampanjer).</p>
      <p><button className="btn small" onClick={() => setEdit(blank(cats[0]))}>+ Ny tjeneste</button></p>

      {edit && (
        <div className="card" style={{ borderColor: "var(--rose)" }}>
          <h3>{edit.id ? "Rediger tjeneste" : "Ny tjeneste"}</h3>
          <div className="row2">
            <div className="field"><label>Navn</label><input type="text" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></div>
            <div className="field"><label>Kategori</label><input type="text" list="cats" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></div>
            <div className="field"><label>Pris (kr)</label><input type="number" min={0} value={edit.price} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} /></div>
            <div className="field"><label>Varighet (minutter)</label><input type="number" min={5} step={5} value={edit.duration} onChange={(e) => setEdit({ ...edit, duration: Number(e.target.value) })} /></div>
          </div>
          <div className="field"><label>Kort beskrivelse (vises alltid)</label><textarea style={{ minHeight: 70 }} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></div>
          <div className="field"><label>Utdypende forklaring (vises når kunden åpner behandlingen)</label><textarea style={{ minHeight: 160 }} value={edit.details} onChange={(e) => setEdit({ ...edit, details: e.target.value })} /></div>
          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
            <label className="switch"><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Synlig på nettsiden</label>
            <label className="switch"><input type="checkbox" checked={edit.is_product} onChange={(e) => setEdit({ ...edit, is_product: e.target.checked })} /> Produkt (kan bare bookes sammen med en behandling)</label>
          </div>
          <button className="btn" disabled={busy || !edit.name.trim() || !edit.category.trim()} onClick={save}>{busy ? "Lagrer …" : "Lagre"}</button>{" "}
          <button className="btn ghost" onClick={() => setEdit(null)}>Avbryt</button>
        </div>
      )}

      {cats.map((c) => (
        <div className="card" key={c}>
          <h3>{c}</h3>
          <div style={{ overflowX: "auto" }}><table className="list"><tbody>
            {services.filter((s) => s.category === c).map((s) => (
              <tr key={s.id} style={{ opacity: s.active ? 1 : .5 }}>
                <td>{s.name}{!s.active && <span className="tag">Skjult</span>}{s.is_product ? <span className="tag">Produkt</span> : null}</td>
                <td style={{ whiteSpace: "nowrap" }}>{s.price} kr · {s.duration} min</td>
                <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                  <button className="btn ghost small" onClick={() => setEdit({ ...s, details: s.details || "", is_product: !!s.is_product, active: !!s.active })}>Rediger</button>{" "}
                  <button className="btn danger small" disabled={busy} onClick={() => confirm(`Slette «${s.name}»? Dette kan ikke angres. (Du kan heller skjule den.)`) && start(async () => { await deleteService(s.id); router.refresh(); })}>Slett</button>
                </td>
              </tr>
            ))}
          </tbody></table></div>
        </div>
      ))}
    </>
  );
}
