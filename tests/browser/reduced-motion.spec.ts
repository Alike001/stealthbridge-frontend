import {expect,test} from "@playwright/test";

test("reduced motion shows the final state with nothing hidden",async({page})=>{
 await page.goto("/");
 expect(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.classList.contains("js-motion"))).toBe(false);
 await expect(page.getByRole("heading",{level:1})).toBeVisible();
 for(const node of await page.locator("[data-intro],[data-board],[data-reveal]").all())
  expect(await node.evaluate(n=>Number(getComputedStyle(n).opacity))).toBeGreaterThanOrEqual(0.99);
 await page.getByRole("link",{name:"How it works"}).first().click();
 await expect(page.locator("#how")).toBeInViewport();
});
