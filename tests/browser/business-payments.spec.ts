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

const ORG="7d3c1a2b-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const DEST="GAAACAQDAQCQMBYIBEFAWDANBYHRAEISCMKBKFQXDAMRUGY4DUPB7JZX";
const ACCOUNT="CAUJ5FMGDISNYEU7T6EQDYRLFF7CVC5F2PXJVEHQHY7HM275I2X6ITH6";
const OPERATOR="GC3YRVLB7IN7SNUYVWFUC6OD3QWJXCUZ4HOBNIPVGY7BZDVOYMDNX5TN";
const REQ="0b4f2c1e-8a7d-4f6e-9c3b-2a1d0e9f8c7b";

type Req=Record<string,unknown>;
/** A stateful stand-in for the backend's maker-checker rules, behind the real BFF path. */
async function approvalsBackend(page:Page,address:string,role:"approver"|"operator"){
 const now=Math.floor(Date.now()/1000);
 const state={posts:[] as Req[],requests:[] as Req[]};
 if(role==="approver")state.requests.push({id:REQ,requested_by:OPERATOR,source_contract:ACCOUNT,destination:DEST,asset:"XLM",
  amount_stroops:2_500_000_000,reference:"INV-114",required_approvals:1,approvals:0,decisions:[],status:"awaiting_approval",
  payment_id:null,tx_hash:null,ledger:null,created_at_unix:now-60,expires_at_unix:now+86400,you_can_approve:true,you_can_execute:false});
 const body=()=>({schema_version:1,network:"testnet",organization_id:ORG,account_address:address,your_role:role,
  can_request:role==="operator",can_approve:role==="approver",eligible_approvers:2,assets:["XLM"],requests:state.requests});
 await page.route(`**/api/account/organizations/${ORG}/payments`,async route=>{
  const req=route.request();
  if(req.method()==="POST"){
   const b=req.postDataJSON() as Req;state.posts.push(b);
   if(b.action==="approve"){
    const r=state.requests.find(x=>x.id===b.id)!;
    Object.assign(r,{approvals:1,status:"approved",you_can_approve:false,decisions:[{member:address,decision:"approve",recorded_at_unix:now}]});
    return route.fulfill({json:{id:b.id,status:"approved"}});
   }
   if(b.action==="request"){
    state.requests.unshift({id:REQ,requested_by:address,source_contract:b.source_contract,destination:b.destination,asset:b.asset,
     amount_stroops:b.amount_stroops,reference:b.reference,required_approvals:b.required_approvals,approvals:0,decisions:[],
     status:"awaiting_approval",payment_id:null,tx_hash:null,ledger:null,created_at_unix:now,expires_at_unix:now+604800,
     you_can_approve:false,you_can_execute:false});
    return route.fulfill({status:201,json:{id:REQ,status:"awaiting_approval"}});
   }
  }
  return route.fulfill({json:body()});
 });
 return state;
}

test("an approver sees a request waiting for them and approves it",async({page})=>{
 const address=await signIn(page);
 const backend=await approvalsBackend(page,address,"approver");
 await page.goto(`/app/business/${ORG}/payments`);
 await expect(page.getByRole("heading",{level:1,name:"Payment approvals"})).toBeVisible();
 const waiting=page.getByRole("region",{name:"Waiting for your approval"});
 const row=waiting.getByRole("article",{name:/Payment of 250(\.00)? XLM/});
 await expect(row).toBeVisible();
 await expect(row.getByText("INV-114")).toBeVisible();
 await expect(row.getByText("Awaiting approval")).toBeVisible();
 // Approvers never get a signing action: only the requester signs.
 await expect(page.getByRole("button",{name:"Sign with passkey"})).toHaveCount(0);
 await row.getByRole("button",{name:"Approve payment"}).click();
 await expect(page.getByText("Approved. The requester can now sign it.")).toBeVisible();
 await expect(page.getByText("Approved, ready to sign")).toBeVisible();
 expect(backend.posts).toEqual([{action:"approve",id:REQ}]);
});

test("an operator requests a payment from their own account, and it waits for approval",async({page})=>{
 const address=await signIn(page);
 const backend=await approvalsBackend(page,address,"operator");
 const deployment={contract_address:ACCOUNT,label:"Treasury",owner_public_key:"04"+"a".repeat(128),credential_id:"c3RlYWx0aGJyaWRnZS1yZXZpZXc",rp_id:"127.0.0.1",
  guardian_address:address,factory_address:ACCOUNT,tx_hash:"a".repeat(64),status:"deployed",ledger:10,created_at_unix:1795508616};
 await page.route("**/api/account/smart-accounts/deployments",r=>r.fulfill({json:{schema_version:1,network:"testnet",account_address:address,relayer_configured:true,max_deployments:3,deployments:[deployment]}}));
 await page.route("**/api/account/smart-accounts/payments",r=>r.fulfill({json:{schema_version:1,account_address:address,payments_configured:true,assets:["XLM"],payments:[]}}));
 await page.route("**/api/account/smart-accounts/balances",r=>r.fulfill({json:{schema_version:1,account_address:address,accounts:[{contract_address:ACCOUNT,balances:[{asset:"XLM",balance_stroops:"1000000000"}]}]}}));
 await page.goto(`/app/business/${ORG}/payments`);
 await expect(page.getByText("No payment requests yet.")).toBeVisible();
 await page.getByRole("button",{name:"Request a payment"}).click();
 const form=page.getByRole("form",{name:"Request a payment"});
 await expect(form.getByLabel("Pay from")).toHaveValue(ACCOUNT);
 const submit=form.getByRole("button",{name:"Request approval"});
 await form.getByLabel("Recipient Stellar address").fill(ACCOUNT);
 await expect(form.getByText(/different from the account you pay from/)).toBeVisible();
 await expect(submit).toBeDisabled();
 await form.getByLabel("Recipient Stellar address").fill(DEST);
 await form.getByLabel("Amount").fill("12.5");
 await form.getByLabel("Reference (optional)").fill("INV-200");
 await form.getByLabel("Approvals required").selectOption("2");
 await submit.click();
 await expect(page.getByText("Payment requested. It needs approval before you can sign it.")).toBeVisible();
 expect(backend.posts).toEqual([{action:"request",source_contract:ACCOUNT,destination:DEST,asset:"XLM",amount_stroops:125_000_000,reference:"INV-200",required_approvals:2}]);
 const row=page.getByRole("article",{name:"Payment of 12.5 XLM"});
 await expect(row.getByText("By you",{exact:false})).toBeVisible();
 await expect(row.getByText("0 of 2")).toBeVisible();
 // The requester can never approve their own payment.
 await expect(row.getByRole("button",{name:"Approve payment"})).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test("the BFF refuses unknown fields and actor claims before reaching the backend",async({page})=>{
 await signIn(page);
 const origin=new URL(page.url()).origin;
 const post=(data:unknown)=>page.request.post(`/api/account/organizations/${ORG}/payments`,{data,headers:{origin}});
 for(const bad of [
  {action:"approve",id:REQ,as:OPERATOR},
  {action:"execute",id:REQ},
  {action:"request",source_contract:ACCOUNT,destination:DEST,asset:"XLM",amount_stroops:1,reference:"",required_approvals:4},
  {action:"request",source_contract:ACCOUNT,destination:ACCOUNT,asset:"XLM",amount_stroops:1,reference:"",required_approvals:1},
 ]){
  const res=await post(bad);
  expect(res.status(),JSON.stringify(bad)).toBe(400);
  expect((await res.json()).code).toBe("INVALID_REQUEST");
 }
 const wrongOrg=await page.request.get("/api/account/organizations/not-a-uuid/payments");
 expect(wrongOrg.status()).toBe(400);
});
