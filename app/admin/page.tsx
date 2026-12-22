import { isAdmin } from "@/lib/auth";
import { q, getSettings, type Service } from "@/lib/db";
import { todayOslo } from "@/lib/time";
import LoginForm from "@/components/admin/LoginForm";
import AdminApp from "@/components/admin/AdminApp";
import { logout } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin – Beauty by Amelia", robots: { index: false, follow: false } };

export default async function Admin() {
  if (!(await isAdmin())) return <LoginForm />;
  const [services, settings, quals, diplomas, gallery] = await Promise.all([
    q<Service>("SELECT * FROM services ORDER BY sort"),
    getSettings(),
    q("SELECT * FROM qualifications ORDER BY sort"),
    q<{ id: number; caption: string }>("SELECT id, caption FROM images WHERE kind='diploma' ORDER BY sort DESC"),
    q<{ id: number; caption: string; category: string }>("SELECT id, caption, category FROM images WHERE kind='gallery' ORDER BY sort DESC"),
  ]);
  return (
    <>
      <div className="admin-bar"><div className="wrap">
        <span>Admin · Beauty by Amelia</span>
        <form action={logout}><button className="btn small ghost" style={{ color: "#fff", borderColor: "#ffffff80" }}>Logg ut</button></form>
      </div></div>
      <div className="wrap" style={{ paddingBottom: "4rem" }}>
        <AdminApp services={services} settings={settings} quals={quals as any} diplomas={diplomas} gallery={gallery} today={todayOslo()} cats={[...new Set(services.filter((s) => !s.is_product && !/kampanje/i.test(s.category)).map((s) => s.category))]} />
      </div>
    </>
  );
}
