import { Receipt } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";

/** Activity and receipts. Entries come only from confirmed chain records, so it is empty until private payments ship. */
export function Activity() {
  return (
    <div className="sb-page">
      <PageHeader title="Activity" description="Your private payments and their receipts." />
      <section className="sb-card sb-empty">
        <span className="sb-empty-icon"><Receipt size={22} aria-hidden /></span>
        <h2 className="sb-section-title">No payments yet</h2>
        <p>Each private payment will appear here once Stellar confirms it, with a receipt that shows what was private and what was public.</p>
      </section>
    </div>
  );
}
