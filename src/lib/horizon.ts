/**
 * Public Testnet balances read straight from Stellar Horizon in the browser.
 * Public data only (anyone can read it); validated before use. Never a private balance.
 */
export const HORIZON_TESTNET = "https://horizon-testnet.stellar.org";
/** Testnet EURC (Circle), the asset of the default shielded pool. */
export const EURC_ISSUER = "GB3Q6QDZYTHWT7E5PVS3W7FUT5GVAFC5KSZFFLPU25GO7VTC3NM2ZTVO";

export type PublicBalance = { code: string; issuer: string | null; amount: string };
export type PublicAccount = { status: "found"; balances: PublicBalance[] } | { status: "not-found" };

const AMOUNT = /^\d{1,12}\.\d{7}$/;

export function parsePublicAccount(body: unknown): PublicBalance[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { balances?: unknown }).balances)) return null;
  const out: PublicBalance[] = [];
  for (const b of (body as { balances: unknown[] }).balances) {
    if (!b || typeof b !== "object") return null;
    const r = b as Record<string, unknown>;
    if (typeof r.balance !== "string" || !AMOUNT.test(r.balance)) return null;
    if (r.asset_type === "native") out.push({ code: "XLM", issuer: null, amount: r.balance });
    else if ((r.asset_type === "credit_alphanum4" || r.asset_type === "credit_alphanum12") && typeof r.asset_code === "string" && /^[A-Za-z0-9]{1,12}$/.test(r.asset_code) && typeof r.asset_issuer === "string" && /^G[A-Z2-7]{55}$/.test(r.asset_issuer))
      out.push({ code: r.asset_code, issuer: r.asset_issuer, amount: r.balance });
  }
  return out;
}

/** Horizon must answer within this time; a hung request becomes an error with a retry, never an endless spinner. */
export const HORIZON_TIMEOUT_MS = 10_000;

export async function readPublicAccount(address: string, signal?: AbortSignal, timeoutMs = HORIZON_TIMEOUT_MS): Promise<PublicAccount> {
  if (!/^G[A-Z2-7]{55}$/.test(address)) throw new TypeError("Invalid account address");
  // The caller's signal (unmount) and the timeout both apply. Before, a caller
  // signal replaced the timeout, so a hung Horizon request spun forever.
  const timeout = AbortSignal.timeout(timeoutMs);
  const res = await fetch(`${HORIZON_TESTNET}/accounts/${address}`, { cache: "no-store", signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (res.status === 404) return { status: "not-found" };
  if (!res.ok) throw new Error(`Horizon returned ${res.status}`);
  const balances = parsePublicAccount(await res.json());
  if (!balances) throw new Error("Unexpected Horizon response");
  return { status: "found", balances };
}

/** "1234.5000000" -> "1,234.50"; exact string formatting, no floating point. */
export function formatAmount(amount: string, decimals = 2): string {
  const [whole, frac = ""] = amount.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimals > 0 ? `${grouped}.${frac.padEnd(decimals, "0").slice(0, decimals)}` : grouped;
}
