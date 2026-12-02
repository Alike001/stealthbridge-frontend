import { expect, test } from "@playwright/test";
import { signIn } from "./instruction-auth-helper";

const first = "9a1a395f-249c-4907-b657-d48df4b38d28";
const second = "781bbea7-19bf-410b-ad7b-95357d8bbd13";

test("switches verified personal and business workspaces on desktop and phone", async ({ page }) => {
  const address = await signIn(page);
  await page.route("**/api/account/directory", route => route.fulfill({ json: {
    schema_version: 1, network: "testnet", source: "neon-active-memberships",
    account_address: address, organizations: [
      { id: first, display_name: "First team", role: "viewer" },
      { id: second, display_name: "Second team", role: "admin" },
    ], has_more: false, payment_execution_enabled: false, organization_payment_authorized: false,
  } }));
  await page.route("**/api/account/business-onboarding", route => route.fulfill({ json: {
    schema_version: 1, network: "testnet", source: "neon-pending-business-applications",
    account_address: address, applications: [], has_more: false, organization_verified: false,
    payment_execution_enabled: false, organization_payment_authorized: false,
  } }));
  await page.goto("/app");
  const switcher = page.getByRole("combobox", { name: "Workspace" });
  await expect(switcher).toHaveValue("personal");
  await expect(switcher.locator("option")).toHaveCount(4);
  await switcher.focus();
  await switcher.selectOption(second);
  await expect(page).toHaveURL(new RegExp(`/app/business\\?workspace=${second}$`));
  await expect(page.getByRole("heading", { name: "Second team" })).toBeVisible();
  await expect(switcher).toHaveValue(second);
  await page.getByRole("combobox", { name: "Switch organization" }).selectOption(first);
  await expect(page.getByRole("heading", { name: "First team" })).toBeVisible();
  await expect(switcher).toHaveValue(first);
  await switcher.selectOption("personal");
  await expect(page).toHaveURL(/\/app$/);
  await expect(switcher).toHaveValue("personal");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});

test("unavailable memberships show a retry and never invent a business workspace", async ({ page }) => {
  const address = await signIn(page);
  let ready = false;
  await page.route("**/api/account/directory", route => route.fulfill(
    ready ? { json: { schema_version: 1, network: "testnet", source: "neon-active-memberships",
      account_address: address, organizations: [], has_more: false,
      payment_execution_enabled: false, organization_payment_authorized: false } }
      : { status: 503, json: {} },
  ));
  await page.goto("/app");
  const switcher = page.getByRole("combobox", { name: "Workspace" });
  await expect(page.getByText("Memberships unavailable.")).toBeVisible();
  await expect(switcher.locator("option")).toHaveCount(2);
  ready = true;
  await page.locator(".sb-workspace-error").getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Memberships unavailable.")).toHaveCount(0);
  await expect(switcher.locator("option")).toHaveCount(2);
});
