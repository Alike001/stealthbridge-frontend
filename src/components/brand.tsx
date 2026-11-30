import Link from "next/link";
import Image from "next/image";

/** The StealthBridge mark and wordmark; colours follow the theme tokens. */
export function Brand({compact=false}:{compact?:boolean}){
  return <Link href="/" aria-label="StealthBridge home" className="sb-brand">
    <Image src="/brand/stealthbridge-symbol.svg" alt="" aria-hidden="true" width={30} height={30} priority />
    {!compact&&<span>StealthBridge</span>}
  </Link>;
}
