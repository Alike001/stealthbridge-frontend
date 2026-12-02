"use client";
/**
 * What this browser learned about the wallet at sign-in: its name and whether
 * it signed a SEP-53 message (then private keys can come from a signed
 * message) or only a transaction (then a private key is kept on this device).
 * A per-device convenience in localStorage; never a secret.
 */
export type WalletMemory = { address: string; name: string; signsMessages: boolean };
const KEY = "sb:wallet";

export function rememberWallet(memory: WalletMemory) {
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* storage blocked: Settings asks to reconnect */ }
}
export function recallWallet(address: string): WalletMemory | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<WalletMemory> | null;
    if (v && v.address === address && typeof v.name === "string" && v.name.length <= 60 && typeof v.signsMessages === "boolean")
      return { address, name: v.name, signsMessages: v.signsMessages };
  } catch { /* unreadable */ }
  return null;
}
export function forgetWallet() {
  try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ }
}
