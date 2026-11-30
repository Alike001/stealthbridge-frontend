import {expect,test} from "@playwright/test";
import {signIn} from "./instruction-auth-helper";

test("signed-in navigation holds only the MVP screens",async({page})=>{
 await signIn(page);
 await page.goto("/app");
 const areas=page.getByRole("navigation",{name:"Product areas"});
 for(const [label,href] of [["Home","/app"],["Send","/app/send"],["Receive","/app/receive"],["Activity","/app/activity"],["Business","/app/business"]])
  await expect(areas.getByRole("link",{name:label,exact:true})).toHaveAttribute("href",href);
 await expect(areas.getByRole("link",{name:/Accounts|Recipients|routes/})).toHaveCount(0);
});

test("home, send, receive and activity show only real session data and honest status",async({page,context})=>{
 const address=await signIn(page);
 await context.grantPermissions(["clipboard-read","clipboard-write"]);
 await page.goto("/app");
 await expect(page.getByRole("heading",{name:"Your connected wallet"})).toBeVisible();
 await expect(page.getByText(address,{exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Private payments on Stellar Testnet"})).toBeVisible();
 await expect(page.getByText("Being built")).toBeVisible();

 await page.goto("/app/send");
 await expect(page.getByRole("heading",{level:1,name:"Send privately"})).toBeVisible();
 await expect(page.getByText(/Nothing can be sent from this app until/)).toBeVisible();
 await expect(page.getByText(/the fact that your address made a private payment/)).toBeVisible();
 await expect(page.locator("main form, main input")).toHaveCount(0);

 await page.goto("/app/receive");
 const card=page.getByRole("region",{name:"Your Stellar address"});
 await expect(card.getByText(address,{exact:true})).toBeVisible();
 await card.getByRole("button",{name:"Copy address"}).click();
 await expect(card.getByRole("button",{name:"Copied"})).toBeVisible();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(address);

 await page.goto("/app/activity");
 await expect(page.getByRole("heading",{name:"No payments yet"})).toBeVisible();
 await expect(page.locator("main")).not.toContainText(/XLM|passkey account|ledger|Soroban|XDR|nullifier|Groth16/i);
});

test("privacy page states what is hidden and what stays public",async({page})=>{
 await signIn(page);
 await page.goto("/app/privacy");
 await expect(page.getByRole("heading",{level:1,name:"Privacy & data"})).toBeVisible();
 await expect(page.getByText("Hidden by the shielded pool")).toBeVisible();
 await expect(page.getByText(/Moving money into the pool and taking it out/)).toBeVisible();
 await expect(page.getByText(/Stellar Testnet only\./)).toBeVisible();
 await expect(page.locator("main")).not.toContainText(/Not available yet|not confidential/i);
});

test("signed-in screens fit a phone",async({page})=>{
 await signIn(page);
 await page.setViewportSize({width:390,height:844});
 for(const path of ["/app","/app/send","/app/receive","/app/activity","/app/privacy"]){
  await page.goto(path);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),path).toBeLessThanOrEqual(1);
 }
});
