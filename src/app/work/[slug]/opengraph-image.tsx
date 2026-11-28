import { projects, getProject } from "@/content/projects";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Proyek";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug)!;
  return ogImage({ title: p.title, subtitle: p.phrase });
}
