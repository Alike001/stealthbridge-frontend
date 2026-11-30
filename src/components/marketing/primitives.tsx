import Link from "next/link";
import {ArrowDown} from "lucide-react";

/** Shared public-marketing presentation primitives. No live API or payment state. */
export type MarketingProduct="business"|"send"|"platform";

export function EditorialSectionHeading({eyebrow,title,description,id}:{
 eyebrow:string;title:string;description:string;id?:string;
}){
 return <div data-slot="editorial-section-heading" className="story-reveal grid max-w-2xl gap-3">
  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-sb-brand">{eyebrow}</span>
  <h2 id={id} className="m-0 text-3xl font-semibold tracking-tight text-sb-ink md:text-4xl">{title}</h2>
  <p className="m-0 text-base leading-7 text-sb-ink-2">{description}</p>
 </div>;
}

/** Deliberately says Testnet and public, never "available", private or settled. */
export function AvailabilityDisclosure(){
 return <span data-slot="product-availability" className="inline-flex items-center gap-2 text-sm text-sb-ink-3">
  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sb-warning"/> Testnet only · payments are public
 </span>;
}

export function StoryActionGroup({signInHref}:{signInHref?:string}){
 return <div data-slot="story-actions" className="story-enter grid gap-4">
  <div className="flex flex-wrap items-center gap-3">
   {signInHref?<Link href={signInHref} className="sb-btn sb-btn-primary sb-btn-lg">Sign in to StealthBridge</Link>:null}
   <a href="#story-perspective" className="sb-btn sb-btn-secondary sb-btn-lg">Explore the experience <ArrowDown size={16} aria-hidden="true"/></a>
  </div>
  <AvailabilityDisclosure/>
 </div>;
}

export function NarrativeFeatureBlock({index,title,body}:{
 index:string;title:string;body:string;
}){
 return <article data-slot="narrative-feature" className="story-reveal rounded-2xl border border-sb-line bg-sb-bg p-7">
  <span className="font-mono text-xs text-sb-ink-3">{index}</span>
  <h3 className="mb-2 mt-5 text-lg font-semibold tracking-tight text-sb-ink">{title}</h3>
  <p className="m-0 text-[15px] leading-7 text-sb-ink-2">{body}</p>
 </article>;
}
