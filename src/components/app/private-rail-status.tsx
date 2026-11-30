import { EyeOff, Eye } from "lucide-react";

/**
 * What private payments will and won't hide, stated before the rail ships.
 * Every line must stay true (CLAUDE.md §4 "Privacy limits"): deposits,
 * withdrawals and the submitting address are public; recipient and amount of a
 * transfer inside the shielded pool are not.
 */
export function PrivateRailStatus({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className="sb-card" aria-labelledby="rail-status-title">
      <div className="sb-card-row" style={{ alignItems: "center" }}>
        <H id="rail-status-title" className="sb-section-title">Private payments on Stellar Testnet</H>
        <span className="sb-badge" data-tone="neutral">Being built</span>
      </div>
      <p className="sb-subtle">
        You will move test stablecoins into a shielded pool, send them privately, and withdraw them to any Stellar address.
        Nothing can be sent from this app until that works end to end on Testnet.
      </p>
      <dl className="sb-details">
        <dt><EyeOff size={14} aria-hidden /> Hidden inside the pool</dt>
        <dd>Who receives a private payment, and how much.</dd>
        <dt><Eye size={14} aria-hidden /> Public on Stellar</dt>
        <dd>Moving money into the pool and out of it, and the fact that your address made a private payment.</dd>
      </dl>
    </section>
  );
}
