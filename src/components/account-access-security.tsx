"use client";
import {useEffect,useRef,useState} from "react";
import {Fingerprint} from "lucide-react";
import {canonicalStellarAccountAddress} from "@/lib/stellar-address";
import {KIT_MAX_AGE_SECONDS,loadSmartAccountKit,type SmartAccountKit} from "@/lib/smart-account-kit";

const LABELS={account_code:"Account logic",webauthn_instance:"Passkey verifier",webauthn_code:"Passkey verifier logic",
 threshold_instance:"Approval policy",threshold_code:"Approval policy logic",
 spendingLimit_instance:"Spending policy",spendingLimit_code:"Spending policy logic"};
const STATUS={live:"Healthy",low_ttl:"Needs renewal",unavailable:"Unavailable",mismatch:"Code mismatch"};
export function AccountAccessSecurity({address}:{address:string}){
 const account=canonicalStellarAccountAddress(address);
 const [kit,setKit]=useState<SmartAccountKit|null>(null);
 const [state,setState]=useState<"loading"|"ready"|"error">("loading");
 const [revision,refresh]=useState(0);
 const [device,setDevice]=useState("Not checked on this device");
 const [checking,setChecking]=useState(false);
 const [copied,setCopied]=useState("");
 const alive=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 useEffect(()=>{
  const controller=new AbortController();let expiry:ReturnType<typeof setTimeout>|undefined;
  void loadSmartAccountKit(controller.signal).then(value=>{
   if(controller.signal.aborted)return;
   setKit(value);setState("ready");
   expiry=setTimeout(()=>{setKit(null);setState("error");},
    Math.max(0,(value.observed_at_unix+KIT_MAX_AGE_SECONDS+1)*1000-Date.now()));
  }).catch(()=>{if(!controller.signal.aborted){setKit(null);setState("error");}});
  return()=>{controller.abort();clearTimeout(expiry);};
 },[revision]);
 async function checkDevice(){
  setChecking(true);
  try{
   const available=window.isSecureContext&&typeof PublicKeyCredential!=="undefined"&&
    typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable==="function"&&
    await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
   if(alive.current)setDevice(available?"Device passkey support detected":"Device passkey support not detected");
  }catch{if(alive.current)setDevice("Device availability could not be checked. You can try again.");}
  finally{if(alive.current)setChecking(false);}
 }
 async function copyAddress(){
  if(!account)return;
  try{await navigator.clipboard.writeText(account);if(alive.current)setCopied("Address copied");}
  catch{if(alive.current)setCopied("Couldn't copy. Select the address to copy it manually.");}
 }
 const counts=kit?{
  healthy:kit.entries.filter(entry=>entry.status==="live").length,
  low:kit.entries.filter(entry=>entry.status==="low_ttl").length,
  missing:kit.entries.filter(entry=>entry.status==="unavailable").length,
  errors:kit.entries.filter(entry=>entry.status==="mismatch").length
 }:null;
 return <section className="sb-card" aria-labelledby="account-security-title">
  <div className="sb-card-intro">
   <h2 id="account-security-title">Wallet security & account access</h2>
   <p>How you sign in, approve payments and recover access. Payments are public on Stellar.</p>
  </div>
  <dl className="sb-setting-rows">
   <div>
    <dt>Wallet sign-in<span>Your Stellar wallet signs you in. It never authorizes a transfer.</span></dt>
    <dd>
     <strong>{account?"Signed in with your wallet":"Wallet identity unavailable"}</strong>
     {account?<>
      <span className="sb-mono sb-subtle">{account.slice(0,6)}…{account.slice(-6)}</span>
      <details className="sb-inline-details" onToggle={()=>setCopied("")}><summary>View my full wallet address</summary>
       <code className="sb-mono sb-break">{account}</code>
       <span className="sb-inline-actions">
        <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={()=>void copyAddress()}>Copy my address</button>
        <span role="status" className="sb-subtle">{copied}</span>
       </span>
      </details>
     </>:<span className="sb-subtle">Sign in again to verify your wallet identity.</span>}
    </dd>
   </div>
   <div>
    <dt>This device<span>A local check for a built-in passkey. Nothing is created or sent.</span></dt>
    <dd>
     <strong role="status">{device}</strong>
     <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={checking} onClick={()=>void checkDevice()}>
      <Fingerprint aria-hidden size={15}/>{checking?"Checking device…":"Check this device"}
     </button>
    </dd>
   </div>
   <div>
    <dt>Accounts and recovery<span>Each payment is approved by your passkey; your wallet is the recovery guardian. Draft passphrases can&apos;t be reset by support.</span></dt>
    <dd>
     <ul className="sb-status-list account-security-gates">
      <li><span>Passkey smart accounts</span><span className="sb-badge" data-tone="success">Available on Testnet</span></li>
      <li><span>Credential recovery</span><span className="sb-badge" data-tone="neutral">Not verified</span></li>
      <li><span>Draft passphrase reset</span><span className="sb-badge" data-tone="neutral">Impossible (client-side only)</span></li>
      <li><span>Private payments</span><span className="sb-badge" data-tone="warning">Research only · not available</span></li>
      <li><span>Mainnet</span><span className="sb-badge" data-tone="neutral">Not yet enabled</span></li>
     </ul>
    </dd>
   </div>
  </dl>
  <details className="sb-diagnostics sb-diagnostics-inset">
   <summary>Technical diagnostics</summary>
   <div className="sb-card-row" style={{alignItems:"flex-start"}}>
    <p className="sb-subtle" style={{margin:0,maxWidth:520}}>Shared Testnet smart-account infrastructure read from Stellar RPC. It describes shared contracts, not your account.</p>
    <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={state==="loading"} onClick={()=>{setKit(null);setState("loading");refresh(v=>v+1);}}>
     {state==="loading"?"Checking infrastructure…":state==="error"?"Retry infrastructure check":"Refresh infrastructure"}
    </button>
   </div>
   {state==="loading"?<p role="status" className="sb-subtle">Checking the seven pinned artifacts…</p>:null}
   {state==="error"?<p role="alert" className="sb-alert" data-tone="danger">Infrastructure status unavailable. We couldn&apos;t verify a fresh, complete observation; customer accounts and payments remain unavailable.</p>:null}
   {kit&&counts?<>
    <p role="status" className="sb-diag-summary">{counts.healthy}/7 healthy · {counts.low} need renewal · {counts.missing} unavailable · {counts.errors} code errors</p>
    <p className="sb-subtle">Observed <time dateTime={new Date(kit.observed_at_unix*1000).toISOString()}>{new Date(kit.observed_at_unix*1000).toLocaleTimeString()}</time>. Observations expire after 90 seconds.</p>
    <details className="sb-inline-details"><summary>View seven infrastructure observations</summary>
     <ul className="sb-status-list account-security-artifacts">{kit.entries.map(entry=><li key={entry.name}>
      <span>{LABELS[entry.name]}<small className="sb-subtle"> · {entry.kind==="code"?"code":"instance"}</small></span>
      <span className="sb-subtle">{STATUS[entry.status]} · {entry.ttl_remaining_ledgers===null?"lifetime unavailable":`${entry.ttl_remaining_ledgers.toLocaleString()} ledgers left`}</span>
     </li>)}</ul>
     <p className="sb-subtle">Pinned kit version {kit.kit_version}. Healthy means the pinned code with more than 120,960 ledgers remaining.</p>
    </details>
   </>:null}
  </details>
 </section>;
}
