"use client";
import {useEffect,useRef,useState} from "react";
import {Fingerprint} from "lucide-react";
import {canonicalStellarAccountAddress} from "@/lib/stellar-address";

export function AccountAccessSecurity({address}:{address:string}){
 const account=canonicalStellarAccountAddress(address);
 const [device,setDevice]=useState("Not checked on this device");
 const [checking,setChecking]=useState(false);
 const [copied,setCopied]=useState("");
 const alive=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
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
      <li><span>Passkey accounts</span><span className="sb-badge" data-tone="success">Available on Testnet</span></li>
      <li><span>Credential recovery</span><span className="sb-badge" data-tone="neutral">Not verified</span></li>
      <li><span>Draft passphrase reset</span><span className="sb-badge" data-tone="neutral">Impossible (client-side only)</span></li>
      <li><span>Private payments</span><span className="sb-badge" data-tone="neutral">Not available yet</span></li>
      <li><span>Real-money payments</span><span className="sb-badge" data-tone="neutral">Not yet enabled</span></li>
     </ul>
    </dd>
   </div>
  </dl>
 </section>;
}
