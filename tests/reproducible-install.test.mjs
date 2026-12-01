// Installs must be reproducible: CI and Vercel install exactly the lockfile.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("CI and Vercel install with npm ci", () => {
  const ci = read(".github/workflows/ci.yml");
  assert.match(ci, /run: npm ci\b/);
  assert.doesNotMatch(ci, /run: npm install\b/);
  assert.equal(JSON.parse(read("vercel.json")).installCommand, "npm ci");
});

test(".npmrc keeps the JSR registry for Stellar Wallets Kit", () => {
  assert.match(read(".npmrc"), /^@jsr:registry=https:\/\/npm\.jsr\.io$/m);
});

test("the lockfile root matches package.json", () => {
  const pkg = JSON.parse(read("package.json"));
  const root = JSON.parse(read("package-lock.json")).packages[""];
  assert.deepEqual(root.dependencies, pkg.dependencies);
  assert.deepEqual(root.devDependencies, pkg.devDependencies);
});

test("optional peers that npm 10 resolves are locked (npm ci on Node 22)", () => {
  const packages = JSON.parse(read("package-lock.json")).packages;
  for (const path of [
    "node_modules/@creit-tech/stellar-wallets-kit/node_modules/typescript",
    "node_modules/jayson/node_modules/utf-8-validate",
  ]) assert.ok(packages[path], path + " missing from package-lock.json");
});
