import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronDown, ShieldCheck } from "lucide-react";

/** Section heading used on every public page. */
export function SectionHead({ kicker, title, lead, id }: { kicker: string; title: ReactNode; lead?: string; id: string }) {
  return (
    <div className="sb-section-head" data-reveal>
      <div className="grid gap-4">
        <span className="sb-kicker">
          {kicker} <span className="sb-kicker-rule" aria-hidden />
        </span>
        <h2 id={id} className="sb-h2">{title}</h2>
      </div>
      {lead ? <p className="sb-body">{lead}</p> : null}
    </div>
  );
}

/**
 * A page hero: kicker, headline lines, lead, actions, Testnet note, and a
 * visual. Each text element carries `data-intro` for the shared intro.
 */
export function PageHero({
  kicker, lines, lead, actions, visual,
}: { kicker: string; lines: [string, string]; lead: ReactNode; actions: ReactNode; visual: ReactNode }) {
  return (
    <section className="sb-container-hero grid items-center gap-14 pb-24 pt-14 md:pt-20 lg:min-h-[720px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:pb-32">
      <div className="relative z-10 grid gap-7">
        <span data-intro className="sb-kicker">
          <span className="sb-dot" aria-hidden /> {kicker} <span className="sb-kicker-rule" aria-hidden />
        </span>
        <h1 className="sb-display sb-display-page">
          <span data-intro className="block">{lines[0]}</span>
          <span data-intro className="sb-accent block pb-[0.06em]">{lines[1]}</span>
        </h1>
        <p data-intro className="sb-lead">{lead}</p>
        <div data-intro className="flex flex-wrap items-center gap-3 max-sm:[&>a]:w-full">{actions}</div>
        <p data-intro className="flex items-center gap-2.5 text-sm text-ink-2">
          <ShieldCheck size={16} className="text-mint" aria-hidden /> Live on Stellar Testnet. No real money.
        </p>
      </div>
      {visual}
    </section>
  );
}

export function Faq({ items, title = "Straight answers." }: { items: readonly (readonly [string, string])[]; title?: string }) {
  return (
    <section className="sb-section" aria-labelledby="faq-title" id="faq">
      <div className="sb-container grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div data-reveal className="grid content-start gap-4">
          <span className="sb-kicker">Questions <span className="sb-kicker-rule" aria-hidden /></span>
          <h2 id="faq-title" className="sb-h2">{title}</h2>
        </div>
        <div data-reveal className="grid divide-y divide-line border-y border-line">
          {items.map(([q, ans]) => (
            <details key={q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown size={18} aria-hidden className="shrink-0 text-ink-2 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="sb-body pb-6 text-ink-2">{ans}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingCta({ kicker, title, href, label, note }: { kicker: string; title: ReactNode; href: string; label: string; note?: ReactNode }) {
  return (
    <section className="sb-container pb-24" aria-labelledby="closing-title">
      <div data-reveal className="relative overflow-hidden rounded-[24px] border border-line-strong p-8 md:p-14" style={{ background: "radial-gradient(ellipse at 85% 0%, rgba(128,246,219,.16), transparent 55%), linear-gradient(150deg, #0b2c34, #071f26)" }}>
        <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div className="grid gap-4">
            <span className="sb-kicker">{kicker}</span>
            <h2 id="closing-title" className="sb-h2">{title}</h2>
          </div>
          <Link href={href} className="sb-btn sb-btn-primary sb-btn-lg">
            {label} <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
      </div>
      {note ? <p className="mt-6 text-sm text-ink-2">{note}</p> : null}
    </section>
  );
}

/** "What's live" table: every row is either live on Testnet or coming next. */
export function StatusTable({ rows, caption }: { rows: readonly (readonly [string, "live" | "next", string])[]; caption: string }) {
  return (
    <div data-reveal className="sb-panel !p-0 overflow-hidden">
      <table className="w-full border-collapse text-left text-[15px]">
        <caption className="sb-sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-[12px] uppercase tracking-[0.12em] text-ink-3">
            <th scope="col" className="px-6 py-4 font-semibold">Feature</th>
            <th scope="col" className="px-6 py-4 font-semibold">Status</th>
            <th scope="col" className="hidden px-6 py-4 font-semibold md:table-cell">What that means</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, state, note]) => (
            <tr key={name} className="border-b border-line last:border-0 align-top">
              <th scope="row" className="px-6 py-4 font-semibold">{name}<span className="mt-1 block text-[14px] font-normal text-ink-2 md:hidden">{note}</span></th>
              <td className="px-6 py-4">
                <span className="sb-badge" data-tone={state === "live" ? "success" : "pending"}>{state === "live" ? "Live on Testnet" : "Coming next"}</span>
              </td>
              <td className="hidden px-6 py-4 text-ink-2 md:table-cell">{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
