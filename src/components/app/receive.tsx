"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Receiving details. Senders address a private payment to your Stellar
 * account; your wallet's shielded keys (set up when private payments ship)
 * are what let you read and spend it. The address shown is the signed-in one.
 */
export function Receive({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(address); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setCopied(false); }
  }
  return (
    <>
      <section className="sb-card sb-receive" aria-labelledby="receive-address">
        <h2 id="receive-address" className="sb-section-title">Your Stellar address</h2>
        <div className="sb-receive-address">
          <code className="sb-mono">{address}</code>
          <button type="button" className="sb-btn sb-btn-primary sb-btn-sm" onClick={() => void copy()} aria-live="polite">
            {copied ? <><Check size={14} aria-hidden /> Copied</> : <><Copy size={14} aria-hidden /> Copy address</>}
          </button>
        </div>
        <dl className="sb-details">
          <dt>Network</dt>
          <dd>Stellar Testnet (test assets only, no real money)</dd>
        </dl>
      </section>
      <section className="sb-card" aria-labelledby="receive-how">
        <h2 id="receive-how" className="sb-section-title">Receiving privately</h2>
        <ul className="sb-plain-list">
          <li>Private receiving needs your shielded keys. You will set them up from your wallet when private payments open on Testnet.</li>
          <li>Payments sent to this address outside the shielded pool are ordinary Stellar payments, visible to anyone.</li>
        </ul>
      </section>
    </>
  );
}
