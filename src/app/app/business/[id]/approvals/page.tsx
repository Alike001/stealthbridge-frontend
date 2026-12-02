import type { Metadata } from "next";
import { ComingNext } from "@/components/business/coming-next";
import { BusinessGateServer } from "@/components/business/gate-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Approvals", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BusinessGateServer id={id}><ComingNext title="Approvals" lines={["Every private payout needs a second teammate to approve it before it is proven and sent, so no single person can move money.", "Approvals open together with private payouts. Give teammates the approver role on the Team page now."]} /></BusinessGateServer>;
}
