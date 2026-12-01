import type { ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

export type ReceiptRow = { label: string; value: ReactNode; visibility: "private" | "public" };

/** The signature surface: every row says who can see it. */
export function Receipt({ rows }: { rows: readonly ReceiptRow[] }) {
  return (
    <dl className="sb-receipt m-0">
      {rows.map((r) => (
        <div key={r.label} className="sb-receipt-row">
          <dt>{r.label}</dt>
          <dd className="sb-amount">{r.value}</dd>
          <span className="sb-receipt-who">
            {r.visibility === "private" ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-mint"><EyeOff size={14} aria-hidden /> Only you and the recipient</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-public"><Eye size={14} aria-hidden /> Public on Stellar</span>
            )}
          </span>
        </div>
      ))}
    </dl>
  );
}
