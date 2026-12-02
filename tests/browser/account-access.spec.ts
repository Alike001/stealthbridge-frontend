import {expect,test} from "@playwright/test";
import {createHash,generateKeyPairSync,sign} from "node:crypto";

function stellarAddress(publicKey:Buffer){
 const data=Buffer.concat([Buffer.from([48]),publicKey]);
 let crc=0;
 for(const byte of data){
  crc^=byte<<8;
  for(let i=0;i<8;i++)crc=(crc&0x8000)?((crc<<1)^0x1021)&0xffff:(crc<<1)&0xffff;
 }
 const bytes=Buffer.concat([data,Buffer.from([crc&255,crc>>>8])]);
 const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
 let bits=0,accumulator=0,output="";
 for(const byte of bytes){
  accumulator=(accumulator<<8)|byte;bits+=8;
  while(bits>=5){bits-=5;output+=alphabet[(accumulator>>>bits)&31];accumulator&=(1<<bits)-1;}
 }
 if(bits!==0)throw Error("Invalid Stellar StrKey fixture.");
 return output;
}
const signature=(message:string,privateKey:ReturnType<typeof generateKeyPairSync>["privateKey"])=>
 sign(null,createHash("sha256").update("Stellar Signed Message:\n"+message,"utf8").digest(),privateKey).toString("base64");
test("the public page asks for no wallet permission before sign-in",async({page})=>{
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toHaveText(/Move value\.\s*Not exposure\./);
 await expect(page.getByRole("main").getByRole("link",{name:/Open the app/}).first()).toHaveAttribute("href","/app");
 await expect(page.getByRole("button",{name:"Connect Freighter"})).toHaveCount(0);
 await expect(page.getByLabel("Amount")).toHaveCount(0);
});
test("unauthenticated dashboard and payment pages are redirected to sign-in",async({page})=>{
 for(const path of ["/app","/app/send","/app/receive","/app/activity","/app/business"]){
  await page.goto(path);
  await expect(page).toHaveURL(/\/login(?:\?|$)/);
  await expect(page.getByRole("heading",{name:"Connect your wallet"})).toBeVisible();
  await expect(page.getByRole("button",{name:/Connect a Stellar wallet/})).toBeVisible();
 }
 const withoutSession=await page.request.get("/api/account/directory");
 expect(withoutSession.status()).toBe(401);
 const unauthorizedProfile=await page.request.get("/api/account/profile");
 expect(unauthorizedProfile.status()).toBe(401);
 const unauthorizedBusiness=await page.request.get("/api/account/business-onboarding");
 expect(unauthorizedBusiness.status()).toBe(401);
 const unauthorizedInvites=await page.request.get("/api/account/team-invites");
 expect(unauthorizedInvites.status()).toBe(401);
 const unauthorizedInviteWrite=await page.request.post("/api/account/team-invites",{
  data:{action:"accept",invitation_id:"9a1a395f-249c-4907-b657-d48df4b38d28"}
 });
 expect(unauthorizedInviteWrite.status()).toBe(401);
 const unauthorizedAmend=await page.request.patch("/api/account/business-onboarding",{
  data:{organization_id:"9a1a395f-249c-4907-b657-d48df4b38d28",
   expected_display_name:"Old",display_name:"New"}
 });
 expect(unauthorizedAmend.status()).toBe(401);
 const unauthorizedWithdraw=await page.request.delete("/api/account/business-onboarding",{
  data:{organization_id:"9a1a395f-249c-4907-b657-d48df4b38d28",
   confirm_display_name:"Old"}
 });
 expect(unauthorizedWithdraw.status()).toBe(401);
 const unauthorizedTeam=await page.request.get("/api/account/organizations/9a1a395f-249c-4907-b657-d48df4b38d28/team");
 expect(unauthorizedTeam.status()).toBe(401);
 const org="9a1a395f-249c-4907-b657-d48df4b38d28";
 for(const [method,path] of [["GET","/api/business/api-credentials?organization_id="+org],["POST","/api/business/api-credentials"],
  ["GET","/api/business/webhooks?organization_id="+org],["PUT","/api/business/webhooks"],["POST","/api/business/webhooks/test"],
  ["GET",`/api/business/webhooks/deliveries?organization_id=${org}&webhook_id=${org}`],["POST",`/api/account/organizations/${org}/team`]] as const){
  const r=await page.request.fetch(path,{method,data:method==="GET"?undefined:{organization_id:org,id:org}});
  expect(r.status(),method+" "+path).toBe(401);
 }
 await page.goto("/app/business/9a1a395f-249c-4907-b657-d48df4b38d28");
 await expect(page).toHaveURL(/\/login(?:\?|$)/);
 // The Stellar Wallets Kit picker opens with the ecosystem's wallets (no wallet is installed here),
 // and closing it signs nothing and creates no session.
 await page.getByRole("button",{name:/Connect a Stellar wallet/}).click();
 await expect(page.getByText("Connect Wallet").first()).toBeVisible();
 for(const wallet of ["xBull","Albedo","LOBSTR"])await expect(page.getByText(wallet,{exact:true}).first()).toBeVisible();
 await page.keyboard.press("Escape");
 expect(await (await page.request.get("/api/auth/session")).json()).toMatchObject({authenticated:false});
 await expect(page.getByRole("heading",{name:"Welcome to your account."})).toHaveCount(0);
});
test("SEP-53 signed challenge creates real short-lived session; invalid proof and cross-origin fail",async({page})=>{
 const {publicKey,privateKey}=generateKeyPairSync("ed25519");
 const jwk=publicKey.export({format:"jwk"});
 if(typeof jwk.x!=="string")throw Error("Test key does not expose raw Ed25519 public key.");
 const address=stellarAddress(Buffer.from(jwk.x,"base64url"));
 await page.goto("/login");
 const origin=new URL(page.url()).origin;
 const reject=await page.request.post("/api/auth/challenge",{
  data:{address},headers:{origin:"https://attacker.example"}
 });
 expect(reject.status()).toBe(403);
 const result=await page.request.post("/api/auth/challenge",{data:{address},headers:{origin}});
 expect(result.status()).toBe(200);
 const data=await result.json() as {message:string;expires_at_unix:number};
 expect(data.message).toContain("Sign in to StealthBridge");
 expect(data.message).toContain("Account: "+address);
 expect(data.message).toContain("Network: Test SDF Network ; September 2015");
 expect(data.message).toContain("No transaction, payment, approval or transfer is authorized");
 const forged=await page.request.post("/api/auth/verify",{data:{address,signature:"00".repeat(64)},headers:{origin}});
 expect(forged.status()).toBe(401);
 expect(await (await page.request.get("/api/auth/session")).json()).toMatchObject({authenticated:false});
 const verified=await page.request.post("/api/auth/verify",{
  data:{address,signature:signature(data.message,privateKey)},headers:{origin}
 });
 expect(verified.status()).toBe(200);
 expect(await (await page.request.get("/api/auth/session")).json()).toMatchObject({authenticated:true,address});
 await page.goto("/app");
 await expect(page.getByRole("heading",{level:1,name:"Balance"})).toBeVisible();
 await expect(page.getByRole("navigation",{name:"Product areas"}).getByRole("link",{name:"Balance",exact:true})).toHaveAttribute("aria-current","page");
 const logout=await page.request.post("/api/auth/logout",{headers:{origin}});
 expect(logout.status()).toBe(200);
 await page.goto("/app");
 await expect(page).toHaveURL(/\/login$/);
 await expect(page.getByRole("heading",{name:"Welcome to your account."})).toHaveCount(0);
});
