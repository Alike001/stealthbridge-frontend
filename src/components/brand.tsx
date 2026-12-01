import Link from "next/link";
import Image from "next/image";

/** The ribbon mark with the "Stealth" + mint "Bridge" wordmark. */
export function Brand({ compact = false, href = "/" }: { compact?: boolean; href?: string }) {
  return (
    <Link href={href} aria-label="StealthBridge home" className="inline-flex min-h-11 items-center gap-2.5 font-display text-[22px] font-semibold tracking-[-0.03em] text-ink">
      <Image src="/brand/stealthbridge-symbol.svg" alt="" aria-hidden="true" width={36} height={36} priority />
      {!compact && (
        <span>
          Stealth<span className="text-mint">Bridge</span>
        </span>
      )}
    </Link>
  );
}
