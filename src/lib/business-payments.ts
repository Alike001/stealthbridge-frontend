"use client";
/**
 * Business payment approvals (maker-checker), through the same-origin BFF.
 * The backend enforces every rule: who may request, approve, cancel and
 * execute, four-eyes separation, and that an executed payment matches the
 * approved request exactly. This module only validates what comes back so
 * the screen never shows an unverified state.
 */
export type BusinessPaymentStatus =
  | "awaiting_approval" | "approved" | "rejected" | "cancelled" | "expired"
  | "awaiting_signature" | "submitted" | "confirmed" | "failed";

export type BusinessPaymentDecision = { member: string; decision: "approve" | "reject"; recorded_at_unix: number };

export type BusinessPaymentRequest = {
  id: string;
  requested_by: string;
  source_contract: string;
  destination: string;
  asset: string;
  amount_stroops: number;
  reference: string;
  required_approvals: number;
  approvals: number;
  decisions: BusinessPaymentDecision[];
  status: BusinessPaymentStatus;
  payment_id: string | null;
  tx_hash: string | null;
  ledger: number | null;
  created_at_unix: number;
  expires_at_unix: number;
  you_can_approve: boolean;
  you_can_execute: boolean;
};

export type BusinessPayments = {
  schema_version: 1;
  network: "testnet";
  organization_id: string;
  account_address: string;
  your_role: "owner" | "admin" | "operator" | "approver" | "viewer";
  can_request: boolean;
  can_approve: boolean;
  eligible_approvers: number;
  assets: string[];
  requests: BusinessPaymentRequest[];
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const G = /^G[A-Z2-7]{55}$/;
const C = /^C[A-Z2-7]{55}$/;
const GC = /^[GC][A-Z2-7]{55}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const STATUSES = ["awaiting_approval", "approved", "rejected", "cancelled", "expired", "awaiting_signature", "submitted", "confirmed", "failed"];
const ROLES = ["owner", "admin", "operator", "approver", "viewer"];
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const posInt = (v: unknown) => Number.isSafeInteger(v) && (v as number) > 0;

function validRequest(v: unknown): v is BusinessPaymentRequest {
  if (!obj(v)) return false;
  const confirmed = v.status === "confirmed";
  return typeof v.id === "string" && UUID.test(v.id) &&
    typeof v.requested_by === "string" && G.test(v.requested_by) &&
    typeof v.source_contract === "string" && C.test(v.source_contract) &&
    typeof v.destination === "string" && GC.test(v.destination) &&
    typeof v.asset === "string" && v.asset.length >= 3 && v.asset.length <= 69 &&
    posInt(v.amount_stroops) && typeof v.reference === "string" && v.reference.length <= 140 &&
    Number.isInteger(v.required_approvals) && (v.required_approvals as number) >= 1 && (v.required_approvals as number) <= 3 &&
    Number.isInteger(v.approvals) && (v.approvals as number) >= 0 &&
    Array.isArray(v.decisions) && v.decisions.every((d) => obj(d) && typeof d.member === "string" && G.test(d.member) &&
      (d.decision === "approve" || d.decision === "reject") && posInt(d.recorded_at_unix)) &&
    typeof v.status === "string" && STATUSES.includes(v.status) &&
    (v.payment_id === null || (typeof v.payment_id === "string" && UUID.test(v.payment_id))) &&
    (v.tx_hash === null || (typeof v.tx_hash === "string" && HEX64.test(v.tx_hash))) &&
    (v.ledger === null || posInt(v.ledger)) &&
    // "Confirmed" must name the transaction and ledger that prove it.
    (!confirmed || (typeof v.tx_hash === "string" && posInt(v.ledger))) &&
    posInt(v.created_at_unix) && posInt(v.expires_at_unix) &&
    typeof v.you_can_approve === "boolean" && typeof v.you_can_execute === "boolean";
}

export function validBusinessPayments(v: unknown, organization: string, account: string): v is BusinessPayments {
  return obj(v) && v.schema_version === 1 && v.network === "testnet" &&
    v.organization_id === organization && v.account_address === account &&
    typeof v.your_role === "string" && ROLES.includes(v.your_role) &&
    typeof v.can_request === "boolean" && typeof v.can_approve === "boolean" &&
    Number.isInteger(v.eligible_approvers) && (v.eligible_approvers as number) >= 0 &&
    Array.isArray(v.assets) && v.assets.every((a) => typeof a === "string") &&
    Array.isArray(v.requests) && v.requests.length <= 50 && v.requests.every(validRequest);
}

export class BusinessPaymentsError extends Error {
  constructor(message: string, readonly code?: string, readonly status?: number) { super(message); }
}

export function businessPaymentMessage(status: number, code?: string): string {
  switch (code) {
    case "BUSINESS_PAYMENTS_DISABLED": return "Payment approvals aren't switched on for this environment yet.";
    case "ROLE_CANNOT_REQUEST": return "Your role can't request payments. Ask an owner or admin.";
    case "ROLE_CANNOT_APPROVE": return "Your role can't approve payments.";
    case "REQUESTER_CANNOT_APPROVE": return "You requested this payment, so someone else has to approve it.";
    case "ROLE_CANNOT_CANCEL": return "Only the requester, an owner or an admin can cancel this request.";
    case "ALREADY_DECIDED": return "You've already recorded a decision on this request.";
    case "REQUEST_NOT_OPEN": return "This request is no longer open. Refresh to see its status.";
    case "SMART_ACCOUNT_NOT_FOUND": return "Pay from one of your own active passkey accounts.";
    case "ASSET_NOT_SUPPORTED": return "That asset isn't supported for payments yet.";
    case "INVALID_REQUEST": return "Check the recipient, amount and reference.";
    case "NOT_A_MEMBER": return "You're not an active member of this business.";
  }
  if (status === 401) return "Your session ended. Sign in again to continue.";
  if (status === 403) return "Payment approvals open once this business is verified and active, and only for its members.";
  return "The payment approval service is unavailable right now.";
}

async function call(organization: string, method: "GET" | "POST", body?: unknown, signal?: AbortSignal) {
  const res = await fetch(`/api/account/organizations/${organization}/payments`, {
    method, credentials: "same-origin", cache: "no-store", signal,
    ...(body ? { headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  const code = (data?.details as { code?: string } | undefined)?.code ?? (data?.code as string | undefined);
  return { res, data, code };
}

export async function loadBusinessPayments(organization: string, account: string, signal?: AbortSignal): Promise<BusinessPayments> {
  const { res, data, code } = await call(organization, "GET", undefined, signal);
  if (!res.ok) throw new BusinessPaymentsError(businessPaymentMessage(res.status, code), code, res.status);
  if (!validBusinessPayments(data, organization, account))
    throw new BusinessPaymentsError("We couldn't verify the payment approvals we received. Nothing is shown rather than guessed.");
  return data;
}

export type NewBusinessPayment = {
  source_contract: string; destination: string; asset: string;
  amount_stroops: number; reference: string; required_approvals: number;
};

export async function requestBusinessPayment(organization: string, input: NewBusinessPayment): Promise<string> {
  const { res, data, code } = await call(organization, "POST", { action: "request", ...input });
  if (res.status !== 201 || typeof data?.id !== "string") throw new BusinessPaymentsError(businessPaymentMessage(res.status, code), code, res.status);
  return data.id;
}

export async function decideBusinessPayment(organization: string, action: "approve" | "reject" | "cancel", id: string): Promise<string> {
  const { res, data, code } = await call(organization, "POST", { action, id });
  if (res.status !== 200 || typeof data?.status !== "string") throw new BusinessPaymentsError(businessPaymentMessage(res.status, code), code, res.status);
  return data.status;
}

/** Presentation for each status. Tones map to the semantic status colours. */
export function businessStatusMeta(s: BusinessPaymentStatus): { label: string; tone: "success" | "warning" | "danger" | "info" | "neutral" } {
  switch (s) {
    case "awaiting_approval": return { label: "Awaiting approval", tone: "warning" };
    case "approved": return { label: "Approved, ready to sign", tone: "info" };
    case "awaiting_signature": return { label: "Awaiting passkey", tone: "info" };
    case "submitted": return { label: "Submitted", tone: "warning" };
    case "confirmed": return { label: "Confirmed", tone: "success" };
    case "failed": return { label: "Failed", tone: "danger" };
    case "rejected": return { label: "Rejected", tone: "danger" };
    case "cancelled": return { label: "Cancelled", tone: "neutral" };
    case "expired": return { label: "Expired", tone: "neutral" };
  }
}
