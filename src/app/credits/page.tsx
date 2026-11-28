import type { Metadata } from "next";
import Link from "next/link";
import { activeCredits } from "@/content/credits";

export const metadata: Metadata = {
  title: "Kredit aset",
  description: "Atribusi aset open source (3D, HDRI, video, animasi, pustaka) yang dipakai di situs ini.",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  const credits = activeCredits();
  return (
    <article className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8 md:pt-36">
      <Link href="/" className="inline-flex min-h-11 items-center text-sm text-text-soft transition-colors hover:text-text">
        ← Kembali ke beranda
      </Link>
      <div className="mt-8 rounded-[var(--radius-plate)] bg-surface/85 p-7 shadow-mist ring-1 ring-line backdrop-blur-xl sm:p-10">
        <h1 className="text-[clamp(2.4rem,6vw,3.6rem)] font-light tracking-[-0.04em]">Kredit aset</h1>
        <p className="mt-4 max-w-[60ch] text-lg text-text-soft">
          Situs ini dibangun dengan bantuan karya open source. Terima kasih kepada para pembuatnya.
        </p>
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {credits.map((c) => (
            <li key={c.name} className="grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-medium text-text underline decoration-accent-soft underline-offset-4 hover:decoration-accent"
                >
                  {c.name}
                </a>
                <p className="text-text-soft">
                  {c.author} · {c.usage}
                </p>
              </div>
              <p className="text-sm text-text-soft sm:text-right">
                {c.licenseUrl ? (
                  <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-text">
                    {c.license}
                  </a>
                ) : (
                  c.license
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
