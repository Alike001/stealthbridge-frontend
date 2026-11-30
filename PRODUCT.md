# Product

## Platform

web

## What it is

StealthBridge is open-source financial infrastructure on Stellar for private cross-border stablecoin payments. Individuals and businesses send USDC and EURC without exposing who paid whom or how much on the public ledger, using zero-knowledge proofs and passkey smart accounts. Developers and fintechs integrate the same payments through the StealthBridge SDK.

It should feel as simple as a normal payment app, with privacy as the default rather than an advanced mode. It is not a public XLM payment app, and smart accounts are an onboarding layer, not the product.

## Users

- **Individuals** sending stablecoins privately to family or people abroad, often from a phone. Many are not crypto users.
- **Businesses** paying suppliers, contractors and partners abroad privately, with team approvals and records they can reconcile and disclose to an auditor.
- **Developers and fintechs** integrating the same confidential payments through the TypeScript SDK and API.

## The core flow (Testnet)

1. Connect any Stellar wallet (later: create a passkey account).
2. Set up shielded keys on the device.
3. Shield: move a test stablecoin (EURC first) into the shielded pool.
4. Send privately to the recipient's Stellar address; the proof is generated in the browser.
5. Receive: the recipient's app finds and decrypts the payment.
6. Withdraw to any Stellar address.
7. Receipt for both sides showing what was private and what was public.

Business adds organisations, roles, maker-checker approval before a private send is proven, batch payouts and auditor disclosure.

## Positioning

**Privacy from proofs, not promises.**

- **Private by default.** Inside the pool, who receives a payment and how much is hidden by zero-knowledge proofs.
- **Honest about limits.** Deposits and withdrawals are public. In Phase 1 the address that makes a private payment is public too. Privacy grows with the number of pool users.
- **Your keys stay yours.** Wallet keys and shielded keys stay on the device; StealthBridge cannot sign for you or read your payments.
- **Status from evidence.** Nothing is "sent" until the chain confirms it.
- **Open source.** Contracts, backend, SDK and app are public.

## Operating context

- **Network:** Stellar Testnet only, test assets. The shielded pool is upstream (Nethermind's Stellar Private Payments), unaudited, with a single-party trusted setup. Real money stays off until audits and an explicit owner decision.
- **Today (Phase 0):** sign-in with a Stellar wallet, the honest status of private payments, saved recipients, organisations and team invitations. Sending opens when the whole flow works end to end on Testnet (Phase 1).
- **Repos:** this frontend (Next.js 16, Tailwind v4, BFF route handlers), `stealthbridge-backend` (Rust/Axum), `stealthbridge-sdk` (TypeScript), `stealthbridge-contracts` (upstream pinning and verification).

## Never

- Fake data, simulated success or a "sent" state before the chain confirms it.
- Silently falling back from a private payment to a public one.
- Calling encrypted off-chain storage "privacy".
- Engineering terms on customer screens (XDR, nullifier, Soroban, Groth16); they go behind "Details".

## Brand

- Name: **StealthBridge**, with the mark in `src/components/brand.tsx`.
- Voice: plain, specific and calm. Say exactly what happens, what is private and what is public. Headings name things; buttons are a verb plus an object.
- Every availability claim is labelled: on Testnet, being built, or planned.

## Absent, so do not fabricate

Testimonials, partner logos, user counts, volumes, pricing, licences, audit reports.

## Accessibility

WCAG 2.2 AA in light and dark (contrast, focus, 44px targets, keyboard), `prefers-reduced-motion` honoured, plain language, mobile-first.
