import Link from "next/link";
import { getSettings } from "@/lib/db";
import { SITE } from "@/lib/site";

export default async function Footer() {
  const s = await getSettings();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <h4>Beauty by Amelia</h4>
            <p className="muted">Manikyr · Pedikyr<br />Bryn &amp; vippebehandlinger · Kroppsvoks</p>
          </div>
          <div>
            <h4>Finn frem</h4>
            <p>{s.address}{s.phone && <><br />Tlf. {s.phone}</>}{s.email && <><br />{s.email}</>}</p>
          </div>
          <div>
            <h4>Følg meg</h4>
            <a href={SITE.instagramUrl} target="_blank" rel="noopener">Instagram {SITE.instagramHandle}</a>
            <a href={SITE.timmaUrl} target="_blank" rel="noopener">Omtaler på Timma</a>
          </div>
        </div>
        <div className="small">
          <span>© {new Date().getFullYear()} Beauty by Amelia</span>
          <Link href="/admin" className="muted" style={{ display: "inline" }}>Admin</Link>
        </div>
      </div>
    </footer>
  );
}
