import type { Metadata } from "next";
import { PrivacyPage } from "@/components/site/privacy-page";

const title = "What the ledger sees: the StealthBridge privacy model";
const description = "Exactly what a private payment on StealthBridge hides on Stellar and what stays public: deposits, withdrawals and the submitting address are public; recipient and amount inside the pool are hidden.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title: title + " | StealthBridge", description, url: "/privacy", type: "website" },
};
export default function Page() { return <PrivacyPage />; }
