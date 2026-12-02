import type { Metadata } from "next";
import { requireWalletIdentity } from "@/lib/auth-server";
import { Settings } from "@/components/settings/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Settings", robots: { index: false, follow: false } };
export default async function SettingsPage() {
  const account = await requireWalletIdentity();
  return <Settings address={account.address} />;
}
