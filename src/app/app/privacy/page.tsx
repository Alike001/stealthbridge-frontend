import type { Metadata } from "next";
import { Eye, EyeOff, KeyRound, Server } from "lucide-react";
import { requireWalletIdentity } from "@/lib/auth-server";
import { PageHeader } from "@/components/app/page-header";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy & data — StealthBridge", robots: { index: false, follow: false } };

/**
 * Customer-facing privacy explanation. Each statement must stay true
 * (CLAUDE.md §4 "Privacy limits"); engineering detail lives in the repos'
 * PRIVACY-MODEL.md, not here.
 */
const SECTIONS = [
  {
    Icon: EyeOff,
    title: "Hidden by the shielded pool",
    body: "Inside the pool, who receives a payment and how much it is. Only you, the recipient, and anyone you choose to show a receipt can see those details.",
  },
  {
    Icon: Eye,
    title: "Public on Stellar",
    body: "Moving money into the pool and taking it out, with the account and amount. That your address made a private payment, and when. Privacy also depends on how many people use the pool: with few users, timing and amounts can link payments.",
  },
  {
    Icon: Server,
    title: "Stored by StealthBridge",
    body: "Your wallet address, display name and preferences, and the names you give saved recipients. Never your keys, your notes or what you sent privately.",
  },
  {
    Icon: KeyRound,
    title: "Only on your device",
    body: "Your wallet keys and your shielded keys. StealthBridge cannot sign for you or read your private payments.",
  },
] as const;

export default async function PrivacyPage() {
  await requireWalletIdentity();
  return (
    <div className="sb-page">
      <PageHeader title="Privacy & data" description="What the shielded pool hides, what stays public, and what we keep." />
      <div className="sb-alert" data-tone="warning" role="note">
        <Eye size={17} aria-hidden />
        <span><strong>Stellar Testnet only.</strong> The shielded pool is unaudited and runs with test assets. No real money moves.</span>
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
    </div>
  );
}
