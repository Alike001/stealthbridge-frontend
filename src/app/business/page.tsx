import type { Metadata } from "next";
import { BusinessPage } from "@/components/site/business-page";

const title = "StealthBridge Business: pay suppliers abroad privately";
const description = "Pay suppliers and contractors abroad in stablecoins without exposing payroll or margins on the public ledger. Team roles, API keys and webhooks are live on Stellar Testnet.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/business" },
  openGraph: { title: title + " | StealthBridge", description, url: "/business", type: "website" },
};
export default function Page() { return <BusinessPage />; }
