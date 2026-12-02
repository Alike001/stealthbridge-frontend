# StealthBridge frontend roadmap

## Product purpose

StealthBridge is open-source financial infrastructure on Stellar for private cross-border stablecoin payments. It is being built for three connected audiences: individuals sending money across borders, businesses paying suppliers and teams, and payment providers or fintechs integrating the same payment system.

This repository owns the customer-facing Next.js application and its same-origin backend-for-frontend (BFF). It turns the shared payment capabilities into understandable, accessible workflows. It is not a general Stellar wallet, a public-XLM payment app, a blockchain explorer or the place to reimplement payment cryptography.

The shared product roadmap lives in the [organization roadmap](https://github.com/stealthbridge-labs/.github/blob/main/ROADMAP.md). This file describes the frontend's contribution to it.

## Product scope

### Personal payments

The primary customer journey is:

1. Connect a supported Stellar wallet on Testnet.
2. Establish the user's shielded receiving identity on their device.
3. Shield a supported test asset into the upstream Stellar Private Payments pool.
4. Prepare and review a private in-pool transfer.
5. Authorise and submit the transfer through the SDK.
6. Let the recipient discover and decrypt the note on their device.
7. Withdraw to a Stellar address and show a receipt with the public and private parts clearly separated.
8. Track only states supported by observed chain evidence.

The first stablecoin pool is EURC. USDC requires a separately verified pool for that asset. A screen must never imply that an asset or corridor is available just because it appears in a design.

### Business payments

The business experience builds on the same private-payment path. It will support organization setup, team roles, beneficiaries, maker-checker approvals, batch payment preparation, payment tracking, reconciliation and selective disclosure to an auditor explicitly authorised by the business. A pending or unverified organization must not be shown as financially enabled.

### Provider and developer experience

The application will provide a clear entry point for fintech integrations, but payment creation, API credentials, status tracking and webhooks must be backed by real backend and SDK contracts. Do not present a provider capability as live merely because a navigation item or page exists.

## Delivery roadmap

### Foundation and alignment

- Keep one consistent customer experience across the public site, personal app and business workspace.
- Use the existing dark StealthBridge brand and shared design tokens rather than introducing a second visual identity.
- Keep wallet operations, shielded-key derivation, note handling and proof generation in `@stealthbridge/sdk` and the upstream client.
- Use the BFF for authenticated, same-origin calls to the Rust backend. Browser code must never receive the bridge secret.
- Make all privacy, availability and payment-state copy reflect the current capability response and evidence.

### Phase 1 — Personal private payments on Stellar Testnet

- Complete the wallet connection and signer experience for supported Stellar wallets, using capability detection rather than assuming every wallet supports every signing method.
- Integrate the SDK flow for shield, private send, scan/receive and withdraw as each capability is implemented and tested.
- Build shielded recipients, receive/QR, activity and receipts around real SDK/backend/chain responses.
- Present the public facts clearly: deposits and withdrawals expose the relevant account and amount; in-pool transfers hide the recipient and amount, while the submitting address, time, fee payer and pool remain observable in the first release.
- Provide real loading, empty, unavailable, error, retry and success states. A transaction is not successful until the chain confirms it.
- Keep the experience Testnet-only with test assets. Do not imply Mainnet or real-money availability.

### Phase 1b — Seedless onboarding

- Add the OpenZeppelin Stellar smart-account onboarding experience after the passkey and recovery design is reviewed.
- Explain that a smart account simplifies signing and onboarding; it does not create payment confidentiality by itself.
- Keep shielded spending/viewing keys separate from the public smart-account address and keep secrets on the user's device.

### After Phase 1 — Reduce sender linkability

- Support the product's next privacy improvement only after a reviewed fresh-sender/relayer design exists.
- Clearly distinguish the current public submitting address from any later verified unlinkable sender capability.

### Phase 2 — Business workspace and approvals

- Deliver organization switching, team membership and role-aware screens.
- Show persisted maker-checker approval state before a private payment is proved or submitted.
- Add batch preparation, individual item results, reconciliation views and auditor-disclosure controls only when corresponding backend and SDK operations exist.

### Phase 3 — Provider and developer platform

- Add the developer workspace for real API credentials, payment requests, status, signed webhooks and delivery history.
- Link to versioned SDK documentation and runnable examples.
- Keep unsupported provider operations visibly unavailable; do not fabricate quotes, corridors, rates or payout partners.

### Phase 4 — Cash-out

- Add SEP-24/SEP-31 anchor journeys only after a real partner integration is selected and tested.
- Explain that an anchor performs its own identity checks and sees the information required to process the payout.
- Distinguish on-chain withdrawal confirmation from fiat payout completion.

### Phase 5 — Mainnet readiness

Mainnet and real-value execution remain disabled until the privacy rail has an acceptable independent audit, a suitable multi-party trusted setup, verified production asset/pool arrangements, operational monitoring, compliance policy and explicit owner release approval. The UI must not create a path around these requirements.

## Frontend ownership boundaries

This repository owns:

- public product pages and plain-language product explanations;
- authenticated personal and business workflows;
- responsive layouts, accessibility, visual design and interaction states;
- BFF session checks, origin checks and signed backend requests;
- rendering of strictly validated SDK/backend data.

It must not own:

- private-key, shielded-key, note, witness or proof storage on the server;
- transaction signing or ZK implementation duplicated from the SDK/upstream library;
- authorization decisions that belong on the backend;
- invented balances, recipients, fees, exchange rates, transaction history or partner availability.

## Definition of done

A frontend feature is complete only when its user journey is implemented against a real supported SDK/backend capability, its authorization is enforced server-side, its public/private disclosures are accurate, and it has tests for loading, empty, unavailable, failure and success states. Payment success must come from observed chain evidence, not optimistic client state.

Every screen must work on mobile and desktop, support keyboard and assistive technology, expose visible focus, meet the project's WCAG 2.2 AA target and respect `prefers-reduced-motion`. Motion is only used when it improves comprehension or feedback.
