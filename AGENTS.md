# StealthBridge Frontend: agent instructions

Source of truth: the workspace `CLAUDE.md` one level up (the four-repo workspace). Read it first. If anything here conflicts with it, `CLAUDE.md` wins. If you cannot see it, stop and ask for it.

## What this app is

The customer app for private cross-border stablecoin payments on Stellar. Users shield USDC/EURC into a shielded pool, send privately, receive, and withdraw. The public ledger must not show who paid whom or how much. It is not a public XLM payment app and not a network-observability dashboard.

## Stack

Next.js 16, TypeScript 6, Tailwind CSS 4, local shadcn-compatible primitives, GSAP (motion only where it explains state). All payment and crypto logic comes from `@stealthbridge/sdk`; do not reimplement it in `src/lib`.

## Before editing UI

Read `PRODUCT.md`, `DESIGN.md`, `ARCHITECTURE.md` and `PRIVACY-MODEL.md` in this repo root.

## Screens (MVP)

Connect, Balance (public and private), Send privately, Receive, Activity/Receipts, Business approvals. Nothing else in the main navigation without owner approval.

## Rules

- Real SDK calls only. No mocks, demo flows, fake balances, on-chain stats, partner logos or simulated success in runtime screens. Fixtures live only in tests.
- Nothing shows as sent or confirmed until the chain confirms it. Never fall back silently from a private payment to a public one.
- Every privacy statement must be true: say what is private, and that deposits and withdrawals are public.
- Shielded keys, notes, witnesses and proofs stay in the browser. They never go to the BFF or the backend.
- Plain language on customer screens; no XDR, nullifier, Soroban or Groth16. Engineering detail goes behind "Details".
- Show proof-generation progress honestly.
- WCAG 2.2 AA: visible focus, keyboard navigation, meaningful labels, 44px targets, light and dark, prefers-reduced-motion respected. Mobile-first.
- Avoid the generic rounded-card kit look and decorative animation.

## Design references

- https://github.com/anthropics/skills/tree/main/skills/frontend-design
- https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
- https://github.com/shadcn-ui/ui/tree/main/skills/shadcn
- https://skills.stellar.org/skills/dapp/SKILL.md
  Generate shadcn components through the official CLI after reviewing the source.

## Do not, without explicit confirmation

Run `npx` skill installs, provider onboarding, deploys, secret-backed services, or destructive repo operations. No AI attribution lines in commits or PRs.
