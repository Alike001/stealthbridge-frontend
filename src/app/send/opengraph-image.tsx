import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "StealthBridge Send: close to home, across borders";
export const size = OG_SIZE;
export const contentType = "image/png";
export default function Image() {
  return ogCard("StealthBridge Send", ["Close to home.", "Across borders."]);
}
