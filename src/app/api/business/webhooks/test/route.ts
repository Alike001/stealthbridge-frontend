import { forwardSigned } from "@/lib/bff";
import { validOrgItemInput, validTestDelivery } from "@/lib/business-api";
import { guardWrite } from "../../guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Sends one signed webhook.test event to an endpoint now and returns the attempt. */
export async function POST(request: Request) {
  const g = await guardWrite(request, 512, validOrgItemInput);
  if (g instanceof Response) return g;
  return forwardSigned({ account: g.account, domain: "stealthbridge-business-webhooks-v1", method: "POST", path: "/v1/business/webhooks/test", body: JSON.stringify(g.body), maxResponse: 4096, validate: validTestDelivery });
}
