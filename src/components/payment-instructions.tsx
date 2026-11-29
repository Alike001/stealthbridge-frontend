"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Link from "next/link";
import {Clock3,FileLock2,RefreshCw} from "lucide-react";
import {encryptCustomerDraft,decryptCustomerDraft,type CustomerDraft} from "@/lib/private-draft-vault";
import {fingerprintInstructionRoute,listPaymentInstructions,savePaymentInstruction,cancelPaymentInstruction,type PaymentInstruction,type PaymentInstructionInput} from "@/lib/payment-instructions";
import type {CustomerCorridor} from "@/lib/customer-corridors";
type Props={address:string;draft?:CustomerDraft|null;route?:CustomerCorridor|null};
export function PaymentInstructions({address,draft=null,route=null}:Props){
 const [rows,setRows]=useState<PaymentInstruction[]>([]);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 const [available,setAvailable]=useState(false);
 const [password,setPassword]=useState(""),[ttl,setTtl]=useState(86400);
 const [error,setError]=useState(""),[message,setMessage]=useState("");
 const [cancelTarget,setCancelTarget]=useState<string|null>(null);
 const [details,setDetails]=useState<{id:string;draft:CustomerDraft}|null>(null);
 const [clock,setClock]=useState(()=>Math.floor(Date.now()/1000));
 const pending=useRef<{key:string;input:PaymentInstructionInput}|null>(null);
 const epoch=useRef(0);
 const refresh=useCallback(async(signal?:AbortSignal)=>{
  const result=await listPaymentInstructions(address,signal?{signal}:{});
  if(!signal?.aborted){setRows(result.items);setAvailable(true);setError("");setClock(Math.floor(Date.now()/1000));}
  return result.items;
 },[address]);
 useEffect(()=>{
  const ctl=new AbortController();const generation=++epoch.current;
  void listPaymentInstructions(address,{signal:ctl.signal}).then(result=>{if(!ctl.signal.aborted){setRows(result.items);setAvailable(true);setError("");}}).catch(e=>{if(!ctl.signal.aborted)setMessage(e instanceof Error?e.message:"Unable to load instructions.");})
   .finally(()=>{if(!ctl.signal.aborted)setLoading(false);});
  const timer=setInterval(()=>setClock(Math.floor(Date.now()/1000)),15000);
  return ()=>{ctl.abort();clearInterval(timer);epoch.current=generation+1;};
 },[address]);
 async function save(){
  if(!draft||!route||draft.corridor_id!==route.id||busy)return;
  setBusy(true);setError("");setMessage("");const generation=epoch.current;
  try{
   // Keep exactly the same ID and ciphertext after an uncertain response so a
   // retry cannot create another instruction. This cache never leaves memory.
   const key=JSON.stringify([address,draft,route,password,ttl]);
   if(pending.current?.key!==key){
    const id=crypto.randomUUID();
    const encrypted=await encryptCustomerDraft(address,id,password,draft);
    pending.current={key,input:{id,corridor_id:route.id,route_fingerprint:await fingerprintInstructionRoute(route),expires_in_seconds:ttl,encrypted}};
   }
   const input=pending.current.input;
   if(epoch.current!==generation)return;
   await savePaymentInstruction(input);
   const confirmed=await refresh();
   if(epoch.current!==generation)return;
   if(!confirmed.some(row=>row.id===input.id))throw Error("Save was acknowledged but the instruction could not be verified. Refresh before trying again.");
   pending.current=null;setPassword("");setMessage("Encrypted instruction saved to your account. No payment was authorized or submitted.");
  }catch(e){if(epoch.current===generation)setError(e instanceof Error?e.message:"Instruction save could not be verified.");}
  finally{if(epoch.current===generation)setBusy(false);}
 }
 async function unlock(row:PaymentInstruction){
  if(busy)return;setBusy(true);setError("");setDetails(null);const generation=epoch.current;
  try{
   const recovered=await decryptCustomerDraft(address,row.id,password,row.encrypted);
   if(recovered.corridor_id!==row.corridor_id)throw Error("Encrypted instruction does not match its public route record.");
   if(epoch.current===generation){setDetails({id:row.id,draft:recovered});setPassword("");}
  }catch(e){if(epoch.current===generation)setError(e instanceof Error?e.message:"Unable to unlock instruction.");}
  finally{if(epoch.current===generation)setBusy(false);}
 }
 async function cancel(row:PaymentInstruction){
  if(busy||cancelTarget!==row.id)return;setBusy(true);setError("");setMessage("");const generation=epoch.current;
  try{
   await cancelPaymentInstruction(row.id,row.revision);const confirmed=await refresh();
   if(epoch.current!==generation)return;
   if(!confirmed.some(v=>v.id===row.id&&v.state==="cancelled"))throw Error("Cancellation was acknowledged but could not be verified. Refresh your records.");
   setCancelTarget(null);setMessage("Instruction cancelled. Its saved record remains in your history.");
  }catch(e){if(epoch.current===generation)setError(e instanceof Error?e.message:"Cancellation could not be verified.");}
  finally{if(epoch.current===generation)setBusy(false);}
 }
 const when=(unix:number)=><time dateTime={new Date(unix*1000).toISOString()}>{new Date(unix*1000).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"})}</time>;
 const tone={saved:"success",expired:"neutral",cancelled:"neutral"} as Record<string,string>;
 const reload=()=>{setLoading(true);void refresh().catch(e=>{setAvailable(false);setError(e instanceof Error?e.message:"Refresh failed.");}).finally(()=>setLoading(false));};
 return <section className="sb-card" aria-label="Saved payment instructions">
  <div className="sb-card-row sb-card-intro" style={{alignItems:"flex-start"}}>
   <div><h2>Saved payment instructions</h2>
    <p>Recipient, amount and reference are encrypted in your browser. Saving never authorizes a payment.</p></div>
   <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={busy||loading} onClick={reload}><RefreshCw size={14} aria-hidden/> Refresh instructions</button>
  </div>
  <div className="sb-form-stack">
   <label className="sb-field" htmlFor="instruction-password"><span>Instruction passphrase</span>
    <input className="sb-input" id="instruction-password" type="password" autoComplete="new-password" maxLength={256} disabled={busy}
     value={password} onChange={e=>{setPassword(e.target.value);pending.current=null;}} placeholder="At least 14 characters"/>
    <span className="sb-field-hint">Needed to save or unlock. It can&apos;t be reset.</span>
   </label>
   {draft&&route?<>
    <label className="sb-field" htmlFor="instruction-expiry"><span>Keep this instruction valid for</span>
     <select className="sb-input" id="instruction-expiry" value={ttl} disabled={busy} onChange={e=>setTtl(Number(e.target.value))}>
      <option value={3600}>One hour</option><option value={86400}>One day</option>
     </select>
    </label>
    <div className="sb-form-actions">
     <button type="button" className="sb-btn sb-btn-primary" disabled={busy||loading||!available||password.length<14||rows.length>=50} onClick={()=>void save()}>Save payment instruction</button>
     <span className="sb-subtle">To change details later, save a new instruction.</span>
    </div>
   </>:<p className="sb-subtle" style={{margin:0}}>To save one, <Link className="sb-link" href="/app/routes">prepare and review payment details</Link> first.</p>}
  </div>
  {error?<p role="alert" className="sb-alert" data-tone="danger">{error}</p>:null}
  {message?<p role="status" className="sb-alert" data-tone="info">{message}</p>:null}
  {loading?<div role="status" aria-label="Loading your saved instructions" style={{marginTop:16}}><span className="sb-skeleton" style={{display:"block",height:44}}/></div>:null}
  {!loading&&available&&!error&&rows.length===0?<div className="sb-empty sb-empty-compact"><span className="sb-empty-icon"><Clock3 size={20} aria-hidden/></span><p>No payment instructions saved yet.</p></div>:null}
  {rows.length?<ul className="sb-list sb-list-inset" style={{marginTop:16}}>{rows.map(row=>{
   const status=row.state==="saved"&&clock>=row.expires_at_unix?"expired":row.state;
   return <li key={row.id} className="sb-instruction">
    <div className="sb-instruction-head">
     <span className="sb-row-icon"><FileLock2 size={16} aria-hidden/></span>
     <span className="sb-row-main"><strong>Instruction <span className="sb-mono">{row.id.slice(0,8)}</span></strong>
      <span>Saved {when(row.created_at_unix)} · {row.cancelled_at_unix?<>cancelled {when(row.cancelled_at_unix)}</>:<>expires {when(row.expires_at_unix)}</>}</span></span>
     <span className="sb-badge instruction-state" data-tone={tone[status]??"neutral"}>{status}</span>
    </div>
    <div className="sb-inline-actions" style={{marginTop:0}}>
     <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={busy||password.length<14} onClick={()=>void unlock(row)}>Unlock details</button>
     {status==="saved"?<button type="button" className="sb-btn sb-btn-ghost sb-btn-sm" disabled={busy||!available} onClick={()=>setCancelTarget(row.id)}>Cancel instruction</button>:null}
    </div>
    {cancelTarget===row.id&&status==="saved"?<div role="group" aria-label="Confirm instruction cancellation" className="sb-alert" data-tone="warning">
     <span>Cancel this instruction? Its record stays in your history.</span>
     <span className="sb-inline-actions" style={{marginTop:0}}>
      <button type="button" className="sb-btn sb-btn-danger sb-btn-sm" disabled={busy} onClick={()=>void cancel(row)}>Confirm cancellation</button>
      <button type="button" className="sb-btn sb-btn-ghost sb-btn-sm" disabled={busy} onClick={()=>setCancelTarget(null)}>Keep instruction</button>
     </span></div>:null}
    {details?.id===row.id?<div className="instruction-details sb-unlocked"><h3>Unlocked on this device</h3><dl className="sb-details">
     <dt>Recipient</dt><dd className="sb-mono sb-break">{details.draft.recipient}</dd>
     <dt>Entered amount</dt><dd>{details.draft.amount}</dd>
     {details.draft.reference?<><dt>Reference</dt><dd>{details.draft.reference}</dd></>:null}</dl>
     <button type="button" className="sb-link" onClick={()=>setDetails(null)}>Hide details</button></div>:null}
   </li>;
  })}</ul>:null}
  <p className="sb-subtle" style={{marginTop:16,marginBottom:0}}>Up to 50 records. Instructions aren&apos;t quotes, transfers or receipts.</p>
 </section>;
}
