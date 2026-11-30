import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireWalletIdentity } from "@/lib/auth-server";
import { SmartAccountPayment } from "@/components/smart-account-payment";
import { PageHeader } from "@/components/app/page-header";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Send money — StealthBridge", robots: { index: false, follow: false } };

export default async function AppSend({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const identity = await requireWalletIdentity();
  // Corridor deep links (public route explorer, older bookmarks) belong to the route planner.
  const { corridor, to } = await searchParams;
  if (typeof corridor === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(corridor)) {
    redirect(`/app/routes?corridor=${corridor.toLowerCase()}`);
  }
  return (
    <div className="sb-page">
      <PageHeader title="Send money" description="You approve every payment with your passkey. StealthBridge pays the network fee." />
      {/* Prefill only a well-formed payable address (from Recipients); never trusted beyond the form. */}
      <SmartAccountPayment address={identity.address} initialTo={typeof to === "string" && /^[GC][A-Z2-7]{55}$/.test(to) ? to : ""} />
    </div>
  );
}
