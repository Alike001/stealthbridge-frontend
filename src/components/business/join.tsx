"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Building2, Loader2 } from "lucide-react";
import { LINK_TOKEN, submitTeamInviteAction, type JoinedByLink } from "@/lib/team-invites";

const KEY = "sb:join-token";
type State =
  | { step: "checking" } | { step: "missing" } | { step: "sign-in" } | { step: "ready"; address: string }
  | { step: "joining" } | { step: "joined"; org: JoinedByLink } | { step: "error"; message: string };

/**
 * Opens a single-use invitation link (/join#sbinv_…). The token travels in the
 * URL fragment, so it never reaches a server log; it waits in this tab's
 * sessionStorage while the visitor signs in, and is removed once used.
 */
export function JoinBusiness() {
  const [state, setState] = useState<State>({ step: "checking" });
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    let t: string | null = null;
    try {
      const fromHash = location.hash.slice(1);
      if (LINK_TOKEN.test(fromHash)) { sessionStorage.setItem(KEY, fromHash); history.replaceState(null, "", "/join"); }
      t = sessionStorage.getItem(KEY);
    } catch { t = LINK_TOKEN.test(location.hash.slice(1)) ? location.hash.slice(1) : null; }
    const valid = t && LINK_TOKEN.test(t) ? t : null;
    void fetch("/api/auth/session", { cache: "no-store" }).then((r) => r.json()).then((s: { authenticated?: boolean; address?: string }) => {
      setToken(valid);
      if (!valid) setState({ step: "missing" });
      else if (s.authenticated && s.address) setState({ step: "ready", address: s.address });
      else setState({ step: "sign-in" });
    }).catch(() => setState({ step: "error", message: "We couldn't check your sign-in. Reload to try again." }));
  }, []);

  async function join() {
    if (!token) return;
    setState({ step: "joining" });
    try {
      const org = await submitTeamInviteAction({ action: "accept_link", token }) as JoinedByLink;
      try { sessionStorage.removeItem(KEY); } catch { /* nothing stored */ }
      setState({ step: "joined", org });
    } catch (e) { setState({ step: "error", message: e instanceof Error ? e.message : "The invitation couldn't be used." }); }
  }

  return (
    <div className="sb-glass w-full max-w-[480px] p-8 md:p-10">
      <span className="sb-kicker">Business invitation</span>
      <h1 className="sb-h1 mt-4">Join a business</h1>
      <div className="mt-6 grid gap-4" aria-live="polite">
        {state.step === "checking" || state.step === "joining" ? <p className="flex items-center gap-2 text-ink-2"><Loader2 size={16} className="sb-spin" aria-hidden /> {state.step === "joining" ? "Joining…" : "Checking your invitation…"}</p> : null}
        {state.step === "missing" ? <p className="text-ink-2">This page needs an invitation link from a business owner or admin. Ask them to send it again.</p> : null}
        {state.step === "sign-in" ? <>
          <p className="text-ink-2">Sign in with your Stellar wallet first. You&apos;ll come back here to accept; you join as a viewer.</p>
          <Link href="/login?next=/join" className="sb-btn sb-btn-primary sb-btn-lg sb-btn-block">Sign in to accept <ArrowRight size={16} aria-hidden /></Link>
        </> : null}
        {state.step === "ready" ? <>
          <p className="text-ink-2">You&apos;re signed in as <span className="sb-mono">{state.address.slice(0, 6)}…{state.address.slice(-6)}</span>. Accepting adds this wallet to the business as a viewer. The link then stops working.</p>
          <button type="button" className="sb-btn sb-btn-primary sb-btn-lg sb-btn-block" onClick={() => void join()}><Building2 size={17} aria-hidden /> Accept invitation</button>
        </> : null}
        {state.step === "joined" ? <>
          <p className="sb-alert" data-tone="success" role="status">You joined {state.org.organization_name} as a viewer.</p>
          <Link href={`/app/business/${state.org.organization_id}`} className="sb-btn sb-btn-primary sb-btn-block">Open the workspace <ArrowRight size={16} aria-hidden /></Link>
        </> : null}
        {state.step === "error" ? <p className="sb-alert" data-tone="danger" role="alert">{state.message}</p> : null}
      </div>
    </div>
  );
}
