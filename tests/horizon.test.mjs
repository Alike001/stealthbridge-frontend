// Regression: the public balance spun forever when Horizon hung on first load,
// because the caller's abort signal replaced the request timeout.
import assert from "node:assert/strict";
import test from "node:test";
import { readPublicAccount } from "../src/lib/horizon.ts";

const ADDRESS = "GB3Q6QDZYTHWT7E5PVS3W7FUT5GVAFC5KSZFFLPU25GO7VTC3NM2ZTVO";

test("a hung Horizon request times out even when the caller passes a signal", async () => {
  const actual = globalThis.fetch;
  globalThis.fetch = (_url, init) => new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(init.signal.reason)));
  try {
    const started = Date.now();
    await assert.rejects(readPublicAccount(ADDRESS, new AbortController().signal, 50));
    assert.ok(Date.now() - started < 2000);
  } finally { globalThis.fetch = actual; }
});

test("an unfunded account is reported as not found", async () => {
  const actual = globalThis.fetch;
  globalThis.fetch = async () => new Response("{}", { status: 404 });
  try { assert.deepEqual(await readPublicAccount(ADDRESS), { status: "not-found" }); }
  finally { globalThis.fetch = actual; }
});
