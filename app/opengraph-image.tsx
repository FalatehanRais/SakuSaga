import { ImageResponse } from "next/og";

import { getI18n } from "@/lib/i18n/server";

export const alt = "SakuSaga — Finance RPG";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const squares = ["#e3ad45", "#2f8a86", "#c9553d", "#7a9a3b"];

export default async function OpengraphImage() {
  const { t } = await getI18n();

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#221913",
          color: "#f3e4c5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", gap: 14, marginBottom: 34 }}>
          {squares.map((color) => (
            <div
              key={color}
              style={{
                width: 30,
                height: 30,
                backgroundColor: color,
                border: "4px solid #130d09",
              }}
            />
          ))}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 92,
            fontWeight: 700,
            letterSpacing: 2,
            color: "#e3ad45",
          }}
        >
          {"SakuSaga"}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 22,
            width: 940,
            justifyContent: "center",
            textAlign: "center",
            fontSize: 34,
            lineHeight: 1.4,
            color: "#d8c8a8",
          }}
        >
          {t.meta.description}
        </div>
      </div>
    ),
    { ...size },
  );
}
