import Link from "next/link";
import {ArrowDown} from "lucide-react";

/** Shared public-marketing presentation primitives. No live API or payment state. */
export type MarketingProduct="business"|"send"|"platform";

export function EditorialSectionHeading({title,description,id}:{
 title:string;description:string;id?:string;
}){
 return <div data-slot="editorial-section-heading" className="story-reveal grid max-w-[46rem] content-start gap-3">
  <h2 id={id} className="sb-h-section m-0 text-sb-ink">{title}</h2>
  <p className="m-0 max-w-[62ch] text-[1.0625rem] leading-[1.65] text-sb-ink-2">{description}</p>
 </div>;
}

/** Deliberately says Testnet and public, never "available", private or settled. */
export function AvailabilityDisclosure(){
 return <span data-slot="product-availability" className="inline-flex items-center gap-2 text-sm text-sb-ink-3">
  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sb-warning"/> Testnet only, and payments are public
 </span>;
}

export function StoryActionGroup({signInHref}:{signInHref?:string}){
 return <div data-slot="story-actions" data-enter className="story-enter grid gap-4">
  <div className="flex flex-wrap items-center gap-3 max-sm:[&>*]:w-full">
   {signInHref?<Link href={signInHref} className="sb-btn sb-btn-primary sb-btn-lg">Sign in to StealthBridge</Link>:null}
   <a href="#story-perspective" className="sb-btn sb-btn-secondary sb-btn-lg">Explore the experience <ArrowDown size={16} aria-hidden="true"/></a>
  </div>
  <AvailabilityDisclosure/>
 </div>;
}

export function NarrativeFeatureBlock({title,body}:{
 title:string;body:string;
}){
 return <div data-slot="narrative-feature" className="story-reveal grid gap-1.5 py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
  <h3 className="m-0 text-base font-semibold text-sb-ink">{title}</h3>
  <p className="m-0 text-[0.9375rem] leading-[1.65] text-sb-ink-2">{body}</p>
 </div>;
}
