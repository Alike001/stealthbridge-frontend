/** Public per-feature readiness of the backend (/v1/diagnostics/features). */
export type FeatureStatus = {
  schema_version: number; network: "testnet"; observed_at_unix: number;
  features: { account_beneficiaries: string; relay: string; private_payments: string };
};
export function validFeatureStatus(d: unknown): d is FeatureStatus {
  if (!d || typeof d !== "object") return false;
  const v = d as Record<string, unknown>;
  const f = v.features as Record<string, unknown> | undefined;
  return v.network === "testnet" && Number.isSafeInteger(v.observed_at_unix) && !!f && typeof f === "object" &&
    ["account_beneficiaries", "relay", "private_payments"].every((k) => typeof f[k] === "string" && /^[a-z-]{1,40}$/.test(f[k] as string));
}


export async function loadFeatureStatus(signal?: AbortSignal): Promise<FeatureStatus> {
  const res = await fetch("/api/diagnostics/features", { cache: "no-store", signal });
  if (!res.ok) throw new Error("Network status is unavailable.");
  const data: unknown = await res.json();
  if (!validFeatureStatus(data)) throw new Error("Network status couldn't be verified.");
  return data;
}
