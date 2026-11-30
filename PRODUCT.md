# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, designed with equal weight (confirmed by the owner 2026-11-30):

- **Personal senders.** People sending money across borders, often to family, from a phone or laptop. They want to know who they are paying, how much, what it costs, and when it has arrived. Many are not crypto users and should never need to be.
- **Business finance teams.** Organizations paying suppliers and partners across borders: owners, approvers and viewers with different permissions, single and batch payments, and records they can reconcile.
- **Developers and platform users.** Engineers integrating StealthBridge through the TypeScript SDK (`@stealthbridge/sdk`) and the backend API, payment providers and anchors connecting to the platform, and operators who read deployment, governance and readiness evidence.

## Product Purpose

StealthBridge moves money across borders on Stellar from accounts the customer controls. A customer creates a smart account secured by their device's passkey, reviews each payment, approves it on their own device, and receives a receipt backed by the network's record. Businesses get the same payment rules with organizations, roles and batch planning. Developers get typed clients and validators for the same flows.

Success means a payment the customer can trust end to end: the screen shows exactly what will move, nothing is called sent until Stellar records it, and every privacy statement is true.

## Positioning

**Proof over promises.**

- **Self-custody without a seed phrase.** Only the customer's passkey can approve a payment. StealthBridge pays network fees and submits transactions, but cannot sign for the customer.
- **Status from evidence.** "Submitted", "confirmed" and "failed" come from observed chain state, never from a client assertion or an optimistic screen (ADR-0003).
- **Honest privacy.** Payments are public on Stellar today, and every receipt says so. Private payment rails are not offered until an audited, open system passes release checks. Encrypted off-chain storage is never described as on-chain privacy (ADR-0002).
- **Open source.** Contracts, backend, SDK and app are public.

## Operating Context

- **Network:** Stellar Testnet only, with test assets. Mainnet and real-money movement are off and must stay off until security reviews pass.
- **Personal journey:** sign in once with a Stellar wallet, then create a passkey smart account. After that: send, receive, recipients, activity and receipts.
- **Business journey:** organization profile and team roles, then single and batch payment planning that is checked before anything is signed.
- **Provider and developer journey:** SDK clients and validators, the read-only public API, and readiness diagnostics (`/ready`, `/v1/diagnostics`, `/v1/diagnostics/features`).
- **Payment lifecycle:** prepared → submitting → submitted → confirmed or failed, or expired. Prepare is idempotent where the lifecycle schema is active. Settlement on Stellar is final; a refund is a separate, linked payment, never a reversal.
- **Repos:** this frontend (Next.js 16, Tailwind v4, BFF route handlers), `stealthbridge-backend` (Rust/Axum), `stealthbridge-sdk` (TypeScript), `stealthbridge-contracts` (Soroban).

## Capabilities and Constraints

- **Available on Testnet:** passkey smart accounts, passkey-approved XLM payments, receipts, saved recipients (flag-gated), the receive page, encrypted payment drafts, organizations and team invites (flag-gated), and route information.
- **Not available:**
  - private personal payments and confidential business amounts (both NO_GO);
  - local-currency payouts, which need licensed partners;
  - USDC and other trustline assets, path payments and anchors (planned).
- **Never:**
  - fake data, simulated success or fabricated payment status;
  - silently falling back from a requested private payment to a public one;
  - presenting Stellar finality as reversible.
- **Customer screens** never show internal blockchain or cryptographic research detail. Engineering evidence lives behind "Advanced details" or in operator and developer surfaces.
- **Undecided:** fees and pricing for real-money use, the licensed payout partners, and the Provider API's commercial terms. Do not invent them.

## Brand Commitments

- Name: **StealthBridge**, with the existing mark in `src/components/brand.tsx`.
- Voice: plain, specific and calm. Say exactly what happens and what is not available yet. Headings name things; buttons are a verb plus an object.
- Every availability claim is labelled: available on Testnet, planned, or not available.

## Evidence on Hand

- Live Testnet deployments and verification tooling in `stealthbridge-contracts` (manifests verified against on-chain state).
- Real product UI: the payment review screen, receipts, activity and accounts. Use it as the product's visual evidence.
- **Absent, so do not fabricate:** customer testimonials, partner logos, user counts, volumes, pricing, regulatory licences and security audit reports.

## Product Principles

1. **Evidence before status.** No state is shown as done until observed chain or provider evidence supports it.
2. **The customer's keys stay the customer's.** Approval happens on their device for each payment.
3. **Privacy claims are earned.** Say what is public, label what is encrypted, and keep unavailable features visibly unavailable.
4. **One product, three audiences.** Personal, Business and developers share the same account model and payment rules; each sees the depth they need.
5. **Testnet first.** Every capability ships to Testnet with tests and on-chain evidence before it is described as available.

## Accessibility & Inclusion

- WCAG 2.2 AA for contrast, focus visibility, target size (44px controls) and keyboard use, in both light and dark themes.
- Honour `prefers-reduced-motion`: no entrance animation, and feedback limited to colour and opacity.
- Plain language for non-crypto users. Avoid jargon such as XDR, Soroban and nonce on customer screens.
- Mobile-first: senders often use a phone.
