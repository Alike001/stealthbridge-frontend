import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {requireWalletIdentity} from "@/lib/auth-server";
import {BusinessPayments} from "@/components/business/business-payments";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Payment approvals — StealthBridge Business",robots:{index:false,follow:false}};
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export default async function BusinessPaymentApprovalsPage({params}:{params:Promise<{id:string}>}){
 const identity=await requireWalletIdentity();
 const {id}=await params;
 if(!uuid.test(id)||id==="00000000-0000-0000-0000-000000000000")notFound();
 return <BusinessPayments organizationId={id} address={identity.address}/>;
}
