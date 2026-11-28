import { site } from "@/config/site";
import { ogImage, ogSize } from "@/lib/og";

export const alt = `${site.name} · ${site.roles.join(" & ")}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: site.name, subtitle: `${site.roles.join(" · ")} · ${site.location}` });
}
