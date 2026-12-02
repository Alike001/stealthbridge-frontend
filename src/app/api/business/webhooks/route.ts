import { forwardSigned } from "@/lib/bff";
import { validDeletedWebhook, validOrgItemInput, validSavedWebhook, validWebhookInput, validWebhookList } from "@/lib/business-api";
import { guardRead, guardWrite } from "../guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const DOMAIN = "stealthbridge-business-webhooks-v1";
const PATH = "/v1/business/webhooks";

export async function GET(request: Request) {
  const g = await guardRead(request, ["organization_id"]);
  if (g instanceof Response) return g;
  const org = g.query.get("organization_id")!;
  return forwardSigned({ account: g.account, domain: DOMAIN, method: "GET", path: PATH, query: g.query, maxResponse: 32_000, validate: (d) => validWebhookList(d, org) });
}
export async function PUT(request: Request) {
  const g = await guardWrite(request, 2048, validWebhookInput);
  if (g instanceof Response) return g;
  return forwardSigned({ account: g.account, domain: DOMAIN, method: "PUT", path: PATH, body: JSON.stringify(g.body), maxResponse: 4096, validate: validSavedWebhook });
}
export async function DELETE(request: Request) {
  const g = await guardWrite(request, 512, validOrgItemInput);
  if (g instanceof Response) return g;
  return forwardSigned({ account: g.account, domain: DOMAIN, method: "DELETE", path: PATH, body: JSON.stringify(g.body), maxResponse: 4096, validate: validDeletedWebhook });
}
