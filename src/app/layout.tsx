import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { site, siteUrl } from "@/config/site";
import MotionRoot from "@/components/MotionRoot";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import Sky from "@/components/Sky";
import ScrollLeaf from "@/components/fx/ScrollLeaf";
import { themeInitScript } from "@/lib/theme-script";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const title = `${site.name} · ${site.roles.join(" & ")}`;

// Terang = default; gelap hanya lewat tombol tema (tidak ikut sistem).
export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f1f0ea",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${site.shortName}` },
  description: site.description,
  authors: [{ name: site.name, url: site.socials.github }],
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description: site.description,
    type: "website",
    locale: "id_ID",
    siteName: site.name,
    url: "/",
  },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={jakarta.variable} suppressHydrationWarning>
      <head>
        {/* Pasang .dark sebelum paint bila pengunjung pernah memilih gelap (tanpa kedip). */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Lewati ke konten
        </a>
        <Sky />
        <MotionRoot>
          <ScrollLeaf />
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <Cursor />
        </MotionRoot>
      </body>
    </html>
  );
}
