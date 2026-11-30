"use client";

import {useEffect,useRef} from "react";
import Link from "next/link";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {ArrowRight,ArrowUpRight,Check,ChevronDown,Globe2,Layers3,LockKeyhole} from "lucide-react";
import {SiteShell} from "@/components/site/site-shell";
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
 useEffect(()=>{
  if(!page.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  gsap.registerPlugin(ScrollTrigger);
  const ctx=gsap.context(()=>{
   gsap.fromTo(".story-enter",{opacity:0,y:28},{opacity:1,y:0,duration:.8,stagger:.08,ease:"power3.out"});
   gsap.fromTo(".sb-story-art",{opacity:0,y:24,scale:.97},{opacity:1,y:0,scale:1,duration:.9,ease:"power3.out",delay:.15});
   gsap.utils.toArray<HTMLElement>(".story-reveal").forEach(item=>{
    if(item.getBoundingClientRect().top<window.innerHeight)return;
    ScrollTrigger.create({trigger:item,start:"top 90%",once:true,
     onEnter:()=>gsap.fromTo(item,{opacity:0,y:20},{opacity:1,y:0,duration:.6,ease:"expo.out",clearProps:"transform,opacity"})});
   });
  },page);
  // Browser-test observable count: compare repeated navigation for retained ScrollTriggers.
  document.documentElement.dataset.stealthbridgeGsapTriggers=String(ScrollTrigger.getAll().length);
  return ()=>{
   ctx.revert();
   document.documentElement.dataset.stealthbridgeGsapTriggers=String(ScrollTrigger.getAll().length);
  };
 },[product]);
 const Icon=product==="business"?Layers3:product==="send"?Globe2:LockKeyhole;
 const legIcons=[Layers3,LockKeyhole,Check];
 return <div ref={page}><SiteShell current={product}>
  <section className="relative overflow-hidden">
   <div aria-hidden className="pointer-events-none absolute right-[-12rem] top-10 h-[440px] w-[440px] rounded-full bg-sb-brand-soft opacity-70 blur-3xl"/>
   <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:pb-24 md:pt-24">
    <div className="grid gap-6">
     <span className="story-enter text-xs font-semibold uppercase tracking-[0.14em] text-sb-brand">{data.eyebrow}</span>
     <h1 className="story-enter m-0 text-5xl font-semibold leading-[1.03] tracking-[-0.045em] text-sb-ink md:text-6xl">{data.word}<br/><span className="text-sb-brand">{data.emph}</span></h1>
     <p className="story-enter m-0 max-w-xl text-lg leading-8 text-sb-ink-2">{data.description}</p>
     <StoryActionGroup signInHref={product!=="platform"?"/login?next=/app/"+product:undefined}/>
     {product!=="platform"?<Link className="story-enter inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-sb-brand hover:underline" href="/routes">Explore configured routes <ArrowRight size={15} aria-hidden/></Link>:null}
    </div>
    <div className="sb-story-art rounded-3xl border border-sb-line bg-sb-surface p-8 shadow-[var(--sb-shadow-2)]" role="img" aria-label={"Conceptual illustration for "+data.label+", not a live transaction"}>
     <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sb-brand-soft text-sb-brand"><Icon size={26} aria-hidden/></span>
     <p className="mb-1 mt-6 text-lg font-semibold text-sb-ink">{data.label}</p>
     <p className="m-0 text-sm text-sb-ink-3">Product concept · not a live transaction</p>
     <ol className="m-0 mt-7 grid list-none gap-3 p-0">
      {data.legs.map((leg,i)=><li key={leg} className="flex items-center gap-3 rounded-xl bg-sb-surface-2 px-4 py-3 text-sm font-medium text-sb-ink"><span className="font-mono text-xs text-sb-ink-3">0{i+1}</span>{leg}</li>)}
     </ol>
    </div>
   </div>
  </section>

  <section id="story-perspective" className="border-y border-sb-line bg-sb-surface py-20 md:py-24">
   <div className="mx-auto max-w-6xl px-5 md:px-8">
    <EditorialSectionHeading eyebrow="What we're building" title={data.visualTitle} description={data.visualSub}/>
    <div className="story-reveal mt-10 grid gap-4 md:grid-cols-3" aria-label="Illustrative product journey">
     {data.legs.map((name,index)=>{const LegIcon=legIcons[index]!;return <div key={name} className="flex items-center gap-4 rounded-2xl border border-sb-line bg-sb-bg p-6">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-sb-brand-soft text-sb-brand"><LegIcon size={20} aria-hidden/></span>
      <div className="grid"><span className="font-mono text-xs text-sb-ink-3">0{index+1}</span><strong className="text-sb-ink">{name}</strong></div>
     </div>;})}
    </div>
   </div>
  </section>

  <section className="py-20 md:py-24">
   <div className="mx-auto grid max-w-6xl gap-4 px-5 md:px-8">
    {data.sections.map(section=><article className="story-reveal grid gap-4 border-b border-sb-line pb-10 pt-4 md:grid-cols-[0.15fr_0.85fr_1fr] md:gap-10" key={section.number}>
     <span className="font-mono text-sm text-sb-ink-3">{section.number}</span>
     <div className="grid content-start gap-2"><span className="text-xs font-semibold uppercase tracking-[0.12em] text-sb-brand">{section.eyebrow.replace(/^\d+ \/ /,"")}</span><h2 className="m-0 text-2xl font-semibold tracking-tight text-sb-ink">{section.title}</h2></div>
     <p className="m-0 leading-7 text-sb-ink-2">{section.description}</p>
    </article>)}
   </div>
  </section>

  <section className="border-y border-sb-line bg-sb-surface py-20 md:py-24">
   <div className="mx-auto max-w-6xl px-5 md:px-8">
    <EditorialSectionHeading eyebrow="Product principles" title="Considered at every layer." description="Designed around the real responsibilities of moving value."/>
    <div className="mt-10 grid gap-5 md:grid-cols-3">{data.features.map(x=><NarrativeFeatureBlock key={x.index} index={x.index} title={x.title} body={x.body}/>)}</div>
   </div>
  </section>

  <section className="py-20 md:py-24" aria-labelledby="product-questions">
   <div className="mx-auto max-w-6xl px-5 md:px-8">
    <EditorialSectionHeading eyebrow="Questions" title="Clarity at every step." id="product-questions" description="What StealthBridge is building, what privacy can and cannot mean, and what is not available yet."/>
    <div className="mt-10 grid gap-3">
     {data.faqs.map(item=><details className="story-reveal group rounded-2xl border border-sb-line bg-sb-surface open:border-sb-brand" key={item.question}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[15px] font-semibold text-sb-ink [&::-webkit-details-marker]:hidden">{item.question}<ChevronDown size={18} aria-hidden className="shrink-0 text-sb-ink-3 transition-transform group-open:rotate-180"/></summary>
      <p className="m-0 px-6 pb-6 text-sm leading-7 text-sb-ink-2">{item.answer}</p>
     </details>)}
    </div>
   </div>
  </section>

  <section className="border-t border-sb-line py-20 md:py-24">
   <div className="story-reveal mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 md:flex-row md:items-center md:justify-between md:px-8">
    <div className="grid max-w-xl gap-3"><h2 className="m-0 text-3xl font-semibold tracking-tight text-sb-ink md:text-4xl">{data.closing}</h2><p className="m-0 text-sb-ink-2">{data.closingSub}</p></div>
    <Link className="sb-btn sb-btn-primary sb-btn-lg" href={data.nextHref}>{data.nextLabel}<ArrowUpRight size={16} aria-hidden/></Link>
   </div>
  </section>
 </SiteShell></div>;
}
