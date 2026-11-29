import type { Metadata } from "next";
import { Eye, KeyRound, LockKeyhole, Server } from "lucide-react";
import { requireWalletIdentity } from "@/lib/auth-server";
import { PageHeader } from "@/components/app/page-header";
import { railAvailable } from "@/lib/privacy-capabilities";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy & data — StealthBridge", robots: { index: false, follow: false } };

/**
 * Customer-facing privacy explanation: what is visible, what StealthBridge stores,
 * what stays on the device. Engineering evidence for the privacy rails lives in
 * the contracts repository and ADR-0007, never here. Availability still comes
 * only from the canonical lock (railAvailable), so nothing here can claim more.
 */
const SECTIONS = [
  {
    Icon: Eye,
    title: "Visible to anyone on Stellar",
    body: "Every payment you make today: your account, the recipient, the amount, the asset and the time. Stellar is a public network, and StealthBridge payments are not confidential.",
  },
  {
    Icon: Server,
    title: "Stored by StealthBridge",
    body: "Your account address, display name and preferences, the names you give saved recipients, and a record of payments you start, so we can show their status. We never hold your keys.",
  },
  {
    Icon: LockKeyhole,
    title: "Encrypted on your device first",
    body: "Saved drafts and payment instructions are encrypted in your browser with your passphrase before they are stored. We can't read them, and we can't reset the passphrase. This protects stored drafts, not payments on the network.",
  },
  {
    Icon: KeyRound,
    title: "Only on your device",
    body: "Your passkey. Only your device can approve a payment from your account; StealthBridge pays network fees but cannot sign for you.",
  },
] as const;

export default async function PrivacyPage() {
  await requireWalletIdentity();
  const privatePayments = railAvailable("personal-shielded-pool") || railAvailable("business-confidential-token");
  return (
    <div className="sb-page">
      <PageHeader title="Privacy & data" description="What others can see, what we keep, and what never leaves your device." />

      <div className="sb-alert" data-tone="warning" role="note">
        <Eye size={17} aria-hidden />
        <span><strong>Your payments are public on Stellar.</strong> Anyone can see the sender, recipient, amount and time of a payment.</span>
      </div>

      <section className="sb-card sb-card-flush" aria-label="How your information is handled">
        <ul className="sb-list">
          {SECTIONS.map(({ Icon, title, body }) => (
            <li key={title} className="sb-privacy-row">
              <span className="sb-row-icon"><Icon size={17} aria-hidden /></span>
              <span className="sb-row-main"><strong>{title}</strong><span>{body}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sb-card" aria-labelledby="private-payments-title">
        <div className="sb-card-row" style={{ alignItems: "center" }}>
          <h2 id="private-payments-title" className="sb-section-title">Private payments</h2>
          <span className="sb-badge" data-tone="neutral">{privatePayments ? "Available" : "Not available yet"}</span>
        </div>
        <p className="sb-muted" style={{ margin: "8px 0 0" }}>
          We are working on payments that hide amounts or who pays whom. They will only be offered after independent security review.
          Until then there is no private option, and a payment you ask to be private will never be sent publicly instead.
        </p>
      </section>
    </div>
  );
}
