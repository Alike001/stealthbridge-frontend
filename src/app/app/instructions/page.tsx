import type {Metadata} from "next";
import {requireWalletIdentity} from "@/lib/auth-server";
import {PaymentInstructions} from "@/components/payment-instructions";
import {PageHeader} from "@/components/app/page-header";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Payment instructions — StealthBridge"};
export default async function InstructionsPage(){
 const identity=await requireWalletIdentity();
 return <div className="sb-page">
  <PageHeader title="Saved instructions"/>
  <PaymentInstructions key={identity.address} address={identity.address}/>
 </div>;
}
