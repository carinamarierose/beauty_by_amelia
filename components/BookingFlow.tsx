"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { Service } from "@/lib/db";
import { createBooking, getAvailability } from "@/app/actions";
import { mndNavn, prettyDate, weekday } from "@/lib/time";
import { groupBy, kr, mins } from "@/lib/util";

const HINTS: Record<string, string> = {
  negler: "F.eks. ønsket form, lengde, farge eller design, og om du har gel eller lakk på fra før",
  oye: "F.eks. ønsket resultat, og om du har allergier, sensitive øyne eller har tatt behandlingen før",
  fot: "F.eks. hard hud, sprekker eller sensitive føtter, eller om du har gelelakk på tærne fra før",
  voks: "F.eks. om du har sensitiv hud eller bruker retinol eller syrer, og om du har voksa før",
  hud: "F.eks. hudtype, allergier eller ting du ønsker å fokusere på",
  generell: "F.eks. ønsker til behandlingene, allergier eller noe annet Amelia bør vite",
};
function hintFor(chosen: Service[]): string {
  const types = new Set<string>();
  for (const s of chosen.filter((x) => !x.is_product)) {
    const c = s.category.toLowerCase(), n = s.name.toLowerCase();
    if (/negler|hender/.test(c)) types.add("negler");
    else if (/vipper|bryn|farge/.test(c)) types.add("oye");
    else if (/fot/.test(c)) types.add("fot");
    else if (/voks/.test(c)) types.add("voks");
    else if (/hud/.test(c)) types.add("hud");
    else if (/vippe|bryn/.test(n)) types.add("oye");
    else if (/topp til tå/.test(n)) { types.add("negler"); types.add("fot"); }
    else types.add("generell");
  }
  return types.size === 1 ? HINTS[[...types][0]] : HINTS.generell;
}
const pad = (n: number) => String(n).padStart(2, "0");
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

export default function BookingFlow({ services, today, initial, address }: { services: Service[]; today: string; initial: number[]; address: string }) {
  const [step, setStep] = useState(1);
  const [sel, setSel] = useState<number[]>(initial.filter((id) => services.some((s) => s.id === id && !s.is_product)));
  const [ym, setYm] = useState<[number, number]>([Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1]);
  const [avail, setAvail] = useState<Record<string, string[]> | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", note: "", website: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ start: string; total: number; minutes: number } | null>(null);
  const [pending, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);

  const chosen = services.filter((s) => sel.includes(s.id));
  const total = chosen.reduce((a, s) => a + s.price, 0);
  const minutes = chosen.reduce((a, s) => a + s.duration, 0);
  const hasTreatment = chosen.some((s) => !s.is_product);
  const groups = useMemo(() => groupBy(services, (s) => s.category), [services]);

  useEffect(() => { top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [step]);

  useEffect(() => {
    if (step !== 2 || !minutes) return;
    let dead = false;
    setAvail(null);
    const [y, m] = ym;
    getAvailability(`${y}-${pad(m + 1)}-01`, `${y}-${pad(m + 1)}-${pad(lastDay(y, m))}`, minutes).then((r) => !dead && setAvail(r));
    return () => { dead = true; };
  }, [step, ym, minutes]);

  const toggle = (id: number) => { setSel((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id])); setDate(null); setTime(null); };

  const submit = () => {
    setError("");
    start(async () => {
      const r = await createBooking({ serviceIds: sel, date: date!, time: time!, ...form });
      if (r.ok) { setDone(r); window.scrollTo({ top: 0, behavior: "smooth" }); }
      else { setError(r.error); if (/tiden/i.test(r.error)) { setTime(null); setStep(2); setYm([...ym]); } }
    });
  };

  if (done) {
    return (
      <div className="narrow" style={{ paddingBottom: "4rem" }}>
        <div className="done-card">
          <div className="tick">✓</div>
          <h2>Timen din er booket!</h2>
          <p style={{ fontSize: "1.15rem" }}><b>{prettyDate(done.start.slice(0, 10))} kl. {done.start.slice(11)}</b></p>
          <p className="muted">{chosen.map((s) => s.name).join(", ")}<br />Totalt {kr(done.total)} · ca. {mins(done.minutes)}</p>
          <p>Vi sees på {address}!{form.email && <><br />En bekreftelse er sendt til {form.email}.</>}</p>
          <p className="muted" style={{ fontSize: ".9rem" }}>Må du endre eller avbestille, ta kontakt med Amelia.</p>
          <a href="/" className="btn ghost">Til forsiden</a>
        </div>
      </div>
    );
  }

  const [y, m] = ym;
  const firstDow = (weekday(`${y}-${pad(m + 1)}-01`) + 6) % 7;
  const nDays = lastDay(y, m);
  const canPrev = !(y === Number(today.slice(0, 4)) && m === Number(today.slice(5, 7)) - 1);
  const goMonth = (d: number) => { const t = new Date(Date.UTC(y, m + d, 1)); setYm([t.getUTCFullYear(), t.getUTCMonth()]); };

  return (
    <div ref={top} style={{ scrollMarginTop: 80 }}>
      <div className="steps">
        {["Behandling", "Dag og tid", "Dine opplysninger"].map((l, i) => (
          <div key={l} className={`step ${step === i + 1 ? "on" : ""} ${step > i + 1 ? "done" : ""}`}><i>{step > i + 1 ? "✓" : i + 1}</i>{l}</div>
        ))}
      </div>

      {step === 1 && (
        <>
          <div className="narrow">
            <p className="center muted" style={{ marginBottom: "1.5rem" }}>Velg en eller flere behandlinger. Tiden regnes ut automatisk.</p>
            {groups.map(([cat, list]) => {
              const n = list.filter((s) => sel.includes(s.id)).length;
              const open = n > 0 || (!sel.length && groups[0][0] === cat);
              return (
                <details className="acc" key={cat} open={open}>
                  <summary><span>{cat}{n > 0 && <span className="badge">{n}</span>}</span></summary>
                  {list.map((s) => (
                    <div key={s.id} className={`svc ${sel.includes(s.id) ? "sel" : ""}`} onClick={() => toggle(s.id)} role="checkbox" aria-checked={sel.includes(s.id)} tabIndex={0}
                      onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), toggle(s.id))}>
                      <div className="chk">{sel.includes(s.id) && "✓"}</div>
                      <div><b>{s.name}</b>{s.description && <small>{s.description.length > 140 ? s.description.slice(0, 137) + "…" : s.description}</small>}</div>
                      <div className="pr">{kr(s.price)}{!s.is_product && <small>{mins(s.duration)}</small>}</div>
                    </div>
                  ))}
                </details>
              );
            })}
          </div>
          <div className="cart">
            <div className="wrap">
              <div>{sel.length ? <><strong>{kr(total)}</strong> <span className="muted">· ca. {mins(minutes)} · {sel.length} valgt</span></> : <span className="muted">Ingenting valgt ennå</span>}</div>
              <button className="btn rose" disabled={!hasTreatment} onClick={() => setStep(2)}>Velg tid →</button>
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <div className="narrow" style={{ paddingBottom: "4rem" }}>
          <button className="btn ghost small" onClick={() => setStep(1)} style={{ marginBottom: "1rem" }}>← Endre behandling</button>
          <div className="summary"><b>{kr(total)}</b> · ca. {mins(minutes)}<br /><span className="muted">{chosen.map((s) => s.name).join(" · ")}</span></div>
          <div className="cal">
            <div className="cal-head">
              <button aria-label="Forrige måned" disabled={!canPrev} onClick={() => goMonth(-1)}>‹</button>
              <h3>{mndNavn(m)} {y}</h3>
              <button aria-label="Neste måned" onClick={() => goMonth(1)}>›</button>
            </div>
            <div className="cal-grid">
              {["Ma", "Ti", "On", "To", "Fr", "Lø", "Sø"].map((d) => <div className="dow" key={d}>{d}</div>)}
              {Array.from({ length: firstDow }).map((_, i) => <div key={"e" + i} />)}
              {Array.from({ length: nDays }).map((_, i) => {
                const d = `${y}-${pad(m + 1)}-${pad(i + 1)}`;
                const has = !!avail?.[d]?.length;
                return (
                  <button key={d} className={`day ${has ? "has" : ""} ${date === d ? "sel" : ""} ${d === today ? "today" : ""}`} disabled={!has}
                    aria-label={has ? `${prettyDate(d)}, ledige timer` : `${prettyDate(d)}, ingen ledige timer`}
                    onClick={() => { setDate(d); setTime(null); }}>{i + 1}</button>
                );
              })}
            </div>
            {avail === null && <p className="muted center" style={{ margin: ".8rem 0 0" }}>Henter ledige tider …</p>}
            {avail && !Object.values(avail).some((v) => v.length) && <p className="muted center" style={{ margin: ".8rem 0 0" }}>Ingen åpne tider denne måneden. Prøv neste måned, eller ta kontakt med Amelia.</p>}
          </div>
          {date && avail?.[date] && (
            <>
              <h3 className="cap">{prettyDate(date)}</h3>
              <div className="slots">
                {avail[date].map((t) => <button key={t} className={`slot ${time === t ? "sel" : ""}`} onClick={() => setTime(t)}>{t}</button>)}
              </div>
            </>
          )}
          <div className="center" style={{ marginTop: "2rem" }}>
            <button className="btn rose" disabled={!date || !time} onClick={() => setStep(3)}>Fortsett →</button>
          </div>
        </div>
      )}

      {step === 3 && date && time && (
        <div className="narrow" style={{ paddingBottom: "4rem" }}>
          <button className="btn ghost small" onClick={() => setStep(2)} style={{ marginBottom: "1rem" }}>← Endre tid</button>
          <div className="summary">
            <b className="cap" style={{ display: "inline-block" }}>{prettyDate(date)} kl. {time}</b>
            <ul>{chosen.map((s) => <li key={s.id}>{s.name} – {kr(s.price)}</li>)}</ul>
            <p style={{ margin: ".6rem 0 0" }}><b>Totalt {kr(total)}</b> · ca. {mins(minutes)} · betaling i salongen</p>
          </div>
          {error && <div className="error">{error}</div>}
          <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <div className="field"><label htmlFor="n">Navn</label><input id="n" type="text" required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="row2">
              <div className="field"><label htmlFor="p">Mobil</label><input id="p" type="tel" required autoComplete="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="field"><label htmlFor="e">E-post (for bekreftelse)</label><input id="e" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <div className="field"><label htmlFor="m">Melding til Amelia (valgfritt)</label><textarea id="m" placeholder={hintFor(chosen)} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            <button className="btn rose" disabled={pending} style={{ width: "100%" }}>{pending ? "Booker …" : "Bekreft booking"}</button>
          </form>
        </div>
      )}
    </div>
  );
}
