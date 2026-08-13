import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt =
  "Tameng — PRD + Security Build Pack buat yang ngoding pakai AI";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          backgroundColor: "#1f1633",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ color: "#ffffff", fontSize: 36, fontWeight: 700 }}>
            TAMENG
          </span>
          <span style={{ color: "#c2ef4e", fontSize: 36, fontWeight: 700 }}>
            .
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ color: "#ffffff", fontSize: 56, fontWeight: 700 }}>
            App bikinan AI emang bisa jalan.
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <span style={{ color: "#ffffff", fontSize: 56, fontWeight: 700 }}>
              Tapi udah
            </span>
            <span
              style={{
                backgroundColor: "#c2ef4e",
                color: "#150f23",
                fontSize: 56,
                fontWeight: 700,
                padding: "0 20px",
                borderRadius: 12,
              }}
            >
              AMAN
            </span>
            <span style={{ color: "#ffffff", fontSize: 56, fontWeight: 700 }}>
              belum?
            </span>
          </div>
        </div>
        <span style={{ color: "#bdb8c0", fontSize: 28 }}>
          PRD + Security Build Pack buat yang ngoding pakai AI
        </span>
      </div>
    ),
    { ...size },
  );
}
