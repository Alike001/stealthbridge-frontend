import type {Metadata} from "next";
import {requireWalletIdentity} from "@/lib/auth-server";
import {CustomerProfileSettings} from "@/components/customer-profile-settings";
import {AccountAccessSecurity} from "@/components/account-access-security";
import {PageHeader} from "@/components/app/page-header";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Account settings — StealthBridge",robots:{index:false,follow:false}};
export default async function ProfileSettings(){
 const account=await requireWalletIdentity();
 return <div className="sb-page">
  <PageHeader title="Settings"/>
  <CustomerProfileSettings address={account.address}/>
  <AccountAccessSecurity key={account.address} address={account.address}/>
 </div>;
}
