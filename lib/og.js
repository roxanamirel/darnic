import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Subset to the card's text so Romanian diacritics are always in the font.
async function loadFont(family, weight, text) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((res) => res.text());
  const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)[1];
  return fetch(url).then((res) => res.arrayBuffer());
}

export async function ogCard({ eyebrow, title, progress }) {
  const [fraunces, geist] = await Promise.all([
    loadFont("Fraunces", 600, `Darnic${title}`),
    loadFont("Geist", 400, `${eyebrow}${progress?.label ?? ""}`),
  ]);
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 72,
        background: "#faf6ef",
        color: "#1f1a16",
        fontFamily: "Geist",
        fontSize: 30,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Fraunces", fontSize: 44 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50% 45% 55% 40%", background: "#b4372b" }} />
        Darnic
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ color: "#6b6259" }}>{eyebrow}</div>
        <div style={{ fontFamily: "Fraunces", fontSize: title.length > 40 ? 68 : 88, lineHeight: 1.05 }}>{title}</div>
      </div>
      {progress ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", height: 18, borderRadius: 9, background: "#e9e1d5" }}>
            <div
              style={{
                width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
                borderRadius: 9,
                background: "#b4372b",
              }}
            />
          </div>
          <div style={{ color: "#6b6259" }}>{progress.label}</div>
        </div>
      ) : (
        <div />
      )}
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Fraunces", data: fraunces, weight: 600 },
        { name: "Geist", data: geist, weight: 400 },
      ],
    },
  );
}
