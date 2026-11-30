# Contributing

Thanks for helping. Read the [roadmap](ROADMAP.md) and the [privacy model](https://github.com/stealthbridge-labs/stealthbridge-contracts/blob/main/PRIVACY-MODEL.md) first: StealthBridge is private stablecoin payments on Stellar, and work that does not move a private payment forward is not a priority.

## Checks

Run the full gate before you push; `main` deploys automatically.

```bash
npm ci --ignore-scripts
npm run typecheck && npm run lint && npm run build
npm run test:landing && node scripts/verify-seo.mjs
node --test --test-concurrency=1 tests/*.test.mjs
npx playwright test
```

## Rules

- All payment and crypto logic comes from @stealthbridge/sdk; do not reimplement it here.
- No fake data, no simulated success, nothing called sent until the chain confirms it, never a silent fallback from private to public.
- Every privacy statement must be true: say what is private, and that deposits, withdrawals and the submitting address are public.
- WCAG 2.2 AA, light and dark, mobile-first.
- One concern per commit, with real tests. A fix for a finding comes with a regression test that fails on the old code where practical.
- Conventional Commits (`feat(scope):`, `fix(scope):`, `security(scope):`), explaining why.
- Never commit secrets, `.env` files, keys, notes, witnesses or customer data.
- Keep error codes stable: append new variants, never renumber.

See also the [Code of Conduct](CODE_OF_CONDUCT.md).
