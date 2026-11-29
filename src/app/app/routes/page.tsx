import type { Metadata } from "next";
import { requireWalletIdentity } from "@/lib/auth-server";
import { CustomerPaymentWorkspace } from "@/components/customer-payment-workspace";
import { PageHeader } from "@/components/app/page-header";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cross-border routes — StealthBridge", robots: { index: false, follow: false } };

export default async function RoutesPage() {
  const identity = await requireWalletIdentity();
  return (
    <div className="sb-page">
      <PageHeader title="Cross-border routes" description="Plan a transfer on a configured route. Fiat payouts aren't available yet." />
      <CustomerPaymentWorkspace flow="send" identityAddress={identity.address} />
    </div>
  );
}
