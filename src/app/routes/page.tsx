import type {Metadata} from "next";
import {CustomerRouteExplorer} from "@/components/customer-route-explorer";
import {SiteShell} from "@/components/site/site-shell";
export const dynamic="force-dynamic";
export const metadata:Metadata={
 title:"Send money internationally — StealthBridge",
 description:"Choose where to send money, see verified route information and understand what is not yet available.",
 alternates:{canonical:"/routes"},
 robots:{index:true,follow:true},
 openGraph:{title:"Send money internationally — StealthBridge",description:"Verified corridor metadata. No payment quotes or transfers yet.",url:"/routes",type:"website"}
};
export default function RoutesPage(){
 return <SiteShell current="routes">
  <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-10 pt-16 md:px-8 md:pt-20">
   <h1 className="m-0 text-[length:var(--sb-text-3xl)] font-semibold leading-[1.15] tracking-[-0.024em] text-sb-ink">Where should your money go next?</h1>
   <p className="sb-lead m-0 text-sb-ink-2">Pick sending and receiving countries. We only show routes we can verify, and no delivery is promised before the service is ready.</p>
  </section>
  <div className="mx-auto max-w-6xl px-5 pb-20 md:px-8"><CustomerRouteExplorer/></div>
 </SiteShell>;
}
