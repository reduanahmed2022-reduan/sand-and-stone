import { ImageResponse } from "next/og";

export const alt = "River sand & stone supplier — Bhulaganj, Sylhet";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1917", color: "white", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#f5800b", display: "flex", alignItems: "center", justifyContent: "center", }} />
          <div style={{ fontSize: 30, color: "#fdd68a" }}>Bhulaganj, Sylhet · Bangladesh</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>River Sand &amp; Stone</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, color: "#fba224" }}>direct from Bhulaganj</div>
          <div style={{ fontSize: 32, marginTop: 24, color: "#d6d3d1" }}>Stone 3/4&quot; · 3/4&quot; down · 1/2&quot; · 5/10 · 16 mili — order online & track delivery</div>
        </div>
        <div style={{ display: "flex", height: 18, width: "100%" }}>
          <div style={{ flex: 1, background: "#fcbb4d" }} /><div style={{ flex: 1, background: "#d95c06" }} /><div style={{ flex: 1, background: "#78290f" }} />
        </div>
      </div>
    ),
    size,
  );
}
