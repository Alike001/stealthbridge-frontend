"use client";

import {useRef} from "react";
import Link from "next/link";
import {Check,ChevronDown,Globe2,Layers3,LockKeyhole} from "lucide-react";
import {SiteShell,useHeroEntrance} from "@/components/site/site-shell";
import {EditorialSectionHeading,StoryActionGroup,NarrativeFeatureBlock} from "@/components/marketing/primitives";

type Product = "business" | "send" | "platform";
type Story = {
 eyebrow:string; word:string; emph:string; description:string;
 icon:"business"|"send"|"platform"; label:string;
 visualTitle:string; visualSub:string; legs:[string,string,string];
 sections:{eyebrow:string;title:string;description:string;number:string}[];
 features:{index:string;title:string;body:string}[];
 faqs:{question:string;answer:string}[];
 closing:string; closingSub:string;nextHref:string;nextLabel:string;
};
const stories:Record<Product,Story>={
 business:{
  eyebrow:"INTRODUCING STEALTHBRIDGE BUSINESS",word:"Confidentiality",emph:"means business.",
  description:"For businesses moving value across borders, privacy and accountability should belong in the same conversation. StealthBridge Business is our vision for more intentional global settlement.",
  icon:"business",label:"Institutional settlements",
  visualTitle:"A settlement with context",visualSub:"Concept illustration · No transaction has been initiated",
  legs:["Initiate","Protect","Reconcile"],
  sections:[
   {eyebrow:"01 / AN INSTITUTIONAL PERSPECTIVE",title:"Built around the way businesses move.",description:"Cross-border settlement involves more than a transaction. Counterparties, permissions, currency movement, policy checks and reconciliation all matter. We're creating a workspace designed to bring that journey into focus.",number:"01"},
   {eyebrow:"02 / RIGHT-SIZED DISCLOSURE",title:"Privacy without losing oversight.",description:"Confidential-amount payments are not available yet. If they ship, they could protect sensitive values. Known business counterparties still need appropriate visibility, authorization and auditability. Both requirements inform the product design.",number:"02"},
   {eyebrow:"03 / REAL-WORLD OPERATIONS",title:"Settlement doesn't end on-chain.",description:"A confirmed blockchain transaction is not proof that a bank or payout provider completed its obligation. Our architecture separates settlement events, partner confirmations and eventual reconciliation.",number:"03"}
  ],
  features:[
   {index:"A",title:"Role-aware workflows",body:"Designing for organizations, finance teams and approval responsibilities—not just individual wallets."},
   {index:"B",title:"Confidential value",body:"Exploring confidential assets with visible institutional control and carefully scoped disclosure."},
   {index:"C",title:"Clear settlement states",body:"A payment lifecycle where confirmations and external payouts are understood as separate events."}
  ],
  faqs:[
    {question:"Does confidential settlement mean our counterparties are anonymous?",answer:"No. Institutional confidentiality focuses on protecting sensitive values while maintaining responsible counterparty identification, required disclosure and audit controls. Exact privacy guarantees depend on the verified asset and protocol."},
    {question:"Can we initiate business settlements today?",answer:"Not yet. StealthBridge Business is being developed and tested; the product does not currently offer live fund movement, payout providers or institution onboarding."},
    {question:"Does an on-chain confirmation complete an international payout?",answer:"No. Stellar transaction inclusion and an external bank or payout-provider confirmation are separate events. The architecture is designed to distinguish them, and reconciliation requires independent evidence."}
   ],
  closing:"Business moves forward when trust goes both ways.",
  closingSub:"StealthBridge Business is in active development. The settlement experience is not currently available for financial transactions.",
  nextHref:"/platform",nextLabel:"Explore our approach"
 },
 send:{
  eyebrow:"INTRODUCING STEALTHBRIDGE SEND",word:"Close to home.",emph:"Across borders.",
  description:"Sending money across the world is personal. We're imagining a remittance experience that feels simpler, clearer and more respectful of the information people share.",
  icon:"send",label:"Personal remittances",
  visualTitle:"A more human payment journey",visualSub:"Concept illustration · Not an active payout service",
  legs:["Send","Approve","Confirm"],
  sections:[
   {eyebrow:"01 / ABOUT PEOPLE",title:"A journey that feels like yours.",description:"A transfer should be easy to understand before you approve it. Our consumer experience is being designed around clear steps, transparent eligibility and meaningful status updates.",number:"01"},
   {eyebrow:"02 / PERSONAL PRIVACY",title:"Your payments are personal.",description:"We're investigating privacy mechanisms that protect amounts and relationships where supported. Public funding and withdrawal steps, and information held by regulated providers, can still expose details.",number:"02"},
   {eyebrow:"03 / DELIVERY WITH CLARITY",title:"Know what happens next.",description:"From wallet authorization to on-chain confirmation and eventual local delivery, every part of the journey deserves its own honest status. No imaginary completion screens.",number:"03"}
  ],
  features:[
   {index:"A",title:"Straightforward by design",body:"Careful language, accessible forms, and a journey people can understand before moving money."},
   {index:"B",title:"Privacy with boundaries",body:"Making meaningful privacy choices clear without suggesting that every stage of a payment is anonymous."},
   {index:"C",title:"Support for real life",body:"Designing for interruptions, delays, declined transfers and safe recipient recovery."}
  ],
  faqs:[
    {question:"Is StealthBridge Send available for live remittances?",answer:"No. It is an in-development product experience. We do not currently collect deposits, issue FX quotes or carry out real-world payouts."},
    {question:"Does a private payment hide every part of the journey?",answer:"No. Different privacy technologies conceal different information. Public deposits and withdrawals, timing patterns, and details disclosed to regulated service providers may still be observable."},
    {question:"How will I know when a recipient has received their money?",answer:"The intended experience separates on-chain progress from external delivery confirmation. We won't show a completed payout without evidence from the actual provider."}
   ],
  closing:"Distance should feel smaller.",
  closingSub:"StealthBridge Send is under active development. Real transfers and fiat payouts are not yet available.",
  nextHref:"/business",nextLabel:"Discover StealthBridge Business"
 },
 platform:{
  eyebrow:"THE THINKING BEHIND STEALTHBRIDGE",word:"More than",emph:"a payment rail.",
  description:"A connected foundation for confidentiality, responsible payment operations and better cross-border experiences. We are building separate products on a shared set of carefully defined principles.",
  icon:"platform",label:"The StealthBridge platform",
  visualTitle:"One foundation. Different needs.",visualSub:"Architecture concept · Capabilities under development",
  legs:["Experience","Orchestrate","Settle"],
  sections:[
   {eyebrow:"01 / MODULAR FOUNDATIONS",title:"Built to connect—not constrain.",description:"StealthBridge brings together distinct user experiences, orchestration services, Stellar smart contracts and developer interfaces. Modular boundaries make it possible to improve each part without pretending that one protocol serves every use case.",number:"01"},
   {eyebrow:"02 / PRIVACY BY INTENT",title:"The right privacy for each payment.",description:"Confidential amounts between known institutions and shielded consumer relationships are different problems. We evaluate the underlying cryptographic approaches separately and verify actual support before enabling them.",number:"02"},
   {eyebrow:"03 / BEYOND THE LEDGER",title:"Built with the wider journey in mind.",description:"Real-world payments involve asset issuers, eligibility, compliance, exchange rates, liquidity, external partners and reconciliation. Our design keeps these requirements visible while working toward more private execution.",number:"03"}
  ],
  features:[
   {index:"A",title:"Built on Stellar",body:"An open payment network with fast settlement and low fees, tested on Stellar Testnet before anything goes live."},
   {index:"B",title:"Distinct privacy rails",body:"Private payments for people and confidential amounts for businesses are different protections; neither is available yet."},
   {index:"C",title:"Designed to scale",body:"Shared standards and modular interfaces, with honest separation of blockchain and off-chain obligations."}
  ],
  faqs:[
    {question:"Why use more than one privacy mechanism?",answer:"Businesses may need concealed transaction values between known parties; consumers may seek more private payment relationships. These are distinct properties with distinct cryptographic and operational requirements."},
    {question:"Why is Stellar part of the design?",answer:"StealthBridge is developing on Stellar and Soroban because their transaction and contract infrastructure can support carefully verified financial workflows. No choice of ledger alone guarantees privacy or payouts."},
    {question:"Is StealthBridge a bank or a live payment network?",answer:"No. The platform is still under development. Live regulated settlement would require verified assets, compliance controls, financial partners and security reviews that aren't currently complete."}
   ],
  closing:"A different way forward starts with better foundations.",
  closingSub:"The StealthBridge platform is being developed and validated. Product payment services are not yet available.",
  nextHref:"/business",nextLabel:"Explore StealthBridge Business"
 }
};

export function ProductStory({product}:{product:Product}){
 const page=useRef<HTMLDivElement>(null);
 const data=stories[product];
 useHeroEntrance(page);
 const Icon=product==="business"?Layers3:product==="send"?Globe2:LockKeyhole;
 const legIcons=[Layers3,LockKeyhole,Check];
 return <div ref={page}><SiteShell current={product}>
  <section className="relative overflow-hidden">
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 md:min-h-[calc(100svh-4rem)] md:grid-cols-[1.1fr_0.9fr] md:px-8 md:py-16">
    <div className="grid gap-6">
     <h1 data-enter className="story-enter sb-h-display m-0 text-sb-ink">{data.word}<br/>{data.emph}</h1>
     <p data-enter className="story-enter sb-lead m-0 text-sb-ink-2">{data.description}</p>
     <StoryActionGroup signInHref={product!=="platform"?"/login?next=/app/"+product:undefined}/>
     {product!=="platform"?<Link data-enter className="story-enter sb-draw w-fit text-sm font-semibold text-sb-brand" href="/routes">Explore configured routes</Link>:null}
    </div>
    <div data-enter-visual className="sb-story-art rounded-[14px] border border-sb-line bg-sb-surface p-8 shadow-[var(--sb-shadow-2)]" role="img" aria-label={"Conceptual illustration for "+data.label+", not a live transaction"}>
     <Icon size={26} aria-hidden className="text-sb-brand"/>
     <p className="sb-h-card mb-1 mt-5 text-sb-ink">{data.label}</p>
     <p className="m-0 text-sm text-sb-ink-3">Product concept, not a live transaction</p>
     <ol className="m-0 mt-7 grid list-none gap-3 p-0">
      {data.legs.map((leg,i)=><li key={leg} className="flex items-center gap-3 rounded-[10px] bg-sb-surface-2 px-4 py-3 text-sm font-medium text-sb-ink"><span className="sb-money text-xs font-semibold text-sb-brand">Step {i+1}</span>{leg}</li>)}
     </ol>
    </div>
   </div>
  </section>

  <section id="story-perspective" className="border-y border-sb-line bg-sb-surface py-20 md:py-24">
   <div className="mx-auto max-w-6xl px-5 md:px-8">
    <EditorialSectionHeading title={data.visualTitle} description={data.visualSub.replace(" · ",". ")}/>
    <div className="story-reveal mt-12 grid gap-8 md:grid-cols-3" aria-label="Illustrative product journey">
     {data.legs.map((name,index)=>{const LegIcon=legIcons[index]!;return <div key={name} className="grid gap-3 border-t-2 border-sb-ink pt-5 md:border-t">
      <LegIcon size={20} aria-hidden className="text-sb-brand"/>
      <div className="grid gap-0.5"><span className="sb-money text-sm font-semibold text-sb-brand">Step {index+1}</span><strong className="sb-h-card text-sb-ink">{name}</strong></div>
     </div>;})}
    </div>
   </div>
  </section>

  <section className="py-20 md:py-24">
   <div className="mx-auto grid max-w-6xl px-5 md:px-8">
    {data.sections.map(section=><article className="story-reveal grid gap-3 border-b border-sb-line py-10 md:grid-cols-[0.9fr_1.1fr] md:gap-12" key={section.number}>
     <h2 className="m-0 text-2xl font-semibold tracking-[-0.02em] text-sb-ink">{section.title}</h2>
     <p className="m-0 max-w-[62ch] text-[1.0625rem] leading-[1.7] text-sb-ink-2">{section.description}</p>
    </article>)}
   </div>
  </section>

  <section className="border-y border-sb-line bg-sb-surface py-20 md:py-24">
   <div className="mx-auto max-w-6xl px-5 md:px-8">
    <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
     <EditorialSectionHeading title="Product principles" description="Designed around the real responsibilities of moving value."/>
     <div className="grid divide-y divide-sb-line border-y border-sb-line">{data.features.map(x=><NarrativeFeatureBlock key={x.index} title={x.title} body={x.body}/>)}</div>
    </div>
   </div>
  </section>

  <section className="py-20 md:py-24" aria-labelledby="product-questions">
   <div className="mx-auto max-w-6xl px-5 md:px-8">
    <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
    <EditorialSectionHeading title="Questions people ask" id="product-questions" description="What StealthBridge is building, what privacy can and cannot mean, and what isn't available yet."/>
    <div className="grid divide-y divide-sb-line border-y border-sb-line">
     {data.faqs.map(item=><details className="story-reveal group" key={item.question}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold text-sb-ink [&::-webkit-details-marker]:hidden">{item.question}<ChevronDown size={18} aria-hidden className="shrink-0 text-sb-ink-3 transition-transform duration-200 group-open:rotate-180"/></summary>
      <p className="m-0 max-w-[65ch] pb-6 text-[0.9375rem] leading-[1.7] text-sb-ink-2">{item.answer}</p>
     </details>)}
    </div>
    </div>
   </div>
  </section>

  <section className="border-t border-sb-line py-20 md:py-24">
   <div className="story-reveal mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 md:flex-row md:items-center md:justify-between md:px-8">
    <div className="grid max-w-xl gap-3"><h2 className="sb-h-section m-0 text-sb-ink">{data.closing}</h2><p className="m-0 text-sb-ink-2">{data.closingSub}</p></div>
    <Link className="sb-btn sb-btn-primary sb-btn-lg" href={data.nextHref}>{data.nextLabel}</Link>
   </div>
  </section>
 </SiteShell></div>;
}
