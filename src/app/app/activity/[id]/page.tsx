import type { Metadata } from "next";
import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { requireWalletIdentity } from "@/lib/auth-server";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Receipt", robots: { index: false, follow: false } };

/** A receipt is built from this device's notes and the confirmed transaction; none exist before private payments open. */
export default async function ReceiptPage() {
  await requireWalletIdentity();
  return (
    <div className="sb-page max-w-[640px]">
      <PageHeader title="Receipt" />
      <section className="sb-panel">
        <EmptyState icon={<FileQuestion size={20} aria-hidden />} title="We can't find this payment"
          action={<Link href="/app/activity" className="sb-btn sb-btn-secondary">Back to activity</Link>}>
          Receipts come from payments confirmed on Stellar and stored on this device.
        </EmptyState>
      </section>
    </div>
  );
}
