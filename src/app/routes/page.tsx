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
   <span className="text-xs font-semibold uppercase tracking-[0.14em] text-sb-brand">Routes</span>
   <h1 className="m-0 text-4xl font-semibold tracking-[-0.04em] text-sb-ink md:text-5xl">Where should your money go next?</h1>
   <p className="m-0 max-w-2xl text-lg leading-8 text-sb-ink-2">Pick sending and receiving countries. We only show routes we can verify, and no delivery is promised before the service is ready.</p>
  </section>
  <div className="mx-auto max-w-6xl px-5 pb-20 md:px-8"><CustomerRouteExplorer/></div>
 </SiteShell>;
}
