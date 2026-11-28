import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const ogSize = { width: 1200, height: 630 };

/** OG image bertema Kabut Sage: krem kabut, nama/judul, peran, dan batu sage. */
export function ogImage({ title, subtitle }: { title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundImage: "linear-gradient(180deg, #F8F8F4 0%, #E9ECE3 100%)",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        {/* batu sage */}
        <div
          style={{
            position: "absolute",
            right: 70,
            top: 120,
            width: 420,
            height: 320,
            borderRadius: "50%",
            transform: "rotate(-8deg)",
            backgroundImage: "radial-gradient(circle at 38% 32%, #E6EEE4 0%, #B8C9B8 55%, #9FB4A2 100%)",
            boxShadow: "0 40px 60px -30px rgba(38,51,44,0.35)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 430,
            top: 400,
            width: 90,
            height: 64,
            borderRadius: "50%",
            background: "#EBE5D6",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#4F6B5C" }}>
            <div style={{ width: 16, height: 16, borderRadius: 16, background: "#4F6B5C" }} />
            {site.shortName}
          </div>
          <div style={{ marginTop: 28, fontSize: 76, lineHeight: 1.02, letterSpacing: -3, color: "#26332C" }}>
            {title}
          </div>
          <div style={{ marginTop: 22, fontSize: 32, color: "#5E6B62" }}>{subtitle}</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
