"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {FileDown,FileUp,LockKeyhole,RefreshCw,ShieldCheck,Trash2} from "lucide-react";
import {encryptCustomerDraft,decryptCustomerDraft,reencryptCustomerDraft,validCustomerDraft,validEncryptedCustomerDraft,validEncryptedDraftDirectory,type CustomerDraft,type CustomerEncryptedDraftRecord} from "@/lib/private-draft-vault";
const MAX_FILE=6000;
type Props={address:string;draft:CustomerDraft|null;onRestore:(draft:CustomerDraft)=>Promise<void>};
type RestoreSource={id:string;revision:number;encrypted:CustomerEncryptedDraftRecord["encrypted"];origin:"cloud"|"backup"};
function parseBackup(data:unknown,account:string):{id:string;encrypted:CustomerEncryptedDraftRecord["encrypted"]}{
 if(!data||typeof data!=="object"||Array.isArray(data))throw Error("Invalid encrypted backup");
 const v=data as Record<string,unknown>;
 if(Object.keys(v).sort().join(",")!=="account_address,encrypted,id,network,schema_version"||
  v.account_address!==account||v.schema_version!==1||v.network!=="testnet"||
  typeof v.id!=="string"||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v.id)||
  !validEncryptedCustomerDraft(v.encrypted))throw Error("Backup is invalid or belongs to another wallet");
 return {id:v.id,encrypted:v.encrypted};
}
async function listVault(account:string):Promise<CustomerEncryptedDraftRecord[]>{
 const response=await fetch("/api/account/drafts",{method:"GET",credentials:"same-origin",cache:"no-store",signal:AbortSignal.timeout(9000)});
 if(!response.ok)throw Error(response.status===503?"Encrypted sync is not enabled on this deployment. You can still create a private backup file.":"Unable to load the encrypted drafts. No drafts were changed.");
 const data:unknown=await response.json();
 if(!validEncryptedDraftDirectory(data,account))throw Error("Vault returned unverified records.");
 return data.drafts;
}
export function CustomerDraftVault({address,draft,onRestore}:Props){
 const [entries,setEntries]=useState<CustomerEncryptedDraftRecord[]>([]);
 const [password,setPassword]=useState("");
 const [nextPassword,setNextPassword]=useState("");
 const [confirmNextPassword,setConfirmNextPassword]=useState("");
 const [source,setSource]=useState<RestoreSource|null>(null);
 const currentSource=source?.origin==="cloud"?source:null;
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [message,setMessage]=useState("");
 const [syncAvailable,setSyncAvailable]=useState(false);
 const [deleteConfirm,setDeleteConfirm]=useState(false);
 const fileRef=useRef<HTMLInputElement>(null);
 const refresh=useCallback(async()=>{
  setLoading(true);
  try{
   const loaded=await listVault(address);
   setEntries(loaded);setSyncAvailable(true);setError("");
   // If a recovered cloud record was edited on another device, preserve the
   // previous revision so the next update fails with 409 instead of silently
   // overwriting unseen changes. If deleted, clear this stale reference.
   setSource(old=>old?.origin==="cloud"&&!loaded.some(row=>row.id===old.id)?null:old);
  }
  catch(e){setEntries([]);setSyncAvailable(false);setError(e instanceof Error?e.message:"Vault is unavailable");}
  finally{setLoading(false);}
 },[address]);
 useEffect(()=>{void refresh();},[refresh]);
 async function save(mode:"sync"|"backup"){
  if(!draft||!validCustomerDraft(draft)){
   setError("Add a valid route, recipient and amount before saving an encrypted draft.");return;
  }
  if(busy)return;
  setBusy(true);setError("");setMessage("");
  try{
   const cloud=mode==="sync"&&currentSource;
   // On update, require possession of the prior passphrase and authentic
   // ciphertext before overwriting that particular account-scoped record.
   if(cloud)await decryptCustomerDraft(address,cloud.id,password,cloud.encrypted);
   const id=cloud?cloud.id:crypto.randomUUID();
   const expected_revision=cloud?cloud.revision:0;
   const encrypted=await encryptCustomerDraft(address,id,password,draft);
   if(mode==="backup"){
    const bytes=JSON.stringify({schema_version:1,network:"testnet",account_address:address,id,encrypted});
    const url=URL.createObjectURL(new Blob([bytes],{type:"application/json"}));
    try{
     const anchor=document.createElement("a");anchor.href=url;anchor.download=`stealthbridge-encrypted-${id}.json`;
     anchor.click();
    }finally{URL.revokeObjectURL(url);}
    setMessage("Encrypted backup created. Keep the file and passphrase safe; neither can be recovered by StealthBridge.");
   }else{
    const result=await fetch("/api/account/drafts",{method:"PUT",cache:"no-store",credentials:"same-origin",
     headers:{"content-type":"application/json"},body:JSON.stringify({id,expected_revision,encrypted})});
    if(result.status===409)throw Error("Draft changed on another device or vault is full. Refresh before trying again; nothing was overwritten.");
    if(!result.ok)throw Error("Encrypted sync failed; no successful save was confirmed. Use an encrypted backup instead.");
    setSource({id,revision:expected_revision+1,encrypted,origin:"cloud"});
    setMessage(cloud?"Encrypted draft updated safely. Recipient and approvals must still be rechecked.":
     "Encrypted draft saved to your account. Payment contents remain private to your device.");
    await refresh();
   }
   setPassword("");
  }catch(e){setError(e instanceof Error?e.message:"Unable to encrypt the draft.");}
  finally{setBusy(false);}
 }
 async function restore(id:string,encrypted:CustomerEncryptedDraftRecord["encrypted"],revision:number,origin:"cloud"|"backup"){
  if(busy)return;
  setBusy(true);setError("");setMessage("");
  try{
   const recovered=await decryptCustomerDraft(address,id,password,encrypted);
   await onRestore(recovered);
   setSource({id,encrypted,revision,origin});
   setMessage(origin==="backup"?"Encrypted backup restored locally. To sync this copy, explicitly save it to your account using a new slot.":
    "Draft restored locally. You must check the recipient and re-review live Testnet route information.");
   setPassword("");setNextPassword("");setConfirmNextPassword("");
  }catch(e){setError(e instanceof Error?e.message:"Unable to unlock the draft");}
  finally{setBusy(false);}
 }
 /** Re-key a ciphertext in place without putting plaintext in the payment
  * workspace, backend request, logs, or the browser download area. */
 async function rotate(){
  const item=currentSource;
  if(!item||busy)return;
  if(nextPassword!==confirmNextPassword){setError("New passphrases must match before rotation.");return;}
  if(nextPassword===password){setError("Choose a different new passphrase.");return;}
  setBusy(true);setError("");setMessage("");
  try{
   const encrypted=await reencryptCustomerDraft(address,item.id,password,item.encrypted,item.id,nextPassword);
   const result=await fetch("/api/account/drafts",{method:"PUT",cache:"no-store",credentials:"same-origin",
    headers:{"content-type":"application/json"},body:JSON.stringify({id:item.id,expected_revision:item.revision,encrypted})});
   if(result.status===409)throw Error("Another device updated this draft. Refresh before changing the passphrase; no data was overwritten.");
   if(!result.ok)throw Error("Passphrase rotation could not be confirmed. The prior encrypted record remains intact.");
   setSource({id:item.id,revision:item.revision+1,encrypted,origin:"cloud"});
   setPassword("");setNextPassword("");setConfirmNextPassword("");
   setMessage("Vault passphrase changed for this encrypted draft. The previous passphrase no longer unlocks this stored version.");
   await refresh();
  }catch(e){setError(e instanceof Error?e.message:"Passphrase rotation failed.");}
  finally{setBusy(false);}
 }
 async function importBackup(file:File|null){
  if(!file)return;
  if(file.size<1||file.size>MAX_FILE){setError("Encrypted backup exceeds the 6 KB file limit.");return;}
  try{
   const data:unknown=JSON.parse(await file.text());
   const backup=parseBackup(data,address);
   await restore(backup.id,backup.encrypted,0,"backup");
  }catch(e){setError(e instanceof Error?e.message:"Invalid encrypted backup file.");}
 }
 async function remove(item:CustomerEncryptedDraftRecord){
  if(!deleteConfirm||busy)return;
  setBusy(true);setError("");setMessage("");
  try{
   const response=await fetch("/api/account/drafts",{method:"DELETE",credentials:"same-origin",cache:"no-store",
    headers:{"content-type":"application/json"},body:JSON.stringify({id:item.id,expected_revision:item.revision})});
   if(response.status===409)throw Error("This draft changed or was removed elsewhere. Refresh and review before deleting.");
   if(!response.ok)throw Error("Unable to delete the encrypted draft.");
   setDeleteConfirm(false);
   if(source?.id===item.id&&source.origin==="cloud")setSource(null);
   setMessage("Encrypted draft deleted from your StealthBridge account.");
   await refresh();
  }catch(e){setError(e instanceof Error?e.message:"Delete failed.");}
  finally{setBusy(false);}
 }
 return <section className="sb-card" aria-label="Customer encrypted draft vault">
  <div className="sb-card-intro"><h2>Save an encrypted payment draft</h2>
   <p>Keep unfinished details for later. Your browser encrypts them first. This isn&apos;t a transfer or on-chain privacy.</p></div>
  <div className="sb-form-stack">
   <label className="sb-field" htmlFor="draft-vault-password"><span>Vault passphrase</span>
    <input className="sb-input" id="draft-vault-password" type="password" autoComplete="new-password"
     maxLength={256} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 14 characters"/>
    <span className="sb-field-hint">Use the existing passphrase to unlock or update. It never leaves this tab and can&apos;t be reset.</span>
   </label>
   {source?<p role="status" className="sb-alert" data-tone="info" style={{margin:0}}><span>{source.origin==="cloud"?
    `Editing saved encrypted draft ${source.id.slice(0,8)}… (revision ${source.revision}). Saving needs its existing passphrase.`:
    "Working from an imported backup. Saving creates a new encrypted slot; the backup is unchanged."}{" "}
    <button className="sb-link" type="button" disabled={busy} onClick={()=>setSource(null)}>Save as a new draft instead</button></span></p>:null}
   <div className="sb-form-actions">
    <button className="sb-btn sb-btn-primary sb-btn-sm" type="button" disabled={busy||!syncAvailable||!draft||(!currentSource&&entries.length>=8)}
     onClick={()=>void save("sync")}>{currentSource?"Update saved encrypted draft":source?.origin==="backup"?"Save backup as new encrypted draft":"Save encrypted to account"}</button>
    <button className="sb-btn sb-btn-secondary sb-btn-sm" type="button" disabled={busy||!draft}
     onClick={()=>void save("backup")}><FileDown size={14} aria-hidden/> Download encrypted backup</button>
   </div>
   {!draft?<span className="sb-field-hint">Fill in the transfer above to save a draft.</span>:null}
   {currentSource?<details className="sb-inline-details" aria-label="Change encrypted draft passphrase">
    <summary>Change this draft’s passphrase</summary>
    <div className="sb-form-stack" style={{marginTop:8}}>
     <label className="sb-field" htmlFor="customer-vault-new-password"><span>New passphrase</span>
      <input className="sb-input" id="customer-vault-new-password" type="password" autoComplete="new-password"
       maxLength={256} value={nextPassword} onChange={e=>setNextPassword(e.target.value)}/></label>
     <label className="sb-field" htmlFor="customer-vault-confirm-password"><span>Confirm new passphrase</span>
      <input className="sb-input" id="customer-vault-confirm-password" type="password" autoComplete="new-password"
       maxLength={256} value={confirmNextPassword} onChange={e=>setConfirmNextPassword(e.target.value)}/></label>
     <span className="sb-field-hint">The current passphrase unlocks it first; only new ciphertext is uploaded.</span>
     <div><button className="sb-btn sb-btn-secondary sb-btn-sm" type="button" disabled={busy||!password||!nextPassword||!confirmNextPassword}
      onClick={()=>void rotate()}>Change draft passphrase</button></div>
    </div>
   </details>:null}
  </div>
  {error?<p role="alert" className="sb-alert" data-tone="danger">{error}</p>:null}
  {message?<p role="status" className="sb-alert" data-tone="success"><ShieldCheck size={15} aria-hidden/><span>{message}</span></p>:null}
  <div className="sb-subhead-row">
   <h3 className="sb-subhead" style={{margin:0}}>Saved drafts ({entries.length}/8)</h3>
   <button className="sb-btn sb-btn-ghost sb-btn-sm" type="button" onClick={()=>void refresh()} disabled={busy||loading}><RefreshCw size={14} aria-hidden/> Refresh</button>
  </div>
  {loading?<div role="status" aria-label="Checking your encrypted vault"><span className="sb-skeleton" style={{display:"block",height:40}}/></div>:null}
  {!loading&&syncAvailable&&entries.length===0?<p className="sb-subtle" style={{margin:0}}>No saved drafts yet.</p>:null}
  {entries.length?<ul className="sb-list sb-list-inset" style={{marginTop:8}}>{entries.map(item=><li className="sb-row" key={item.id}>
   <span className="sb-row-icon"><LockKeyhole size={15} aria-hidden/></span>
   <span className="sb-row-main"><strong>Encrypted draft</strong><span><span className="sb-mono">{item.id.slice(0,8)}…</span> · {new Date(item.updated_at_unix*1000).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"})}</span></span>
   <span className="sb-row-end sb-row-actions">
    <button className="sb-btn sb-btn-secondary sb-btn-sm" type="button" disabled={busy} onClick={()=>void restore(item.id,item.encrypted,item.revision,"cloud")}>Unlock and restore</button>
    <button className="sb-btn sb-btn-ghost sb-btn-sm" type="button" disabled={busy||!deleteConfirm} onClick={()=>void remove(item)}><Trash2 size={14} aria-hidden/> Delete</button>
   </span>
  </li>)}</ul>:null}
  {entries.length>0?<label className="sb-check" style={{marginTop:12}}><input type="checkbox" checked={deleteConfirm}
   onChange={e=>setDeleteConfirm(e.target.checked)}/> <span>I understand deletion permanently removes the server copy.</span></label>:null}
  <label className="sb-field" htmlFor="customer-vault-file" style={{marginTop:16}}><span className="sb-iconline"><FileUp size={14} aria-hidden/> Restore an encrypted backup file</span>
   <input ref={fileRef} id="customer-vault-file" className="sb-file" type="file" accept=".json,application/json" disabled={busy}
    onChange={e=>{void importBackup(e.target.files?.item(0)??null);e.target.value="";}}/></label>
 </section>;
}
