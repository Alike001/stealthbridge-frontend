import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "StealthBridge: private stablecoin payments on Stellar";
export const size = OG_SIZE;
export const contentType = "image/png";
export default function Image() {
  return ogCard("Private stablecoin payments on Stellar", ["Move value.", "Not exposure."]);
}
