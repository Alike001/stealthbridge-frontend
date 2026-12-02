import type { Metadata } from "next";
import { ComingNext } from "@/components/business/coming-next";
import { BusinessGateServer } from "@/components/business/gate-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payouts", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BusinessGateServer id={id}><ComingNext title="Payouts" lines={["Pay suppliers and contractors abroad from this workspace's private balance, one at a time or as a batch. Recipients and amounts stay hidden on the public ledger.", "Payouts open once private payments work end to end on Stellar Testnet. Nothing can be paid from this workspace yet."]} /></BusinessGateServer>;
}
