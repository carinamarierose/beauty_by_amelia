// Tjenester og priser hentet fra Timma-siden (des. 2026). Varigheter er anslag – Amelia justerer i admin.
type S = { category: string; name: string; description: string; price: number; duration: number; product?: boolean };

const KAMP = "Kampanje desember";
const HUD = "Hudpleie";
const NEGL = "Hender og negler";
const VIPPE = "Vipper og bryn";
const FARGE = "Farge og forming";
const FOT = "Fotbehandling";
const VOKS = "Voksing";
const PROD = "Hjemmepleie";

export const SEED_SERVICES: S[] = [
  { category: KAMP, name: "Vippeløft og brynlaminering", price: 1200, duration: 90, description: "Den perfekte komboen. Farge følger med i behandlingen." },
  { category: KAMP, name: "Topp til tå", price: 900, duration: 120, description: "Gelelakk på både hender og føtter." },

  { category: HUD, name: "Babor Milky glass skin treatment", price: 1200, duration: 75, description: "En fantastisk hudpleiebehandling som gjør huden glatt, gir næring, intens fukt og en silkeaktig glød. Starter med dyprens, mild peeling, ampulle, masker, toner og kremer. Kan kun bookes på dagtid før kl. 16, eller etter avtale på kvelden." },

  { category: NEGL, name: "Gelenegler, nytt sett", price: 800, duration: 120, description: "Nye gelenegler med forlengelse. Velg mellom gel eller gel X. Heldekkende gellakk følger med." },
  { category: NEGL, name: "Gelenegler, etterfyll", price: 850, duration: 105, description: "Etterfyll og rekonstruering av et sett som ikke er eldre enn 3–4 uker. Er det lenger siden må det gamle settet fjernes og legges på nytt." },
  { category: NEGL, name: "Gelenegler, nytt sett gelX", price: 800, duration: 120, description: "GelX passer deg med tynne negler som lett fliser seg, men som fortsatt vil ha forlengelse. Heldekkende gellakk følger med." },
  { category: NEGL, name: "Gelenegler, forsterkning av egen naturnegl", price: 700, duration: 90, description: "Din egen naturnegl forsterkes med soft gel." },
  { category: NEGL, name: "Gelelakk, ny", price: 500, duration: 60, description: "Gellakk gir en fantastisk og holdbar lakk i opptil 3 uker. Har du allerede gelelakk, velg påfyll." },
  { category: NEGL, name: "Gelelakk, etterfyll", price: 550, duration: 60, description: "Gellakkering som holder i opptil 3 uker. Inkluderer fjerning av gammel gel." },
  { category: NEGL, name: "Minimanikyr", price: 250, duration: 30, description: "Fil og pussing av negler, rensing av neglebånd og håndkrem. Uten gellakk." },
  { category: NEGL, name: "IBX-behandling", price: 400, duration: 45, description: "IBX styrker og reparerer din egen negl innenfra. Perfekt om du har tynne, flisete negler som knekker lett. Gir en beskyttende overflate, fyller spor og riller og bedrer naturneglens utseende. Minimanikyr følger med. IBX er fargeløs – ønsker du forsterkning eller gelelakk, velg IBX som tillegg." },
  { category: NEGL, name: "Fjerning av gelenegler", price: 250, duration: 30, description: "Skånsom fjerning av gelenegler. Er det hard gel brukes fil. Uten minimanikyr." },
  { category: NEGL, name: "Fjerning av gelelakk", price: 100, duration: 20, description: "Skånsom fjerning av gelelakk. Uten minimanikyr." },
  { category: NEGL, name: "Reparasjon av én negl", price: 100, duration: 15, description: "Uheldig og knekt en negl? 100 kr per negl." },

  { category: VIPPE, name: "Koreansk vippeløft og brynlaminering", price: 1400, duration: 105, description: "Ny teknikk på vippeløft og brynlaminering." },
  { category: VIPPE, name: "Koreansk vippeløft", price: 900, duration: 75, description: "Nyhet: ny teknikk." },
  { category: VIPPE, name: "Vippeløft og brynlaminering", price: 1300, duration: 90, description: "Kombiner vippeløft og brynlaminering for en helhetlig look. Farge og form følger med om ønskelig." },
  { category: VIPPE, name: "Brynlaminering", price: 800, duration: 60, description: "Laminering av bryn som holder i 3–6 uker. Farge og form følger med om ønskelig." },
  { category: VIPPE, name: "Permanent vippeløft", price: 800, duration: 60, description: "Permanent løft av øyevipper som holder ca. 4–8 uker. Farge følger med om ønskelig." },

  { category: FARGE, name: "Farge bryn", price: 250, duration: 20, description: "Velg mellom standard farge, hybrid farge-henna og henna." },
  { category: FARGE, name: "Farging av vipper", price: 250, duration: 20, description: "" },
  { category: FARGE, name: "Forming av bryn", price: 250, duration: 20, description: "" },
  { category: FARGE, name: "Farge og forming av bryn", price: 400, duration: 30, description: "Velg mellom vanlig, hybrid og henna farge." },
  { category: FARGE, name: "Farge og forming av bryn og vipper", price: 500, duration: 40, description: "Farger både bryn og vipper, og former bryn med pinsett og voks." },

  { category: FOT, name: "Fotbehandling", price: 800, duration: 60, description: "Bad, pleie av hard hud, forming av negler, rensing av neglebånd, pleie av problemområder og krem." },
  { category: FOT, name: "Spa pedikyr", price: 950, duration: 75, description: "Fotbad, filing av hard hud, forming av negler, rensing av neglebånd, filing og lakk av negler og fuktighetskrem." },
  { category: FOT, name: "Pedikyr", price: 500, duration: 60, description: "Pedikyr med gellakk." },
  { category: FOT, name: "Pedikyr, etterfyll", price: 550, duration: 60, description: "Fjerning av gammel gelelakk, klipping av negler, rensing av neglebånd og ny gelelakk. Avsluttes med olje og fotkrem." },
  { category: FOT, name: "Dry pedikyr", price: 850, duration: 75, description: "Hard hud og sprekker fjernes med el-fil, rensing av neglebånd og valgfri gellakk. Avsluttes med neglebåndsolje og fuktighetskrem." },

  { category: VOKS, name: "Voksing av overleppe", price: 200, duration: 10, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Voksing av armhuler", price: 300, duration: 15, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Voksing av legger", price: 350, duration: 30, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Voksing av armer", price: 350, duration: 30, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Voksing av ansikt", price: 300, duration: 20, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Brasiliansk voksing (kvinner)", price: 650, duration: 45, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Voksing av bikinilinje", price: 350, duration: 25, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Voksing av lår", price: 350, duration: 30, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Vokspakke: bikinilinje, armhuler og legger", price: 750, duration: 60, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Vokspakke: brasiliansk, armhuler og legger", price: 850, duration: 75, description: "Skånsom og effektiv hårfjerning som passer alle hudtyper." },
  { category: VOKS, name: "Vokspakke: bikinilinje, rompe, lår og armer", price: 950, duration: 90, description: "Hårfjerning med voks for sensitiv hud. Husk å eksfoliere før timen." },

  { category: PROD, name: "Elleeplex Advanced Aftercare", price: 700, duration: 5, product: true, description: "Et produkt du kjøper med hjem – ikke en behandling. Daglig pleie som styrker hårene med keratin-kompleks, forebygger tørrhet og forlenger holdbarheten på vippeløft og brynlaminering. Påføres 1–2 ganger daglig fra rot til tupp." },
  { category: PROD, name: "Ingrown Hair Therapy Active Paste", price: 250, duration: 5, product: true, description: "Et produkt du kjøper med hjem – ikke en behandling. En skånsom pasta mot inngrodde hår på sensitive områder. Fin å bruke før og etter voksing." },
];

// Amelia legger inn sine kvalifikasjoner og diplomer selv i admin (Om meg).
export const SEED_QUALS: { title: string; place: string; year: string; description: string }[] = [];
