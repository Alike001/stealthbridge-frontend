import type {Metadata,Viewport} from "next";
import {Geist,Geist_Mono} from "next/font/google";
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
const geistSans=Geist({subsets:["latin"],variable:"--font-geist-sans",display:"swap"});
const geistMono=Geist_Mono({subsets:["latin"],variable:"--font-geist-mono",display:"swap"});
export const viewport:Viewport={themeColor:[{media:"(prefers-color-scheme: light)",color:"#f5f7f8"},{media:"(prefers-color-scheme: dark)",color:"#0b1720"}]};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
 return <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}><head><script dangerouslySetInnerHTML={{__html:THEME_SCRIPT}}/></head><body><a className="skip-link" href="#main-content">Skip to main content</a>{children}<SiteEnhancements/></body></html>;
}
