"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, EyeOff, Plus, Send, Wallet } from "lucide-react";
import { formatAmount, readPublicAccount, type PublicAccount } from "@/lib/horizon";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { PageHeader } from "@/components/app/page-header";

type Load = { status: "loading" } | { status: "error" } | { status: "ready"; account: PublicAccount };

/**
 * Balance: public and private kept visibly apart. The public side is read
 * from Stellar Testnet; the private side comes from the shielded pool once
 * private payments are set up on this device. Nothing is invented.
 */
export function Dashboard({ address }: { address: string }) {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const refresh = useCallback((signal?: AbortSignal) => {
    setLoad({ status: "loading" });
    readPublicAccount(address, signal)
      .then((account) => { if (!signal?.aborted) setLoad({ status: "ready", account }); })
      .catch(() => { if (!signal?.aborted) setLoad({ status: "error" }); });
  }, [address]);
  useEffect(() => {
    const ctl = new AbortController();
    refresh(ctl.signal);
    return () => ctl.abort();
  }, [refresh]);

  return (
    <div className="sb-page">
      <PageHeader title="Balance" description="What you hold publicly on Stellar, and what you hold privately in the shielded pool." />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <section className="sb-panel grid gap-6 md:!p-8" aria-labelledby="private-title">
        <div className="sb-card-row">
          <h2 id="private-title" className="sb-section-title flex items-center gap-2"><EyeOff size={18} className="text-mint" aria-hidden /> Private balance</h2>
          <Badge tone="private">Only you can see it</Badge>
        </div>
        <EmptyState compact icon={<EyeOff size={20} aria-hidden />} title="Private balance unavailable"
          action={<Link href="/app/shield" className="sb-btn sb-btn-secondary"><Plus size={16} aria-hidden /> How adding funds will work</Link>}>
          We can&apos;t read private funds on this device yet, so no amount is shown. Adding funds is public; payments inside the pool hide the recipient and amount.
        </EmptyState>
      </section>

      <section className="sb-panel grid gap-5 md:!p-8" aria-labelledby="public-title" aria-busy={load.status === "loading"}>
        <div className="sb-card-row">
          <h2 id="public-title" className="sb-section-title flex items-center gap-2"><Wallet size={18} className="text-public" aria-hidden /> Public balance</h2>
          <Badge tone="public">Visible on Stellar</Badge>
        </div>
        {load.status === "loading" ? (
          <div className="grid gap-3" role="status" aria-label="Loading your public balance"><Skeleton h={40} w="45%" /><Skeleton h={18} w="30%" /></div>
        ) : load.status === "error" ? (
          <ErrorState title="We couldn't read your balance from Stellar." onRetry={() => refresh()}>Nothing was changed. Stellar Testnet may be busy.</ErrorState>
        ) : load.account.status === "not-found" ? (
          <EmptyState compact icon={<Wallet size={20} aria-hidden />} title="This account isn't on Testnet yet"
            action={<a className="sb-btn sb-btn-secondary" href={`https://friendbot.stellar.org/?addr=${address}`} target="_blank" rel="noreferrer">Fund it with Friendbot</a>}>
            Stellar accounts exist once they hold some XLM. Friendbot sends free test XLM.
          </EmptyState>
        ) : (
          <ul className="m-0 grid list-none gap-2 p-0">
            {load.account.balances.map((b) => (
              <li key={`${b.code}:${b.issuer ?? ""}`} className="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-0">
                <span className="text-ink-2">{b.code}</span>
                <span className="sb-amount sb-amount-lg">{formatAmount(b.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:flex">
        <Link href="/app/send" className="sb-btn sb-btn-secondary"><Send size={16} aria-hidden /> Send privately</Link>
        <Link href="/app/receive" className="sb-btn sb-btn-secondary"><ArrowDownLeft size={16} aria-hidden /> Receive</Link>
      </div>
    </div>
  );
}
