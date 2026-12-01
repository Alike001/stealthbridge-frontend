import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** One Open Graph card in the brand: kicker, two-line headline, Testnet note. */
export function ogCard(kicker: string, lines: [string, string]) {
  return new ImageResponse(
    (
      <div
        style={{
          background: "radial-gradient(ellipse at 85% 10%, #0c3943 0%, #031419 55%)",
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          padding: "78px 88px", justifyContent: "space-between", color: "#eaf9f6", fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 33, fontWeight: 700, letterSpacing: -1 }}>
          <div style={{ width: 24, height: 24, border: "5px solid #80f6db", transform: "rotate(45deg)", marginRight: 22 }} />
          Stealth<span style={{ color: "#80f6db" }}>Bridge</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: 4, color: "#80f6db", textTransform: "uppercase", marginBottom: 22 }}>{kicker}</div>
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2, lineHeight: 1.08 }}>{lines[0]}</div>
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2, lineHeight: 1.08, color: "#80f6db" }}>{lines[1]}</div>
          <div style={{ marginTop: 28, fontSize: 26, color: "#a3c2c1" }}>Live on Stellar Testnet. No real money.</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
