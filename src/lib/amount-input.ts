/** Exact decimal amount entry: up to 7 decimals (Stellar's precision), positive, bounded. */
export function validAmountInput(raw: string): boolean {
  return /^(?:0|[1-9]\d{0,11})(?:\.\d{1,7})?$/.test(raw) && /[1-9]/.test(raw);
}
