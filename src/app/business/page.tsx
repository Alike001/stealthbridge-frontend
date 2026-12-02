import type { Metadata } from "next";
import { BusinessPage } from "@/components/site/business-page";

const title = "StealthBridge Business: pay suppliers abroad privately";
const description = "Set up a business workspace and invite your team on Stellar Testnet. Private payouts, approvals, API keys and webhooks are being built.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/business" },
  openGraph: { title: title + " | StealthBridge", description, url: "/business", type: "website" },
};
export default function Page() { return <BusinessPage />; }
