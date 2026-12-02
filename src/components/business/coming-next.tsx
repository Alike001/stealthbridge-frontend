import { ArrowUpRight, Clock } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ROADMAP_URL } from "@/lib/site-links";

/** An honest placeholder for a business area that isn't built yet: no fake forms. */
export function ComingNext({ title, lines }: { title: string; lines: [string, string] }) {
  return (
    <div className="sb-page">
      <PageHeader title={title} />
      <section className="sb-panel grid gap-4 md:!p-8 sb-narrow">
        <span className="sb-badge self-start" data-tone="pending"><Clock size={13} aria-hidden /> Coming next</span>
        <p className="sb-body">{lines[0]}</p>
        <p className="sb-body text-ink-2">{lines[1]}</p>
        <a href={ROADMAP_URL} target="_blank" rel="noreferrer" className="sb-link">See the roadmap <ArrowUpRight size={15} aria-hidden /></a>
      </section>
    </div>
  );
}
