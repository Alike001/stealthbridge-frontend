import Link from "next/link";
import { SiteShell } from "@/components/site/site-shell";

export default function NotFound() {
  return (
    <SiteShell current="home">
      <div className="sb-container grid gap-5 py-24">
        <p className="sb-kicker">404</p>
        <h1 className="sb-h1">Page not found</h1>
        <p className="sb-body text-ink-2">This page doesn&apos;t exist or has moved.</p>
        <p><Link className="sb-btn sb-btn-secondary" href="/">Back to home</Link></p>
      </div>
    </SiteShell>
  );
}
