import {expect,test,type Locator} from "@playwright/test";

// Sections below the fold reveal once on scroll; scroll like a reader so the reveal fires.
const reveal=async(target:Locator)=>{await target.evaluate(e=>e.scrollIntoView({block:"center"}));await target.page().waitForTimeout(900);};

test("the public page explains private payments and their public edges",async({page})=>{
 await page.goto("/");
 await expect(page).toHaveTitle(/Private stablecoin payments on Stellar/);
 await expect(page.getByRole("heading",{level:1})).toHaveText(/Move value\.\s*Not exposure\./);
 await expect(page.getByText("Live on Stellar Testnet. No real money.")).toBeVisible();
 const privacy=page.locator("#privacy");
 await reveal(privacy.getByRole("heading",{name:"Public on Stellar",includeHidden:true}));
 await expect(privacy.getByRole("heading",{name:"Hidden by the shielded pool"})).toBeVisible();
 await expect(privacy.getByRole("heading",{name:"Public on Stellar"})).toBeVisible();
 await expect(privacy.getByText("That your address made one, and when")).toBeVisible();
 await reveal(privacy.getByText(/timing and amounts can link a deposit to a withdrawal/));
 await expect(privacy.getByText(/timing and amounts can link a deposit to a withdrawal/)).toBeVisible();
 await expect(page.locator("main")).not.toContainText(/Not available yet|passkey|Groth16|nullifier|Soroban|XDR/i);
 await expect(page.getByRole("main").getByRole("link",{name:/Open the app/}).first()).toHaveAttribute("href","/app");
 await reveal(page.getByRole("heading",{name:/doesn't need an audience/,includeHidden:true}));
 await expect(page.getByRole("heading",{name:/doesn't need an audience/})).toBeVisible();
});

test("section navigation, audience tabs and questions work from the keyboard",async({page})=>{
 await page.goto("/");
 const menu=page.getByRole("button",{name:"Open navigation"});
 if(await menu.isVisible())await menu.click();
 const nav=page.getByRole("navigation",{name:"Main navigation"});
 for(const [label,href] of [["How it works","/#how"],["What's private","/#privacy"],["Who it's for","/#who"],["Questions","/#faq"]])
  await expect(nav.getByRole("link",{name:label})).toHaveAttribute("href",href);
 await reveal(page.getByRole("tab",{name:"For people",includeHidden:true}));
 const people=page.getByRole("tab",{name:"For people"});
 await people.focus();
 await page.keyboard.press("ArrowRight");
 await expect(page.getByRole("tab",{name:"For business"})).toHaveAttribute("aria-selected","true");
 await expect(page.getByRole("tabpanel")).toContainText("Pay suppliers without publishing your books.");
 await reveal(page.locator("#faq summary").first());
 const question=page.locator("#faq summary").first();
 await question.focus();
 await page.keyboard.press("Enter");
 await expect(page.getByText(/StealthBridge runs on Stellar Testnet with test assets/)).toBeVisible();
});

test("removed public pages are gone and unknown routes recover",async({page})=>{
 for(const path of ["/send","/business","/platform","/routes","/discover/send","/explorer","/wallet","/preview"]){
  const response=await page.goto(path);
  expect(response?.status(),path).toBe(404);
 }
 await page.getByRole("link",{name:"Back to home"}).click();
 await expect(page).toHaveURL(/\/$/);
});

test("the hero is readable without JavaScript",async({browser})=>{
 const ctx=await browser.newContext({javaScriptEnabled:false});
 const page=await ctx.newPage();
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toBeVisible();
 await expect(page.getByText("Live on Stellar Testnet. No real money.")).toBeVisible();
 await ctx.close();
});

test("the public page fits a phone and uses no text under 12px",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 const tiny=await page.evaluate(()=>[...document.querySelectorAll("body *")].filter(e=>{const s=getComputedStyle(e);return [...e.childNodes].some(n=>n.nodeType===3&&n.textContent!.trim())&&s.display!=="none"&&s.visibility!=="hidden"&&parseFloat(s.fontSize)<12;}).map(e=>e.textContent!.trim().slice(0,30)));
 expect(tiny).toEqual([]);
});
