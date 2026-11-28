import { hero } from "@/content/home";
import { ogImage, ogSize } from "@/lib/og";

export const alt = hero.line;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: hero.line, subtitle: hero.sub });
}
