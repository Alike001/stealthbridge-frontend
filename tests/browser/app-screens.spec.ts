import {expect,test,type Page} from "@playwright/test";
import {signIn} from "./instruction-auth-helper";

const horizon=(page:Page,reply:(route:import("@playwright/test").Route)=>Promise<void>)=>
 page.route("https://horizon-testnet.stellar.org/**",reply);

test("signed-in navigation holds only the MVP screens",async({page})=>{
 await signIn(page);
 await horizon(page,r=>r.fulfill({status:404,json:{}}));
 await page.goto("/app");
 const areas=page.getByRole("navigation",{name:"Product areas"});
 for(const [label,href] of [["Balance","/app"],["Send","/app/send"],["Receive","/app/receive"],["Activity","/app/activity"]])
  await expect(areas.getByRole("link",{name:label,exact:true})).toHaveAttribute("href",href);
 await expect(areas.getByRole("link",{name:/Accounts|Recipients|routes|Business/})).toHaveCount(0);
});

test("balance separates private and public, with loading, empty, error and data states",async({page})=>{
 await signIn(page);
 let release:()=>void=()=>{};
 const hold=new Promise<void>(r=>{release=r;});
 await horizon(page,async r=>{await hold;await r.fulfill({status:503,json:{}});});
 await page.goto("/app");
 await expect(page.getByRole("heading",{name:"Private balance",exact:true})).toBeVisible();
 await expect(page.getByRole("status",{name:"Loading your public balance"})).toBeVisible();
 release();
 await expect(page.getByText("We couldn't read your balance from Stellar.")).toBeVisible();
 await page.unroute("https://horizon-testnet.stellar.org/**");
 await horizon(page,r=>r.fulfill({status:404,json:{}}));
 await page.locator('section[aria-labelledby="public-title"]').getByRole("button",{name:"Try again"}).click();
 await expect(page.getByRole("heading",{name:"This account isn't on Testnet yet"})).toBeVisible();
 await page.unroute("https://horizon-testnet.stellar.org/**");
 await horizon(page,r=>r.fulfill({json:{balances:[
  {asset_type:"credit_alphanum4",asset_code:"EURC",asset_issuer:"GB3Q6QDZYTHWT7E5PVS3W7FUT5GVAFC5KSZFFLPU25GO7VTC3NM2ZTVO",balance:"1250.5000000"},
  {asset_type:"native",balance:"9999.0000000"}]}}));
 await page.reload();
 await expect(page.getByText("1,250.50")).toBeVisible();
 await expect(page.getByText("9,999.00")).toBeVisible();
 await expect(page.getByRole("heading",{name:"Private balance unavailable"})).toBeVisible();
 await expect(page.getByRole("link",{name:"How adding funds will work"})).toHaveAttribute("href","/app/shield");
 const privatePanel=await page.locator('section[aria-labelledby="private-title"]').boundingBox();
 const publicPanel=await page.locator('section[aria-labelledby="public-title"]').boundingBox();
 expect(privatePanel).not.toBeNull();
 expect(publicPanel).not.toBeNull();
 expect(Math.abs(privatePanel!.y-publicPanel!.y)).toBeLessThan(2);
 expect(publicPanel!.x).toBeGreaterThan(privatePanel!.x+privatePanel!.width-2);
});

test("send validates, reviews what is private and public, and submits nothing yet",async({page})=>{
 const address=await signIn(page);
 await page.goto("/app/send");
 await page.getByRole("button",{name:"Continue"}).click();
 await expect(page.getByText("Enter the recipient's Stellar address.")).toBeVisible();
 await page.getByRole("textbox",{name:"Who are you paying?"}).fill(address);
 await page.getByRole("button",{name:"Continue"}).click();
 await expect(page.getByText("That's your own address.")).toBeVisible();
 await page.getByRole("textbox",{name:"Who are you paying?"}).fill("GAAACAQDAQCQMBYIBEFAWDANBYHRAEISCMKBKFQXDAMRUGY4DUPB7JZX");
 await page.getByRole("button",{name:"Continue"}).click();
 await page.getByRole("textbox",{name:"How much?"}).fill("12.5");
 await page.getByRole("button",{name:"Continue"}).click();
 await expect(page.getByRole("heading",{name:"Review your private payment"})).toBeVisible();
 await expect(page.getByText("Only you and the recipient").first()).toBeVisible();
 await expect(page.getByText("Public on Stellar")).toBeVisible();
 await expect(page.getByText(/Nothing has been submitted/)).toBeVisible();
 await expect(page.getByRole("button",{name:"Approve and send privately"})).toBeDisabled();
});

test("receive, activity and receipt show real session data and honest empty states",async({page,context})=>{
 const address=await signIn(page);
 await context.grantPermissions(["clipboard-read","clipboard-write"]);
 await page.goto("/app/receive");
 await expect(page.locator("code[aria-label='Your Stellar address']")).toHaveText(address);
 await page.getByRole("button",{name:"Copy payment link"}).click();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toMatch(new RegExp("/app/send\\?to="+address+"$"));
 await page.goto("/app/activity");
 await expect(page.getByRole("heading",{name:"Activity unavailable"})).toBeVisible();
 await page.goto("/app/activity/unknown");
 await expect(page.getByRole("heading",{name:"We can't find this payment"})).toBeVisible();
 await page.goto("/app/shield");
 await page.getByRole("button",{name:"Continue"}).click();
 await expect(page.getByText("Enter an amount.")).toBeVisible();
 await expect(page.locator("main")).not.toContainText(/XLM payment|passkey account|Soroban|XDR|nullifier|Groth16/i);
});

test("privacy page states what is hidden and what stays public",async({page})=>{
 await signIn(page);
 await page.goto("/app/privacy");
 await expect(page.getByRole("heading",{level:1,name:"Privacy & data"})).toBeVisible();
 await expect(page.getByText("Hidden by the shielded pool")).toBeVisible();
 await expect(page.getByText(/Moving money into the pool and taking it out/)).toBeVisible();
});

test("signed-in screens fit a phone and keep the tab bar",async({page})=>{
 await signIn(page);
 await horizon(page,r=>r.fulfill({status:404,json:{}}));
 await page.setViewportSize({width:390,height:844});
 for(const path of ["/app","/app/shield","/app/send","/app/receive","/app/activity","/app/privacy"]){
  await page.goto(path);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),path).toBeLessThanOrEqual(1);
 }
 await expect(page.getByRole("navigation",{name:"Quick navigation"}).getByRole("link",{name:"Send"})).toBeVisible();
});
