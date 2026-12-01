import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {access} from "node:fs/promises";
const get=path=>readFile(path,"utf8");
const exists=path=>access(path).then(()=>true,()=>false);

test("main navigation holds only the MVP screens (CLAUDE.md UX rules)",async()=>{
 const shell=await get("src/components/app-shell.tsx");
 const primary=shell.slice(shell.indexOf("const PRIMARY"),shell.indexOf("function secondary"));
 const routes=[...primary.matchAll(/href: "([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(routes,["/app","/app/send","/app/receive","/app/activity"]);
 // Business returns to the nav when it has a real flow (Phase 2).
 assert.doesNotMatch(shell,/href: "\/app\/business"/);
 assert.match(shell,/id="main-content"/);
 assert.match(await get("src/app/layout.tsx"),/className="skip-link" href="#main-content"/);
});

test("public XLM payment and off-vision screens are gone",async()=>{
 for(const removed of ["src/app/app/accounts","src/app/app/routes","src/app/app/instructions",
  "src/app/app/business/payments","src/app/app/business/batch","src/app/preview","src/app/explorer",
  "src/app/wallet","src/app/routes","src/app/platform","src/app/discover","src/app/send","src/app/business",
  "src/components/smart-account-payment.tsx","src/lib/smart-account-payments.ts",
  "src/app/api/account/smart-accounts/payments","src/app/api/account/smart-accounts/deployments"])
  assert.equal(await exists(removed),false,removed);
 const send=await get("src/app/app/send/page.tsx");
 assert.doesNotMatch(send,/SmartAccountPayment|XLM/);
});

test("customer copy never says private payments are permanently unavailable, and states the public edges",async()=>{
 for(const file of ["src/components/home.tsx","src/app/app/privacy/page.tsx","src/components/app/dashboard.tsx","src/components/app/send-flow.tsx","src/components/app/shield-flow.tsx","src/components/app/receive.tsx"]){
  const src=await get(file);
  assert.doesNotMatch(src,/Not available yet|payments are public on Stellar|not confidential/i,file);
 }
 const send=await get("src/components/app/send-flow.tsx");
 assert.match(send,/your address made a private payment/);
 assert.match(await get("src/components/app/shield-flow.tsx"),/Adding funds is a public Stellar transaction/);
 // No simulated success: the final step stays disabled until the SDK's private module is wired in.
 assert.match(send,/Approve and send privately<\/button>/);
 assert.match(send,/disabled aria-describedby/);
});
