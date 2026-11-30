"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronDown, Eye, EyeOff, Fingerprint, Globe2, Layers3 } from "lucide-react";
import { Section, SectionHeading, SiteShell, useHeroEntrance } from "@/components/site/site-shell";

/**
 * Public home. Facts describe what runs on Stellar Testnet today; everything else
 * is labelled planned or not available. The hero visual is the product's own
 * payment review, populated with an explicitly labelled example.
 *
 * Motion: one authored moment (the hero entrance, tiered for reduced motion).
 * No section fades in on scroll; feedback motion lives in the shared CSS layer.
 */

const STEPS = [
  { title: "Create a passkey account", body: "Your phone or laptop creates a passkey. It becomes the only key to your Stellar account, so there's no seed phrase to lose." },
  { title: "Review and approve", body: "Check the recipient and amount, then approve that one payment with Face ID, a fingerprint or your device PIN." },
  { title: "Confirmed on Stellar", body: "The payment counts as sent only once the network records it. Your receipt shows exactly what was sent." },
] as const;

const PUBLIC_TODAY = [
  ["Sender", "Your account address"],
  ["Recipient", "Their Stellar address"],
  ["Amount and asset", "Exact value"],
  ["Time", "When the network recorded it"],
] as const;

/** Mirrors the canonical privacy lock: neither private-payment rail is available (NO_GO). */
const PRIVACY_LATER = [
  { title: "Private personal payments", body: "Could hide who pays whom inside a shielded pool. Deposits and withdrawals would still be public." },
  { title: "Confidential business amounts", body: "Could hide amounts between known businesses. Who pays whom stays visible." },
] as const;

const PRINCIPLES = [
  { title: "Evidence before status", body: "A payment is “confirmed” because the network recorded it, never because a screen said so." },
  { title: "Your keys stay yours", body: "Approvals happen on your device. StealthBridge pays network fees but cannot sign for you." },
  { title: "Privacy claims are earned", body: "On-chain privacy will only be offered from audited, open systems, and labelled exactly." },
  { title: "Open source", body: "Contracts, backend, SDK and app are public, so anyone can check how money and data move." },
] as const;

const ROADMAP = [
  ["USDC and trustlines", "Hold and send Testnet USDC from your account."],
  ["Path payments", "Send one asset and deliver another, with a live quote before you approve."],
  ["Anchors", "Deposit and withdraw through licensed Stellar anchors."],
  ["Payment requests", "Share a link to get paid."],
  ["Private payments", "Only after an audited system passes our release checks."],
] as const;

const FAQ = [
  ["Can I send money with StealthBridge today?", "Yes, on Stellar Testnet. You can create a passkey account and send test assets. Testnet tokens have no value; real-money payments stay off until security reviews and integration checks pass."],
  ["Are my payments private today?", "No. A Stellar payment shows the sender, recipient, asset, amount and time to anyone, and every StealthBridge receipt says so. Drafts you save are encrypted before storage, but that is not on-chain privacy. Private payments are not available yet."],
  ["Who controls my money?", "You do. Only your device's passkey can approve a payment from your account. StealthBridge pays network fees and submits transactions, but it cannot sign for you."],
  ["Is it open source?", "Yes. Contracts, backend, SDK and app are open source. The TypeScript SDK is published on npm as @stealthbridge/sdk."],
] as const;

const PRODUCTS = {
  business: {
    tab: "Business settlement", Icon: Layers3, title: "One workspace for business payments.",
    body: "Organization profiles, team roles, and single or batch payment planning checked before anything is signed. Confidential amounts are not available yet.",
    href: "/business", cta: "Discover StealthBridge Business", from: "Your business", to: "Supplier",
  },
  send: {
    tab: "Personal remittance", Icon: Globe2, title: "A quieter way to send money home.",
    body: "A passkey account you control, payments you approve one by one, and a receipt for each. Local-currency payouts need licensed partners and aren't live yet.",
    href: "/send", cta: "Discover StealthBridge Send", from: "You", to: "Family",
  },
} as const;

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [rail, setRail] = useState<"business" | "send">("business");
  const product = PRODUCTS[rail];
  useHeroEntrance(root);

  return (
    <div ref={root}>
      <SiteShell current="home">
        {/* Hero: the product's own review screen, not a mood picture. */}
        <section className="relative overflow-hidden border-b border-sb-line">
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:min-h-[calc(100svh-4rem)] md:grid-cols-[1.08fr_0.92fr] md:px-8 md:py-16">
            <div className="grid gap-7">
              <h1 data-enter className="hero-reveal sb-h-display m-0 text-sb-ink">
                Money moves.<br />Life stays yours.
              </h1>
              <p data-enter className="hero-reveal sb-lead m-0 text-sb-ink-2">
                Send money across borders from a Stellar account that only your passkey can approve. You check every payment before it goes, and nothing counts as sent until the network confirms it.
              </p>
              <div data-enter className="hero-reveal flex flex-wrap items-center gap-3 max-sm:[&>*]:w-full">
                <Link href="/login" className="sb-btn sb-btn-primary sb-btn-lg">Create your account <ArrowRight size={16} aria-hidden /></Link>
                <a href="#how" className="sb-btn sb-btn-secondary sb-btn-lg">See how it works</a>
              </div>
              <p data-enter className="hero-reveal m-0 text-sm text-sb-ink-3">
                Runs on Stellar Testnet with test assets only. Payments are public on Stellar.
              </p>
            </div>

            <figure data-enter-visual className="m-0" aria-label="Example of the StealthBridge payment review screen">
              <div className="overflow-hidden rounded-[14px] border border-sb-line bg-sb-surface shadow-[var(--sb-shadow-2)]">
                <div className="flex items-center justify-between border-b border-sb-line px-5 py-3.5">
                  <span className="text-sm font-semibold text-sb-ink">Review payment</span>
                  <span className="rounded-full bg-sb-surface-2 px-2.5 py-0.5 text-xs font-medium text-sb-ink-3">Example</span>
                </div>
                <div className="grid gap-5 p-6">
                  <div className="grid gap-1">
                    <span className="text-sm text-sb-ink-3">You send</span>
                    <span className="sb-money text-[2.5rem] font-medium leading-none tracking-[-0.03em] text-sb-ink">125.00 <span className="text-lg text-sb-ink-3">XLM</span></span>
                  </div>
                  <dl className="m-0 grid gap-0 divide-y divide-sb-line rounded-[10px] border border-sb-line text-sm">
                    {[["To", <span key="to">Family <span className="sb-id text-sb-ink-3">GAAACA…7JZX</span></span>], ["Network fee", "Paid by StealthBridge"], ["Arrives", "In about 5 seconds"]].map(([k, v]) => (
                      <div key={String(k)} className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-sb-ink-3">{k}</dt><dd className="m-0 text-right font-medium text-sb-ink">{v}</dd></div>
                    ))}
                  </dl>
                  <div className="flex items-center gap-3 rounded-[10px] bg-sb-primary px-4 py-3.5 text-sb-on-primary">
                    <Fingerprint size={20} aria-hidden />
                    <span className="text-sm font-semibold">Approve with your passkey</span>
                  </div>
                </div>
              </div>
            </figure>
          </div>
        </section>

        {/* How it works: a real sequence, so it is numbered. */}
        <Section id="how" label="how-title">
          <SectionHeading id="how-title" title="Three steps to send, no seed phrase" lead="Sign in with a Stellar wallet once. After that, every payment is a review and a tap on your own device." />
          <ol className="m-0 mt-14 grid list-none gap-10 p-0 md:grid-cols-3 md:gap-8">
            {STEPS.map(({ title, body }, i) => (
              <li key={title} className="grid content-start gap-3 border-t-2 border-sb-ink pt-5 md:border-t">
                <span className="sb-money text-sm font-semibold text-sb-brand">Step {i + 1}</span>
                <h3 className="sb-h-card m-0 text-sb-ink">{title}</h3>
                <p className="m-0 max-w-[40ch] text-[0.9375rem] leading-[1.65] text-sb-ink-2">{body}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* Products */}
        <Section id="products" tone="raised" label="products-title">
          <SectionHeading id="products-title" title="Two products on one account" lead="People sending money home and businesses paying across borders use the same passkey account and the same payment rules." />
          <div className="mt-10 inline-flex rounded-[10px] border border-sb-line bg-sb-bg p-1" role="group" aria-label="Product preview">
            {(["business", "send"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={rail === k} onClick={() => setRail(k)}
                className="rounded-[8px] px-4 py-2 text-sm font-semibold text-sb-ink-2 transition-colors duration-150 hover:text-sb-ink aria-pressed:bg-sb-primary aria-pressed:text-sb-on-primary">
                {PRODUCTS[k].tab}
              </button>
            ))}
          </div>
          <div className="product-feature mt-6 grid overflow-hidden rounded-[14px] border border-sb-line bg-sb-bg md:grid-cols-[1.1fr_0.9fr]">
            <div className="grid content-start gap-4 p-8 md:p-10">
              <product.Icon size={24} aria-hidden className="text-sb-brand" />
              <h3 className="m-0 text-2xl font-semibold tracking-[-0.02em] text-sb-ink">{product.title}</h3>
              <p className="m-0 max-w-[54ch] leading-[1.65] text-sb-ink-2">{product.body}</p>
              <Link href={product.href} className="sb-draw w-fit font-semibold text-sb-brand">{product.cta}</Link>
            </div>
            <div className="grid content-center gap-3 border-t border-sb-line bg-sb-surface p-8 md:border-l md:border-t-0 md:p-10" aria-label="How a payment travels">
              {[product.from, "Confirmed on Stellar", product.to].map((label, i) => (
                <div key={label} className={"flex items-center gap-3 rounded-[10px] border px-4 py-3 text-sm font-medium " + (i === 1 ? "border-sb-brand bg-sb-brand-soft text-sb-ink" : "border-sb-line bg-sb-bg text-sb-ink")}>
                  {i === 1 ? <BadgeCheck size={17} aria-hidden className="text-sb-brand" /> : <span className="h-2 w-2 rounded-full bg-sb-ink-3" aria-hidden />}
                  {label}
                </div>
              ))}
              <p className="m-0 pt-1 text-xs text-sb-ink-3">Public on Stellar today.</p>
            </div>
          </div>
          <p className="m-0 mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/business" className="sb-draw font-semibold text-sb-ink">StealthBridge Business</Link>
            <Link href="/send" className="sb-draw font-semibold text-sb-ink">StealthBridge Send</Link>
          </p>
        </Section>

        {/* Privacy, honestly */}
        <Section id="privacy" label="privacy-title">
          <SectionHeading id="privacy-title" title="What the network can see" lead="Stellar is a public ledger. This is exactly what a StealthBridge payment reveals today, and where private payments really stand." />
          <div className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[14px] border border-sb-line bg-sb-surface p-7">
              <div className="mb-3 flex items-center gap-2.5"><Eye size={17} aria-hidden className="text-sb-ink-3" /><h3 className="sb-h-card m-0 text-sb-ink">Every payment today</h3>
                <span className="ml-auto rounded-full bg-sb-warning-soft px-2.5 py-0.5 text-xs font-semibold text-sb-warning">Public</span></div>
              <dl className="m-0 divide-y divide-sb-line">
                {PUBLIC_TODAY.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[10rem_1fr] gap-4 py-3 text-[0.9375rem] max-sm:grid-cols-1 max-sm:gap-0.5"><dt className="text-sb-ink-3">{k}</dt><dd className="m-0 font-medium text-sb-ink">{v}</dd></div>
                ))}
              </dl>
              <p className="mb-0 mt-4 text-sm text-sb-ink-3">Saved drafts are encrypted in your browser, but that isn&apos;t on-chain privacy.</p>
            </div>
            <div className="rounded-[14px] border border-sb-line bg-sb-surface p-7">
              <div className="mb-3 flex items-center gap-2.5"><EyeOff size={17} aria-hidden className="text-sb-ink-3" /><h3 className="sb-h-card m-0 text-sb-ink">Private payments</h3>
                <span className="ml-auto rounded-full bg-sb-surface-2 px-2.5 py-0.5 text-xs font-semibold text-sb-ink-2">Not available yet</span></div>
              <ul className="m-0 grid list-none gap-4 p-0">
                {PRIVACY_LATER.map(({ title, body }) => <li key={title}><strong className="text-[0.9375rem] text-sb-ink">{title}</strong><p className="mb-0 mt-1 text-sm leading-[1.6] text-sb-ink-2">{body}</p></li>)}
              </ul>
              <p className="mb-0 mt-5 text-sm text-sb-ink-3">Neither protects any payment today. <Link className="sb-draw font-semibold text-sb-brand" href="/platform">Read how we decide</Link></p>
            </div>
          </div>
        </Section>

        {/* Principles: a ruled list, not a card grid. */}
        <Section id="principles" tone="raised" label="principles-title">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading id="principles-title" title="How we make privacy and payment claims" lead="Every status and every privacy statement has to be backed by evidence." />
            <dl className="m-0 grid divide-y divide-sb-line border-y border-sb-line">
              {PRINCIPLES.map(({ title, body }) => (
                <div key={title} className="grid gap-1.5 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <dt className="font-semibold text-sb-ink">{title}</dt>
                  <dd className="m-0 text-[0.9375rem] leading-[1.65] text-sb-ink-2">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Section>

        {/* Roadmap: a status list. */}
        <Section id="next" label="next-title">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading id="next-title" title="What's planned next" lead="Each item ships to Testnet first, with tests and on-chain evidence, before it is described as available." />
            <ul className="m-0 grid list-none divide-y divide-sb-line border-y border-sb-line p-0">
              {ROADMAP.map(([title, body]) => (
                <li key={title} className="flex items-start justify-between gap-6 py-4">
                  <div className="grid gap-0.5"><span className="font-semibold text-sb-ink">{title}</span><span className="text-[0.9375rem] text-sb-ink-2">{body}</span></div>
                  <span className="shrink-0 rounded-full bg-sb-surface-2 px-2.5 py-0.5 text-xs font-medium text-sb-ink-3">Planned</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* FAQ */}
        <Section id="faq" tone="raised" label="faq-title">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading id="faq-title" title="Questions people ask" />
            <div className="grid divide-y divide-sb-line border-y border-sb-line">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold text-sb-ink [&::-webkit-details-marker]:hidden">
                    {q}<ChevronDown size={18} aria-hidden className="shrink-0 text-sb-ink-3 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="m-0 max-w-[65ch] pb-6 text-[0.9375rem] leading-[1.7] text-sb-ink-2">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </Section>

        {/* Closing */}
        <section className="py-20 md:py-28">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 md:flex-row md:items-end md:justify-between md:px-8">
            <div className="grid gap-3">
              <h2 className="sb-h-section m-0 max-w-[20ch] text-sb-ink">Try a payment on Stellar Testnet</h2>
              <p className="m-0 text-sb-ink-2">It takes a minute. Test assets only, nothing real moves.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/login" className="sb-btn sb-btn-primary sb-btn-lg">Open the app</Link>
              <Link href="/send" className="sb-btn sb-btn-secondary sb-btn-lg">Explore personal transfers</Link>
            </div>
          </div>
        </section>
      </SiteShell>
    </div>
  );
}
