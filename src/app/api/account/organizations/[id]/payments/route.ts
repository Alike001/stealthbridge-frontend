import { NextResponse } from "next/server";
import { currentWalletIdentity } from "@/lib/auth-server";
import { validSameOrigin } from "@/lib/wallet-auth";
import { PRIVATE_HEADERS, backendUrl, boundedText, bridgeSecret, signedHeaders } from "@/lib/bff";
import { validBusinessAction } from "@/lib/business-payment-actions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const DOMAIN = "stealthbridge-business-payments-v1";
const ORG = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const reply = (body: unknown, status: number) => NextResponse.json(body, { status, headers: PRIVATE_HEADERS });

async function relay(request: Request, id: string, method: "GET" | "POST") {
  const identity = await currentWalletIdentity();
  if (!identity) return reply({ code: "SESSION_REQUIRED" }, 401);
  if (!ORG.test(id) || id === "00000000-0000-0000-0000-000000000000") return reply({ code: "INVALID_ORGANIZATION" }, 400);
  if (method === "POST" && !validSameOrigin(request)) return reply({ code: "ORIGIN_REJECTED" }, 403);
  let body = "";
  if (method === "POST") {
    try {
      const parsed: unknown = JSON.parse(await boundedText(request, 4096));
      if (!validBusinessAction(parsed)) throw Error("SHAPE");
      body = JSON.stringify(parsed);
    } catch {
      return reply({ code: "INVALID_REQUEST" }, 400);
    }
  }
  // Input is validated before configuration, so a malformed body is always 400.
  const secret = bridgeSecret();
  const backend = backendUrl();
  if (!secret || !backend) return reply({ code: "BUSINESS_PAYMENTS_DISABLED" }, 503);
  const path = `/v1/account/organizations/${id}/payments`;
  try {
    const res = await fetch(new URL(path, backend), {
      method,
      headers: { accept: "application/json", ...signedHeaders({ secret, domain: DOMAIN, method, path, account: identity.address, body }) },
      cache: "no-store", redirect: "error",
      signal: AbortSignal.timeout(15_000),
      ...(method === "POST" ? { body } : {}),
    });
    const text = await res.text();
    if (text.length > 400_000) throw Error("OVERSIZED");
    return reply(text ? JSON.parse(text) : null, res.status);
  } catch {
    return reply({ code: "BUSINESS_PAYMENTS_UNAVAILABLE" }, 503);
  }
}

type Ctx = { params: Promise<{ id: string }> };
export async function GET(request: Request, { params }: Ctx) { return relay(request, (await params).id, "GET"); }
export async function POST(request: Request, { params }: Ctx) { return relay(request, (await params).id, "POST"); }
