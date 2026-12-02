import { forwardSigned } from "@/lib/bff";
import { validDeliveryList } from "@/lib/business-api";
import { guardRead } from "../../guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const g = await guardRead(request, ["organization_id", "webhook_id"]);
  if (g instanceof Response) return g;
  return forwardSigned({ account: g.account, domain: "stealthbridge-business-webhooks-v1", method: "GET", path: "/v1/business/webhooks/deliveries", query: g.query, maxResponse: 48_000, validate: validDeliveryList });
}
