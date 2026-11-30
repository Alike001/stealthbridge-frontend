import type { Metadata } from "next";
import { requireWalletIdentity } from "@/lib/auth-server";
import { PageHeader } from "@/components/app/page-header";
import { Receive } from "@/components/app/receive";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Receive money — StealthBridge", robots: { index: false, follow: false } };

export default async function ReceivePage() {
  const identity = await requireWalletIdentity();
  return (
    <div className="sb-page">
      <PageHeader title="Receive money" description="Share your address to get paid." />
      <Receive key={identity.address} address={identity.address} />
    </div>
  );
}
