"use client";
import {useEffect,useState,type FormEvent} from "react";
import {Clock3,RefreshCw,UserPlus,UsersRound} from "lucide-react";
import {
 loadTeamInvitations,submitTeamInviteAction,
 validTeamInviteAction,type TeamInvitationDirectory
} from "@/lib/team-invites";
import {canonicalStellarAccountAddress} from "@/lib/stellar-address";

export function TeamInvitations({
 address,organizationId
}:{address:string;organizationId?:string}){
 const [value,setValue]=useState<TeamInvitationDirectory|null>(null);
 const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
 const [revision,setRevision]=useState(0);
 const [recipient,setRecipient]=useState("");
 const [working,setWorking]=useState(false);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 useEffect(()=>{
  const controller=new AbortController();
  setStatus("loading");setValue(null);
  void loadTeamInvitations(address,controller.signal,organizationId)
   .then(data=>{if(!controller.signal.aborted){setValue(data);setStatus("ready");}})
   .catch(()=>{if(!controller.signal.aborted)setStatus("error");});
  return ()=>controller.abort();
 },[address,revision,organizationId]);
 function refresh(){setRevision(v=>v+1);}
 async function perform(action:Parameters<typeof submitTeamInviteAction>[0]){
  if(working||!validTeamInviteAction(action))return;
  setWorking(true);setMessage("");setError("");
  try{
   await submitTeamInviteAction(action);
   setRecipient("");
   setMessage(action.action==="create"?
    "Viewer invitation created. The recipient can review it after signing in with that Stellar account.":
    action.action==="accept"?
    "Invitation accepted. Your new membership will appear when the account directory refreshes.":
    "Invitation revoked. The existing invitation can no longer be accepted.");
   refresh();
  }catch(e){setError(e instanceof Error?e.message:"The invitation action failed.");}
  finally{setWorking(false);}
 }
 const invitee=canonicalStellarAccountAddress(recipient);
 const received=value?.received??[];
 const sent=(value?.sent??[]).filter(v=>v.organization_id===organizationId);
 const fmt=(unix:number)=>new Date(unix*1000).toLocaleDateString();
 return <section className="sb-card" aria-label={
  organizationId?"Viewer invitations for your organization":"Invitations to join organizations"
 }>
  <div className="sb-card-row sb-card-intro" style={{alignItems:"flex-start"}}>
   <div>
    <h2>{organizationId?"Invite a viewer":"Invitations for you"}</h2>
    <p>{organizationId?"Read-only access for a specific Stellar account. Only owners and admins of active organizations can invite.":
     "Accepting gives you viewer access to that organization, never payment authority."}</p>
   </div>
   <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={working||status==="loading"} onClick={refresh}>
    <RefreshCw size={14} aria-hidden/> Refresh</button>
  </div>
  {status==="loading"?<div role="status" aria-label="Checking invitations"><span className="sb-skeleton" style={{display:"block",height:40}}/></div>:null}
  {status==="error"?<div role="alert" className="sb-alert" data-tone="danger">
   <span>Invitations cannot be verified right now. Nothing has been added to your team.</span>
   <button type="button" className="sb-link" onClick={refresh}>Try again</button>
  </div>:null}
  {status==="ready"&&organizationId&&value?<>
   <form className="sb-register" onSubmit={(event:FormEvent)=>{
    event.preventDefault();
    if(invitee&&invitee!==address)
     void perform({action:"create",organization_id:organizationId,invited_account:invitee,role:"viewer"});
   }}>
    <label className="sb-field" htmlFor={"team-invite-recipient-"+organizationId}>
     <span>Recipient&apos;s Stellar G-address</span>
     <input className="sb-input sb-mono" id={"team-invite-recipient-"+organizationId} required
      value={recipient} placeholder="G…" autoComplete="off" spellCheck={false}
      aria-describedby={"team-invite-help-"+organizationId}
      onChange={e=>setRecipient(e.target.value.toUpperCase())} maxLength={56}/>
     <span className="sb-field-hint" id={"team-invite-help-"+organizationId}>Viewer only. They must accept within seven days.</span>
    </label>
    <button type="submit" className="sb-btn sb-btn-primary" disabled={working||!invitee||invitee===address}>
     <UserPlus size={15} aria-hidden/> {working?"Sending invitation…":"Invite viewer"}
    </button>
   </form>
   <h3 className="sb-subhead">Invitations sent</h3>
   {sent.length===0?<p className="sb-subtle" style={{margin:0}}>No invitations sent yet.</p>:<ul className="sb-list sb-list-inset">{sent.map(row=>
    <li key={row.id} className="sb-row">
     <span className="sb-row-main"><strong className="sb-mono">{row.peer_address.slice(0,8)}…{row.peer_address.slice(-6)}</strong>
      <span>Viewer · expires {fmt(row.expires_at_unix)}</span></span>
     <span className="sb-row-end">
      <span className="sb-badge" data-tone={row.status==="pending"?"warning":"neutral"}>{row.status}</span>
      {row.status==="pending"?<button className="sb-btn sb-btn-secondary sb-btn-sm" type="button"
       disabled={working} onClick={()=>void perform({action:"revoke",invitation_id:row.id})}>Revoke invitation</button>:null}
     </span>
    </li>)}</ul>}
   {value.sent_more?<p className="sb-subtle">Showing the first page of invitations.</p>:null}
  </>:null}
  {status==="ready"&&!organizationId&&value?(received.length===0?
   <div className="sb-empty sb-empty-compact"><span className="sb-empty-icon"><UsersRound size={20} aria-hidden/></span>
    <p>You have no pending invitations for this account.</p></div>:
   <ul className="sb-list sb-list-inset">{received.map(row=><li key={row.id} className="sb-row">
    <span className="sb-row-main"><strong>{row.organization_name}</strong>
     <span>Viewer access · invited by <span className="sb-mono">{row.peer_address.slice(0,8)}…</span> · <Clock3 size={12} aria-hidden/> expires {fmt(row.expires_at_unix)}</span></span>
    <span className="sb-row-end"><button type="button" className="sb-btn sb-btn-primary sb-btn-sm" disabled={working}
     onClick={()=>void perform({action:"accept",invitation_id:row.id})}>Accept viewer invitation</button></span>
   </li>)}</ul>):null}
  {status==="ready"&&!organizationId&&value?.received_more?<p className="sb-subtle">More invitations may be available. Contact your organization administrator.</p>:null}
  {message?<p className="sb-alert" data-tone="success" role="status">{message}</p>:null}
  {error?<p className="sb-alert" data-tone="danger" role="alert">{error}</p>:null}
 </section>;
}
