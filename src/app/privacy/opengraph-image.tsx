import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "What the ledger sees, and what it doesn't";
export const size = OG_SIZE;
export const contentType = "image/png";
export default function Image() {
  return ogCard("Privacy model", ["What the ledger sees.", "And what it doesn't."]);
}
