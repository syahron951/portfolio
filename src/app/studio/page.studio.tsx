// Studio foto offline — HANYA ada saat STUDIO=1 (lihat next.config.ts → pageExtensions).
// Dibuka oleh scripts/render-layers.mjs; tidak pernah ikut build produksi.
import { existsSync } from "node:fs";
import path from "node:path";
import StudioScene, { type StudioLayer } from "@/components/island/StudioScene";

export const metadata = { robots: { index: false } };

export default async function Studio({
  searchParams,
}: {
  searchParams: Promise<{ layer?: string; view?: string; theme?: string }>;
}) {
  const q = await searchParams;
  const hasModels = existsSync(path.join(process.cwd(), "public/island/island.glb"));
  return (
    <StudioScene
      layer={(q.layer ?? "island") as StudioLayer}
      view={Number(q.view ?? 0)}
      dark={q.theme === "dark"}
      hasModels={hasModels}
    />
  );
}
