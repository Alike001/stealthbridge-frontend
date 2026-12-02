import type { Metadata } from "next";
import { DevelopersPage } from "@/components/site/developers-page";

const title = "StealthBridge for developers: SDK and API";
const description = "Build private stablecoin payments on Stellar into your app with the open-source StealthBridge TypeScript SDK and REST API. Apache-2.0 licensed, on Stellar Testnet.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/developers" },
  openGraph: { title: title + " | StealthBridge", description, url: "/developers", type: "website" },
};
export default function Page() { return <DevelopersPage />; }
