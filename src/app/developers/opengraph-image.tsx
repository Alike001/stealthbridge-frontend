import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "StealthBridge for developers: build private stablecoin payments";
export const size = OG_SIZE;
export const contentType = "image/png";
export default function Image() {
  return ogCard("StealthBridge for developers", ["Build private", "stablecoin payments."]);
}
