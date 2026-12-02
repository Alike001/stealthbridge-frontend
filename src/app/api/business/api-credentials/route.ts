import { forwardSigned } from "@/lib/bff";
import {
  validApiCredentialList, validIssueCredentialInput, validIssuedCredential, validOrgItemInput, validRevokedCredential,
} from "@/lib/business-api";
import { guardRead, guardWrite } from "../guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const DOMAIN = "stealthbridge-business-api-credentials-v1";
const PATH = "/v1/business/api-credentials";

export async function GET(request: Request) {
  const g = await guardRead(request, ["organization_id"]);
  if (g instanceof Response) return g;
  const org = g.query.get("organization_id")!;
  return forwardSigned({ account: g.account, domain: DOMAIN, method: "GET", path: PATH, query: g.query, maxResponse: 32_000, validate: (d) => validApiCredentialList(d, org) });
}
export async function POST(request: Request) {
  const g = await guardWrite(request, 1024, validIssueCredentialInput);
  if (g instanceof Response) return g;
  return forwardSigned({ account: g.account, domain: DOMAIN, method: "POST", path: PATH, body: JSON.stringify(g.body), maxResponse: 4096, validate: validIssuedCredential });
}
export async function DELETE(request: Request) {
  const g = await guardWrite(request, 512, validOrgItemInput);
  if (g instanceof Response) return g;
  return forwardSigned({ account: g.account, domain: DOMAIN, method: "DELETE", path: PATH, body: JSON.stringify(g.body), maxResponse: 4096, validate: validRevokedCredential });
}
