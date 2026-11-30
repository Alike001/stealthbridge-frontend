"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ORG_PATH = /^\/app\/business\/([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})(\/|$)/;

/** Business tools live inside the business context, not in the customer sidebar. */
export function BusinessNav() {
  const pathname = usePathname() ?? "/app/business";
  // Approvals belong to one organization, so the tab appears inside its context.
  const org = ORG_PATH.exec(pathname)?.[1];
  const tabs = [
    { href: "/app/business", label: "Overview", current: pathname === "/app/business" || (!!org && pathname === `/app/business/${org}`) },
    ...(org ? [{ href: `/app/business/${org}/payments`, label: "Approvals", current: pathname.startsWith(`/app/business/${org}/payments`) }] : []),
    { href: "/app/business/payments", label: "Route planning", current: pathname.startsWith("/app/business/payments") },
    { href: "/app/business/batch", label: "Batch", current: pathname.startsWith("/app/business/batch") },
  ];
  return (
    <nav className="sb-tabs" aria-label="Business sections">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.current ? "page" : undefined}>{t.label}</Link>
      ))}
    </nav>
  );
}
