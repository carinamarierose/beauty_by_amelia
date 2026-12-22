"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveContact, saveHours } from "@/app/admin/actions";
import { parseHours, type Hours } from "@/lib/hours";

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const NAMES = ["Søndag", "Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag"];

export default function Settings({ settings }: { settings: Record<string, string> }) {
  const router = useRouter();
  const [hours, setHours] = useState<Hours>(parseHours(settings));
  const [notice, setNotice] = useState(Number(settings.notice_hours));
  const [maxDays, setMaxDays] = useState(Number(settings.max_days));
  const [step, setStep] = useState(Number(settings.step));
  const [c, setC] = useState({ address: settings.address || "", phone: settings.phone || "", email: settings.email || "" });
  const [busy, start] = useTransition();
  const [ok, setOk] = useState("");
  const done = (t: string) => { setOk(t); setTimeout(() => setOk(""), 2500); router.refresh(); };

  return (
    <>
      {ok && <div className="toast">{ok}</div>}
      <div className="card">
        <h3>Vanlige åpningstider</h3>
        <p className="muted" style={{ fontSize: ".92rem" }}>Har du ikke faste tider? Sett alle dager til <b>Stengt</b>, og åpne tidene du vil ha i <b>Kalender</b> etter hvert. Med faste tider kan kunder booke innenfor dem, og du blokkerer fridager og ferie i Kalender.</p>
        {ORDER.map((d) => {
          const h = hours[String(d)];
          return (
            <div className="hrow" key={d}>
              <label className="switch"><input type="checkbox" checked={!!h} onChange={(e) => setHours({ ...hours, [d]: e.target.checked ? { open: "10:00", close: "18:00" } : null })} /> <b>{NAMES[d]}</b></label>
              {h ? <>
                <input type="time" value={h.open} onChange={(e) => setHours({ ...hours, [d]: { ...h, open: e.target.value } })} />
                <input type="time" value={h.close} onChange={(e) => setHours({ ...hours, [d]: { ...h, close: e.target.value } })} />
              </> : <span className="muted">Stengt</span>}
            </div>
          );
        })}
        <div className="row2" style={{ marginTop: "1rem" }}>
          <div className="field"><label>Tidligst booking (timer før)</label><input type="number" min={0} value={notice} onChange={(e) => setNotice(Number(e.target.value))} /></div>
          <div className="field"><label>Hvor langt frem (dager)</label><input type="number" min={7} value={maxDays} onChange={(e) => setMaxDays(Number(e.target.value))} /></div>
          <div className="field"><label>Tidsintervall mellom starttider</label>
            <select value={step} onChange={(e) => setStep(Number(e.target.value))}><option value={15}>15 min</option><option value={30}>30 min</option><option value={60}>60 min</option></select></div>
        </div>
        <button className="btn" disabled={busy} onClick={() => start(async () => { await saveHours(hours, notice, maxDays, step); done("Åpningstider lagret"); })}>Lagre åpningstider</button>
      </div>

      <div className="card">
        <h3>Kontaktinfo</h3>
        <div className="field"><label>Adresse</label><input type="text" value={c.address} onChange={(e) => setC({ ...c, address: e.target.value })} /></div>
        <div className="row2">
          <div className="field"><label>Telefon</label><input type="tel" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} /></div>
          <div className="field"><label>E-post (får varsel ved ny booking)</label><input type="email" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} /></div>
        </div>
        <button className="btn" disabled={busy} onClick={() => start(async () => { await saveContact(c); done("Kontaktinfo lagret"); })}>Lagre</button>
      </div>
    </>
  );
}
