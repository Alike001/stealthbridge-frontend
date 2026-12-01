// Released features are on by default: the backend decides what can run, the
// frontend never hides a working feature behind its own environment flag.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(ts|tsx|mjs)$/.test(name) ? [path] : [];
  });
}

test("no frontend feature flags", () => {
  for (const path of [...files("src"), ...files("scripts"), "playwright.config.ts"]) {
    assert.doesNotMatch(readFileSync(path, "utf8"), /STEALTHBRIDGE_[A-Z_]*_ENABLED|STEALTHBRIDGE_SITE_MODE/, path);
  }
});
