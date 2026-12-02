import type { Metadata } from "next";
import { SiteShell } from "@/components/site/site-shell";
import { JoinBusiness } from "@/components/business/join";

export const metadata: Metadata = { title: "Join a business", robots: { index: false, follow: false } };

export default function JoinPage() {
  return (
    <SiteShell current="login">
      <div className="sb-container grid min-h-[calc(100dvh-16rem)] place-items-center py-16">
        <JoinBusiness />
      </div>
    </SiteShell>
  );
}
