# Privacy model (app)

The canonical model is in the contracts repository: [PRIVACY-MODEL.md](https://github.com/stealthbridge-labs/stealthbridge-contracts/blob/main/PRIVACY-MODEL.md). This file covers what the app must say and do.

## What every screen must keep true

- Inside the shielded pool, the recipient and the amount of a payment are hidden.
- Moving money into the pool and out of it is public (account and amount).
- In Phase 1 the address that makes a private payment is public: say so on Send and on every receipt.
- Privacy depends on how many people use the pool.
- Testnet only, test assets, unaudited pool.

## What the app does with data

- Shielded keys, notes, witnesses and proofs stay in the browser. They never go to the BFF or the backend.
- The BFF holds only the session (an HTTP-only signed cookie) and forwards signed account requests.
- The backend stores the signed-in address, profile, organisations and saved recipients.
- A private send never falls back to a public payment. Nothing is shown as sent until the chain confirms it.
