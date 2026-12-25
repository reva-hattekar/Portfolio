import { ImageResponse } from "next/og";
import { REVA_PROFILE } from "@/data/portfolio";

export const alt = `${REVA_PROFILE.name} — Below the Surface`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(180deg, #1b7382 0%, #0b3348 52%, #061b29 100%)",
          color: "#eef5f7",
          fontFamily: "Georgia, serif",
          border: "12px solid #0e3147",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#7ac7c4",
            fontFamily: "monospace",
            letterSpacing: "0.14em",
          }}
        >
          <span>PROJECT · BELOW THE SURFACE</span>
          <span>3D UNDERWATER PORTFOLIO</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "76px", lineHeight: 1.05, color: "#f6efe3" }}>
            {REVA_PROFILE.name}
          </div>
          <div
            style={{
              fontSize: "29px",
              lineHeight: 1.4,
              color: "#a9c6d1",
              maxWidth: "880px",
              fontFamily: "sans-serif",
            }}
          >
            {REVA_PROFILE.heroTagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(122,199,196,0.3)",
            paddingTop: "22px",
            fontSize: "19px",
            color: "#f2be72",
            fontFamily: "monospace",
          }}
        >
          <span>Beach → Shoreline → Coral Reef → Sunken City</span>
          <span>Workshop · Innovation · Library · Gallery · Tower</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
