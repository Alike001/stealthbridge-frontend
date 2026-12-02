"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowDownLeft, EyeOff, LayoutGrid, Receipt, Send, Settings2, UsersRound, Wallet, X } from "lucide-react";
import { AccountLogout } from "@/components/account-logout";
import { Brand } from "@/components/brand";
import { WorkspaceSwitcher } from "@/components/workspace-switcher";

type Item = { href: string; label: string; Icon: typeof Wallet };

/** MVP navigation (CLAUDE.md UX rules): nothing else in the main navigation. */
const PRIMARY: Item[] = [
  { href: "/app", label: "Balance", Icon: Wallet },
  { href: "/app/send", label: "Send", Icon: Send },
  { href: "/app/receive", label: "Receive", Icon: ArrowDownLeft },
  { href: "/app/activity", label: "Activity", Icon: Receipt },
];

function secondary(): Item[] {
  return [
    { href: "/app/recipients", label: "Recipients", Icon: UsersRound },
    { href: "/app/privacy", label: "Privacy & data", Icon: EyeOff },
    { href: "/app/settings", label: "Settings", Icon: Settings2 },
  ];
}

function isActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app" || pathname.startsWith("/app/shield");
  return pathname === href || pathname.startsWith(href + "/");
}

const TITLES: [RegExp, string][] = [
  [/^\/app$/, "Balance"],
  [/^\/app\/shield/, "Add funds privately"],
  [/^\/app\/send/, "Send privately"],
  [/^\/app\/receive/, "Receive"],
  [/^\/app\/recipients/, "Recipients"],
  [/^\/app\/activity/, "Activity"],
  [/^\/app\/business/, "Business"],
  [/^\/app\/settings/, "Settings"],
  [/^\/app\/privacy/, "Privacy & data"],
];

export function shortAddress(address: string) {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

function NavLink({ item, pathname, onClick }: { item: Item; pathname: string; onClick?: () => void }) {
  const { href, label, Icon } = item;
  return (
    <Link href={href} className="sb-nav-item" onClick={onClick} aria-current={isActive(pathname, href) ? "page" : undefined}>
      <Icon size={18} aria-hidden /> {label}
    </Link>
  );
}

export function AppShell({ address, children }: { address: string; children: React.ReactNode }) {
  const pathname = usePathname() ?? "/app";
  const [more, setMore] = useState(false);
  const title = TITLES.find(([re]) => re.test(pathname))?.[1] ?? "StealthBridge";
  const extra = secondary();

  useEffect(() => {
    if (!more) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [more]);

  return (
    <div className="sb-app">
      <aside className="sb-sidebar" aria-label="Sidebar">
        <div className="px-3"><Brand href="/app" /></div>
        <nav className="sb-nav" aria-label="Product areas">
          {PRIMARY.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
        </nav>
        <span className="sb-nav-divider" aria-hidden />
        <nav className="sb-nav" aria-label="More">
          {extra.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
        </nav>
        <div className="sb-sidebar-foot grid gap-3">
          <span className="sb-badge self-start" data-tone="pending"><span className="sb-dot !bg-pending !shadow-none" aria-hidden /> Stellar Testnet</span>
          <span>Test assets only. No real money.</span>
        </div>
      </aside>

      <div className="sb-main-col">
        <header className="sb-topbar">
          <span className="lg:hidden"><Brand compact href="/app" /></span>
          <span className="sb-topbar-title">{title}</span>
          <span className="sb-topbar-spacer" />
          <WorkspaceSwitcher address={address} />
          <span className="sb-account-chip" aria-label="Signed-in wallet">
            <span className="sb-dot" aria-hidden />
            <span className="sb-mono !text-[13px] text-ink">{shortAddress(address)}</span>
          </span>
          <span className="hidden sm:block"><AccountLogout /></span>
        </header>
        <main id="main-content" tabIndex={-1} className="sb-content">
          <div key={pathname} className="sb-page-enter">{children}</div>
        </main>
      </div>

      <nav className="sb-tabbar" aria-label="Quick navigation">
        {PRIMARY.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="sb-tab" aria-current={isActive(pathname, href) ? "page" : undefined}>
            <Icon size={20} aria-hidden />
            {label}
          </Link>
        ))}
        <button type="button" className="sb-tab" onClick={() => setMore(true)} aria-haspopup="dialog" aria-expanded={more}>
          <LayoutGrid size={20} aria-hidden />
          More
        </button>
      </nav>

      {more ? (
        <>
          <div className="sb-sheet-backdrop" onClick={() => setMore(false)} aria-hidden />
          <div className="sb-sheet" role="dialog" aria-modal="true" aria-label="More">
            <div className="mb-2 flex items-center justify-between">
              <strong className="font-display text-lg">More</strong>
              <button type="button" className="sb-icon-btn" onClick={() => setMore(false)} aria-label="Close menu" autoFocus>
                <X size={18} aria-hidden />
              </button>
            </div>
            <nav className="sb-nav" aria-label="More destinations">
              {extra.map((item) => <NavLink key={item.href} item={item} pathname={pathname} onClick={() => setMore(false)} />)}
            </nav>
            <div className="mt-4"><AccountLogout /></div>
          </div>
        </>
      ) : null}
    </div>
  );
}
