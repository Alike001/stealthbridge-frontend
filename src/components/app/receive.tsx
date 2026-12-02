"use client";
import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { AddressDisplay } from "@/components/ui/address-field";
import { Badge } from "@/components/ui/badge";

/**
 * Receiving details. Senders pay your Stellar address privately; your
 * shielded keys (set up on this device) let you find and spend the payment.
 */
export function Receive({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  async function copyLink() {
    try { await navigator.clipboard.writeText(`${location.origin}/app/send?to=${address}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setCopied(false); }
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="sb-panel grid gap-5 md:!p-8" aria-labelledby="receive-address">
        <div className="sb-card-row">
          <h2 id="receive-address" className="sb-section-title">Your Stellar address</h2>
          <Badge tone="pending">Stellar Testnet</Badge>
        </div>
        <AddressDisplay address={address} label="Your Stellar address" />
        <div className="flex flex-wrap gap-3">
          <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={() => void copyLink()} aria-live="polite">
            {copied ? <><Check size={15} aria-hidden /> Link copied</> : <><Link2 size={15} aria-hidden /> Copy payment link</>}
          </button>
        </div>
      </section>
      <section className="sb-panel md:!p-8" aria-labelledby="receive-how">
        <h2 id="receive-how" className="sb-section-title">Receiving privately</h2>
        <ul className="sb-plain-list">
          <li>Private receiving needs your shielded keys, created from your wallet on this device when private payments open.</li>
          <li>A sender pays your address through the shielded pool: the ledger doesn&apos;t show that the payment went to you, or how much.</li>
          <li>Payments sent to this address outside the pool are ordinary Stellar payments, visible to anyone.</li>
        </ul>
      </section>
    </div>
  );
}
