import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { WalletSignIn } from "@/components/wallet-sign-in";
import { SiteShell } from "@/components/site/site-shell";
import { currentWalletIdentity } from "@/lib/auth-server";
import { validAccountDestination } from "@/lib/account-destination";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sign in — StealthBridge", description: "Sign in to StealthBridge with your Stellar wallet.", robots: { index: false, follow: false } };

/** Sign-in: one sentence, one action, one reassurance. Everything else lives on the product pages. */
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const destination = validAccountDestination(params.next) ? params.next : "/app";
  const identity = await currentWalletIdentity();
  if (identity) redirect(destination);
  return (
    <SiteShell current="login">
      <div className="sb-container grid min-h-[calc(100dvh-16rem)] place-items-center py-16">
        <div className="sb-glass w-full max-w-[460px] p-8 md:p-10">
          <span className="sb-kicker">Stellar Testnet</span>
          <h1 className="sb-h1 mt-4">Connect your wallet</h1>
          <p className="mt-3 text-[16px] text-ink-2">Use any Stellar wallet you already have. You approve one sign-in request; it can&apos;t move funds.</p>
          <div className="mt-8">
            <WalletSignIn destination={destination} />
          </div>
          <p className="mt-8 border-t border-line pt-5 text-[15px] text-ink-2">
            New here? <Link className="font-semibold text-mint underline-offset-4 hover:underline" href="/#how">See how a private payment works</Link>
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
