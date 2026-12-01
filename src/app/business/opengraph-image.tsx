import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "StealthBridge Business: pay suppliers abroad, keep your margins yours";
export const size = OG_SIZE;
export const contentType = "image/png";
export default function Image() {
  return ogCard("StealthBridge Business", ["Pay suppliers abroad.", "Keep your margins yours."]);
}
