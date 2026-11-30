import Link from "next/link";
import { SiteShell } from "@/components/site/site-shell";

export default function NotFound() {
  return (
    <SiteShell current="home">
      <div className="mx-auto grid max-w-6xl gap-5 px-5 py-24 md:px-8">
        <h1 className="sb-h-section m-0 text-sb-ink">Page not found</h1>
        <p className="m-0 max-w-[52ch] text-sb-ink-2">This page doesn&apos;t exist or has moved.</p>
        <p className="m-0"><Link className="sb-btn sb-btn-secondary" href="/">Back to home</Link></p>
      </div>
    </SiteShell>
  );
}
