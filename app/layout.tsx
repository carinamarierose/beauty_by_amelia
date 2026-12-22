import type { Metadata } from "next";
import { Cormorant_Garamond, Jost, Pinyon_Script } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-sans" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script" });

export const metadata: Metadata = {
  title: "Beauty by Amelia – manikyr, pedikyr, bryn og vipper i Lillestrøm",
  description: "Gelenegler, pedikyr, vippeløft, brynlaminering, voksing og hudpleie hos Beauty by Amelia i Skedsmogata, Lillestrøm. Book time på nett.",
  openGraph: { title: "Beauty by Amelia", description: "Manikyr · Pedikyr · Bryn & vippebehandlinger · Kroppsvoks", images: ["/logo.png"], locale: "nb_NO" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nb" className={`${serif.variable} ${sans.variable} ${script.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
