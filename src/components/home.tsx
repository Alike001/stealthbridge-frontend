"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, ChevronDown, Coins, Eye, EyeOff, Fingerprint, Globe2, KeyRound,
  Layers3, LockKeyhole, QrCode, Receipt, Repeat2, ShieldCheck, Sparkles,
} from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { Section, SectionHeading, SiteShell } from "@/components/site/site-shell";

/**
 * Public home. Facts describe what runs on Stellar Testnet today; everything
 * else is labelled planned or not available. Illustrations carry no real data.
 *
 * Motion (GSAP): a one-time hero intro and once-only reveals below the fold.
 * Content is fully visible without JavaScript and under reduced motion.
 */

const STEPS = [
  { Icon: Fingerprint, title: "Create a passkey account", body: "Your phone or laptop creates a passkey, and it becomes the only key to your new Stellar account. No seed phrase to lose." },
  { Icon: KeyRound, title: "Review, then approve", body: "Check the recipient and amount, then approve that one payment with your passkey. We pay the network fee but can't move your money." },
  { Icon: BadgeCheck, title: "Confirmed by the ledger", body: "A payment counts as sent only once Stellar records it. You get a receipt with the details of what was sent." },
] as const;

const TODAY = [
  { Icon: Fingerprint, label: "Passkey accounts" },
  { Icon: KeyRound, label: "Device-approved payments" },
  { Icon: Coins, label: "Network fees covered" },
  { Icon: Receipt, label: "Ledger-confirmed receipts" },
  { Icon: LockKeyhole, label: "Encrypted saved drafts" },
] as const;

/** What any observer can read from a StealthBridge payment today. */
const PUBLIC_TODAY = [
  ["Sender", "Your account address"],
  ["Recipient", "Their Stellar address"],
  ["Amount and asset", "Exact value"],
  ["Time", "Ledger timestamp"],
] as const;

/** Mirrors the canonical privacy lock: neither private-payment rail is available (NO_GO). */
const PRIVACY_LATER = [
  { title: "Personal private payments", body: "Could hide who pays whom inside a shielded pool. Deposits and withdrawals would still be public." },
  { title: "Business confidential amounts", body: "Could hide amounts between known businesses. Who pays whom stays visible." },
] as const;

const PRINCIPLES = [
  { Icon: ShieldCheck, title: "Evidence, not assertions", body: "“Confirmed” and “completed” come from what the ledger records, never from a screen that says so." },
  { Icon: LockKeyhole, title: "Protected where it matters", body: "Keys stay on your device and drafts are encrypted. On-chain privacy only from audited, open systems." },
  { Icon: Sparkles, title: "Open by default", body: "Contracts, backend, SDK and app are open source, so anyone can check how money and data move." },
] as const;

const ROADMAP = [
  { Icon: Coins, title: "USDC & trustlines", body: "Hold and send Testnet USDC from your account." },
  { Icon: Repeat2, title: "Path payments", body: "Send one asset, deliver another, with a live quote first." },
  { Icon: Globe2, title: "Anchors", body: "Deposit and withdraw through licensed Stellar anchors." },
  { Icon: QrCode, title: "Payment requests", body: "Share a link to get paid." },
  { Icon: EyeOff, title: "Private payments", body: "Only after an audited system passes our release checks." },
] as const;

const FAQ = [
  ["Can I send money with StealthBridge today?", "Yes, on Stellar Testnet. You can create a passkey account and send test assets. Testnet tokens have no value; real-money payments stay off until security reviews and integration checks pass."],
  ["Are my payments private today?", "No. A Stellar payment shows sender, recipient, asset, amount and time to anyone, and every StealthBridge receipt says so. Drafts you save are encrypted before storage, but that is not on-chain privacy. Private payments are not available yet."],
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

  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .fromTo(".hero-reveal", { opacity: 0, y: 28 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.8 })
        .fromTo(".hero-card", { opacity: 0, y: 32, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.9 }, "-=0.55");
      gsap.to(".hero-float", { y: -8, duration: 3.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.utils.toArray<HTMLElement>(".lp-reveal").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        const items = el.querySelectorAll<HTMLElement>(".lp-reveal-item");
        const targets: HTMLElement[] = items.length ? Array.from(items) : [el];
        ScrollTrigger.create({
          trigger: el, start: "top 88%", once: true,
          onEnter: () => gsap.fromTo(targets, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, ease: "expo.out", stagger: 0.08, clearProps: "transform,opacity" }),
        });
      });
    }, root);
    document.documentElement.dataset.stealthbridgeGsapTriggers = String(ScrollTrigger.getAll().length);
    return () => {
      ctx.revert();
      document.documentElement.dataset.stealthbridgeGsapTriggers = String(ScrollTrigger.getAll().length);
    };
  }, []);

  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current.querySelector(".product-feature");
    if (el) gsap.fromTo(el, { opacity: 0.6, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", overwrite: true });
  }, [rail]);

  return (
    <div ref={root}>
      <SiteShell current="home">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute right-[-12rem] top-10 h-[480px] w-[480px] rounded-full bg-sb-brand-soft opacity-70 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 md:grid-cols-[1.05fr_0.95fr] md:px-8 md:pb-28 md:pt-24">
            <div className="grid gap-6">
              <span className="hero-reveal inline-flex w-fit items-center gap-2 rounded-full border border-sb-line bg-sb-surface px-3 py-1 text-xs font-semibold text-sb-ink-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sb-brand" /> Cross-border payments on Stellar
              </span>
              <h1 className="hero-reveal m-0 text-5xl font-semibold leading-[1.02] tracking-[-0.045em] text-sb-ink md:text-6xl">
                Money moves.<br /><span className="text-sb-brand">Life stays yours.</span>
              </h1>
              <p className="hero-reveal m-0 max-w-xl text-lg leading-8 text-sb-ink-2">
                A Stellar account secured by your device&apos;s passkey, for people sending money home and businesses paying across borders. You approve every payment; nothing counts as sent until the ledger confirms it.
              </p>
              <div className="hero-reveal flex flex-wrap items-center gap-3">
                <Link href="/login" className="sb-btn sb-btn-primary sb-btn-lg">Get started <ArrowRight size={16} aria-hidden /></Link>
                <a href="#how" className="sb-btn sb-btn-secondary sb-btn-lg">See how it works</a>
              </div>
              <p className="hero-reveal m-0 flex items-center gap-2 text-sm text-sb-ink-3">
                <ShieldCheck size={15} aria-hidden className="text-sb-brand" /> Stellar Testnet only: no real money moves. Payments are public on Stellar.
              </p>
            </div>
            <div className="hero-card relative" role="group" aria-label="Illustration of a StealthBridge payment, not real account data">
              <div className="rounded-3xl border border-sb-line bg-sb-surface p-6 shadow-[var(--sb-shadow-2)]">
                <div className="flex items-center justify-between text-xs font-semibold text-sb-ink-3">
                  <span>New payment</span><span className="rounded-full bg-sb-warning-soft px-2.5 py-1 text-sb-warning">Testnet</span>
                </div>
                <div className="mt-6 grid gap-3">
                  {[["To", "Family · G…7JZX"], ["Amount", "125.00 XLM"], ["Network fee", "Covered by StealthBridge"]].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between rounded-xl bg-sb-surface-2 px-4 py-3 text-sm">
                      <span className="text-sb-ink-3">{k}</span><span className="font-medium text-sb-ink">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-sb-line px-4 py-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-sb-brand-soft text-sb-brand"><Fingerprint size={20} aria-hidden /></span>
                  <div className="grid text-sm"><strong className="text-sb-ink">Approve with your passkey</strong><span className="text-sb-ink-3">Face ID, fingerprint or PIN</span></div>
                </div>
                <p className="mb-0 mt-4 text-center text-[11px] uppercase tracking-[0.12em] text-sb-ink-3">Illustration · not real account data</p>
              </div>
              <div className="hero-float absolute -right-4 -top-5 hidden items-center gap-3 rounded-2xl border border-sb-line bg-sb-surface px-4 py-3 shadow-[var(--sb-shadow-2)] sm:flex">
                <BadgeCheck size={18} aria-hidden className="text-sb-success" />
                <div className="grid text-xs"><span className="text-sb-ink-3">Receipt</span><strong className="text-sb-ink">Confirmed on Stellar</strong></div>
              </div>
            </div>
          </div>
        </section>

        {/* Working today */}
        <section aria-label="Working today on Stellar Testnet" className="border-y border-sb-line bg-sb-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-6 md:px-8">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-sb-brand">Working today on Testnet</span>
            <ul className="m-0 flex flex-1 list-none flex-wrap gap-x-7 gap-y-2 p-0 text-sm font-medium text-sb-ink-2">
              {TODAY.map(({ Icon, label }) => <li key={label} className="inline-flex items-center gap-2"><Icon size={15} aria-hidden className="text-sb-brand" />{label}</li>)}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <Section id="how" label="how-title">
          <div className="lp-reveal">
            <SectionHeading id="how-title" eyebrow="How it works" title="Three steps. No seed phrase." lead="Sign in with a Stellar wallet once. From then on, every payment is a review and a tap on your own device." />
            <ol className="m-0 mt-12 grid list-none gap-5 p-0 md:grid-cols-3">
              {STEPS.map(({ Icon, title, body }, i) => (
                <li key={title} className="lp-reveal-item rounded-2xl border border-sb-line bg-sb-surface p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-sb-brand-soft text-sb-brand"><Icon size={20} aria-hidden /></span>
                    <span className="font-mono text-xs text-sb-ink-3">0{i + 1}</span>
                  </div>
                  <h3 className="mb-2 mt-6 text-lg font-semibold tracking-tight text-sb-ink">{title}</h3>
                  <p className="m-0 text-[15px] leading-7 text-sb-ink-2">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Section>

        {/* Products */}
        <Section id="products" tone="raised" label="products-title">
          <SectionHeading id="products-title" eyebrow="Our products" title="One purpose. Built for real life." lead="One account model, two experiences: people sending money home, and businesses paying across borders." />
          <div className="mt-10 inline-flex rounded-full border border-sb-line bg-sb-bg p-1" role="group" aria-label="Product preview">
            {(["business", "send"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={rail === k} onClick={() => setRail(k)}
                className="rounded-full px-4 py-2 text-sm font-semibold text-sb-ink-2 transition-colors aria-pressed:bg-sb-primary aria-pressed:text-sb-on-primary">
                {PRODUCTS[k].tab}
              </button>
            ))}
          </div>
          <div className="product-feature mt-6 grid overflow-hidden rounded-3xl border border-sb-line bg-sb-bg md:grid-cols-2">
            <div className="grid content-start gap-4 p-8 md:p-10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sb-brand-soft text-sb-brand"><product.Icon size={22} aria-hidden /></span>
              <h3 className="m-0 text-2xl font-semibold tracking-tight text-sb-ink">{product.title}</h3>
              <p className="m-0 leading-7 text-sb-ink-2">{product.body}</p>
              <Link href={product.href} className="inline-flex w-fit items-center gap-1.5 font-semibold text-sb-brand hover:underline">{product.cta} <ArrowUpRight size={16} aria-hidden /></Link>
            </div>
            <div className="grid content-center gap-4 border-t border-sb-line bg-sb-surface p-8 md:border-l md:border-t-0 md:p-10">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sb-ink-3">Product concept · not payment data</span>
              <div className="flex items-center gap-3">
                {[product.from, "Ledger confirms", product.to].map((label, i) => (
                  <div key={label} className="contents">
                    <div className={"grid flex-1 place-items-center gap-1 rounded-xl border px-3 py-4 text-center text-sm font-semibold " + (i === 1 ? "border-sb-brand bg-sb-brand-soft text-sb-brand" : "border-sb-line bg-sb-bg text-sb-ink")}>
                      {i === 1 ? <BadgeCheck size={18} aria-hidden /> : null}{label}
                    </div>
                    {i < 2 ? <ArrowRight size={16} aria-hidden className="shrink-0 text-sb-ink-3" /> : null}
                  </div>
                ))}
              </div>
              <span className="text-xs text-sb-ink-3">Public on Stellar today</span>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/business" className="sb-btn sb-btn-secondary">StealthBridge Business</Link>
            <Link href="/send" className="sb-btn sb-btn-secondary">StealthBridge Send</Link>
          </div>
        </Section>

        {/* Privacy, honestly */}
        <Section id="privacy" label="privacy-title">
          <div className="lp-reveal">
            <SectionHeading id="privacy-title" eyebrow="Privacy, honestly" title="What the ledger sees." lead="Stellar is a public ledger. Here is exactly what a StealthBridge payment reveals today, and where private payments really stand." />
            <div className="mt-10 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="lp-reveal-item rounded-2xl border border-sb-line bg-sb-surface p-7">
                <div className="mb-4 flex items-center gap-2.5"><Eye size={17} aria-hidden className="text-sb-ink-3" /><strong className="text-sb-ink">Every payment today</strong>
                  <span className="ml-auto rounded-full bg-sb-warning-soft px-3 py-1 text-xs font-semibold text-sb-warning">Public</span></div>
                <dl className="m-0 divide-y divide-sb-line">
                  {PUBLIC_TODAY.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[150px_1fr] gap-4 py-3 text-sm max-sm:grid-cols-1 max-sm:gap-1"><dt className="text-sb-ink-3">{k}</dt><dd className="m-0 font-medium text-sb-ink">{v}</dd></div>
                  ))}
                </dl>
                <p className="mb-0 mt-4 text-sm text-sb-ink-3">Saved drafts are encrypted in your browser, but that isn&apos;t on-chain privacy.</p>
              </div>
              <div className="lp-reveal-item rounded-2xl border border-sb-line bg-sb-surface p-7">
                <div className="mb-4 flex items-center gap-2.5"><EyeOff size={17} aria-hidden className="text-sb-ink-3" /><strong className="text-sb-ink">Private payments</strong>
                  <span className="ml-auto rounded-full bg-sb-surface-2 px-3 py-1 text-xs font-semibold text-sb-ink-2">Not available yet</span></div>
                <ul className="m-0 grid list-none gap-4 p-0">
                  {PRIVACY_LATER.map(({ title, body }) => <li key={title}><strong className="text-sm text-sb-ink">{title}</strong><p className="mb-0 mt-1 text-sm leading-6 text-sb-ink-2">{body}</p></li>)}
                </ul>
                <p className="mb-0 mt-4 text-sm text-sb-ink-3">Neither protects any payment today. <Link className="font-medium text-sb-brand hover:underline" href="/platform">How we decide</Link></p>
              </div>
            </div>
          </div>
        </Section>

        {/* Principles */}
        <Section id="principles" tone="raised" label="principles-title">
          <div className="lp-reveal">
            <SectionHeading id="principles-title" eyebrow="Our approach" title="Privacy you can reason about." lead="A privacy claim appears here only after the mechanism behind it is implemented and verified." />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {PRINCIPLES.map(({ Icon, title, body }) => (
                <article key={title} className="lp-reveal-item rounded-2xl border border-sb-line bg-sb-bg p-7">
                  <Icon size={20} aria-hidden className="text-sb-brand" />
                  <h3 className="mb-2 mt-5 text-lg font-semibold tracking-tight text-sb-ink">{title}</h3>
                  <p className="m-0 text-[15px] leading-7 text-sb-ink-2">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </Section>

        {/* Roadmap */}
        <Section id="next" label="next-title">
          <SectionHeading id="next-title" eyebrow="What's next" title="Planned, not promised." lead="Each item ships to Testnet first, with tests and on-chain evidence, before it is described as available." />
          <ol className="m-0 mt-10 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-5">
            {ROADMAP.map(({ Icon, title, body }) => (
              <li key={title} className="grid content-start gap-3 rounded-2xl border border-sb-line bg-sb-surface p-5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sb-surface-2 text-sb-ink-2"><Icon size={16} aria-hidden /></span>
                <span className="w-fit rounded-full bg-sb-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-sb-ink-3">Planned</span>
                <h3 className="m-0 text-base font-semibold text-sb-ink">{title}</h3>
                <p className="m-0 text-sm leading-6 text-sb-ink-2">{body}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* FAQ */}
        <Section id="faq" tone="raised" label="faq-title">
          <SectionHeading id="faq-title" eyebrow="Questions" title="Straight answers." />
          <div className="mt-10 grid gap-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-sb-line bg-sb-bg open:border-sb-brand">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[15px] font-semibold text-sb-ink [&::-webkit-details-marker]:hidden">
                  {q}<ChevronDown size={18} aria-hidden className="shrink-0 text-sb-ink-3 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="m-0 px-6 pb-6 text-sm leading-7 text-sb-ink-2">{a}</p>
              </details>
            ))}
          </div>
        </Section>

        {/* Closing */}
        <section className="py-20 md:py-24">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 md:flex-row md:items-center md:justify-between md:px-8">
            <h2 className="m-0 max-w-xl text-3xl font-semibold tracking-tight text-sb-ink md:text-4xl">Ready to try it on Testnet?</h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/login" className="sb-btn sb-btn-primary sb-btn-lg">Open the app <ArrowUpRight size={16} aria-hidden /></Link>
              <Link href="/send" className="sb-btn sb-btn-secondary sb-btn-lg">Explore personal transfers</Link>
            </div>
          </div>
        </section>
      </SiteShell>
    </div>
  );
}
