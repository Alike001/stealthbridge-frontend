import type {Metadata} from "next";
import {requireWalletIdentity} from "@/lib/auth-server";
import {BusinessWorkspace} from "@/components/business/business-workspace";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Business workspace — StealthBridge",
 robots:{index:false,follow:false}};
export default async function AppBusiness(){
 const identity=await requireWalletIdentity();
 return <BusinessWorkspace address={identity.address}
  invitationsEnabled={process.env.STEALTHBRIDGE_TEAM_INVITES_ENABLED==="true"}/>;
}
