import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { site, siteUrl } from "@/config/site";
import MotionRoot from "@/components/MotionRoot";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jakarta", display: "swap" });

const title = `${site.shortName} · ${site.roles[0]}`;

export const viewport: Viewport = { colorScheme: "light", themeColor: "#f1f0ea" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${site.shortName}` },
  description: site.description,
  authors: [{ name: site.name, url: site.socials.github }],
  alternates: { canonical: "/" },
  openGraph: { title, description: site.description, type: "website", locale: "id_ID", siteName: site.shortName, url: "/" },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>
        <a href="#main" className="skip-link">
          Lewati ke konten
        </a>
        <MotionRoot>
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </MotionRoot>
      </body>
    </html>
  );
}
