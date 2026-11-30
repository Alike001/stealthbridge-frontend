"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Fingerprint, RefreshCw } from "lucide-react";
import { assetLabel } from "@/lib/smart-account-payments";
import { useMoney } from "@/lib/use-money";
import { Rise } from "@/components/app/motion";

/**
 * Receiving details for the customer's passkey accounts. The address is the
 * deployed account's own contract address as recorded by the backend; assets
 * are the ones the backend's payment directory lists. Nothing is generated.
 */
export function Receive({ address }: { address: string }) {
  const money = useMoney(address);
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied((c) => (c === value ? null : c)), 2000);
    } catch {
      setCopied(null);
    }
  }

  if (money.status === "loading") {
    return (
      <div className="sb-card" role="status" aria-label="Loading your receiving details">
        <span className="sb-skeleton" style={{ display: "block", height: 20, width: "30%" }} />
        <span className="sb-skeleton" style={{ display: "block", height: 48, marginTop: 14 }} />
      </div>
    );
  }
  if (money.status === "error") {
    return (
      <div className="sb-alert" data-tone="danger" role="alert">
        <span>{money.error}</span>
        <button type="button" className="sb-link" onClick={() => void money.refresh()}><RefreshCw size={14} aria-hidden /> Try again</button>
      </div>
    );
  }
  if (money.accounts.length === 0) {
    return (
      <div className="sb-card sb-empty">
        <span className="sb-empty-icon"><Fingerprint size={22} aria-hidden /></span>
        <h3>Create a passkey account to receive money</h3>
        <p>Your account gets its own Stellar address that people can pay.</p>
        <Link className="sb-btn sb-btn-primary" href="/app/accounts">Create account</Link>
      </div>
    );
  }

  const assets = money.payments?.assets ?? null;
  return (
    <>
      {money.accounts.map((account, i) => (
        <Rise key={account.contract_address} delay={i * 0.05}>
          <section className="sb-card sb-receive" aria-label={`Receive into ${account.label}`}>
            <div className="sb-card-row" style={{ alignItems: "center" }}>
              <h2 className="sb-section-title">{account.label}</h2>
              <span className="sb-badge" data-tone="success">Ready to receive</span>
            </div>
            <span className="sb-field-hint" id={`addr-${i}`}>Your Stellar address</span>
            <div className="sb-receive-address">
              <code className="sb-mono" aria-describedby={`addr-${i}`}>{account.contract_address}</code>
              <button type="button" className="sb-btn sb-btn-primary sb-btn-sm" onClick={() => void copy(account.contract_address)} aria-live="polite">
                {copied === account.contract_address ? <><Check size={14} aria-hidden /> Copied</> : <><Copy size={14} aria-hidden /> Copy address</>}
              </button>
            </div>
            <dl className="sb-details">
              <dt>Accepts</dt>
              <dd>{assets ? assets.map(assetLabel).join(", ") : "Couldn't load the accepted assets. Check before asking for a payment."}</dd>
              <dt>Network</dt>
              <dd>Stellar Testnet (test assets only, no real money)</dd>
            </dl>
          </section>
        </Rise>
      ))}
      <section className="sb-card" aria-labelledby="receive-how">
        <h2 id="receive-how" className="sb-section-title" style={{ fontSize: 15 }}>Before someone pays you</h2>
        <ul className="sb-plain-list">
          <li>Share the full address and ask the sender to check it. Payments on Stellar can&apos;t be reversed.</li>
          <li>The address starts with C. The sender&apos;s wallet must be able to pay Stellar smart-account addresses; some older wallets only pay addresses starting with G.</li>
          <li>Anyone can see payments to this address on Stellar. Received payments aren&apos;t listed in Activity yet.</li>
        </ul>
      </section>
    </>
  );
}
