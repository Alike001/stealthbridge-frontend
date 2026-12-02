import { createHash, createHmac, randomUUID } from "node:crypto";

/**
 * Shared server-side plumbing for BFF route handlers: backend URL
 * resolution, bounded request bodies and the HMAC attestation the Rust API
 * verifies. New routes use this module; older routes still carry inline
 * copies and are migrated one at a time.
 */

export const PRIVATE_HEADERS = {
  "cache-control": "private, no-store",
  "x-content-type-options": "nosniff",
} as const;

const PRODUCTION_BACKEND = "stealthbridge-backend.vercel.app";

/** Backend origin, restricted to the StealthBridge Vercel backends over HTTPS. */
export function backendUrl(): URL | null {
  const raw = process.env.STEALTHBRIDGE_API_URL?.trim() || `https://${PRODUCTION_BACKEND}`;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") {
      return null;
    }
    if (url.hostname !== PRODUCTION_BACKEND && !/^stealthbridge-backend-[a-z0-9-]+\.vercel\.app$/.test(url.hostname)) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

export function bridgeSecret(): string | null {
  const s = process.env.STEALTHBRIDGE_ACCOUNT_BRIDGE_SECRET;
  return s && Buffer.byteLength(s, "utf8") >= 32 ? s : null;
}

/** Reads at most `limit` bytes of a request body as strict UTF-8. */
export async function boundedText(request: Request, limit: number): Promise<string> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > limit) throw Error("OVERSIZED");
  const reader = request.body?.getReader();
  if (!reader) throw Error("EMPTY");
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw Error("OVERSIZED");
      parts.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  const data = new Uint8Array(size);
  let pos = 0;
  for (const part of parts) {
    data.set(part, pos);
    pos += part.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(data);
}

/**
 * Headers that authenticate `account` to the Rust API for one request:
 * HMAC over domain, method, path, account, timestamp, nonce and body digest
 * (mirrors `customer_ciphertext_vault::authorize_account_request`).
 */
export function signedHeaders(opts: {
  secret: string;
  domain: string;
  method: string;
  path: string;
  account: string;
  body: string;
}): Record<string, string> {
  const stamp = String(Math.floor(Date.now() / 1000));
  const isGet = opts.method === "GET";
  const nonce = isGet ? "" : randomUUID();
  const digest = isGet ? "" : createHash("sha256").update(opts.body, "utf8").digest("hex");
  const text = `${opts.domain}\n${opts.method}\n${opts.path}\n${opts.account}\n${stamp}\n${nonce}\n${digest}\n`;
  const signature = createHmac("sha256", opts.secret).update(text).digest("hex");
  return {
    "x-stealthbridge-account": opts.account,
    "x-stealthbridge-issued-at": stamp,
    "x-stealthbridge-nonce": nonce,
    "x-stealthbridge-signature": signature,
    ...(isGet ? {} : { "content-type": "application/json" }),
  };
}

/** Reads at most `limit` bytes of an upstream response and parses it as JSON. */
export async function boundedJson(response: Response, limit: number): Promise<unknown> {
  const length = response.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > limit)) throw Error("OVERSIZED");
  const reader = response.body?.getReader();
  if (!reader) throw Error("EMPTY");
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw Error("OVERSIZED");
      parts.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  const data = new Uint8Array(size);
  let pos = 0;
  for (const part of parts) {
    data.set(part, pos);
    pos += part.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(data));
}

/** Upstream statuses passed to the browser as-is (with a code, never the upstream body). */
const PASSED_THROUGH = new Set([400, 401, 403, 404, 409, 429]);

/**
 * One signed account request to the Rust API with the canonical HMAC scheme
 * (`signedHeaders`). The caller has already checked the session, origin and
 * request body. `validate` checks the upstream JSON before it is returned;
 * anything unexpected becomes a 503, never a guessed success.
 */
export async function forwardSigned(opts: {
  account: string;
  domain: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  query?: URLSearchParams;
  body?: string;
  maxResponse: number;
  validate: (data: unknown) => boolean;
}): Promise<Response> {
  const secret = bridgeSecret();
  const backend = backendUrl();
  if (!secret || !backend) return Response.json({ code: "NOT_CONFIGURED" }, { status: 503, headers: PRIVATE_HEADERS });
  const body = opts.body ?? "";
  const url = new URL(opts.path, backend);
  if (opts.query) url.search = opts.query.toString();
  try {
    const response = await fetch(url, {
      method: opts.method,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(9000),
      headers: { accept: "application/json", ...signedHeaders({ secret, domain: opts.domain, method: opts.method, path: opts.path, account: opts.account, body }) },
      ...(opts.method === "GET" ? {} : { body }),
    });
    if (PASSED_THROUGH.has(response.status)) {
      return Response.json({ code: response.headers.get("x-error-code") ?? "REJECTED" }, { status: response.status, headers: PRIVATE_HEADERS });
    }
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) throw Error("UPSTREAM");
    const data = await boundedJson(response, opts.maxResponse);
    if (!opts.validate(data)) throw Error("UNVERIFIED");
    return Response.json(data, { status: response.status === 201 ? 201 : 200, headers: PRIVATE_HEADERS });
  } catch {
    return Response.json({ code: "UNAVAILABLE" }, { status: 503, headers: PRIVATE_HEADERS });
  }
}

/** Parses a bounded JSON request body; null when it is missing, too large or not JSON. */
export async function readJsonBody(request: Request, limit: number): Promise<unknown | null> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  try {
    return JSON.parse(await boundedText(request, limit));
  } catch {
    return null;
  }
}
