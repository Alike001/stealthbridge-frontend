import type { Metadata } from "next";
import { CreateBusiness } from "@/components/business/create";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create a business", robots: { index: false, follow: false } };
export default function Page() { return <CreateBusiness />; }
