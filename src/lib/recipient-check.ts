import { validClassicRecipientPresence } from "./classic-recipient-presence.ts";
import { validRecipientPresence } from "./recipient-presence.ts";
import { parseStellarAddress } from "./stellar-address.ts";

/**
 * Whether a payable address exists on Stellar Testnet, from the public
 * presence endpoints. Existence only: it never proves who owns the address or
 * which assets it accepts.
 */
export type RecipientCheck = "found" | "missing" | "unavailable" | "unsupported";

export function payableAddressKind(address: string): "classic" | "contract" | null {
  const parsed = parseStellarAddress(address);
  if (!parsed) return null;
  return parsed.kind === "classic" ? "classic" : parsed.kind === "contract" ? "contract" : null;
}

export async function checkRecipient(address: string, signal?: AbortSignal): Promise<RecipientCheck> {
  const kind = payableAddressKind(address);
  if (!kind) return "unsupported";
  try {
    const res = await fetch((kind === "contract" ? "/api/public/recipient/" : "/api/public/classic-recipient/") + address, {
      method: "GET", cache: "no-store", credentials: "omit", signal: signal ?? AbortSignal.timeout(9500),
    });
    if (!res.ok) return "unavailable";
    const data: unknown = await res.json();
    if (kind === "contract") {
      if (!validRecipientPresence(data, address)) return "unavailable";
      return data.contract_instance_found ? "found" : "missing";
    }
    if (!validClassicRecipientPresence(data, address)) return "unavailable";
    return data.classic_account_found ? "found" : "missing";
  } catch {
    return "unavailable";
  }
}
