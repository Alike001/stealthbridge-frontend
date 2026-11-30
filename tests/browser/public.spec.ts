import {expect,test} from "@playwright/test";

test("the public page explains private payments and their public edges",async({page})=>{
 await page.goto("/");
 await expect(page).toHaveTitle(/Private stablecoin payments on Stellar/);
 await expect(page.getByRole("heading",{level:1,name:"Private stablecoin payments on Stellar."})).toBeVisible();
 await expect(page.getByText("Being built on Stellar Testnet with test assets. No real money moves.")).toBeVisible();
 const privacy=page.locator("#privacy");
 await expect(privacy.getByRole("heading",{name:"Hidden by the shielded pool"})).toBeVisible();
 await expect(privacy.getByRole("heading",{name:"Public on Stellar"})).toBeVisible();
 await expect(privacy.getByText("That your address made one, and when")).toBeVisible();
 await expect(privacy.getByText(/timing and amounts can link deposits to withdrawals/)).toBeVisible();
 await expect(page.locator("main")).not.toContainText(/Not available yet|XLM|passkey|Groth16|nullifier|Soroban|XDR/i);
 await expect(page.getByRole("main").getByRole("link",{name:/Connect a wallet/})).toHaveAttribute("href","/login");
});

test("section navigation and questions work from the keyboard",async({page})=>{
 await page.goto("/");
 const menu=page.getByRole("button",{name:"Open navigation"});
 if(await menu.isVisible())await menu.click();
 const nav=page.getByRole("navigation",{name:"Main navigation"});
 for(const [label,href] of [["How it works","/#how"],["What's private","/#privacy"],["Who it's for","/#who"],["Questions","/#faq"]])
  await expect(nav.getByRole("link",{name:label})).toHaveAttribute("href",href);
 const question=page.locator("#faq summary").first();
 await question.focus();
 await expect(question).toBeFocused();
 await page.keyboard.press("Enter");
 await expect(page.getByText(/Not yet. Private payments are being built on Stellar Testnet/)).toBeVisible();
 await page.keyboard.press("Enter");
 await expect(page.getByText(/Not yet. Private payments are being built on Stellar Testnet/)).toBeHidden();
});

test("removed public pages are gone and unknown routes recover",async({page})=>{
 for(const path of ["/send","/business","/platform","/routes","/discover/send","/discover/business","/explorer","/wallet","/preview"]){
  const response=await page.goto(path);
  expect(response?.status(),path).toBe(404);
 }
 await expect(page.getByRole("heading",{name:"Page not found"})).toBeVisible();
 await page.getByRole("link",{name:"Back to home"}).click();
 await expect(page).toHaveURL(/\/$/);
 expect((await page.request.get("/api/bridge/v1/network")).status()).toBe(404);
});

test("the public page fits a phone without horizontal scroll",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 await page.getByRole("button",{name:"Open navigation"}).click();
 await expect(page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"How it works"})).toBeVisible();
});
