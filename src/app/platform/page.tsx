import type {Metadata} from "next";
import Link from "next/link";
import {ArrowRight,EyeOff,Fingerprint,ShieldCheck,Wallet2} from "lucide-react";
import {Section,SectionHeading,SiteShell} from "@/components/site/site-shell";
export const metadata:Metadata={
 title:"Privacy & trust — StealthBridge",
 description:"See what StealthBridge protects, what remains visible, and how you stay in control of international payment information.",
 alternates:{canonical:"/platform"},
 openGraph:{title:"Your privacy deserves a better payment experience",description:"A plain-language guide to privacy, access and transparency at StealthBridge.",url:"/platform",type:"website"}
};
const principles=[
 {icon:EyeOff,title:"Less unnecessary exposure",body:"Our goal is to reduce avoidable disclosure of payment amounts and relationships. Those protections depend on independently verified payment methods, and they are not live yet."},
 {icon:Wallet2,title:"Your funds stay yours",body:"Connecting a wallet does not give StealthBridge your secret keys. Signing in never authorizes a debit, transfer or approval."},
 {icon:ShieldCheck,title:"Privacy without blind spots",body:"Identity, regulatory requirements and delivery confirmations may still need to be shared with approved payment providers. We will not promise total anonymity."}
];
const never=[["Account access","Not permission to move money"],["A visible route","Not a confirmed payout or exchange quote"],["Blockchain inclusion","Not proof the recipient was paid"],["Private payments","Not available yet"]];
export default function PrivacyAndTrust(){
 return <SiteShell current="platform">
  <section className="relative overflow-hidden">
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:pb-24 md:pt-24">
    <div className="grid gap-6">
     <h1 className="sb-h-display m-0 text-sb-ink">Your money is personal.<br/>It should feel that way.</h1>
     <p className="sb-lead m-0 text-sb-ink-2">Not every payment detail needs an audience. StealthBridge is building a calmer way to move money across borders, and is clear about who needs to know what, and why.</p>
     <div className="flex flex-wrap gap-3">
      <Link className="sb-btn sb-btn-primary sb-btn-lg" href="/routes">Explore sending countries <ArrowRight size={16} aria-hidden/></Link>
      <Link className="sb-btn sb-btn-secondary sb-btn-lg" href="/send">See how Send works</Link>
     </div>
    </div>
    <div className="rounded-[14px] border border-sb-line bg-sb-surface p-8 shadow-[var(--sb-shadow-2)]" role="img" aria-label="Privacy illustration: you decide when a payment is authorized">
     <Fingerprint size={28} aria-hidden className="text-sb-brand"/>
     <p className="sb-h-card mb-1 mt-5 text-sb-ink">Stay in control</p>
     <p className="m-0 text-sm text-sb-ink-3">Only you decide when a payment is authorized.</p>
     <div className="mt-6 flex flex-wrap gap-2">
      {["Honest about privacy","Clear permissions","Keys stay with you"].map(t=><span key={t} className="rounded-full border border-sb-line bg-sb-surface-2 px-3 py-1 text-xs font-medium text-sb-ink-2">{t}</span>)}
     </div>
    </div>
   </div>
  </section>
  <Section tone="raised" label="what-matters">
   <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
    <SectionHeading id="what-matters" title="Clear boundaries around your money and data"/>
    <dl className="m-0 grid divide-y divide-sb-line border-y border-sb-line">{principles.map(({icon:Icon,title,body})=>
     <div key={title} className="grid gap-2 py-6 sm:grid-cols-[14rem_1fr] sm:gap-6"><dt className="flex items-start gap-2.5 font-semibold text-sb-ink"><Icon size={18} aria-hidden className="mt-0.5 shrink-0 text-sb-brand"/>{title}</dt><dd className="m-0 text-[0.9375rem] leading-[1.65] text-sb-ink-2">{body}</dd></div>)}</dl>
   </div>
  </Section>
  <Section label="clarity-title">
   <div className="grid items-start gap-10 lg:grid-cols-2">
    <div className="grid gap-5">
     <SectionHeading id="clarity-title" title="No hidden steps before you send" lead="Before a real transfer becomes possible, you should see an actual provider quote, all fees, what the recipient will receive and how delivery is confirmed. StealthBridge does not provide live quotes or accept transfers yet."/>
     <Link href="/routes" className="sb-draw w-fit font-semibold text-sb-brand">Explore our route information</Link>
    </div>
    <div className="rounded-2xl border border-sb-line bg-sb-surface p-7">
     <h3 className="sb-h-card m-0 text-sb-ink">What StealthBridge will never imply</h3>
     <dl className="m-0 mt-4 divide-y divide-sb-line">{never.map(([k,v])=><div key={k} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-sb-ink">{k}</dt><dd className="m-0 text-right text-sb-ink-2">{v}</dd></div>)}</dl>
    </div>
   </div>
  </Section>
 </SiteShell>;
}
