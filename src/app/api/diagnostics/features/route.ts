import { backendUrl, boundedJson } from "@/lib/bff";
import { validFeatureStatus } from "@/lib/features";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const HEADERS = { "cache-control": "no-store", "x-content-type-options": "nosniff" };

/** Public feature readiness from the backend (/v1/diagnostics/features), relayed same-origin. */
export async function GET() {
  const backend = backendUrl();
  if (!backend) return Response.json({ code: "NOT_CONFIGURED" }, { status: 503, headers: HEADERS });
  try {
    const res = await fetch(new URL("/v1/diagnostics/features", backend), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000), headers: { accept: "application/json" } });
    if (!res.ok) throw Error("UPSTREAM");
    const data = await boundedJson(res, 4096);
    if (!validFeatureStatus(data)) throw Error("UNVERIFIED");
    return Response.json(data, { headers: HEADERS });
  } catch {
    return Response.json({ code: "UNAVAILABLE" }, { status: 503, headers: HEADERS });
  }
}
