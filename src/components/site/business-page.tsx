"use client";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, FileCheck2, KeyRound, Layers3, Send, UserCheck, UsersRound, Webhook } from "lucide-react";
import { SiteShell } from "@/components/site/site-shell";
import { ClosingCta, Faq, PageHero, SectionHead, StatusTable } from "@/components/site/parts";
import { DURATION, EASE, heroIntro, playOnce, revealOnScroll, usePageMotion } from "@/lib/motion";

const FLOW = [
  { Icon: Send, title: "Payout requested", note: "Finance drafts a supplier payout" },
  { Icon: UserCheck, title: "A second teammate approves", note: "Nothing is sent on one person's say-so" },
  { Icon: BadgeCheck, title: "Paid privately", note: "Recipient and amount hidden on the ledger" },
  { Icon: FileCheck2, title: "Receipt to your auditor", note: "Only the payments they need to see" },
] as const;

const ROLES = [
  ["Owner", "Creates the workspace, manages the team and API access."],
  ["Admin", "Manages the team, API keys and webhooks."],
  ["Approver", "Approves payouts someone else requested."],
  ["Viewer", "Sees the workspace, can't change anything."],
] as const;

const STATUS = [
  ["Team and roles", "live", "Create a workspace, invite teammates by Stellar address, see who has which role."],
  ["API keys and webhooks", "live", "Issue and revoke API keys, register webhook endpoints with a signing secret."],
  ["Private payouts and approvals", "next", "Two-person approval before a private payout is proven and sent."],
  ["Batch payouts", "next", "Pay many contractors in one approved batch."],
  ["Auditor disclosure", "next", "Share a receipt for specific payments, not your history."],
] as const;

const FAQ = [
  ["Can we pay suppliers privately today?", "Not yet. Workspaces, team roles, API keys and webhooks are live on Stellar Testnet. Private payouts with approvals come next, on the same shielded pool as personal payments."],
  ["Does private mean our counterparties are anonymous to us?", "No. You know who you pay. Privacy is from the public ledger: competitors and onlookers can't read your payroll or margins from it."],
  ["What does an auditor see?", "Only what you disclose: a receipt for a specific payment shows its amount, recipient and confirmation. The rest of your history stays private."],
  ["Is StealthBridge a bank?", "No. StealthBridge is software on Stellar Testnet with test assets. It doesn't hold your money, and nothing here moves real funds."],
] as const;

/** Approval flow: request → second approval → paid privately → receipt to auditor. Illustration only. */
function ApprovalFlow() {
  return (
    <figure className="relative m-0 w-full" aria-label="Illustration: a payout is requested, approved by a second teammate, paid privately, and its receipt shared with an auditor">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[84%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[22px]" style={{ background: "radial-gradient(circle, #18565a77 0%, #17686e25 40%, transparent 70%)" }} />
      <div data-m data-board className="sb-glass relative z-10 overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-5 md:px-7">
          <div className="grid gap-1">
            <span className="text-[12px] font-medium text-ink-3">Supplier payout · Example</span>
            <strong className="font-display text-lg font-semibold tracking-[-0.02em]">Two people. One private payment.</strong>
          </div>
          <span className="sb-badge" data-tone="private"><span className="sb-dot" aria-hidden /> Testnet</span>
        </div>
        <ol className="m-0 grid list-none gap-0 p-6 md:p-7">
          {FLOW.map(({ Icon, title, note }, i) => (
            <li key={title} data-step className="sb-flow-step">
              <span className="sb-flow-node">
                <span className="sb-flow-node-lit" data-m data-lit aria-hidden />
                <Icon size={18} aria-hidden />
              </span>
              {i < FLOW.length - 1 ? <span className="sb-flow-line" data-m data-line aria-hidden /> : null}
              <span className="grid gap-0.5 pb-6">
                <strong className="text-[16px] font-semibold">{title}</strong>
                <span className="text-[14px] text-ink-2">{note}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}

export function BusinessPage() {
  const root = useRef<HTMLDivElement>(null);
  usePageMotion(root, (el, q) => {
    const tl = heroIntro(q);
    tl.fromTo(q("[data-board]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: DURATION.section }, 0.1);
    const lit = q("[data-lit]");
    const lines = q("[data-line]");
    lit.forEach((node, i) => {
      const at = 0.45 + i * 0.18;
      tl.fromTo(node, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: EASE.ui }, at);
      if (lines[i]) tl.fromTo(lines[i], { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: 0.18, ease: EASE.draw }, at + 0.12);
    });
    playOnce("business", tl);
    revealOnScroll(el);
  });

  return (
    <div ref={root}>
      <SiteShell current="business">
        <PageHero
          kicker="StealthBridge Business"
          lines={["Pay suppliers abroad.", "Keep your margins yours."]}
          lead="Pay suppliers and contractors abroad in stablecoins without your payroll or margins showing on the public ledger. Team workspaces, roles and API access are live on Stellar Testnet; private payouts with two-person approval come next."
          actions={<>
            <Link href="/app/business/new" className="sb-btn sb-btn-primary sb-btn-lg">Create a business workspace <ArrowUpRight size={18} aria-hidden /></Link>
            <a href="#status" className="sb-btn sb-btn-secondary sb-btn-lg">What&apos;s live <ArrowRight size={18} aria-hidden /></a>
          </>}
          visual={<ApprovalFlow />}
        />

        <section className="sb-section pt-0" aria-labelledby="roles-title">
          <div className="sb-container">
            <SectionHead id="roles-title" kicker="Team" title={<>Roles and approvals,<br />not shared passwords.</>} lead="Each teammate signs in with their own Stellar wallet. Roles decide who manages the team and who approves payouts." />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {ROLES.map(([role, body]) => (
                <article key={role} data-reveal className="sb-panel grid content-start gap-3 !p-6">
                  <UsersRound size={20} className="text-mint" aria-hidden />
                  <h3 className="sb-h3 !text-[20px]">{role}</h3>
                  <p className="text-[15px] text-ink-2">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sb-section pt-0" aria-labelledby="payouts-title">
          <div className="sb-container grid gap-4 lg:grid-cols-2">
            <div data-reveal className="sb-panel grid content-start gap-4 !p-8">
              <div className="flex items-center justify-between gap-3"><Layers3 size={22} className="text-mint" aria-hidden /><span className="sb-badge" data-tone="pending">Coming next</span></div>
              <h2 id="payouts-title" className="sb-h3">Private and batch payouts</h2>
              <p className="text-[15px] text-ink-2">Pay one supplier or a whole contractor run from your workspace&apos;s private balance. Someone requests, a second teammate approves, and only then is the payment proven and sent.</p>
            </div>
            <div data-reveal className="sb-panel grid content-start gap-4 !p-8">
              <div className="flex items-center justify-between gap-3"><FileCheck2 size={22} className="text-mint" aria-hidden /><span className="sb-badge" data-tone="pending">Coming next</span></div>
              <h2 className="sb-h3">Auditor disclosure</h2>
              <p className="text-[15px] text-ink-2">Give an auditor a receipt for the specific payments they ask about. They can check each one against the ledger without seeing the rest of your history.</p>
            </div>
          </div>
        </section>

        <section className="sb-section pt-0" aria-labelledby="api-title">
          <div className="sb-container">
            <SectionHead id="api-title" kicker="API and webhooks" title="Connect your finance stack." lead="Owners and admins issue API keys and register webhook endpoints from the workspace. Keys are shown once and stored only as a hash." />
            <div className="grid gap-4 md:grid-cols-2">
              <div data-reveal className="sb-panel grid content-start gap-3 !p-7">
                <KeyRound size={20} className="text-mint" aria-hidden />
                <h3 className="sb-h3 !text-[20px]">API keys</h3>
                <p className="text-[15px] text-ink-2">Create a key per integration, see when it was made and by whom, revoke it in one click.</p>
              </div>
              <div data-reveal className="sb-panel grid content-start gap-3 !p-7">
                <Webhook size={20} className="text-mint" aria-hidden />
                <h3 className="sb-h3 !text-[20px]">Webhooks</h3>
                <p className="text-[15px] text-ink-2">Register an HTTPS endpoint and get a signing secret. Payment events are delivered once private payouts go live.</p>
              </div>
            </div>
            <p data-reveal className="mt-6"><Link href="/developers" className="sb-link">See the SDK and API <ArrowRight size={15} aria-hidden /></Link></p>
          </div>
        </section>

        <section className="sb-section pt-0" aria-labelledby="status-title" id="status">
          <div className="sb-container">
            <SectionHead id="status-title" kicker="Status" title="What's live today." lead="On Stellar Testnet with test assets. Nothing here moves real money." />
            <StatusTable rows={STATUS} caption="StealthBridge Business features and their status" />
          </div>
        </section>

        <Faq items={FAQ} />
        <ClosingCta kicker="StealthBridge Business" title={<>Set up your team now.<br />Pay privately next.</>} href="/app/business/new" label="Create a business workspace" />
      </SiteShell>
    </div>
  );
}
