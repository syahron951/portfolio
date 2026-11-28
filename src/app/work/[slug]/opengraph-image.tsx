import { caseStudies, getCaseStudy } from "@/content/projects";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Studi kasus";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudies.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getCaseStudy((await params).slug)!;
  return ogImage({ title: p.title, subtitle: p.tagline });
}
