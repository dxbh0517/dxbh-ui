import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple touch icon — same geometric "d" as app/icon.svg, rasterized. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#111111",
          borderRadius: 40,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Match public/logo.svg proportions inside the 32 viewBox, scaled ~5.6× */}
        <div style={{ display: "flex", width: 180, height: 180, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: 50,
              top: 39,
              width: 18,
              height: 101,
              borderRadius: 3,
              background: "#f5f5f5",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 68,
              top: 39,
              width: 79,
              height: 101,
              borderRadius: 50,
              background: "#f5f5f5",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 86,
              top: 57,
              width: 43,
              height: 65,
              borderRadius: 32,
              background: "#111111",
            }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
