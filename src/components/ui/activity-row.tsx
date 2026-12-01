import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Badge, type BadgeTone } from "./badge";

export type ActivityKind = "shield" | "send" | "receive" | "withdraw";
const ICON = { shield: ShieldCheck, send: ArrowUpRight, receive: ArrowDownLeft, withdraw: ArrowUpRight };

export function ActivityRow({ href, kind, title, when, amount, status, tone }: { href: string; kind: ActivityKind; title: string; when: string; amount: string; status: string; tone: BadgeTone }) {
  const Icon = ICON[kind];
  return (
    <Link href={href} className="sb-row transition-colors hover:bg-white/[.03]">
      <span className="sb-row-icon"><Icon size={18} aria-hidden /></span>
      <span className="sb-row-main"><strong className="font-medium">{title}</strong><span>{when}</span></span>
      <span className="sb-row-end flex-col !items-end !gap-1">
        <span className="sb-amount font-semibold">{amount}</span>
        <Badge tone={tone}>{status}</Badge>
      </span>
    </Link>
  );
}
