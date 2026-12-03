import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: "#faf6ef",
      }}
    >
      <svg viewBox="4 10 40 28" width={140} height={98}>
        <circle cx="18" cy="24" r="14" fill="#f0997b" />
        <circle cx="30" cy="24" r="14" fill="#b4372b" />
        <path d="M24 11.35A14 14 0 0 1 24 36.65A14 14 0 0 1 24 11.35Z" fill="#712b13" />
      </svg>
    </div>,
    size,
  );
}
