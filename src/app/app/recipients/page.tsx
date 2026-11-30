import type { Metadata } from "next";
import { requireWalletIdentity } from "@/lib/auth-server";
import { PageHeader } from "@/components/app/page-header";
import { Recipients } from "@/components/app/recipients";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Recipients — StealthBridge", robots: { index: false, follow: false } };

export default async function RecipientsPage() {
  const identity = await requireWalletIdentity();
  return (
    <div className="sb-page">
      <PageHeader title="Recipients" description="People and accounts you pay." />
      <Recipients key={identity.address} address={identity.address} />
    </div>
  );
}
