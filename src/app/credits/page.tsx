import type { Metadata } from "next";
import { credits } from "@/content/credits";

export const metadata: Metadata = {
  title: "Kredit",
  description: "Atribusi aset open source dan pustaka yang dipakai situs ini.",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  return (
    <article className="px-5 pb-16 pt-[18vh] sm:px-8">
      <h1 className="display text-[clamp(3rem,10vw,9rem)]">Kredit</h1>
      <ul className="mt-[8vh] max-w-4xl divide-y divide-line border-y border-line">
        {credits.map((c) => (
          <li key={c.name} className="grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-8">
            <div>
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-lg underline decoration-line underline-offset-4 hover:decoration-ink">
                {c.name}
              </a>
              <p className="text-ink-soft">
                {c.author} · {c.usage}
              </p>
            </div>
            <p className="text-sm text-ink-soft sm:text-right">
              {c.licenseUrl ? (
                <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
                  {c.license}
                </a>
              ) : (
                c.license
              )}
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}
