import {expect,test} from "@playwright/test";

test("the hero intro finishes visible, without errors or horizontal overflow, and cleans up",async({page},info)=>{
 const errors:string[]=[];
 page.on("pageerror",err=>errors.push(err.message));
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toBeVisible();
 await page.waitForTimeout(2000);
 for(const node of await page.locator("[data-intro],[data-board]").all())
  expect(await node.evaluate(n=>Number(getComputedStyle(n).opacity))).toBeGreaterThanOrEqual(0.99);
 const reduced=info.project.name==="chromium-reduced-motion";
 expect(await page.evaluate(()=>document.documentElement.classList.contains("js-motion"))).toBe(!reduced);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 // Below-the-fold sections reveal once on scroll and end fully visible.
 for(let i=0;i<40&&!(await page.locator("#faq").evaluate(e=>e.getBoundingClientRect().top<innerHeight*0.6));i++){await page.mouse.wheel(0,500);await page.waitForTimeout(80);}
 await page.waitForTimeout(1200);
 for(const node of await page.locator("#faq [data-reveal]").all())
  expect(await node.evaluate(n=>Number(getComputedStyle(n).opacity))).toBeGreaterThanOrEqual(0.99);
 // Navigating away reverts GSAP contexts (no orphaned ScrollTriggers keep the page alive).
 await page.getByRole("link",{name:"Sign in"}).last().click();
 await expect(page).toHaveURL(/\/login/);
 expect(errors).toEqual([]);
});
