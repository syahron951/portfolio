import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const ogSize = { width: 1200, height: 630 };

/** OG image v5: kertas pagi, monogram, satu kalimat besar, cahaya amber lembut. Tanpa nama brand. */
export function ogImage({ title, subtitle }: { title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#F1F0EA", padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -80,
            width: 620,
            height: 620,
            borderRadius: 620,
            backgroundImage: "radial-gradient(circle, rgba(217,163,91,0.35) 0%, rgba(217,163,91,0) 65%)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
          <div style={{ fontSize: 34, color: "#26332C", fontWeight: 600 }}>{site.monogram}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 92, lineHeight: 0.95, letterSpacing: -4, color: "#26332C", maxWidth: 900 }}>{title}</div>
            <div style={{ marginTop: 26, fontSize: 30, color: "#5E6B62" }}>{subtitle}</div>
          </div>
        </div>
      </div>
    ),
    ogSize,
  );
}
