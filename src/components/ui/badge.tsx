import type { ReactNode } from "react";

export type BadgeTone = "private" | "public" | "pending" | "failed" | "neutral";

/** Privacy semantics: mint = private, amber = public, blue = in progress, red = failed. */
export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className="sb-badge" data-tone={tone}>{children}</span>;
}
