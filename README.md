# StealthBridge app

StealthBridge is open-source financial infrastructure on Stellar for private cross-border stablecoin payments. People and businesses send USDC and EURC without exposing who paid whom or how much on the public ledger, using zero-knowledge proofs and passkey smart accounts.

This is the customer app (Next.js 16, Tailwind CSS 4) and its BFF route handlers. Live at [stealthbridge.vercel.app](https://stealthbridge.vercel.app).

Status: **Stellar Testnet only, test assets.** Sign-in with a Stellar wallet works. Private sending (shield, send, receive, withdraw) is being built in Phase 1 and is not available in the app yet. See [PRODUCT.md](PRODUCT.md) and the [privacy model](PRIVACY-MODEL.md).

## Run

```bash
npm ci --ignore-scripts
STEALTHBRIDGE_API_URL=http://127.0.0.1:8080 STEALTHBRIDGE_WEB_SESSION_SECRET=$(openssl rand -hex 48) npm run dev
```

| Variable | Purpose |
| --- | --- |
| `STEALTHBRIDGE_API_URL` | Backend base URL (server-side only) |
| `STEALTHBRIDGE_WEB_SESSION_SECRET` | Signs the session cookie |
| `STEALTHBRIDGE_ACCOUNT_BRIDGE_SECRET` | Signs BFF requests to the backend (same value as the backend's) |
| `STEALTHBRIDGE_CUSTOMER_PROFILE_ENABLED`, `STEALTHBRIDGE_ACCOUNT_BENEFICIARIES_ENABLED`, `STEALTHBRIDGE_TEAM_INVITES_ENABLED` | Feature flags |

## Check

```bash
npm run typecheck && npm run lint && npm run build
npm run test:landing && node scripts/verify-seo.mjs
node --test --test-concurrency=1 tests/*.test.mjs
npx playwright test
```

[Architecture](ARCHITECTURE.md) · [Privacy model](PRIVACY-MODEL.md) · [Design](DESIGN.md) · [Roadmap](ROADMAP.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · MIT [license](LICENSE)
