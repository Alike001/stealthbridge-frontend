"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, ExternalLink, Fingerprint, Loader2, Plus, RefreshCw, X } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import {
  BusinessPaymentsError, businessStatusMeta, decideBusinessPayment, loadBusinessPayments, requestBusinessPayment,
  type BusinessPaymentRequest, type BusinessPayments as Data,
} from "@/lib/business-payments";
import { assetLabel, authorizeWithPasskey, formatStroops, preparePayment, submitPayment, toStroops } from "@/lib/smart-account-payments";
import { EXPLORER, short, useMoney, when } from "@/lib/use-money";

type Load = { status: "loading" } | { status: "error"; message: string; code?: string } | { status: "ready"; data: Data };

/**
 * Business payment approvals. A member requests a payment from their own
 * passkey account; other members approve it; then the requester signs it with
 * their passkey. The backend enforces every rule, so this screen only offers
 * the actions the backend says the signed-in member can take.
 */
export function BusinessPayments({ organizationId, address }: { organizationId: string; address: string }) {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [composing, setComposing] = useState(false);
  const refresh = useCallback(() => setRevision((n) => n + 1), []);

  useEffect(() => {
    const ctl = new AbortController();
    loadBusinessPayments(organizationId, address, ctl.signal)
      .then((data) => { if (!ctl.signal.aborted) setLoad({ status: "ready", data }); })
      .catch((e) => {
        if (ctl.signal.aborted) return;
        const err = e instanceof BusinessPaymentsError ? e : null;
        setLoad({ status: "error", message: e instanceof Error ? e.message : "Unavailable.", code: err?.code });
      });
    return () => ctl.abort();
  }, [organizationId, address, revision]);

  const header = (
    <PageHeader
      title="Payment approvals"
      description="Business payments need approval from another member before the requester can sign them with their passkey."
      actions={
        <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={refresh} disabled={load.status === "loading"}>
          <RefreshCw size={14} aria-hidden /> Refresh
        </button>
      }
    />
  );

  if (load.status === "loading") {
    return (
      <div className="sb-page">
        {header}
        <div className="sb-card" role="status" aria-label="Loading payment approvals">
          <span className="sb-skeleton" style={{ display: "block", height: 18, width: "35%" }} />
          <span className="sb-skeleton" style={{ display: "block", height: 14, width: "70%", marginTop: 14 }} />
        </div>
      </div>
    );
  }
  if (load.status === "error") {
    return (
      <div className="sb-page">
        {header}
        <div className="sb-alert" data-tone={load.code === "BUSINESS_PAYMENTS_DISABLED" ? undefined : "danger"} role="alert">
          <span>{load.message}</span>
        </div>
        <p className="m-0 text-sm"><Link className="sb-draw font-semibold text-sb-brand" href="/app/business">Back to the business workspace</Link></p>
      </div>
    );
  }

  const { data } = load;
  const mine = (r: BusinessPaymentRequest) => r.requested_by === address;
  const toApprove = data.requests.filter((r) => r.you_can_approve);
  const toSign = data.requests.filter((r) => r.you_can_execute || (mine(r) && r.status === "awaiting_signature"));
  const rest = data.requests.filter((r) => !toApprove.includes(r) && !toSign.includes(r));
  // Approvers other than you: the most approvals a request of yours can ever collect.
  const others = Math.max(0, data.eligible_approvers - (["owner", "admin", "approver"].includes(data.your_role) ? 1 : 0));
  const done = (message: string) => { setNotice(message); refresh(); };

  return (
    <div className="sb-page">
      {header}
      {notice ? <p className="sb-alert" data-tone="success" role="status"><Check size={16} aria-hidden /> {notice}</p> : null}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-sb-ink-2">
        <span>Your role: <strong className="text-sb-ink">{data.your_role}</strong></span>
        <span>Members who can approve: <strong className="sb-money text-sb-ink">{data.eligible_approvers}</strong></span>
        {data.can_request && !composing ? (
          <button type="button" className="sb-btn sb-btn-primary sb-btn-sm ml-auto" onClick={() => setComposing(true)}>
            <Plus size={14} aria-hidden /> Request a payment
          </button>
        ) : null}
      </div>

      {composing ? (
        <RequestForm organizationId={organizationId} address={address} assets={data.assets} maxApprovals={Math.min(3, others)}
          onCancel={() => setComposing(false)} onDone={() => { setComposing(false); done("Payment requested. It needs approval before you can sign it."); }} />
      ) : null}

      {toApprove.length > 0 ? (
        <Group title="Waiting for your approval" count={toApprove.length}>
          {toApprove.map((r) => <Row key={r.id} r={r} address={address} organizationId={organizationId} onDone={done} />)}
        </Group>
      ) : null}
      {toSign.length > 0 ? (
        <Group title="Ready for you to sign" count={toSign.length}>
          {toSign.map((r) => <Row key={r.id} r={r} address={address} organizationId={organizationId} onDone={done} />)}
        </Group>
      ) : null}
      {data.requests.length === 0 ? (
        <Group title="All requests" count={0}>
          <p className="m-0 py-6 text-sb-ink-2">
            No payment requests yet.{" "}
            {data.can_request ? "Request one to start the approval flow." : "Members with the owner, admin or operator role can request payments."}
          </p>
        </Group>
      ) : rest.length > 0 ? (
        <Group title={toApprove.length + toSign.length > 0 ? "Other requests" : "All requests"} count={rest.length}>
          {rest.map((r) => <Row key={r.id} r={r} address={address} organizationId={organizationId} onDone={done} />)}
        </Group>
      ) : null}

      <p className="m-0 max-w-[65ch] text-sm text-sb-ink-3">
        Approval never moves money. The requester signs each approved payment with their own passkey, and it counts as sent only once Stellar records it. Payments are public on Stellar.
      </p>
    </div>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="grid gap-2" aria-label={title}>
      <h2 className="sb-section-title">{title} {count > 0 ? <span className="sb-money text-sb-ink-3">({count})</span> : null}</h2>
      <div className="grid divide-y divide-sb-line rounded-[14px] border border-sb-line bg-sb-surface px-5">{children}</div>
    </section>
  );
}

function Row({ r, address, organizationId, onDone }: { r: BusinessPaymentRequest; address: string; organizationId: string; onDone: (m: string) => void }) {
  const meta = businessStatusMeta(r.status);
  const [busy, setBusy] = useState<"" | "approve" | "reject" | "cancel" | "sign">("");
  const [phase, setPhase] = useState("");
  const [error, setError] = useState("");
  const mine = r.requested_by === address;
  const canCancel = mine && ["awaiting_approval", "approved"].includes(r.status);

  async function decide(action: "approve" | "reject" | "cancel") {
    setBusy(action); setError("");
    try {
      const status = await decideBusinessPayment(organizationId, action, r.id);
      onDone(action === "approve" ? (status === "approved" ? "Approved. The requester can now sign it." : "Approval recorded.")
        : action === "reject" ? "Request rejected." : "Request cancelled.");
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(""); }
  }

  async function sign() {
    setBusy("sign"); setError(""); setPhase("Preparing the payment…");
    try {
      const prepared = await preparePayment({
        contract_address: r.source_contract, destination: r.destination, asset: r.asset, amount_stroops: r.amount_stroops,
        // One key per request: a retry returns the same payment, never a second one.
        idempotency_key: `bpr-${r.id}`, business_request_id: r.id,
      });
      setPhase("Waiting for your passkey…");
      const assertion = await authorizeWithPasskey(prepared, {
        account: r.source_contract, destination: r.destination, asset: r.asset,
        amountStroops: r.amount_stroops, networkPassphrase: prepared.network_passphrase,
      });
      setPhase("Sending to Stellar…");
      await submitPayment(prepared.id, assertion);
      onDone("Submitted to Stellar. It shows as confirmed once the network records it.");
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError" ? "Passkey approval was cancelled. Nothing was sent." : e instanceof Error ? e.message : "Something went wrong.");
    } finally { setBusy(""); setPhase(""); }
  }

  return (
    <article className="grid gap-3 py-5 md:grid-cols-[1fr_auto] md:items-start md:gap-6" aria-label={`Payment of ${formatStroops(r.amount_stroops)} ${assetLabel(r.asset)}`}>
      <div className="grid min-w-0 gap-1.5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="sb-money text-xl font-semibold text-sb-ink">{formatStroops(r.amount_stroops)} <span className="text-sm font-medium text-sb-ink-3">{assetLabel(r.asset)}</span></span>
          <span className="sb-badge" data-tone={meta.tone}>{meta.label}</span>
        </div>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm">
          <dt className="text-sb-ink-3">To</dt><dd className="m-0 min-w-0"><span className="sb-id text-sb-ink" title={r.destination}>{short(r.destination)}</span></dd>
          <dt className="text-sb-ink-3">From</dt><dd className="m-0"><span className="sb-id text-sb-ink-2" title={r.source_contract}>{short(r.source_contract)}</span>{mine ? " (your account)" : null}</dd>
          {r.reference ? <><dt className="text-sb-ink-3">Reference</dt><dd className="m-0 break-words text-sb-ink">{r.reference}</dd></> : null}
          <dt className="text-sb-ink-3">Requested</dt><dd className="m-0 text-sb-ink-2">{mine ? "By you" : <span className="sb-id" title={r.requested_by}>{short(r.requested_by)}</span>}, {when(r.created_at_unix)}</dd>
          <dt className="text-sb-ink-3">Approvals</dt><dd className="m-0 text-sb-ink-2"><span className="sb-money">{r.approvals} of {r.required_approvals}</span>
            {r.decisions.some((d) => d.decision === "reject") ? ", rejected by a member" : null}</dd>
        </dl>
        {r.tx_hash ? (
          <a className="sb-draw w-fit text-sm font-semibold text-sb-brand" href={`${EXPLORER}/tx/${r.tx_hash}`} target="_blank" rel="noreferrer">
            View on Stellar Expert <ExternalLink size={13} aria-hidden className="inline" />
          </a>
        ) : null}
        {error ? <p className="sb-field-error m-0" role="alert">{error}</p> : null}
        {phase ? <p className="m-0 text-sm text-sb-ink-2" role="status">{phase}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        {r.you_can_approve ? (
          <>
            <button type="button" className="sb-btn sb-btn-primary sb-btn-sm" disabled={!!busy} onClick={() => void decide("approve")}>
              {busy === "approve" ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Check size={14} aria-hidden />} Approve payment
            </button>
            <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={!!busy} onClick={() => void decide("reject")}>
              <X size={14} aria-hidden /> Reject
            </button>
          </>
        ) : null}
        {r.you_can_execute || (mine && r.status === "awaiting_signature") ? (
          <button type="button" className="sb-btn sb-btn-primary sb-btn-sm" disabled={!!busy} onClick={() => void sign()}>
            {busy === "sign" ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Fingerprint size={14} aria-hidden />} Sign with passkey
          </button>
        ) : null}
        {canCancel ? (
          <button type="button" className="sb-btn sb-btn-ghost sb-btn-sm" disabled={!!busy} onClick={() => void decide("cancel")}>Cancel request</button>
        ) : null}
      </div>
    </article>
  );
}

function RequestForm({ organizationId, address, assets, maxApprovals, onCancel, onDone }: {
  organizationId: string; address: string; assets: string[]; maxApprovals: number; onCancel: () => void; onDone: () => void;
}) {
  const money = useMoney(address);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [asset, setAsset] = useState(assets[0] ?? "XLM");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [approvals, setApprovals] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const source = from || money.accounts[0]?.contract_address || "";
  const stroops = toStroops(amount);
  const recipientOk = /^[GC][A-Z2-7]{55}$/.test(to) && to !== source;
  const referenceOk = reference.length <= 140 && reference.trim() === reference;
  const noApprovers = maxApprovals < 1;
  const ready = useMemo(() => !!source && recipientOk && stroops !== null && referenceOk && !noApprovers,
    [source, recipientOk, stroops, referenceOk, noApprovers]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready || stroops === null || saving) return;
    setSaving(true); setError("");
    try {
      await requestBusinessPayment(organizationId, {
        source_contract: source, destination: to, asset, amount_stroops: stroops, reference, required_approvals: approvals,
      });
      onDone();
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setSaving(false); }
  }

  return (
    <form className="sb-card grid gap-5" onSubmit={(e) => void submit(e)} aria-labelledby="request-title">
      <h2 id="request-title" className="sb-section-title">Request a payment</h2>
      {money.status === "loading" ? <p className="m-0 text-sb-ink-2" role="status">Loading your accounts…</p> : null}
      {money.status === "ready" && money.accounts.length === 0 ? (
        <p className="sb-alert m-0" role="status">
          <span>You need your own passkey account to request a payment. <Link className="sb-draw font-semibold text-sb-brand" href="/app/accounts">Create one in Accounts</Link></span>
        </p>
      ) : null}
      {noApprovers ? (
        <p className="sb-alert m-0" data-tone="warning" role="status">
          <span>No one else in this business can approve payments yet. Ask an owner or admin to invite an approver first.</span>
        </p>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2">
        <label className="sb-field">Pay from
          <select className="sb-input" value={source} onChange={(e) => setFrom(e.target.value)} disabled={money.accounts.length === 0}>
            {money.accounts.map((a) => <option key={a.contract_address} value={a.contract_address}>{a.label} ({short(a.contract_address, 4)})</option>)}
          </select>
          <span className="sb-field-hint">Your own passkey account. You&apos;ll sign the payment once it&apos;s approved.</span>
        </label>
        <label className="sb-field">Recipient Stellar address
          <input className="sb-input sb-id" value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="G… or C…" spellCheck={false} autoComplete="off" />
          {to && !recipientOk ? <span className="sb-field-error">Enter a Stellar address starting with G or C, different from the account you pay from.</span> : <span className="sb-field-hint">Check it carefully: payments can&apos;t be reversed.</span>}
        </label>
        <label className="sb-field">Amount
          <span className="flex gap-2">
            <input className="sb-input sb-money" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" autoComplete="off" />
            <select className="sb-input" style={{ width: "auto" }} value={asset} onChange={(e) => setAsset(e.target.value)} aria-label="Asset">
              {assets.map((a) => <option key={a} value={a}>{assetLabel(a)}</option>)}
            </select>
          </span>
          {amount && stroops === null ? <span className="sb-field-error">Enter an amount with up to 7 decimal places.</span> : null}
        </label>
        <label className="sb-field">Approvals required
          <select className="sb-input" value={approvals} onChange={(e) => setApprovals(Number(e.target.value))} disabled={noApprovers}>
            {[1, 2, 3].filter((n) => n <= Math.max(1, maxApprovals)).map((n) => <option key={n} value={n}>{n} {n === 1 ? "approver" : "approvers"}</option>)}
          </select>
          <span className="sb-field-hint">Members other than you. Owners, admins and approvers can approve.</span>
        </label>
        <label className="sb-field md:col-span-2">Reference (optional)
          <input className="sb-input" value={reference} maxLength={140} onChange={(e) => setReference(e.target.value)} placeholder="Invoice number or note" />
          <span className="sb-field-hint">Visible to members of this business. Not sent to Stellar.</span>
        </label>
      </div>
      {error ? <p className="sb-field-error m-0" role="alert">{error}</p> : null}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="sb-btn sb-btn-primary" disabled={!ready || saving}>{saving ? "Requesting…" : "Request approval"}</button>
        <button type="button" className="sb-btn sb-btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
