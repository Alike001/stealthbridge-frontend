import type { Metadata } from "next";
import { requireWalletIdentity } from "@/lib/auth-server";
import { PageHeader } from "@/components/app/page-header";
import { PrivateRailStatus } from "@/components/app/private-rail-status";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Send privately — StealthBridge", robots: { index: false, follow: false } };

export default async function AppSend() {
  await requireWalletIdentity();
  return (
    <div className="sb-page">
      <PageHeader title="Send privately" description="Send test stablecoins through the shielded pool on Stellar Testnet." />
      <PrivateRailStatus />
    </div>
  );
}
