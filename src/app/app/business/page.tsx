import type { Metadata } from "next";
import { BusinessList } from "@/components/business/create";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your businesses", robots: { index: false, follow: false } };
export default function Page() { return <BusinessList />; }
