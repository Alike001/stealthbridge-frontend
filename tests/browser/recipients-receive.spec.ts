import {expect,test,type Page} from "@playwright/test";
import {createHash,generateKeyPairSync,sign} from "node:crypto";

function stellarAddress(key:Buffer):string{
 const data=Buffer.concat([Buffer.from([48]),key]);let crc=0;
 for(const b of data){crc^=b<<8;for(let i=0;i<8;i++)crc=(crc&0x8000)?((crc<<1)^0x1021)&0xffff:(crc<<1)&0xffff;}
 const raw=Buffer.concat([data,Buffer.from([crc&255,crc>>8])]);
 const abc="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";let bits=0,acc=0,out="";
 for(const b of raw){acc=(acc<<8)|b;bits+=8;while(bits>=5){bits-=5;out+=abc[(acc>>>bits)&31];acc&=(1<<bits)-1;}}
 return out;
}
async function signIn(page:Page){
 const {publicKey,privateKey}=generateKeyPairSync("ed25519");
 const jwk=publicKey.export({format:"jwk"});if(typeof jwk.x!=="string")throw Error("missing key");
 const address=stellarAddress(Buffer.from(jwk.x,"base64url"));
 await page.goto("/login");const origin=new URL(page.url()).origin;
 const {message}=await (await page.request.post("/api/auth/challenge",{data:{address},headers:{origin}})).json() as {message:string};
 const signature=sign(null,createHash("sha256").update("Stellar Signed Message:\n"+message).digest(),privateKey).toString("base64");
 expect((await page.request.post("/api/auth/verify",{data:{address,signature},headers:{origin}})).status()).toBe(200);
 return address;
}
const FOUND="GAAACAQDAQCQMBYIBEFAWDANBYHRAEISCMKBKFQXDAMRUGY4DUPB7JZX";
const MISSING="GAVBOQJSHSCNNTLILY6PETMAVI6XCG5C2C3USR3IFGZ63TVUWU6VIS75";
const ACCOUNT="CAUJ5FMGDISNYEU7T6EQDYRLFF7CVC5F2PXJVEHQHY7HM275I2X6ITH6";
const MUXED="MC3YRVLB7IN7SNUYVWFUC6OD3QWJXCUZ4HOBNIPVGY7BZDVOYMDNWAAAAAAAAAAAAGDYO";

type Row={id:string;recipient_address:string;recipient_kind:string;label:string;flow:string;created_at_unix:number;updated_at_unix:number;payable:boolean};
async function beneficiaryBackend(page:Page,address:string){
 const state={rows:[] as Row[],down:false,writes:[] as string[]};
 const dir=()=>({schema_version:1,network:"testnet",source:"neon-account-beneficiaries",account_address:address,items:state.rows,identity_verified:false,payment_execution_enabled:false});
 await page.route("**/api/account/beneficiaries",async route=>{
  if(state.down)return route.fulfill({status:503,json:{code:"DEPENDENCY_UNAVAILABLE"}});
  const req=route.request();const now=Math.floor(Date.now()/1000);
  if(req.method()==="PUT"){
   const b=req.postDataJSON() as {id:string;recipient_address:string;label:string;flow:string};
   state.writes.push("PUT "+b.recipient_address);
   expect(Object.keys(b).sort()).toEqual(["flow","id","label","recipient_address"]);
   state.rows.push({id:b.id,recipient_address:b.recipient_address,recipient_kind:b.recipient_address.startsWith("C")?"contract":"classic",label:b.label,flow:b.flow,created_at_unix:now,updated_at_unix:now,payable:true});
  }
  if(req.method()==="DELETE"){
   const b=req.postDataJSON() as {id:string};state.writes.push("DELETE "+b.id);
   state.rows=state.rows.filter(r=>r.id!==b.id);
  }
  return route.fulfill({json:dir()});
 });
 await page.route("**/api/public/classic-recipient/*",route=>{
  const a=route.request().url().split("/").pop()!;
  return route.fulfill({json:{schema_version:1,network:"testnet",source:"stellar-horizon/account-presence",address:a,
   observed_at_unix:Math.floor(Date.now()/1000),classic_account_found:a===FOUND,ownership_verified:false,asset_acceptance_verified:false,payment_execution_enabled:false}});
 });
 return state;
}

test("recipients are validated, checked on the network, saved, paid and removed",async({page})=>{
 const address=await signIn(page);
 const backend=await beneficiaryBackend(page,address);
 await page.goto("/app/recipients");
 await expect(page.getByRole("heading",{level:1,name:"Recipients"})).toBeVisible();
 await expect(page.getByText("No saved recipients yet.")).toBeVisible();
 const name=page.getByLabel("Name");const addr=page.getByLabel("Stellar address");const save=page.getByRole("button",{name:/Save recipient/});

 await name.fill("Mum");
 await addr.fill("not-an-address");
 await expect(page.getByText("That isn't a valid Stellar address.")).toBeVisible();
 await expect(save).toBeDisabled();
 await addr.fill(MUXED);
 await expect(page.getByText(/routing ID .* can't be paid yet/)).toBeVisible();
 await expect(save).toBeDisabled();
 await addr.fill(address);
 await expect(page.getByText("That's your own sign-in address.")).toBeVisible();

 await addr.fill(FOUND);
 await save.click();
 const row=page.getByRole("listitem",{name:"Mum"});
 await expect(row).toBeVisible();
 await expect(row.getByText("Stellar account")).toBeVisible();
 await expect(row.getByRole("link",{name:"Send to Mum"})).toHaveAttribute("href","/app/send?to="+FOUND);

 // An address that doesn't exist yet is only saved on explicit confirmation.
 await name.fill("New friend");await addr.fill(MISSING);await save.click();
 await expect(page.getByText(/doesn't exist on Stellar Testnet yet/)).toBeVisible();
 expect(backend.writes.filter(w=>w.endsWith(MISSING))).toHaveLength(0);
 await page.getByRole("button",{name:"Save anyway"}).click();
 await expect(page.getByRole("listitem",{name:"New friend"})).toBeVisible();
 await expect(page.getByText("2 of 25")).toBeVisible();

 // Remove needs a second, explicit click.
 await page.getByRole("button",{name:"Remove New friend"}).click();
 await page.getByRole("listitem",{name:"New friend"}).getByRole("button",{name:"Remove",exact:true}).click();
 await expect(page.getByRole("listitem",{name:"New friend"})).toHaveCount(0);
 expect(backend.writes.some(w=>w.startsWith("DELETE"))).toBe(true);

 // Send opens with the saved recipient and offers it as a choice.
 await row.getByRole("link",{name:"Send to Mum"}).click();
 await expect(page).toHaveURL(/\/app\/send\?to=/);
 await expect(page.locator("main")).not.toContainText(/ledger|Soroban|WASM|verifier|research/i);

 // Unavailable directory: an honest error, nothing assumed.
 backend.down=true;
 await page.goto("/app/recipients");
 await expect(page.getByText("Saved recipients aren't available right now. Nothing was changed.")).toBeVisible();
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test("receive shows the account's real address, accepted assets and copies it",async({page,context})=>{
 const address=await signIn(page);
 await context.grantPermissions(["clipboard-read","clipboard-write"]);
 let deployed=false;
 const deployment={contract_address:ACCOUNT,label:"Everyday",owner_public_key:"04"+"a".repeat(128),credential_id:"c3RlYWx0aGJyaWRnZS1yZXZpZXc",rp_id:"127.0.0.1",
  guardian_address:address,factory_address:ACCOUNT,tx_hash:"a".repeat(64),status:"deployed",ledger:10,created_at_unix:1795508616};
 await page.route("**/api/account/smart-accounts/deployments",r=>r.fulfill({json:{schema_version:1,network:"testnet",account_address:address,relayer_configured:true,max_deployments:3,deployments:deployed?[deployment]:[]}}));
 await page.route("**/api/account/smart-accounts/payments",r=>r.fulfill({json:{schema_version:1,account_address:address,payments_configured:true,assets:["XLM"],payments:[]}}));
 await page.route("**/api/account/smart-accounts/balances",r=>r.fulfill({json:{schema_version:1,account_address:address,accounts:deployed?[{contract_address:ACCOUNT,balances:[{asset:"XLM",balance_stroops:"10"}]}]:[]}}));
 await page.goto("/app/receive");
 await expect(page.getByRole("heading",{level:1,name:"Receive money"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Create a passkey account to receive money"})).toBeVisible();
 await expect(page.locator("main code")).toHaveCount(0);

 deployed=true;
 await page.reload();
 const card=page.getByRole("region",{name:"Receive into Everyday"});
 await expect(card.getByText(ACCOUNT,{exact:true})).toBeVisible();
 await expect(card.getByText("XLM",{exact:true})).toBeVisible();
 await card.getByRole("button",{name:"Copy address"}).click();
 await expect(card.getByRole("button",{name:"Copied"})).toBeVisible();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(ACCOUNT);
 await expect(page.getByText(/can't be reversed/)).toBeVisible();
 await expect(page.locator("main")).not.toContainText(/ledger|Soroban|WASM|verifier|research|QR/i);
 // Home's Receive action opens this page.
 await page.goto("/app");
 await page.getByRole("link",{name:"Receive",exact:true}).first().click();
 await expect(page).toHaveURL(/\/app\/receive$/);
});
