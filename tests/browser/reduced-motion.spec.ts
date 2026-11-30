import {expect,test} from "@playwright/test";

test("reduced motion keeps content visible and interactions usable",async({page})=>{
 await page.goto("/");
 expect(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
 await expect(page.getByRole("heading",{level:1,name:"Private stablecoin payments on Stellar."})).toBeVisible();
 for(const node of await page.locator(".hero-reveal").all())
  expect(await node.evaluate(n=>Number(getComputedStyle(n).opacity))).toBeGreaterThanOrEqual(0.99);
 await page.getByRole("link",{name:"How it works"}).first().click();
 await expect(page.locator("#how")).toBeInViewport();
});
