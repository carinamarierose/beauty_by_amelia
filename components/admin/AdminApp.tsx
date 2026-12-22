"use client";
import { useState } from "react";
import type { Service } from "@/lib/db";
import Calendar from "./Calendar";
import Services from "./Services";
import Settings from "./Settings";
import About from "./About";
import Images from "./Images";

export type Qual = { id: number; title: string; place: string; year: string; description: string; image_id: number | null };
export type Img = { id: number; caption: string; category?: string };

const TABS = ["Kalender", "Tjenester", "Åpningstider", "Om meg", "Bilder"] as const;

export default function AdminApp(p: { services: Service[]; settings: Record<string, string>; quals: Qual[]; diplomas: Img[]; gallery: Img[]; today: string; cats: string[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Kalender");
  return (
    <>
      <div className="tabs" role="tablist">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? "on" : ""}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      {tab === "Kalender" && <Calendar today={p.today} />}
      {tab === "Tjenester" && <Services services={p.services} />}
      {tab === "Åpningstider" && <Settings settings={p.settings} />}
      {tab === "Om meg" && <About settings={p.settings} quals={p.quals} diplomas={p.diplomas} />}
      {tab === "Bilder" && <Images gallery={p.gallery} cats={p.cats} />}
    </>
  );
}
