const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Only the four documented actions, with exact fields, reach the backend.
 * The identity is the signed-in session; the body can never name an actor or role.
 */
export function validBusinessAction(v: unknown): boolean {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const r = v as Record<string, unknown>;
  const keys = Object.keys(r).sort().join(",");
  if (r.action === "request") {
    return keys === "action,amount_stroops,asset,destination,reference,required_approvals,source_contract" &&
      typeof r.source_contract === "string" && /^C[A-Z2-7]{55}$/.test(r.source_contract) &&
      typeof r.destination === "string" && /^[GC][A-Z2-7]{55}$/.test(r.destination) &&
      r.destination !== r.source_contract &&
      typeof r.asset === "string" && /^(XLM|[A-Za-z0-9]{1,12}:G[A-Z2-7]{55})$/.test(r.asset) &&
      Number.isSafeInteger(r.amount_stroops) && (r.amount_stroops as number) > 0 &&
      typeof r.reference === "string" && [...r.reference].length <= 140 && r.reference.trim() === r.reference &&
      !/[\u0000-\u001f\u007f]/.test(r.reference) &&
      Number.isInteger(r.required_approvals) && (r.required_approvals as number) >= 1 && (r.required_approvals as number) <= 3;
  }
  if (r.action === "approve" || r.action === "reject" || r.action === "cancel") {
    return keys === "action,id" && typeof r.id === "string" && UUID.test(r.id);
  }
  return false;
}

