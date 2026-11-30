# Security policy

## Scope

This repository holds the Next.js app and its BFF route handlers. StealthBridge runs on **Stellar Testnet with test assets only**. The shielded pool it uses is unaudited and has a single-party trusted setup; see the [privacy model](https://github.com/stealthbridge-labs/stealthbridge-contracts/blob/main/PRIVACY-MODEL.md). Never use real funds, mainnet keys, real customer data or production secrets with it.

## Reporting a vulnerability

Do not open a public issue. Use GitHub private vulnerability reporting (**Security → Report a vulnerability**) on this repository, or contact the maintainers privately. Include the affected component, reproduction steps or a test vector, the expected and observed security property, and the impact. Do not include private keys, customer data or exploits against live networks.

## Commitments

- All payment and crypto logic comes from @stealthbridge/sdk; do not reimplement it here.
- No fake data, no simulated success, nothing called sent until the chain confirms it, never a silent fallback from private to public.
- Every privacy statement must be true: say what is private, and that deposits, withdrawals and the submitting address are public.
- WCAG 2.2 AA, light and dark, mobile-first.
- Mainnet and real-money movement stay off until an audited pool, a multi-party trusted setup, an independent audit and an explicit owner decision.
