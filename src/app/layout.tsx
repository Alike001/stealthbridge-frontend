import type {Metadata,Viewport} from "next";
import {IBM_Plex_Sans,IBM_Plex_Mono} from "next/font/google";
import "./globals.css";
import "./app-light.css";
import "./design-system.css";
import { SITE_ORIGIN } from "./site-metadata";
import {SiteEnhancements} from "@/components/site-enhancements";
import {THEME_SCRIPT} from "@/components/theme-toggle";
export const metadata:Metadata={
 metadataBase:new URL(SITE_ORIGIN),
 alternates:{canonical:"/"},
 twitter:{card:"summary_large_image"},
 icons:{icon:"/brand/stealthbridge-symbol.svg"},
 title:{default:"StealthBridge | Confidential payments. Without borders.",template:"%s | StealthBridge"},
 description:"StealthBridge is developing more privacy-conscious cross-border payment experiences for businesses and people, built on Stellar.",
 robots:{index:true,follow:true},
 openGraph:{
  title:"StealthBridge — Confidential payments. Without borders.",
  description:"Meet StealthBridge Business, Send and our shared platform vision for more private cross-border value.",
  type:"website",
  url:"/"
 }
};
// IBM Plex: a finance-grade sans with clear numerals; Plex Mono only for addresses and IDs.
// next/font self-hosts both and sizes the fallback to match, so loading causes no layout shift.
const plexSans=IBM_Plex_Sans({subsets:["latin"],weight:["400","500","600","700"],variable:"--font-plex-sans",display:"swap"});
const plexMono=IBM_Plex_Mono({subsets:["latin"],weight:["400","500"],variable:"--font-plex-mono",display:"swap"});
export const viewport:Viewport={themeColor:[{media:"(prefers-color-scheme: light)",color:"#f5f7f8"},{media:"(prefers-color-scheme: dark)",color:"#0b1720"}]};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
 return <html lang="en" suppressHydrationWarning className={`${plexSans.variable} ${plexMono.variable}`}><head><script dangerouslySetInnerHTML={{__html:THEME_SCRIPT}}/></head><body><a className="skip-link" href="#main-content">Skip to main content</a>{children}<SiteEnhancements/></body></html>;
}
