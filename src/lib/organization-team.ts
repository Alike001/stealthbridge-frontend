import {canonicalStellarAccountAddress} from "./stellar-address.ts";
import type {OrganizationRole} from "./account-directory";

export type OrganizationTeamMember={
 account_address:string;role:OrganizationRole;joined_at_unix:number
};
export type OrganizationTeamRecord={
 id:string;display_name:string;status:"pending"|"active";your_role:"owner"|"admin"
};
export type OrganizationTeam={
 schema_version:1;network:"testnet";source:"neon-organization-team";
 account_address:string;organization:OrganizationTeamRecord;
 members:OrganizationTeamMember[];next_cursor:string|null;
 business_verified:false;invitation_issuance_enabled:boolean;
 payment_execution_enabled:false;organization_payment_authorized:false
};
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const roles=new Set(["owner","admin","operator","approver","viewer"]);
const keys=(value:Record<string,unknown>,expected:string[])=>
 Object.keys(value).length===expected.length&&expected.every(key=>Object.hasOwn(value,key));

/** This verifies wire integrity, NOT legal company identity or payments. */
export function validOrganizationTeam(
 data:unknown,organizationId:string,expectedAddress:string
):data is OrganizationTeam{
 const account=canonicalStellarAccountAddress(expectedAddress);
 if(!account||!uuid.test(organizationId)||!data||
    typeof data!=="object"||Array.isArray(data))return false;
 const v=data as Record<string,unknown>;
 if(!keys(v,["schema_version","network","source","account_address","organization",
  "members","next_cursor","business_verified","invitation_issuance_enabled",
  "payment_execution_enabled","organization_payment_authorized"])||
  v.schema_version!==1||v.network!=="testnet"||v.source!=="neon-organization-team"||
  v.account_address!==account||v.business_verified!==false||
  typeof v.invitation_issuance_enabled!=="boolean"||v.payment_execution_enabled!==false||
  v.organization_payment_authorized!==false||!Array.isArray(v.members)||
  v.members.length>25||!v.organization||typeof v.organization!=="object"||
  Array.isArray(v.organization))return false;
 const org=v.organization as Record<string,unknown>;
 if(!keys(org,["id","display_name","status","your_role"])||
  org.id!==organizationId||typeof org.display_name!=="string"||
  !org.display_name.trim()||org.display_name.trim()!==org.display_name||
  org.display_name.length>120||!["pending","active"].includes(String(org.status))||
  !["owner","admin"].includes(String(org.your_role))||
  org.status==="pending"&&org.your_role!=="owner")return false;
 if(org.status==="pending"&&v.invitation_issuance_enabled!==false)return false;
 const seen=new Set<string>();
 let last="";
 for(const item of v.members){
  if(!item||typeof item!=="object"||Array.isArray(item))return false;
  const m=item as Record<string,unknown>;
  const addr=typeof m.account_address==="string"?
   canonicalStellarAccountAddress(m.account_address):null;
  if(!keys(m,["account_address","role","joined_at_unix"])||
   !addr||addr!==m.account_address||seen.has(addr)||
   addr<=last||!roles.has(String(m.role))||
   !Number.isSafeInteger(m.joined_at_unix)||Number(m.joined_at_unix)<=0)return false;
  seen.add(addr);last=addr;
 }
 if(v.next_cursor!==null&&
   (typeof v.next_cursor!=="string"||
    canonicalStellarAccountAddress(v.next_cursor)!==v.next_cursor||
    v.next_cursor!==last||v.members.length!==25))return false;
 if(org.status==="pending"&&
  (v.members.length!==1||v.next_cursor!==null||
   (v.members[0] as Record<string,unknown>).account_address!==account||
   (v.members[0] as Record<string,unknown>).role!=="owner"))return false;
 return true;
}

export class OrganizationTeamReadError extends Error{
 readonly kind:"session"|"denied"|"unavailable";
 constructor(kind:"session"|"denied"|"unavailable",message:string){
  super(message);this.name="OrganizationTeamReadError";this.kind=kind;
 }
}

export async function loadOrganizationTeam(
 organizationId:string,address:string,after?:string,signal?:AbortSignal
):Promise<OrganizationTeam>{
 if(!uuid.test(organizationId)||!canonicalStellarAccountAddress(address)||
  after!==undefined&&!canonicalStellarAccountAddress(after))
  throw new TypeError("Invalid organization or account.");
 const suffix=after?"?after="+encodeURIComponent(after):"";
 const response=await fetch("/api/account/organizations/"+organizationId+"/team"+suffix,{
  method:"GET",cache:"no-store",credentials:"same-origin",
  headers:{accept:"application/json"},signal
 });
 if(!response.ok){
  if(response.status===401)throw new OrganizationTeamReadError("session","Session expired. Please sign in again.");
  if(response.status===403||response.status===404)
   throw new OrganizationTeamReadError("denied","You do not have access to that organization's team.");
  throw new OrganizationTeamReadError("unavailable","The team records are temporarily unavailable.");
 }
 const result:unknown=await response.json();
 if(!validOrganizationTeam(result,organizationId,address))
  throw Error("The returned team records could not be verified.");
 if(after&&result.members.some(member=>member.account_address<=after))
  throw Error("The returned team page overlaps existing records.");
 return result;
}

/** A team change an owner or admin can make (backend f332d8f). */
export type TeamChange=
 |{action:"change_role";account_address:string;role:OrganizationRole}
 |{action:"remove";account_address:string};
export type TeamChangeResult={
 organization_id:string;account_address:string;action:"role_changed"|"removed";
 from_role:OrganizationRole;role:OrganizationRole|null;event_id:string
};
export const ASSIGNABLE_ROLES:readonly OrganizationRole[]=["owner","admin","operator","approver","viewer"];
/** Mirrors the backend rule: owners change anyone else; admins only operators, approvers and viewers, never to admin or owner. */
export function mayChange(actor:OrganizationRole,target:OrganizationRole,next?:OrganizationRole):boolean{
 const limited=(r:OrganizationRole)=>r==="operator"||r==="approver"||r==="viewer";
 if(actor==="owner")return true;
 if(actor==="admin")return limited(target)&&(next===undefined||limited(next));
 return false;
}
export function validTeamChange(value:unknown):value is TeamChange{
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const v=value as Record<string,unknown>;
 const addr=typeof v.account_address==="string"&&canonicalStellarAccountAddress(v.account_address)===v.account_address;
 if(v.action==="change_role")return keys(v,["action","account_address","role"])&&addr&&roles.has(String(v.role));
 if(v.action==="remove")return keys(v,["action","account_address"])&&addr;
 return false;
}
export function validTeamChangeResult(value:unknown,organizationId:string):value is TeamChangeResult{
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const v=value as Record<string,unknown>;
 return v.organization_id===organizationId&&typeof v.account_address==="string"&&
  canonicalStellarAccountAddress(v.account_address)===v.account_address&&
  (v.action==="role_changed"&&roles.has(String(v.role))||v.action==="removed"&&v.role===null)&&
  roles.has(String(v.from_role))&&typeof v.event_id==="string"&&uuid.test(v.event_id);
}
export async function changeTeam(organizationId:string,change:TeamChange):Promise<TeamChangeResult>{
 if(!uuid.test(organizationId)||!validTeamChange(change))throw new TypeError("Invalid team change.");
 const response=await fetch("/api/account/organizations/"+organizationId+"/team",{
  method:"POST",cache:"no-store",credentials:"same-origin",
  headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify(change)
 });
 if(!response.ok)throw Error(
  response.status===403?"Your role can't make this change.":
  response.status===404?"This business or member is no longer available to you.":
  response.status===409?"That member's role already changed, or they left. Refresh the team.":
  response.status===401?"Your session expired. Sign in again.":
  "The change couldn't be saved. Nothing was changed; try again.");
 const data:unknown=await response.json();
 if(!validTeamChangeResult(data,organizationId))throw Error("The change couldn't be verified. Refresh the team.");
 return data;
}
