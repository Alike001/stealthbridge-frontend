# Contributing to StealthBridge frontend

Thank you for helping improve the StealthBridge customer experience. This repository contains the Next.js application and its same-origin BFF for an open-source Stellar payment product serving individuals, businesses and payment providers.

Before proposing a change, read:

- [README](README.md) for setup, routes and current capabilities;
- [Product brief](PRODUCT.md) and [design system](DESIGN.md) for product language and visual rules;
- [Architecture](ARCHITECTURE.md) for frontend/backend/SDK boundaries;
- [Privacy model](PRIVACY-MODEL.md) for what is visible on-chain and what stays on the user's device;
- [Roadmap](ROADMAP.md) for this repository's delivery responsibilities.

The [organization roadmap](https://github.com/stealthbridge-labs/.github/blob/main/ROADMAP.md) describes the shared product sequence. For a cross-repository change, identify the backend, contracts or SDK work it depends on before implementing the UI.

## Local development

Requirements: Node.js 22 or newer and npm. A local backend is required for authenticated account and business workflows.

```bash
npm ci --ignore-scripts

export STEALTHBRIDGE_WEB_SESSION_SECRET="$(openssl rand -hex 48)"
export STEALTHBRIDGE_API_URL="http://127.0.0.1:8080"
export STEALTHBRIDGE_ACCOUNT_BRIDGE_SECRET="<same local-only value as the backend>"

npm run dev
```

Do not put secrets in `.env` files that are committed, client-exposed `NEXT_PUBLIC_*` variables, screenshots or test fixtures. Use local test credentials only.

## Required checks

Run the checks that match the change. The full frontend gate is:

```bash
npm ci --ignore-scripts
npm run typecheck
npm run lint
npm run build
npm run test:landing
npm run test:seo
node --test --test-concurrency=1 tests/*.test.mjs
npx playwright test
```

For UI changes, review the rendered result at phone and desktop sizes, keyboard navigation, visible focus, contrast, reduced motion and error/empty/loading states. Include before/after screenshots in a pull request when useful. Do not rely on a successful build as evidence that a workflow works.

## Product and privacy rules

- Use `@stealthbridge/sdk` for wallet signing, shielded-key operations, proof generation and private-payment behaviour. Do not duplicate those responsibilities in React components or BFF route handlers.
- Treat the backend as the authority for account identity, organization membership, roles, invitations and persisted state. Never grant permission in client state alone.
- Keep shielded keys, notes, witnesses and proofs on the user's device. They must not be sent to the BFF or backend.
- Never invent balances, exchange rates, fees, corridors, recipients, provider availability, transaction history, receipts or payout success.
- A private in-pool transfer hides the recipient and amount, but the submitting address, time, fee payer and pool remain observable in the first release. Deposits and withdrawals are public. Follow the canonical privacy model.
- Never silently replace a requested private payment with a public Stellar payment.
- Do not show a payment as submitted or confirmed until the relevant operation and chain evidence support that state.
- Testnet uses test assets only. Mainnet and real-money execution are not enabled.

## Frontend engineering standards

- Keep the interface plain-language and customer-focused. Avoid exposing XDR, nullifiers, Groth16, WASM hashes, contract internals or operator diagnostics in normal customer workflows.
- Preserve the StealthBridge design tokens, type scale and responsive layout system. Do not introduce a second visual theme or generic dashboard patterns without a product reason.
- Target WCAG 2.2 AA: semantic structure, keyboard operation, visible focus, useful labels, sufficient contrast and reduced-motion support.
- Every asynchronous screen needs intentional loading, empty, unavailable, error-with-retry and confirmed states.
- Keep data account-scoped and use no-store behavior for sensitive responses.
- Add regression tests for bugs and accessibility tests for meaningful interaction changes.

## Cross-repository changes

When an interface depends on a new backend capability, update the backend API/OpenAPI contract, SDK types and validators, and frontend consumer together. When a capability depends on on-chain behaviour, use the pinned contract interface and evidence from `stealthbridge-contracts`. Do not add a UI for an endpoint that does not exist or change wire formats without compatibility tests.

## Security and release discipline

Report vulnerabilities privately using the repository's [SECURITY.md](SECURITY.md) instructions. Never place private keys, shielded notes, proof witnesses, personal data or real KYC records in public issues or fixtures.

Changes to `main` trigger the production deployment. External contributors should work in a fork or topic branch and submit a focused pull request for maintainer review; never push directly to the organization's `main`. Maintainers must run the full gate and verify the resulting deployment before considering a change released. Do not perform contract admin operations, production database migrations, provider onboarding or package publishing as part of a frontend contribution.

Use Conventional Commits where practical (`feat(scope):`, `fix(scope):`, `security(scope):`, `docs(scope):`). Keep changes focused and explain the user or security problem they solve.

## Licensing

StealthBridge is licensed under the **Apache License, Version 2.0**. The repository root `LICENSE` contains the complete Apache-2.0 text. New contributions to this repository are submitted under Apache-2.0. Preserve copyright notices and all third-party `LICENSE` and `NOTICE` files; this project license change does not alter the licenses of upstream dependencies.
