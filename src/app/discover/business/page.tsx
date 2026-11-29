import type {Metadata} from "next";
import {ProductStory} from "@/components/product-story";
export const metadata:Metadata={
 robots:{index:false,follow:false},
 title:"StealthBridge Business — Business payments and settlement",
 description:"Explore StealthBridge Business: privacy-conscious, accountable cross-border business payments workflows. Not a live payout service.",
 alternates:{canonical:"/business"},
 openGraph:{title:"StealthBridge Business — Business payments and settlement",description:"Explore StealthBridge Business: privacy-conscious, accountable cross-border business payments workflows. Not a live payout service.",url:"/business",type:"website"},
};
export default function Page(){return <ProductStory product="business"/>;}
