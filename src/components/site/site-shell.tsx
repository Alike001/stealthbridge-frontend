"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

export type SitePage = "home" | "send" | "business" | "platform" | "routes" | "login";

const NAV: { href: string; label: string; page: SitePage }[] = [
  { href: "/send", label: "Personal", page: "send" },
  { href: "/business", label: "Business", page: "business" },
  { href: "/platform", label: "Privacy & trust", page: "platform" },
  { href: "/routes", label: "Routes", page: "routes" },
];

/** One header for every public page: the same navigation, theme toggle and single sign-in action. */
export function SiteHeader({ current }: { current: SitePage }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header className="sb-site-header sticky top-0 z-40 border-b border-sb-line bg-sb-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 md:px-8">
        <Brand />
        <nav id="stealthbridge-site-navigation" aria-label="Main navigation"
          className={(open ? "flex" : "hidden") + " absolute inset-x-0 top-16 flex-col gap-1 border-b border-sb-line bg-sb-bg px-5 py-4 md:static md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0"}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={current === n.page ? "page" : undefined}
              className="rounded-full px-3 py-2 text-sm font-medium text-sb-ink-2 transition-colors hover:bg-sb-surface-2 hover:text-sb-ink aria-[current=page]:bg-sb-brand-soft aria-[current=page]:text-sb-brand">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {current !== "login" ? (
            <Link href="/login" className="sb-btn sb-btn-primary sb-btn-sm">Sign in <ArrowRight size={14} aria-hidden /></Link>
          ) : null}
          <button type="button" className="sb-theme-toggle sb-menu-toggle" aria-controls="stealthbridge-site-navigation"
            aria-expanded={open} aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>
            {open ? <X size={17} aria-hidden /> : <Menu size={17} aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-sb-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="grid gap-2">
          <Brand />
          <p className="m-0 text-sm text-sb-ink-3">Cross-border payments on Stellar. Testnet only: no real money moves.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-sb-ink-2">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="hover:text-sb-ink">{n.label}</Link>)}
          <Link href="/login" className="hover:text-sb-ink">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}

/** Public page frame: token-coloured surface, shared header and footer. */
export function SiteShell({ current, children }: { current: SitePage; children: ReactNode }) {
  return (
    <div className="sb-site min-h-screen bg-sb-bg text-sb-ink">
      <SiteHeader current={current} />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </div>
  );
}

/** Shared marketing building blocks: one heading role and one section rhythm for every public page. */
export function SectionHeading({ title, lead, id }: { title: ReactNode; lead?: ReactNode; id?: string }) {
  return (
    <div className="grid max-w-[46rem] content-start gap-3">
      <h2 id={id} className="sb-h-section m-0 text-sb-ink">{title}</h2>
      {lead ? <p className="m-0 max-w-[62ch] text-[1.0625rem] leading-[1.65] text-sb-ink-2">{lead}</p> : null}
    </div>
  );
}

export function Section({ children, tone = "plain", id, label }: { children: ReactNode; tone?: "plain" | "raised"; id?: string; label?: string }) {
  return (
    <section id={id} aria-labelledby={label} className={(tone === "raised" ? "border-y border-sb-line bg-sb-surface " : "") + "py-20 md:py-28"}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">{children}</div>
    </section>
  );
}

/** The marketing pages' single authored moment: the hero enters once on load.
    Tiered for reduced motion (accessible-animation): full entrance when motion is
    welcome, a 150 ms fade when reduced; content is visible without JavaScript. */
export function useHeroEntrance(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current) return;
    let revert: (() => void) | undefined;
    let cancelled = false;
    void import("gsap").then(({ default: gsap }) => {
      if (cancelled || !root.current) return;
      const mm = gsap.matchMedia(root.current);
      mm.add({ motionOK: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
        const { motionOK } = ctx.conditions as { motionOK: boolean };
        if (motionOK) {
          gsap.timeline({ defaults: { ease: "power3.out" } })
            .from("[data-enter]", { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.07 })
            .from("[data-enter-visual]", { autoAlpha: 0, y: 24, scale: 0.985, duration: 0.8 }, 0.18);
          // Browser-test observable: no scroll-linked triggers remain on public pages.
          document.documentElement.dataset.stealthbridgeGsapTriggers = "0";
        } else {
          gsap.from("[data-enter], [data-enter-visual]", { autoAlpha: 0, duration: 0.15 });
        }
      });
      revert = () => mm.revert();
    });
    return () => { cancelled = true; revert?.(); };
  }, [root]);
}
