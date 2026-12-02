import { currentWalletIdentity } from "@/lib/auth-server";
import { PRIVATE_HEADERS, readJsonBody } from "@/lib/bff";
import { validSameOrigin } from "@/lib/wallet-auth";
import { validOrganizationId } from "@/lib/business-api";

const reject = (code: string, status: number) => Response.json({ code }, { status, headers: PRIVATE_HEADERS });

/** Session for every call; same-origin and a valid bounded JSON body for writes. */
export async function guardWrite<T>(request: Request, limit: number, valid: (v: unknown) => v is T):
  Promise<{ account: string; body: T } | Response> {
  const identity = await currentWalletIdentity();
  if (!identity) return reject("SESSION_REQUIRED", 401);
  if (!validSameOrigin(request)) return reject("ORIGIN_REJECTED", 403);
  if (new URL(request.url).search) return reject("INVALID_QUERY", 400);
  const body = await readJsonBody(request, limit);
  if (!valid(body)) return reject("INVALID_REQUEST", 400);
  return { account: identity.address, body };
}

/** Session and an exact query of the given UUID parameters, in order. */
export async function guardRead(request: Request, params: string[]): Promise<{ account: string; query: URLSearchParams } | Response> {
  const identity = await currentWalletIdentity();
  if (!identity) return reject("SESSION_REQUIRED", 401);
  const query = new URL(request.url).searchParams;
  const keys = [...query.keys()];
  if (keys.length !== params.length || params.some((p, i) => keys[i] !== p || !validOrganizationId(query.get(p))))
    return reject("INVALID_QUERY", 400);
  return { account: identity.address, query: new URLSearchParams(params.map((p) => [p, query.get(p)!])) };
}
