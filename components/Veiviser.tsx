"use client";
import Link from "next/link";
import { useState } from "react";
import type { Service } from "@/lib/db";
import { kr, mins } from "@/lib/util";

/** Svaret: behandlinger (navn som i prislisten), et hint og ev. alternativer/tillegg. */
type Svar = { names: string[]; note?: string; alt?: string[]; extra?: string[] };
type Valg = { label: string; sub?: string; next?: string; svar?: Svar };
type Steg = { q: string; help?: string; options: Valg[] };

// Spørsmålstreet. Navnene må stå skrevet som i prislisten; finnes ikke en behandling lenger, hoppes den over.
const TRE: Record<string, Steg> = {
  start: {
    q: "Hva har du lyst til å gjøre noe med?",
    options: [
      { label: "Negler på hendene", next: "hender" },
      { label: "Føttene", next: "fot" },
      { label: "Vipper og bryn", next: "oye" },
      { label: "Hårfjerning med voks", next: "voks" },
      { label: "Huden i ansiktet", svar: { names: ["Babor Milky glass skin treatment"], note: "Kan bookes på dagtid før kl. 16, eller etter avtale på kvelden." } },
      { label: "Både hender og føtter", svar: { names: ["Topp til tå"], alt: ["Gelelakk, ny", "Pedikyr"], note: "Gellakk på både hender og føtter i samme time." } },
    ],
  },

  hender: {
    q: "Hva har du på neglene i dag?",
    options: [
      { label: "Ingenting, bare mine egne negler", next: "hender_ny" },
      { label: "Gelelakk", next: "hender_lakk" },
      { label: "Gelenegler", sub: "negler med forlengelse eller forsterkning", next: "hender_gel" },
      { label: "Én negl har knekt", svar: { names: ["Reparasjon av én negl"], extra: ["Gelenegler, etterfyll", "Gelelakk, etterfyll"], note: "Prisen gjelder per negl. Skriv gjerne i meldingen hvor mange det gjelder. Skal du ha etterfyll samtidig, kryss av for det under." } },
    ],
  },
  hender_ny: {
    q: "Hva ønsker du deg?",
    options: [
      { label: "Pent og stelt, uten lakk", svar: { names: ["Minimanikyr"] } },
      { label: "Farge som holder i et par–tre uker", sub: "på mine egne negler, uten forlengelse", svar: { names: ["Gelelakk, ny"] } },
      { label: "Lengre negler", next: "hender_lengde" },
      { label: "Sterkere negler", sub: "de er tynne, flisete eller knekker lett", next: "hender_sterk" },
    ],
  },
  hender_lengde: {
    q: "Er neglene dine tynne og fliser seg lett?",
    options: [
      { label: "Ja", svar: { names: ["Gelenegler, nytt sett gelX"], alt: ["Gelenegler, nytt sett"], note: "GelX er laget for tynne negler som likevel skal ha forlengelse. Heldekkende gellakk følger med." } },
      { label: "Nei, eller vet ikke", svar: { names: ["Gelenegler, nytt sett"], alt: ["Gelenegler, nytt sett gelX"], note: "Heldekkende gellakk følger med. Er du usikker på gel eller gelX, kan dere avgjøre det sammen på timen." } },
    ],
  },
  hender_sterk: {
    q: "Vil du ha farge på neglene?",
    options: [
      { label: "Nei, bare sterkere negler", svar: { names: ["IBX-behandling"], note: "IBX reparerer neglen innenfra og er fargeløs. Minimanikyr følger med." } },
      { label: "Ja", svar: { names: ["Gelenegler, forsterkning av egen naturnegl"], alt: ["IBX-behandling"], note: "Din egen negl forsterkes med soft gel, uten forlengelse. IBX kan legges til for ekstra pleie av neglen." } },
    ],
  },
  hender_lakk: {
    q: "Hva vil du gjøre med gelelakken?",
    options: [
      { label: "Få ny gelelakk", svar: { names: ["Gelelakk, etterfyll"], extra: ["Reparasjon av én negl"], note: "Fjerning av den gamle lakken er med i prisen." } },
      { label: "Bare ta den av", svar: { names: ["Fjerning av gelelakk"], extra: ["Minimanikyr"], note: "Fjerningen er uten manikyr. Legg gjerne til minimanikyr, så ser neglene pene ut etterpå." } },
    ],
  },
  hender_gel: {
    q: "Når ble neglene lagt?",
    options: [
      { label: "For under 4 uker siden", svar: { names: ["Gelenegler, etterfyll"], extra: ["Reparasjon av én negl"], note: "Gjelder et sett som ikke er eldre enn 3–4 uker. Har en negl knekt, kryss av for reparasjon under." } },
      { label: "For mer enn 4 uker siden", svar: { names: ["Fjerning av gelenegler", "Gelenegler, nytt sett"], note: "Er settet eldre enn 3–4 uker, må det fjernes og legges på nytt. Lurer du på noe, skriv det i meldingen." } },
      { label: "Jeg vil ta dem av", svar: { names: ["Fjerning av gelenegler"], extra: ["Minimanikyr", "IBX-behandling"], note: "Fjerningen er uten manikyr. IBX er fint for å styrke neglene etterpå." } },
    ],
  },

  fot: {
    q: "Hva er viktigst for deg?",
    options: [
      { label: "Myke føtter, uten lakk", sub: "hard hud, negler og neglebånd", svar: { names: ["Fotbehandling"] } },
      { label: "Mye hard hud eller sprekker", svar: { names: ["Dry pedikyr"], note: "Hard hud og sprekker fjernes med el-fil. Gellakk er valgfritt." } },
      { label: "Full pleie med lakk og fotbad", svar: { names: ["Spa pedikyr"] } },
      { label: "Bare gellakk på tærne", next: "fot_lakk" },
    ],
  },
  fot_lakk: {
    q: "Har du gellakk på tærne nå?",
    options: [
      { label: "Nei", svar: { names: ["Pedikyr"] } },
      { label: "Ja", svar: { names: ["Pedikyr, etterfyll"], note: "Fjerning av den gamle lakken er med." } },
    ],
  },

  oye: {
    q: "Hva vil du gjøre noe med?",
    options: [
      { label: "Vippene", next: "vipper" },
      { label: "Brynene", next: "bryn" },
      { label: "Begge deler", next: "begge" },
    ],
  },
  vipper: {
    q: "Hvilken look liker du best?",
    options: [
      { label: "Naturlig løft og krøll", svar: { names: ["Permanent vippeløft"], alt: ["Koreansk vippeløft"], note: "Holder ca. 4–8 uker. Farge følger med om du ønsker." , extra: ["Elleeplex Advanced Aftercare"] } },
      { label: "Kraftig krøll med tydelige spisser", svar: { names: ["Koreansk vippeløft"], alt: ["Permanent vippeløft"], note: "Koreansk vippeløft gir et mer markert løft enn vanlig vippeløft.", extra: ["Elleeplex Advanced Aftercare"] } },
      { label: "Bare mørkere vipper", svar: { names: ["Farging av vipper"] } },
    ],
  },
  bryn: {
    q: "Hvordan vil du at brynene skal bli?",
    options: [
      { label: "Fyldige og oppbørstede", sub: "holder seg på plass i flere uker", svar: { names: ["Brynlaminering"], note: "Holder 3–6 uker. Farge og form følger med om du ønsker.", extra: ["Elleeplex Advanced Aftercare"] } },
      { label: "Pen form og farge", svar: { names: ["Farge og forming av bryn"] } },
      { label: "Bare form", svar: { names: ["Forming av bryn"] } },
      { label: "Bare farge", svar: { names: ["Farge bryn"] } },
    ],
  },
  begge: {
    q: "Hvilken look liker du best?",
    options: [
      { label: "Naturlig løft og fyldige bryn", svar: { names: ["Vippeløft og brynlaminering"], alt: ["Koreansk vippeløft og brynlaminering"], extra: ["Elleeplex Advanced Aftercare"] } },
      { label: "Kraftig krøll og fyldige bryn", svar: { names: ["Koreansk vippeløft og brynlaminering"], alt: ["Vippeløft og brynlaminering"], extra: ["Elleeplex Advanced Aftercare"] } },
      { label: "Bare farge og form", svar: { names: ["Farge og forming av bryn og vipper"] } },
    ],
  },

  voks: { q: "Hvilke områder vil du fjerne hår på?", help: "Velg alle som passer.", options: [] },
};

const OMRADER: [string, string][] = [
  ["overleppe", "Overleppe"], ["ansikt", "Hele ansiktet"], ["armhuler", "Armhuler"], ["armer", "Armer"],
  ["bikini", "Bikinilinje"], ["brasiliansk", "Brasiliansk"], ["lar", "Lår"], ["legger", "Legger"],
];
const ENKEL: Record<string, string> = {
  overleppe: "Voksing av overleppe", ansikt: "Voksing av ansikt", armhuler: "Voksing av armhuler", armer: "Voksing av armer",
  bikini: "Voksing av bikinilinje", brasiliansk: "Brasiliansk voksing (kvinner)", lar: "Voksing av lår", legger: "Voksing av legger",
};

function voksSvar(valgt: Set<string>): Svar {
  const v = new Set(valgt);
  if (v.has("ansikt")) v.delete("overleppe");
  if (v.has("brasiliansk")) v.delete("bikini");
  const names: string[] = [];
  const ta = (keys: string[]) => keys.forEach((k) => v.delete(k));
  let note: string | undefined;
  if (v.has("brasiliansk") && v.has("armhuler") && v.has("legger")) { names.push("Vokspakke: brasiliansk, armhuler og legger"); ta(["brasiliansk", "armhuler", "legger"]); note = "Det blir billigere som pakke."; }
  else if (v.has("bikini") && v.has("armhuler") && v.has("legger")) { names.push("Vokspakke: bikinilinje, armhuler og legger"); ta(["bikini", "armhuler", "legger"]); note = "Det blir billigere som pakke."; }
  else if (v.has("bikini") && v.has("lar") && v.has("armer")) { names.push("Vokspakke: bikinilinje, rompe, lår og armer"); ta(["bikini", "lar", "armer"]); note = "Det blir billigere som pakke. Husk å eksfoliere før timen."; }
  for (const k of v) names.push(ENKEL[k]);
  return { names, note, extra: ["Ingrown Hair Therapy Active Paste"] };
}

export default function Veiviser({ services }: { services: Service[] }) {
  const [sti, setSti] = useState<string[]>(["start"]);
  const [svar, setSvar] = useState<Svar | null>(null);
  const [omr, setOmr] = useState<Set<string>>(new Set());
  const [kurv, setKurv] = useState<Service[]>([]);            // valgt i tidligere runder
  const [valgt, setValgt] = useState<Set<number> | null>(null); // avkrysset i dette forslaget (null = hovedforslaget)
  const her = sti[sti.length - 1];
  const steg = TRE[her];

  const finn = (names: string[] = []) =>
    names.map((n) => services.find((s) => s.name.toLowerCase() === n.toLowerCase())).filter((s): s is Service => !!s);

  const vis = (sv: Svar) => { setValgt(null); setSvar(sv); };
  const velg = (o: Valg) => {
    if (o.next) setSti([...sti, o.next]);
    else if (o.svar) vis(o.svar);
  };
  const tilbake = () => { if (svar) { setSvar(null); setValgt(null); } else if (sti.length > 1) setSti(sti.slice(0, -1)); };
  const nullstill = () => { setSvar(null); setValgt(null); setSti(["start"]); setOmr(new Set()); };
  const omigjen = () => { nullstill(); setKurv([]); };
  const fjernFraKurv = (id: number) => setKurv(kurv.filter((s) => s.id !== id));

  const Kurv = () => kurv.length > 0 && (
    <div className="wiz-kurv">
      <span>Allerede valgt:</span>
      {kurv.map((s) => (
        <button key={s.id} className="wiz-chip" onClick={() => fjernFraKurv(s.id)} title="Fjern">{s.name} ×</button>
      ))}
    </div>
  );

  if (svar) {
    let hoved = finn(svar.names);
    let alt = finn(svar.alt);
    // Kampanjer kommer og går: finnes ikke hovedforslaget lenger, bruk alternativene.
    if (!hoved.length && alt.length) { hoved = alt; alt = []; }
    const ekstra = finn(svar.extra);
    const på = valgt ?? new Set(hoved.map((s) => s.id));
    const bytt = (id: number) => { const n = new Set(på); if (n.has(id)) n.delete(id); else n.add(id); setValgt(n); };
    const alle = [...hoved, ...alt, ...ekstra].filter((s) => !s.is_product && på.has(s.id));
    const samlet = [...kurv, ...alle.filter((s) => !kurv.some((k) => k.id === s.id))];
    const sum = samlet.reduce((a, s) => a + s.price, 0);
    const tid = samlet.reduce((a, s) => a + s.duration, 0);
    const lenke = `/book?service=${samlet.map((s) => s.id).join(",")}`;
    const kort = (s: Service) => <Kort key={s.id} s={s} on={på.has(s.id)} bytt={s.is_product ? undefined : () => bytt(s.id)} />;
    const merEnn = () => { setKurv(samlet); nullstill(); };
    return (
      <div className="wiz">
        <span className="eyebrow">Forslag</span>
        <h2>Dette passer for deg</h2>
        <Kurv />
        {hoved.length === 0 ? (
          <p className="muted">Fant ikke noe som passer akkurat nå. Se <Link href="/priser">prislisten</Link>, eller ta kontakt med Amelia.</p>
        ) : (
          <>
            {hoved.map(kort)}
            {svar.note && <p className="wiz-note">{svar.note}</p>}
          </>
        )}
        {alt.length > 0 && (
          <div className="wiz-more">
            <h3>Kan også passe</h3>
            {alt.map(kort)}
          </div>
        )}
        {ekstra.length > 0 && (
          <div className="wiz-more">
            <h3>Fint å legge til</h3>
            {ekstra.map(kort)}
          </div>
        )}
        <div className="wiz-total">
          {samlet.length > 0
            ? <p className="wiz-sum">{samlet.length} {samlet.length > 1 ? "behandlinger" : "behandling"} · <b>{kr(sum)}</b> · ca. {mins(tid)}</p>
            : <p className="muted">Kryss av for det du vil booke.</p>}
          <div className="wiz-actions">
            <Link className={`btn rose ${samlet.length ? "" : "disabled"}`} href={samlet.length ? lenke : "#"} aria-disabled={!samlet.length}>Book {samlet.length > 1 ? "disse" : "denne"}</Link>
            <button className="btn ghost" onClick={merEnn}>Legg til noe mer</button>
          </div>
        </div>
        <p className="muted wiz-foot">Usikker likevel? Book det som ligner mest, og skriv i meldingen hva du ønsker. Amelia tilpasser alltid behandlingen til deg.</p>
        <div className="wiz-nav">
          <button className="wiz-back" onClick={tilbake}>← Tilbake</button>
          <button className="wiz-back" onClick={omigjen}>Start på nytt</button>
        </div>
      </div>
    );
  }

  return (
    <div className="wiz">
      <span className="eyebrow">{kurv.length ? "Legg til mer" : `Spørsmål ${sti.length}`}</span>
      <h2>{steg.q}</h2>
      <Kurv />
      {steg.help && <p className="muted">{steg.help}</p>}
      {her === "voks" ? (
        <>
          <div className="wiz-opts multi">
            {OMRADER.map(([k, l]) => (
              <button key={k} className={`wiz-opt ${omr.has(k) ? "on" : ""}`} aria-pressed={omr.has(k)}
                onClick={() => { const n = new Set(omr); if (n.has(k)) n.delete(k); else n.add(k); setOmr(n); }}>
                <span className="chk">{omr.has(k) ? "✓" : ""}</span>{l}
              </button>
            ))}
          </div>
          <p className="center"><button className="btn rose" disabled={!omr.size} onClick={() => vis(voksSvar(omr))}>Vis forslag</button></p>
        </>
      ) : (
        <div className="wiz-opts">
          {steg.options.map((o) => (
            <button key={o.label} className="wiz-opt" onClick={() => velg(o)}>
              {o.label}{o.sub && <small>{o.sub}</small>}
            </button>
          ))}
        </div>
      )}
      <div className="wiz-nav">
        {sti.length > 1 && <button className="wiz-back" onClick={tilbake}>← Tilbake</button>}
        {kurv.length > 0 && <Link className="wiz-back" href={`/book?service=${kurv.map((s) => s.id).join(",")}`}>Ferdig, gå til booking →</Link>}
      </div>
    </div>
  );
}

function Kort({ s, on, bytt }: { s: Service; on: boolean; bytt?: () => void }) {
  const innhold = (
    <>
      {bytt && <span className="chk">{on ? "✓" : ""}</span>}
      <div>
        <b>{s.name}{s.is_product ? <span className="tag">Produkt</span> : null}</b>
        {s.description && <small>{s.description}</small>}
        {s.is_product ? <small className="wiz-prod">Kan kjøpes på timen.</small> : null}
      </div>
      <div className="pr">
        {kr(s.price)}
        {!s.is_product && <small>ca. {mins(s.duration)}</small>}
      </div>
    </>
  );
  if (!bytt) return <div className="wiz-card prod">{innhold}</div>;
  return <button type="button" className={`wiz-card ${on ? "on" : ""}`} aria-pressed={on} onClick={bytt}>{innhold}</button>;
}
