"use client";

import {useCallback,useEffect,useRef,useState} from "react";
import Link from "next/link";
import {ArrowRight,Building2,RefreshCw,ShieldCheck} from "lucide-react";
import {PageHeader} from "@/components/app/page-header";
import {loadOrganizationTeam,OrganizationTeamReadError,type OrganizationTeam} from "@/lib/organization-team";
import {OrganizationReference} from "@/components/organization-reference";
import {TeamInvitations} from "@/components/team-invitations";

type View={
 state:"loading"|"ready"|"error";
 data:OrganizationTeam|null;
 nextError:string|null;
 paging:boolean;
 problem?:"denied"|"session"|"unavailable";
};
const empty:View={state:"loading",data:null,nextError:null,paging:false};
const registeredOn=(seconds:number)=>
 new Date(seconds*1000).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
const roleContext={
 owner:"Organization owner record. No payment authority is granted here.",
 admin:"Organization administrator record. No payment authority is granted here.",
 operator:"Recorded operator role; payment execution is unavailable.",
 approver:"Recorded approver role; payment approvals are unavailable.",
 viewer:"Read-only access to permitted organization records. Cannot invite others."
};
const abbreviated=(address:string)=>address.slice(0,8)+"…"+address.slice(-6);

export function OrganizationTeamWorkspace({
 organizationId,address,invitationsEnabled
}:{organizationId:string;address:string;invitationsEnabled:boolean}){
 const [view,setView]=useState<View>(empty);
 const [revision,setRevision]=useState(0);
 const nextController=useRef<AbortController|null>(null);
 const refresh=useCallback(()=>{
  nextController.current?.abort();
  setView(empty);
  setRevision(current=>current+1);
 },[]);
 useEffect(()=>{
  const controller=new AbortController();
  nextController.current?.abort();
  setView(empty);
  void loadOrganizationTeam(organizationId,address,undefined,controller.signal)
   .then(data=>{
    if(!controller.signal.aborted)
     setView({state:"ready",data,nextError:null,paging:false});
   })
   .catch(error=>{
    if(!controller.signal.aborted)
     setView({state:"error",data:null,nextError:null,paging:false,
      problem:error instanceof OrganizationTeamReadError?error.kind:"unavailable"});
   });
  return ()=>{controller.abort();nextController.current?.abort();};
 },[organizationId,address,revision]);
 async function more(){
  if(view.state!=="ready"||!view.data?.next_cursor||view.paging)return;
  const after=view.data.next_cursor;
  nextController.current?.abort();
  const controller=new AbortController();
  nextController.current=controller;
  setView(previous=>({...previous,paging:true,nextError:null}));
  try{
   const page=await loadOrganizationTeam(organizationId,address,after,controller.signal);
   if(controller.signal.aborted)return;
   setView(previous=>{
    if(!previous.data)return previous;
    const seen=new Set(previous.data.members.map(item=>item.account_address));
    if(page.organization.id!==previous.data.organization.id||
      page.organization.status!==previous.data.organization.status||
      page.organization.your_role!==previous.data.organization.your_role||
      page.organization.display_name!==previous.data.organization.display_name||
      page.invitation_issuance_enabled!==previous.data.invitation_issuance_enabled)
     return {state:"error",data:null,paging:false,nextError:null,problem:"unavailable"};
    if(page.members.some(member=>seen.has(member.account_address)))
     return {...previous,paging:false,nextError:"Membership details changed while browsing. Refresh to recheck."};
    return {...previous,paging:false,nextError:null,
     data:{...page,members:[...previous.data.members,...page.members]}};
   });
  }catch(error){
   if(!controller.signal.aborted){
    if(error instanceof OrganizationTeamReadError&&error.kind!=="unavailable")
     setView({state:"error",data:null,paging:false,nextError:null,problem:error.kind});
    else setView(previous=>({...previous,paging:false,
     nextError:"Couldn't verify the next page. Your previous results are unchanged."}));
   }
  }
 }
 const organization=view.data?.organization;
 const canInvite=Boolean(invitationsEnabled&&view.data?.invitation_issuance_enabled&&
  organization?.status==="active"&&["owner","admin"].includes(organization.your_role));
 const pending=organization?.status==="pending";
 const inviteText=canInvite?
  "Viewer invitations are enabled for your current role. An offer becomes membership only after acceptance.":
  pending?"Unavailable while your application is pending. Activation is required before an owner or administrator can invite viewers.":
  !invitationsEnabled?"Invitations are not enabled on this site.":
  "Invitation issuance is not enabled for this organization. No invitation permission has been assumed.";
 return <div className="sb-page" style={{gap:"var(--sb-space-5)"}}>
  <PageHeader title="Team and access"/>
  {view.state==="loading"?<div className="sb-card" role="status" aria-label="Checking the live organization record">
   <span className="sb-skeleton" style={{display:"block",height:22,width:"40%"}}/>
   <span className="sb-skeleton" style={{display:"block",height:14,width:"65%",marginTop:14}}/>
  </div>:null}
  {view.state==="error"?<div role="alert" className="sb-card sb-error-card">
   <span className="sb-org-icon" data-tone="warning"><ShieldCheck size={20} aria-hidden/></span>
   <div>
    <h2>{view.problem==="denied"?"Team access not available.":
     view.problem==="session"?"Sign in again to view your team.":"Organization details unavailable."}</h2>
    <p>{view.problem==="denied"?
     "Team details need an active owner or administrator membership, or ownership of your pending application.":
     view.problem==="session"?"Your session could not be verified.":
     "We couldn't verify the organization record or permissions. Team details and invitations stay hidden until verified."}</p>
    <div className="sb-inline-actions">
     {view.problem==="session"?<Link href="/login" className="sb-btn sb-btn-primary sb-btn-sm">Sign in</Link>:null}
     <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={refresh}><RefreshCw size={14} aria-hidden/> Try again</button>
    </div>
   </div>
  </div>:null}
  {view.state==="ready"&&view.data?<>
   <section className="sb-card sb-org" aria-labelledby="team-org-name">
    <div className="sb-org-head">
     <span className="sb-org-icon" data-tone={pending?"warning":undefined}><Building2 size={20} aria-hidden/></span>
     <div className="sb-org-name">
      <h2 id="team-org-name">{view.data.organization.display_name}</h2>
      <span className="sb-subtle">Your role: <strong style={{color:"var(--sb-ink)"}}>{view.data.organization.your_role}</strong></span>
     </div>
     <span className="sb-badge" data-tone={pending?"warning":"success"}>{pending?"Application pending":"Workspace active"}</span>
    </div>
    <p className="sb-muted" style={{margin:0}}>{pending?"Your application is saved. Activation is still pending.":
     "Active inside StealthBridge. This is not legal or regulatory verification."}</p>
    <OrganizationReference id={view.data.organization.id}/>
   </section>

   <section className="sb-card" aria-labelledby="team-access-title">
    <div className="sb-card-intro">
     <h2 id="team-access-title">{organization?.your_role==="owner"?"Owner":"Administrator"} access</h2>
     <p>{pending?"You can review your own application and membership.":"You can review the team roster and recorded roles."}</p>
    </div>
    <dl className="sb-setting-rows">
     <div><dt>Business verification</dt><dd><span className="sb-badge" data-tone="neutral">Not verified</span><span className="sb-subtle">No KYC, legal-entity or regulatory approval is established by these records.</span></dd></div>
     <div><dt>Team invitations</dt><dd><span className="sb-badge" data-tone={canInvite?"success":"neutral"}>{canInvite?"Enabled":"Unavailable"}</span><span className="sb-subtle">{inviteText}</span>
      <span className="sb-subtle">{canInvite?"You can offer viewer access and revoke pending invitations below.":"You cannot issue invitations from this workspace right now."}</span></dd></div>
     <div><dt>Payments</dt><dd><span className="sb-badge" data-tone="neutral">Off</span><span className="sb-subtle">Transfers, settlement, fiat payouts and platform fee claims remain disabled.</span></dd></div>
     <div><dt>Roles</dt><dd><span className="sb-subtle">Role changes and removal of existing members are not available here. Recorded roles do not authorize payments, settlement or financial approvals.</span></dd></div>
    </dl>
   </section>

   <section className="sb-card sb-card-flush" aria-labelledby="team-members-title">
    <div className="sb-card-head">
     <div><h2 id="team-members-title">Who&apos;s on your team</h2>
      <p className="sb-subtle" style={{margin:"2px 0 0"}}>{pending?"Only your applicant membership is shown while this organization is pending.":
       "Membership records available to your account. No names or identity checks."}</p></div>
     <button className="sb-btn sb-btn-secondary sb-btn-sm" type="button" onClick={refresh} disabled={view.paging}><RefreshCw size={14} aria-hidden/> Refresh</button>
    </div>
    {view.data.members.length===0?
     <div className="sb-empty sb-empty-compact"><p>No members on this page. Refresh to verify the roster.</p></div>:
     <ul className="sb-list" aria-label="Recorded team members">
      {view.data.members.map(member=><li key={member.account_address} className="sb-member">
       <span className="sb-avatar" aria-hidden>{member.account_address.slice(1,3)}</span>
       <span className="sb-row-main">
        <strong>{member.account_address===address?"You":"Team member"} <span className="sb-mono sb-subtle">{abbreviated(member.account_address)}</span></strong>
        <span>{roleContext[member.role]} Recorded {registeredOn(member.joined_at_unix)}.</span>
        <details className="sb-inline-details"><summary>View member account</summary><code className="sb-mono sb-break">{member.account_address}</code></details>
       </span>
       <span className="sb-badge" data-tone="neutral">{member.role}</span>
      </li>)}
     </ul>}
    <div className="sb-card-foot">
     <span role="status" className="sb-subtle">{view.data.members.length} membership {view.data.members.length===1?"record":"records"} shown{view.data.next_cursor?"; more may be available.":"."}</span>
     {view.data.next_cursor?<button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={view.paging}
      onClick={()=>void more()}>{view.paging?"Loading members…":"Load more members"} <ArrowRight size={14} aria-hidden/></button>:null}
    </div>
    {view.nextError?<p role="alert" className="sb-alert team-error" data-tone="danger" style={{margin:"0 20px 20px"}}>{view.nextError}</p>:null}
   </section>
   {canInvite?<TeamInvitations organizationId={organizationId} address={address}/>:null}
  </>:null}
 </div>;
}
