"use client";
import { useCallback, useEffect, useState, useTransition } from "react";
import { addBlock, addOpening, blockDay, cancelBooking, getDay, removeBlock, removeOpenings, upcoming, type DayData, type BookingRow, type BlockRow, type OpeningRow } from "@/app/admin/actions";
import { addDays, addMinutes, fromMin, prettyDate, toMin } from "@/lib/time";

export default function Calendar({ today }: { today: string }) {
  const [date, setDate] = useState(today);
  const [data, setData] = useState<DayData | null>(null);
  const [up, setUp] = useState<{ bookings: BookingRow[]; blocks: BlockRow[]; openings: OpeningRow[] } | null>(null);
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState("");
  const [opn, setOpn] = useState({ date: today, from: "10:00", to: "16:00" });
  const [per, setPer] = useState({ from: today, fromT: "00:00", to: today, toT: "23:59", note: "" });

  const load = useCallback(() => { getDay(date).then(setData); upcoming().then(setUp); }, [date]);
  useEffect(() => { load(); }, [load]);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(""), 2500); };
  const act = (fn: () => Promise<unknown>, ok?: string) => start(async () => { try { await fn(); load(); if (ok) flash(ok); } catch (e: any) { flash(e.message || "Noe gikk galt"); } });

  const rows: number[] = [];
  if (data) {
    const step = data.step;
    const a = data.hours ? toMin(data.hours.open) : 9 * 60, b = data.hours ? toMin(data.hours.close) : 18 * 60;
    let lo = a, hi = b;
    for (const x of [...data.bookings, ...data.blocks, ...data.openings]) {
      if (x.start_at.slice(0, 10) === date) lo = Math.min(lo, toMin(x.start_at.slice(11)));
      if (x.end_at.slice(0, 10) === date) hi = Math.max(hi, toMin(x.end_at.slice(11)));
    }
    lo = Math.floor(lo / step) * step;
    for (let t = lo; t < hi; t += step) rows.push(t);
  }
  const inHours = (t: number) => !!data?.hours && t >= toMin(data.hours.open) && t < toMin(data.hours.close);
  // Sammenhengende åpne tider per dato, til oversikten
  const groups: { ids: number[]; start: string; end: string }[] = [];
  for (const o of up?.openings ?? []) {
    const g = groups[groups.length - 1];
    if (g && g.end >= o.start_at) { g.ids.push(o.id); if (o.end_at > g.end) g.end = o.end_at; }
    else groups.push({ ids: [o.id], start: o.start_at, end: o.end_at });
  }

  return (
    <>
      {msg && <div className="toast">{msg}</div>}
      <div className="datebar">
        <button className="btn ghost small" onClick={() => setDate(addDays(date, -1))} aria-label="Forrige dag">‹</button>
        <div className="title">{prettyDate(date)}</div>
        <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Velg dato" />
        <button className="btn ghost small" onClick={() => setDate(today)}>I dag</button>
        <button className="btn ghost small" onClick={() => setDate(addDays(date, 1))} aria-label="Neste dag">›</button>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", marginBottom: ".8rem" }}>
          <p className="muted" style={{ margin: 0, fontSize: ".92rem" }}>Trykk på et <b>stengt</b> felt for å åpne tiden for booking. Trykk på et <b>åpent</b> felt for å blokkere det, og på et blokkert felt for å åpne det igjen.</p>
          <button className="btn danger small" disabled={busy} onClick={() => confirm(`Blokkere hele ${prettyDate(date)}?`) && act(() => blockDay(date), "Dagen er blokkert")}>Blokker hele dagen</button>
        </div>
        {!data && <p className="muted">Laster …</p>}
        {data && !data.hours && <p className="muted"><i>Ingen faste åpningstider denne dagen. Trykk på tiden du vil åpne for booking.</i></p>}
        {data && rows.map((t) => {
          const start = `${date} ${fromMin(t)}`, end = addMinutes(start, data.step);
          const bk = data.bookings.find((x) => x.start_at < end && x.end_at > start);
          const bl = data.blocks.find((x) => x.start_at < end && x.end_at > start);
          const firstRow = bk && (bk.start_at >= start || t === rows[0]);
          return (
            <div className="dayrow" key={t}>
              <div className="t">{fromMin(t)}</div>
              <div className="c">
                {bk ? (
                  firstRow ? (
                    <div className="bk">
                      <b>{bk.name}</b> · <a href={`tel:${bk.phone}`}>{bk.phone}</a> · {bk.start_at.slice(11)}–{bk.end_at.slice(11)} · {bk.total_price} kr<br />
                      {(JSON.parse(bk.services) as { name: string }[]).map((s) => s.name).join(", ")}
                      {bk.note && <><br /><i>«{bk.note}»</i></>}
                      <div style={{ marginTop: ".4rem" }}>
                        <button className="btn danger small" disabled={busy} onClick={() => confirm(`Avlyse timen til ${bk.name}?`) && act(() => cancelBooking(bk.id), "Timen er avlyst")}>Avlys time</button>
                      </div>
                    </div>
                  ) : <div className="bk cont" />
                ) : bl ? (
                  <button className="slotbtn blocked" disabled={busy}
                    onClick={() => {
                      const long = toMin(bl.end_at.slice(11) || "0") - toMin(bl.start_at.slice(11)) > data.step || bl.start_at.slice(0, 10) !== bl.end_at.slice(0, 10);
                      if (!long || confirm(`Åpne hele blokkeringen (${bl.start_at.slice(11)}–${bl.end_at.slice(11)})?`)) act(() => removeBlock(bl.id), "Åpnet igjen");
                    }}>🚫 Blokkert{bl.note ? ` – ${bl.note}` : ""}</button>
                ) : inHours(t) || data.openings.some((o) => o.start_at < end && o.end_at > start) ? (
                  <button className="slotbtn" disabled={busy} onClick={() => act(() => addBlock(start, end), "Blokkert")}>Åpen – trykk for å blokkere</button>
                ) : (
                  <button className="slotbtn out" disabled={busy} onClick={() => act(() => addOpening(start, end), "Åpnet")}>Stengt – trykk for å åpne</button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>Åpne tid for booking</h3>
        <p className="muted" style={{ fontSize: ".92rem" }}>Kunder kan bare booke tider du har åpnet (eller som ligger innenfor faste åpningstider, hvis du har satt noen).</p>
        <div className="row2">
          <div className="field"><label>Dato</label><input type="date" value={opn.date} onChange={(e) => setOpn({ ...opn, date: e.target.value })} /></div>
          <div />
          <div className="field"><label>Fra kl.</label><input type="time" value={opn.from} onChange={(e) => setOpn({ ...opn, from: e.target.value })} /></div>
          <div className="field"><label>Til kl.</label><input type="time" value={opn.to} onChange={(e) => setOpn({ ...opn, to: e.target.value })} /></div>
        </div>
        <button className="btn" disabled={busy} onClick={() => act(async () => { await addOpening(`${opn.date} ${opn.from}`, `${opn.date} ${opn.to}`); setDate(opn.date); }, "Tiden er åpnet")}>Åpne tiden</button>
        {groups.length > 0 && (
          <table className="list" style={{ marginTop: "1.2rem" }}><tbody>
            {groups.map((g) => (
              <tr key={g.ids[0]}>
                <td>{prettyDate(g.start.slice(0, 10))} · {g.start.slice(11)}–{g.end.slice(11)}</td>
                <td style={{ textAlign: "right" }}><button className="btn ghost small" disabled={busy} onClick={() => act(() => removeOpenings(g.ids), "Tiden er stengt")}>Steng</button></td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>

      <div className="card">
        <h3>Blokker en periode (ferie, kurs, fri …)</h3>
        <div className="row2">
          <div className="field"><label>Fra dato</label><input type="date" value={per.from} onChange={(e) => setPer({ ...per, from: e.target.value, to: e.target.value > per.to ? e.target.value : per.to })} /></div>
          <div className="field"><label>Fra kl.</label><input type="time" value={per.fromT} onChange={(e) => setPer({ ...per, fromT: e.target.value })} /></div>
          <div className="field"><label>Til dato</label><input type="date" value={per.to} min={per.from} onChange={(e) => setPer({ ...per, to: e.target.value })} /></div>
          <div className="field"><label>Til kl.</label><input type="time" value={per.toT} onChange={(e) => setPer({ ...per, toT: e.target.value })} /></div>
        </div>
        <div className="field"><label>Notat (vises bare for deg)</label><input type="text" value={per.note} placeholder="F.eks. Juleferie" onChange={(e) => setPer({ ...per, note: e.target.value })} /></div>
        <button className="btn" disabled={busy} onClick={() => act(async () => {
          const end = per.toT === "23:59" ? `${addDays(per.to, 1)} 00:00` : `${per.to} ${per.toT}`;
          await addBlock(`${per.from} ${per.fromT}`, end, per.note);
        }, "Perioden er blokkert")}>Blokker perioden</button>
        <p className="muted" style={{ fontSize: ".85rem", margin: ".8rem 0 0" }}>Tips: 00:00 til 23:59 blokkerer hele dagene. Eksisterende bookinger påvirkes ikke – avlys dem selv i kalenderen.</p>
      </div>

      {up && (
        <>
          <div className="card">
            <h3>Kommende bookinger ({up.bookings.length})</h3>
            {up.bookings.length === 0 ? <p className="muted">Ingen bookinger ennå.</p> : (
              <div style={{ overflowX: "auto" }}><table className="list"><thead><tr><th>Når</th><th>Kunde</th><th>Behandling</th><th></th></tr></thead><tbody>
                {up.bookings.map((b) => (
                  <tr key={b.id}>
                    <td style={{ whiteSpace: "nowrap" }}><a href="#" onClick={(e) => { e.preventDefault(); setDate(b.start_at.slice(0, 10)); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{prettyDate(b.start_at.slice(0, 10))}</a><br />{b.start_at.slice(11)}–{b.end_at.slice(11)}</td>
                    <td>{b.name}<br /><a href={`tel:${b.phone}`}>{b.phone}</a></td>
                    <td>{(JSON.parse(b.services) as { name: string }[]).map((s) => s.name).join(", ")}{b.note && <><br /><i className="muted">«{b.note}»</i></>}</td>
                    <td><button className="btn danger small" disabled={busy} onClick={() => confirm(`Avlyse timen til ${b.name}?`) && act(() => cancelBooking(b.id), "Timen er avlyst")}>Avlys</button></td>
                  </tr>
                ))}
              </tbody></table></div>
            )}
          </div>
          {up.blocks.length > 0 && (
            <div className="card">
              <h3>Kommende blokkeringer</h3>
              <table className="list"><tbody>
                {up.blocks.map((b) => (
                  <tr key={b.id}>
                    <td>{prettyDate(b.start_at.slice(0, 10))} {b.start_at.slice(11)} → {prettyDate(b.end_at.slice(0, 10))} {b.end_at.slice(11)}{b.note && <> · <i>{b.note}</i></>}</td>
                    <td style={{ textAlign: "right" }}><button className="btn ghost small" disabled={busy} onClick={() => act(() => removeBlock(b.id), "Åpnet igjen")}>Åpne</button></td>
                  </tr>
                ))}
              </tbody></table>
            </div>
          )}
        </>
      )}
    </>
  );
}
