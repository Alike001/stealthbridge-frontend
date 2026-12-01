import { Clock } from "lucide-react";

/** Shown at the last step until the SDK's private module is wired in: nothing is sent or simulated. */
export function RailNotice({ action }: { action: string }) {
  return (
    <div className="sb-alert" data-tone="warning" role="note">
      <Clock size={18} aria-hidden />
      <span>
        <strong>{action} opens on Stellar Testnet soon.</strong> Nothing has been submitted. Your keys and this draft stay in your browser.
      </span>
    </div>
  );
}
