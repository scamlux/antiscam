import { ImageResponse } from "next/og";

// Link preview for Telegram/WhatsApp shares. Latin-only text: the default OG font has no Cyrillic glyphs.
export const alt = "AntiScam — Bu firibgarlarmi? Shubhali havola yoki xabarni tekshiring";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f6f5f1",
          color: "#16181d",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="64" height="64" viewBox="0 0 24 24">
            <path d="M12 2.5 4 5.5v6.2c0 4.7 3.4 8.6 8 9.8 4.6-1.2 8-5.1 8-9.8V5.5l-8-3Z" fill="#12233d" />
            <path d="m8.5 12.2 2.4 2.4 4.6-4.8" stroke="#ffffff" strokeWidth="2" fill="none" />
          </svg>
          <div style={{ fontSize: 44, fontWeight: 700 }}>AntiScam</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -2 }}>Bu firibgarlarmi?</div>
          <div style={{ fontSize: 38, color: "#5b6270", marginTop: 16 }}>
            Shubhali havola yoki SMS xabarni bir necha soniyada tekshiring
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {[
            ["#c4302b", "Firibgarlik belgilari bor"],
            ["#b86e00", "Ehtiyot bo'ling"],
            ["#1f7a46", "Belgilar topilmadi"],
          ].map(([color, label]) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 28,
                padding: "12px 22px",
                borderRadius: 999,
                background: "#ffffff",
                border: "2px solid #e2dfd7",
              }}
            >
              <div style={{ width: 18, height: 18, borderRadius: 999, background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
