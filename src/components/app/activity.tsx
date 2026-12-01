import Link from "next/link";
import { Receipt as ReceiptIcon } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/ui/states";

/** Activity and receipts: only payments the chain has confirmed, read from this device's notes. */
export function Activity() {
  return (
    <div className="sb-page">
      <PageHeader title="Activity" description="Your private payments, each with a receipt of what was private and what was public." />
      <section className="sb-panel">
        <EmptyState icon={<ReceiptIcon size={20} aria-hidden />} title="No payments yet"
          action={<Link href="/app/shield" className="sb-btn sb-btn-secondary">Add funds privately</Link>}>
          Each payment appears here once Stellar confirms it, never before.
        </EmptyState>
      </section>
    </div>
  );
}
