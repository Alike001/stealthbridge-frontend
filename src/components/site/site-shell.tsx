"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "@/components/brand";

export type SitePage = "home" | "login";

const NAV = [
  { href: "/#how", label: "How it works" },
  { href: "/#privacy", label: "What's private" },
  { href: "/#who", label: "Who it's for" },
  { href: "/#faq", label: "Questions" },
];

export function SiteHeader({ current }: { current: SitePage }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header className="sb-site-header">
      <div className="sb-container-hero flex h-20 items-center gap-8 md:h-24">
        <Brand />
        <nav
          id="site-navigation"
          aria-label="Main navigation"
          className={
            (open ? "flex" : "hidden") +
            " sb-site-nav absolute inset-x-0 top-20 z-30 flex-col gap-1 border-b border-line bg-surface px-6 py-4 lg:static lg:mx-auto lg:flex lg:flex-row lg:items-center lg:gap-8 lg:border-0 lg:bg-transparent lg:p-0"
          }
        >
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <span className="sb-chip hidden xl:inline-flex">
            <span className="sb-dot" aria-hidden /> Live on Stellar Testnet
          </span>
          {current !== "login" ? (
            <Link href="/app" className="sb-btn sb-btn-secondary sb-btn-sm hidden sm:inline-flex">
              Open the app <ArrowUpRight size={16} aria-hidden />
            </Link>
          ) : null}
          <button
            type="button"
            className="sb-icon-btn lg:hidden"
            aria-controls="site-navigation"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="sb-container-hero flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between">
        <div className="grid gap-2">
          <Brand />
          <p className="text-sm text-ink-2">Private stablecoin payments on Stellar. Testnet only: no real money moves.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-ink-2">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="flex min-h-11 items-center hover:text-ink">
              {n.label}
            </Link>
          ))}
          <a href="https://github.com/stealthbridge-labs" className="flex min-h-11 items-center hover:text-ink">
            Open source
          </a>
          <Link href="/login" className="flex min-h-11 items-center hover:text-ink">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}

/** Public page frame: atmosphere, grain, header and footer. */
export function SiteShell({ current, children }: { current: SitePage; children: ReactNode }) {
  return (
    <div className="sb-atmosphere min-h-screen overflow-x-clip text-ink">
      <div className="sb-grain" aria-hidden />
      <SiteHeader current={current} />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </div>
  );
}
