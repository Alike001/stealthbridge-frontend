"use client";
import type { ReactNode } from "react";
import { BusinessGate } from "./gate";

/** BusinessGate for server pages that pass ready-made children. */
export function BusinessGateServer({ id, children }: { id: string; children: ReactNode }) {
  return <BusinessGate id={id}>{() => children}</BusinessGate>;
}
