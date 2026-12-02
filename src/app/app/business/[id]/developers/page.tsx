import type { Metadata } from "next";
import { BusinessDevelopers } from "@/components/business/developers";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Developers", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BusinessDevelopers id={id} />;
}
