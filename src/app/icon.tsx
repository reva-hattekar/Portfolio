import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #2f96a0 0%, #061b29 100%)",
          borderRadius: "8px",
          border: "1.5px solid #7ac7c4",
        }}
      >
        <div
          style={{
            width: "12px",
            height: "12px",
            borderRadius: "9999px",
            background: "#f2be72",
            boxShadow: "0 0 8px #f2be72",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
