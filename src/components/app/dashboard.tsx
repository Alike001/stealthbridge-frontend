"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDownLeft, Check, Copy, Receipt } from "lucide-react";
import { loadCustomerProfile, type CustomerProfile } from "@/lib/account-profile";
import { PrivateRailStatus } from "@/components/app/private-rail-status";

/**
 * Customer home. Shows the signed-in wallet address (from the session) and the
 * honest state of private payments. No balances are shown until they can be
 * read from Stellar and the shielded pool.
 */
export function Dashboard({ address, profilesEnabled }: { address: string; profilesEnabled: boolean }) {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!profilesEnabled) return;
    const ctl = new AbortController();
    loadCustomerProfile(address, ctl.signal)
      .then((r) => { if (!ctl.signal.aborted) setProfile(r.profile); })
      .catch(() => undefined);
    return () => ctl.abort();
  }, [address, profilesEnabled]);

  async function copy() {
    try { await navigator.clipboard.writeText(address); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setCopied(false); }
  }

  const first = profile?.display_name.trim().split(/\s+/)[0];
  return (
    <div className="sb-page sb-home">
      <header className="sb-home-head">
        <h1>{first ? `Good to see you, ${first}.` : "Welcome back."}</h1>
      </header>

      <section className="sb-card" aria-labelledby="wallet-title">
        <div className="sb-card-row" style={{ alignItems: "center" }}>
          <h2 id="wallet-title" className="sb-section-title">Your connected wallet</h2>
          <span className="sb-badge" data-tone="neutral">Stellar Testnet</span>
        </div>
        <div className="sb-receive-address">
          <code className="sb-mono">{address}</code>
          <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={() => void copy()} aria-live="polite">
            {copied ? <><Check size={14} aria-hidden /> Copied</> : <><Copy size={14} aria-hidden /> Copy address</>}
          </button>
        </div>
        <div className="sb-balance-actions">
          <Link className="sb-btn sb-btn-secondary" href="/app/receive"><ArrowDownLeft size={16} aria-hidden /> Receive</Link>
          <Link className="sb-btn sb-btn-secondary" href="/app/activity"><Receipt size={16} aria-hidden /> Activity</Link>
        </div>
      </section>

      <PrivateRailStatus />
    </div>
  );
}
