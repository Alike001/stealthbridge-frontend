import type {Metadata} from "next";
import {requireWalletIdentity} from "@/lib/auth-server";
import {BusinessWorkspace} from "@/components/business/business-workspace";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Business workspace — StealthBridge",
 robots:{index:false,follow:false}};
export default async function AppBusiness({searchParams}:{searchParams:Promise<{workspace?:string}>}){
 const identity=await requireWalletIdentity();
 const {workspace}=await searchParams;
 return <BusinessWorkspace address={identity.address} invitationsEnabled initialOrganizationId={workspace}/>;
}
