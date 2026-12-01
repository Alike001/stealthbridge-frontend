import {expect,test} from "@playwright/test";

test("reduced motion shows the final state with nothing hidden",async({page})=>{
 for(const path of ["/","/send","/business","/developers","/privacy"]){
  await page.goto(path);
  expect(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.classList.contains("js-motion"))).toBe(false);
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  for(const node of await page.locator("[data-intro],[data-m],[data-reveal]").all())
   expect(await node.evaluate(n=>Number(getComputedStyle(n).opacity)),path).toBeGreaterThanOrEqual(0.99);
 }
 // Redaction bars cover the private fields in the final state.
 await page.goto("/privacy");
 for(const bar of await page.locator("[data-redact]").all())
  expect(await bar.evaluate(b=>b.getBoundingClientRect().width)).toBeGreaterThan(20);
});
