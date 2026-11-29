import {expect,test} from "@playwright/test";
import {Keypair} from "@stellar/stellar-sdk";
import {createHash} from "node:crypto";

async function signIn(page:import("@playwright/test").Page){
 const key=Keypair.random();
 await page.goto("/login");
 const origin=new URL(page.url()).origin;
 const challenge=await page.request.post("/api/auth/challenge",{data:{address:key.publicKey()},headers:{origin}});
 expect(challenge.status()).toBe(200);
 const {message}=await challenge.json() as {message:string};
 const signature=Buffer.from(key.sign(createHash("sha256").update("Stellar Signed Message:\n"+message).digest())).toString("base64");
 expect((await page.request.post("/api/auth/verify",{data:{address:key.publicKey(),signature},headers:{origin}})).status()).toBe(200);
}

test("privacy page explains data handling plainly and keeps private payments unavailable",async({page})=>{
 await signIn(page);
 await page.goto("/app/privacy");
 await expect(page.getByRole("heading",{level:1,name:"Privacy & data"})).toBeVisible();
 await expect(page.getByText("Your payments are public on Stellar.")).toBeVisible();
 await expect(page.getByRole("navigation",{name:"More"}).getByRole("link",{name:"Privacy & data"})).toHaveAttribute("aria-current","page");
 await expect(page.getByRole("heading",{name:"Private payments"})).toBeVisible();
 await expect(page.getByText("Not available yet",{exact:true})).toBeVisible();
 // Engineering research never appears in the customer app.
 await expect(page.locator("main")).not.toContainText(/Nethermind|Groth16|verifier|shielded pool|trusted setup|WASM|ledger|research|commit/i);
 // No control can switch a privacy rail on.
 await expect(page.getByRole("button",{name:/enable|turn on|activate|go private|send privately/i})).toHaveCount(0);
 await expect(page.getByRole("switch")).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
