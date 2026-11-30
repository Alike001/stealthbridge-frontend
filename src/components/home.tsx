"use client";
import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Eye, EyeOff } from "lucide-react";
import { Section, SectionHeading, SiteShell, useHeroEntrance } from "@/components/site/site-shell";

/**
 * Public home. Describes confidential stablecoin payments on Stellar and says
 * plainly that they are being built on Testnet. Every privacy statement must
 * stay true (CLAUDE.md §4): deposits, withdrawals and the submitting address
 * are public; recipient and amount inside the shielded pool are not.
 *
 * Motion: one authored moment (the hero entrance, tiered for reduced motion).
 */

const STEPS = [
  { title: "Shield", body: "Move test stablecoins from your Stellar wallet into a shielded pool. This step is public: the ledger shows your account and the amount." },
  { title: "Send privately", body: "Pay someone inside the pool. Your device proves the payment is valid without revealing who receives it or how much." },
  { title: "Withdraw", body: "The recipient takes the money out to their own Stellar address whenever they want. This step is public too." },
] as const;

const HIDDEN = [
  ["Recipient", "Who you paid"],
  ["Amount", "How much you sent"],
  ["Link", "Which deposit paid which withdrawal"],
] as const;

const PUBLIC = [
  ["Deposits", "Your account and the amount you shield"],
  ["Withdrawals", "The receiving account and the amount"],
  ["Your private payment", "That your address made one, and when"],
] as const;

const AUDIENCES = [
  { title: "People", body: "Send money to family or friends abroad without publishing the payment to everyone who reads the ledger." },
  { title: "Businesses", body: "Pay suppliers and contractors privately, with team approvals and records you can show an auditor." },
  { title: "Developers and fintechs", body: "Integrate the same private payments through the open-source TypeScript SDK." },
] as const;

const PRINCIPLES = [
  { title: "Privacy from proofs, not promises", body: "Payments are hidden by zero-knowledge proofs on Stellar, not by keeping data in our database." },
  { title: "Your keys stay yours", body: "Wallet keys and shielded keys stay on your device. StealthBridge cannot sign for you or read your payments." },
  { title: "Evidence before status", body: "A payment is “sent” because the network recorded it, never because a screen said so." },
  { title: "Open source", body: "Contracts, backend, SDK and app are public, so anyone can check how money and data move." },
] as const;

const FAQ = [
  ["Can I send a private payment today?", "Not yet. Private payments are being built on Stellar Testnet with test assets. You can sign in with your Stellar wallet now; sending opens when the whole flow works end to end on Testnet."],
  ["What exactly is private?", "Inside the shielded pool, who receives a payment and how much it is. Moving money into the pool and out of it is public, and so is the fact that your address made a private payment. With few people using the pool, timing and amounts can still link payments."],
  ["Which wallets work?", "StealthBridge is designed for any Stellar wallet. Some wallets can't sign the message used to create your shielded keys; the app will tell you what works with yours."],
  ["Is real money involved?", "No. Everything runs on Stellar Testnet with test assets. The shielded pool is unaudited, and real money stays off until audits and release checks pass."],
] as const;

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  useHeroEntrance(root);

  return (
    <div ref={root}>
      <SiteShell current="home">
        <section className="relative overflow-hidden border-b border-sb-line">
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:grid-cols-[1.08fr_0.92fr] md:px-8 md:py-24">
            <div className="grid gap-7">
              <h1 data-enter className="hero-reveal sb-h-display m-0 text-sb-ink">
                Private stablecoin payments on Stellar.
              </h1>
              <p data-enter className="hero-reveal sb-lead m-0 max-w-[52ch] text-sb-ink-2">
                Send USDC and EURC across borders without the public ledger showing who you paid or how much.
              </p>
              <div data-enter className="hero-reveal flex flex-wrap items-center gap-3 max-sm:[&>*]:w-full">
                <Link href="/login" className="sb-btn sb-btn-primary sb-btn-lg">Connect a wallet <ArrowRight size={16} aria-hidden /></Link>
                <a href="#how" className="sb-btn sb-btn-secondary sb-btn-lg">How it works</a>
              </div>
              <p data-enter className="hero-reveal m-0 text-sm text-sb-ink-3">
                Being built on Stellar Testnet with test assets. No real money moves.
              </p>
            </div>

            <figure data-enter-visual className="m-0" aria-label="Example of a private payment receipt">
              <div className="overflow-hidden rounded-[14px] border border-sb-line bg-sb-surface shadow-[var(--sb-shadow-2)]">
                <div className="flex items-center justify-between border-b border-sb-line px-5 py-3.5">
                  <span className="text-sm font-semibold text-sb-ink">Payment receipt</span>
                  <span className="rounded-full bg-sb-surface-2 px-2.5 py-0.5 text-xs font-medium text-sb-ink-3">Example</span>
                </div>
                <div className="grid gap-5 p-6">
                  <div className="grid gap-1">
                    <span className="text-sm text-sb-ink-3">You sent privately</span>
                    <span className="sb-money text-[2.5rem] font-medium leading-none tracking-[-0.03em] text-sb-ink">120.00 <span className="text-lg text-sb-ink-3">EURC</span></span>
                  </div>
                  <dl className="m-0 grid divide-y divide-sb-line rounded-[10px] border border-sb-line text-sm">
                    {[["To", "Amara", "Only you and Amara"], ["Amount", "120.00 EURC", "Only you and Amara"], ["Your address", "GAAACA…7JZX", "Public on Stellar"]].map(([k, v, who]) => (
                      <div key={k} className="grid grid-cols-[6rem_1fr] gap-x-4 px-4 py-3">
                        <dt className="text-sb-ink-3">{k}</dt>
                        <dd className="m-0 text-right font-medium text-sb-ink">{v}<span className="block text-xs font-normal text-sb-ink-3">{who}</span></dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </figure>
          </div>
        </section>

        <Section id="how" label="how-title">
          <SectionHeading id="how-title" title="How a private payment works" lead="Money enters a shielded pool on Stellar, moves privately inside it, and leaves to any Stellar address." />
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

        <Section id="privacy" tone="raised" label="privacy-title">
          <SectionHeading id="privacy-title" title="What the network can see" lead="Exactly what a private payment hides, and what stays public." />
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {([["Hidden", EyeOff, HIDDEN, "bg-sb-brand-soft text-sb-brand"], ["Public", Eye, PUBLIC, "bg-sb-warning-soft text-sb-warning"]] as const).map(([label, Icon, rows, tone]) => (
              <div key={label} className="rounded-[14px] border border-sb-line bg-sb-surface p-7">
                <div className="mb-3 flex items-center gap-2.5"><Icon size={17} aria-hidden className="text-sb-ink-3" />
                  <h3 className="sb-h-card m-0 text-sb-ink">{label === "Hidden" ? "Hidden by the shielded pool" : "Public on Stellar"}</h3>
                  <span className={"ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold " + tone}>{label}</span></div>
                <dl className="m-0 divide-y divide-sb-line">
                  {rows.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[10rem_1fr] gap-4 py-3 text-[0.9375rem] max-sm:grid-cols-1 max-sm:gap-0.5"><dt className="text-sb-ink-3">{k}</dt><dd className="m-0 font-medium text-sb-ink">{v}</dd></div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="m-0 mt-6 max-w-[65ch] text-sm text-sb-ink-3">Privacy grows with the number of people using the pool. With few users, timing and amounts can link deposits to withdrawals.</p>
        </Section>

        <Section id="who" label="who-title">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading id="who-title" title="One payment system, three ways in" />
            <dl className="m-0 grid divide-y divide-sb-line border-y border-sb-line">
              {AUDIENCES.map(({ title, body }) => (
                <div key={title} className="grid gap-1.5 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <dt className="font-semibold text-sb-ink">{title}</dt>
                  <dd className="m-0 text-[0.9375rem] leading-[1.65] text-sb-ink-2">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Section>

        <Section id="principles" tone="raised" label="principles-title">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading id="principles-title" title="How we make privacy claims" lead="Every status and every privacy statement has to be backed by evidence." />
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

        <Section id="faq" label="faq-title">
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
      </SiteShell>
    </div>
  );
}
