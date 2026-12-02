import type { Metadata } from "next";
import { BusinessOverview } from "@/components/business/overview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Business overview", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BusinessOverview id={id} />;
}
