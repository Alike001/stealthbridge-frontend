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
      <div className="grid min-h-[calc(100vh-4rem-9rem)] place-items-center px-5 py-16">
        <div className="w-full max-w-md rounded-2xl border border-sb-line bg-sb-surface p-8 shadow-[var(--sb-shadow-2)] md:p-10">
          <h1 className="m-0 text-2xl font-semibold tracking-tight text-sb-ink">Sign in to StealthBridge</h1>
          <p className="mb-7 mt-2 text-[15px] leading-6 text-sb-ink-2">Use the Stellar wallet you already have. Stellar Testnet only.</p>
          <WalletSignIn destination={destination} />
          <p className="mb-0 mt-7 border-t border-sb-line pt-5 text-sm text-sb-ink-3">
            New here? <Link className="font-medium text-sb-brand hover:underline" href="/#how">See how StealthBridge works</Link>
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
