"use client";

import {useCallback,useEffect,useRef,useState} from "react";
import {ArrowRight,CheckCircle2,Clock3,Globe2,LockKeyhole,RefreshCw,ShieldCheck} from "lucide-react";
import {WalletConnect} from "@/components/wallet-connect";
import {PaymentInstructions} from "@/components/payment-instructions";
import {SettlementLifecyclePanel} from "@/components/settlement-lifecycle-panel";
import {CustomerDraftVault} from "@/components/customer-draft-vault";
import {validCustomerDraft,type CustomerDraft} from "@/lib/private-draft-vault";
import {parseStellarAddress} from "@/lib/stellar-address";
import {preparePrivateTransfer} from "@/lib/private-transfer";
import {createPrivateReviewReceipt,verifyPrivateReviewReceipt,type PrivateReviewReceipt} from "@/lib/private-review-commitment";
import {currentRecipientContract,validRecipientPresence,type RecipientPresence} from "@/lib/recipient-presence";
import {currentClassicRecipient,validClassicRecipientPresence,type ClassicRecipientPresence} from "@/lib/classic-recipient-presence";
import {validPublicWalletStatus,type PublicWalletStatus} from "@/lib/public-wallet-status";
import {loadCustomerCorridors,loadVerifiedCustomerCorridor,sameCustomerCorridor,type CustomerCorridor} from "@/lib/customer-corridors";
import {loadCustomerCorridorPreflight} from "@/lib/corridor-preflight";
import {describePrivacyRailForCustomer} from "@/lib/privacy-rails";
import {listAccountBeneficiaries,removeAccountBeneficiary,saveAccountBeneficiary,validBeneficiaryLabel,type AccountBeneficiary} from "@/lib/account-beneficiaries";

type Flow="send"|"business";
type FetchState="loading"|"ready"|"error";
const countryNames=new Intl.DisplayNames(["en"],{type:"region"});
const country=(code:string)=>countryNames.of(code)??code;
const amountValid=(value:string)=>/^(?:0|[1-9][0-9]{0,11})(?:\.[0-9]{1,7})?$/.test(value)&&Number(value)>0;
function labelForCorridor(item:CustomerCorridor){
 return country(item.origin_country)+" → "+country(item.destination_country)+" · "+item.asset_code;
}
async function inspectRecipient(address:string):Promise<RecipientPresence|ClassicRecipientPresence>{
 const parsed=parseStellarAddress(address);
 if(!parsed)throw new Error("Recipient information is unavailable. Please try again.");
 const contract=parsed.kind==="contract"||parsed.kind==="muxed-contract";
 const response=await fetch((contract?"/api/public/recipient/":"/api/public/classic-recipient/")+parsed.address,
  {method:"GET",cache:"no-store",credentials:"omit",signal:AbortSignal.timeout(9500)});
 if(!response.ok)throw new Error("Recipient information is unavailable. Please try again.");
 const result:unknown=await response.json();
 if(contract){
  if(!validRecipientPresence(result,parsed.address))throw new Error("The recipient record could not be verified.");
  return result;
 }
 if(!validClassicRecipientPresence(result,parsed.address))throw new Error("The recipient record could not be verified.");
 return result;
}
export function CustomerPaymentWorkspace({flow,identityAddress}:{flow:Flow;identityAddress?:string}){
 const business=flow==="business";
 const [network,setNetwork]=useState<PublicWalletStatus|null>(null);
 const [networkState,setNetworkState]=useState<FetchState>("loading");
 const [networkRevision,setNetworkRevision]=useState(0);
 const [corridors,setCorridors]=useState<CustomerCorridor[]>([]);
 const [corridorState,setCorridorState]=useState<FetchState>("loading");
 const [corridorCursor,setCorridorCursor]=useState<string|null>(null);
 const [moreLoading,setMoreLoading]=useState(false);
 const [moreError,setMoreError]=useState(false);
 const catalogGeneration=useRef(0);
 const linkedRouteId=useRef<string|null>(null);
 const [corridorRevision,setCorridorRevision]=useState(0);
 const [corridorId,setCorridorId]=useState("");
 const [connected,setConnected]=useState<string|null>(identityAddress??null);
 const [recipient,setRecipient]=useState("");
 const [amount,setAmount]=useState("");
 const [reference,setReference]=useState("");
 const [recipientEvidence,setRecipientEvidence]=useState<RecipientPresence|ClassicRecipientPresence|null>(null);
 const [recipientName,setRecipientName]=useState("");
 const [recipientConfirmed,setRecipientConfirmed]=useState(false);
 const [,setFreshnessTick]=useState(0);
 const [recipientPending,setRecipientPending]=useState(false);
 const [recipientError,setRecipientError]=useState<string|null>(null);
 const [reviewed,setReviewed]=useState(false);
 const [reviewPending,setReviewPending]=useState(false);
 const [reviewError,setReviewError]=useState<string|null>(null);
 const [privateReceipt,setPrivateReceipt]=useState<PrivateReviewReceipt|null>(null);
 const [receiptMessage,setReceiptMessage]=useState("");
 const [savedBeneficiaries,setSavedBeneficiaries]=useState<AccountBeneficiary[]>([]);
 const [beneficiaryState,setBeneficiaryState]=useState<"loading"|"ready"|"unavailable">("loading");
 const [beneficiaryBusy,setBeneficiaryBusy]=useState(false);
 const [beneficiaryNotice,setBeneficiaryNotice]=useState("");
 useEffect(()=>{
  if(!identityAddress){setSavedBeneficiaries([]);setBeneficiaryState("unavailable");return;}
  const ctl=new AbortController();
  void listAccountBeneficiaries(identityAddress,ctl.signal)
   .then(dir=>{if(!ctl.signal.aborted){setSavedBeneficiaries(dir.items);setBeneficiaryState("ready");}})
   .catch(()=>{if(!ctl.signal.aborted){setSavedBeneficiaries([]);setBeneficiaryState("unavailable");}});
  return ()=>ctl.abort();
 },[identityAddress]);
 const reviewGeneration=useRef(0);
 const invalidateReview=useCallback(()=>{
  reviewGeneration.current++;
  setReviewPending(false);setReviewError(null);setReviewed(false);
  setPrivateReceipt(null);setReceiptMessage("");
 },[]);
 useEffect(()=>{
  const timer=setInterval(()=>setFreshnessTick(v=>v+1),15000);
  return ()=>clearInterval(timer);
 },[]);
 const recipientRequest=useRef(0);
 const onWalletChange=useCallback((value:string|null)=>{
  setConnected(value);setRecipientConfirmed(false);invalidateReview();
 },[invalidateReview]);
 useEffect(()=>{
  const ctl=new AbortController();setNetwork(null);setNetworkState("loading");invalidateReview();
  void (async()=>{
   try{
    const response=await fetch("/api/public/status",{method:"GET",cache:"no-store",credentials:"omit",signal:ctl.signal});
    if(!response.ok)throw Error("STATUS_UNAVAILABLE");
    const value:unknown=await response.json();
    if(!validPublicWalletStatus(value))throw Error("INVALID_NETWORK");
    if(!ctl.signal.aborted){setNetwork(value);setNetworkState("ready");}
   }catch{if(!ctl.signal.aborted)setNetworkState("error");}
  })();
  return ()=>ctl.abort();
 },[networkRevision,invalidateReview]);
 useEffect(()=>{
  const ctl=new AbortController();const generation=++catalogGeneration.current;
  setCorridorState("loading");setCorridors([]);setCorridorCursor(null);
  setMoreError(false);setMoreLoading(false);setCorridorId("");invalidateReview();
  void (async()=>{
   try{
    const page=await loadCustomerCorridors(ctl.signal);
    const url=new URL(window.location.href);
    const selected=url.searchParams.getAll("corridor");
    const requested=url.searchParams.size===1&&selected.length===1&&
     /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(selected[0]??"")
      ?selected[0]?.toLowerCase():null;
    let linked=requested?page.items.find(item=>item.id.toLowerCase()===requested):null;
    if(requested&&!linked){
     try{linked=await loadVerifiedCustomerCorridor(requested,ctl.signal);}
     catch{linked=null;}
    }
    if(!ctl.signal.aborted&&generation===catalogGeneration.current){
     linkedRouteId.current=linked&&!page.items.some(item=>item.id===linked.id)?linked.id:null;
     setCorridors(linked&&linkedRouteId.current?[linked,...page.items]:page.items);
     setCorridorId(linked?.id??"");
     setCorridorCursor(page.next_cursor);setCorridorState("ready");
    }
   }catch{if(!ctl.signal.aborted&&generation===catalogGeneration.current)setCorridorState("error");}
  })();
  return ()=>ctl.abort();
 },[corridorRevision,invalidateReview]);
 const loadMoreRoutes=async()=>{
  const after=corridorCursor;
  if(!after||moreLoading)return;
  const generation=catalogGeneration.current;
  setMoreLoading(true);setMoreError(false);
  try{
   const page=await loadCustomerCorridors(AbortSignal.timeout(9500),after);
   if(generation!==catalogGeneration.current)return;
   if(page.items.some(item=>corridors.some(existing=>existing.id===item.id&&
      (item.id!==linkedRouteId.current||!sameCustomerCorridor(item,existing)))))
    throw Error("Duplicated or changed corridor records.");
   const additions=page.items.filter(item=>!corridors.some(existing=>existing.id===item.id));
   if(page.items.some(item=>item.id===linkedRouteId.current))linkedRouteId.current=null;
   setCorridors(current=>[...current,...additions]);
   setCorridorCursor(page.next_cursor);
  }catch{if(generation===catalogGeneration.current)setMoreError(true);}
  finally{if(generation===catalogGeneration.current)setMoreLoading(false);}
 };
 const corridor=corridors.find(row=>row.id===corridorId)??null;
 const networkFresh=!!network&&validPublicWalletStatus(network);
 const parsedRecipient=parseStellarAddress(recipient.trim());
 const recipientAddress=parsedRecipient?.address??recipient.trim();
 const contractRecipient=parsedRecipient?.kind==="contract"||parsedRecipient?.kind==="muxed-contract";
 const recipientPresent=parsedRecipient?(contractRecipient?
  currentRecipientContract(recipientEvidence,recipientAddress):
  currentClassicRecipient(recipientEvidence,recipientAddress)):false;
 const rail=corridor?.privacy_rail??(business?"confidential-token":"private-payments");
 const prepared=preparePrivateTransfer({
  sender:connected,recipient:recipientAddress,amount,rail,backendTestnetFresh:networkFresh
 });
 const formComplete=!!corridor&&!!connected&&!!parsedRecipient&&amountValid(amount)&&
  prepared.validLocalDraft&&recipientPresent&&recipientConfirmed&&
  (!business||/^[A-Za-z0-9_-]{3,64}$/.test(reference.trim()));
 const canReview=formComplete&&networkFresh&&corridorState==="ready";
 const vaultDraft:CustomerDraft|null=corridor&&parsedRecipient&&amountValid(amount)?{
  kind:business?"business":"personal",corridor_id:corridor.id,recipient:parsedRecipient.address,amount,
  reference:business?reference.trim():""
 }:null;
 const persistableDraft=vaultDraft&&validCustomerDraft(vaultDraft)?vaultDraft:null;
 const restoreDraft=async(draft:CustomerDraft)=>{
  if(draft.kind!==(business?"business":"personal"))throw Error("This draft belongs to the other payment workspace.");
  // Recovery cannot reinstate the original recipient check, live route review
  // or customer consent. Re-fetch missing operator route and invalidate all.
  if(!corridors.some(row=>row.id===draft.corridor_id)){
   const verified=await loadVerifiedCustomerCorridor(draft.corridor_id,AbortSignal.timeout(9000));
   setCorridors(rows=>[verified,...rows]);
  }
  recipientRequest.current++;invalidateReview();
  setCorridorId(draft.corridor_id);setRecipient(draft.recipient);setAmount(draft.amount);
  setReference(draft.reference);setRecipientName("");setRecipientEvidence(null);
  setRecipientConfirmed(false);setRecipientPending(false);setRecipientError(null);
 };
 const recipientKind=parsedRecipient?.kind??"unknown";
 const review=async()=>{
  if(!canReview||!networkFresh||!corridor||!parsedRecipient){invalidateReview();return;}
  const generation=++reviewGeneration.current;
  const selected=corridor;
  setReviewed(false);setPrivateReceipt(null);setReceiptMessage("");setReviewError(null);setReviewPending(true);
  try{
   // Fetch new server-side operator configuration and RPC-derived network
   // status; only the public corridor ID goes to StealthBridge's backend.
   // The amount, recipient and business reference remain browser-local.
   const [current,preflight,statusResponse,recipientStatus]=await Promise.all([
    loadVerifiedCustomerCorridor(selected.id,AbortSignal.timeout(9000)),
    loadCustomerCorridorPreflight(selected.id,AbortSignal.timeout(9000)),
    fetch("/api/public/status",{method:"GET",credentials:"omit",cache:"no-store",
     signal:AbortSignal.timeout(9000)}),
    inspectRecipient(parsedRecipient.address)
   ]);
   const freshRecipient=contractRecipient?
    currentRecipientContract(recipientStatus,parsedRecipient.address):
    currentClassicRecipient(recipientStatus,parsedRecipient.address);
   if(!freshRecipient)throw Error("Your recipient could not be reconfirmed. Check the address and try again.");
   if(!statusResponse.ok)throw Error("The Testnet network observation is unavailable.");
   const observed:unknown=await statusResponse.json();
   if(!validPublicWalletStatus(observed))
    throw Error("A fresh, valid Testnet observation is required before review.");
   if(!sameCustomerCorridor(selected,current))
    throw Error("This payment route changed. Refresh the corridor directory and review the new details.");
   if(!sameCustomerCorridor(current,preflight.corridor))
    throw Error("The route changed between live checks. Refresh and try again.");
   if(!preflight.network_fresh||preflight.ledger_sequence===null||
      Math.abs(preflight.ledger_sequence-observed.ledger_sequence)>2)
    throw Error("Testnet ledger observations are inconsistent. Refresh the network before reviewing.");
   // A fresh 256-bit secret salt binds all locally reviewed details without
   // publishing the amount, payee, internal reference or salt to an API.
   const evidence=await createPrivateReviewReceipt({
    corridorId:selected.id,originCountry:selected.origin_country,destinationCountry:selected.destination_country,
    assetCode:selected.asset_code,assetIssuer:selected.asset_issuer,privacyRail:selected.privacy_rail,
    sender:connected!,recipient:parsedRecipient.address,amount,reference:business?reference.trim():""
   });
   if(generation!==reviewGeneration.current)return;
   setPrivateReceipt(evidence);
   setNetwork(observed);
   setRecipientEvidence(recipientStatus);
   setReviewed(true);
  }catch(error){
   if(generation===reviewGeneration.current){
    setReviewError(error instanceof Error?error.message:"Unable to refresh this route.");
   }
  }finally{
   if(generation===reviewGeneration.current)setReviewPending(false);
  }
 };
 const checkRecipient=async()=>{
  if(!parsedRecipient)return;
  const address=parsedRecipient.address;
  const request=++recipientRequest.current;
  setRecipientPending(true);setRecipientError(null);setRecipientEvidence(null);invalidateReview();
  try{
   const observation=await inspectRecipient(address);
   if(request===recipientRequest.current)setRecipientEvidence(observation);
  }catch(error){
   if(request===recipientRequest.current)
    setRecipientError(error instanceof Error?error.message:"Contract inspection unavailable.");
  }finally{if(request===recipientRequest.current)setRecipientPending(false);}
 };
 const clearRecipient=(value:string)=>{
  recipientRequest.current++;setRecipient(value);setRecipientEvidence(null);
  setRecipientName("");setRecipientConfirmed(false);
  setRecipientError(null);setRecipientPending(false);invalidateReview();
 };
 const changeCorridor=(value:string)=>{
  setCorridorId(value);invalidateReview();setAmount("");setRecipientConfirmed(false);
  // A corridor is specific to an asset and privacy rail. Old recipient checks
  // are not carried into a new payment intent.
  recipientRequest.current++;setRecipientEvidence(null);setRecipientPending(false);setRecipientError(null);
 };
 const disclosure=corridor?describePrivacyRailForCustomer(corridor.privacy_rail):null;
 const Wrapper=identityAddress?"div":"main";
 return <Wrapper className="sb-pay" id={identityAddress?undefined:"main-content"}>
  <div className="sb-pay-grid">
   <div className="sb-pay-main">
    <section className="sb-card" aria-labelledby="new-payment-heading">
     <div className="sb-card-intro">
      <h2 id="new-payment-heading">{business?"New business payment":"New transfer"}</h2>
      <p>Plan and review. Nothing is sent, charged or signed.</p>
     </div>

     <div className="sb-step"><span>1</span><strong>Where is the money going?</strong></div>
     <div className="sb-form-stack">
      <label className="sb-field" htmlFor="payment-corridor"><span>Payment route</span>
       <select className="sb-input" id="payment-corridor" value={corridorId}
        onChange={event=>changeCorridor(event.target.value)} disabled={corridorState!=="ready"||corridors.length===0}>
        <option value="">{corridorState==="loading"?"Loading available routes…":corridorState==="error"?"Routes currently unavailable":"Choose an available route"}</option>
        {corridors.map(item=><option key={item.id} value={item.id}>{labelForCorridor(item)}</option>)}
       </select>
      </label>
      {corridorState==="ready"&&corridors.length===0?<div className="sb-alert" role="status"><Clock3 size={16} aria-hidden/>
       <span><strong>No payment corridors are available yet.</strong> No funding or transfer can take place.</span></div>:null}
      {corridorState==="error"?<div className="sb-alert" data-tone="danger" role="alert">
       <span><strong>We couldn&apos;t load payment routes.</strong> No destinations or prices have been guessed.</span>
       <button type="button" className="sb-link" onClick={()=>setCorridorRevision(n=>n+1)}>Retry</button></div>:null}
      {corridorCursor?<div className="sb-inline-actions" style={{marginTop:0}}>
       <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={moreLoading} onClick={()=>void loadMoreRoutes()}>{moreLoading?"Loading routes…":"Load more routes"}</button>
       {moreError?<span role="alert" className="sb-field-error">More routes could not be loaded. Retry to continue.</span>:null}
      </div>:null}
      {corridor&&disclosure?<div className="sb-route" role="status">
       <div className="sb-route-line">
        <span><small>From</small><strong>{country(corridor.origin_country)}</strong></span>
        <ArrowRight size={16} aria-hidden/>
        <span><small>To</small><strong>{country(corridor.destination_country)}</strong></span>
        <span><small>Asset</small><strong>{corridor.asset_code}</strong></span>
       </div>
       <div className="sb-route-privacy">
        <ShieldCheck size={15} aria-hidden/>
        <span><strong>{disclosure.title}</strong> <span className="sb-badge" data-tone="warning">Research only · not available</span>
         <span className="sb-subtle" style={{display:"block",marginTop:4}}>{disclosure.whatRemainsPublic}</span></span>
       </div>
      </div>:null}
     </div>

     <div className="sb-step"><span>2</span><strong>{business?"Who are you paying?":"Who will receive it?"}</strong></div>
     <div className="sb-form-stack">
      {identityAddress&&beneficiaryState==="ready"&&savedBeneficiaries.length>0?<div aria-label={business?"Saved business beneficiaries":"Saved account recipients"}>
       <span className="sb-field-hint">Saved {business?"beneficiaries":"recipients"} (unverified)</span>
       <div className="sb-chips">
        {savedBeneficiaries.map(entry=><span key={entry.id} className="sb-chip">
         <button type="button" onClick={()=>{clearRecipient(entry.recipient_address);setRecipientName(entry.label);}}>
          <strong>{entry.label}</strong> <small className="sb-mono">{entry.recipient_address.slice(0,4)}…{entry.recipient_address.slice(-4)}</small>
         </button>
         <button type="button" className="sb-chip-x" disabled={beneficiaryBusy} aria-label={`Remove saved recipient ${entry.label}`}
          onClick={async()=>{
           if(beneficiaryBusy)return;
           setBeneficiaryBusy(true);setBeneficiaryNotice("");
           try{
            const dir=await removeAccountBeneficiary(identityAddress,entry.id);
            setSavedBeneficiaries(dir.items);
           }catch(e){setBeneficiaryNotice(e instanceof Error?e.message:"Could not remove recipient.");}
           finally{setBeneficiaryBusy(false);}
          }}>×</button>
        </span>)}
       </div>
      </div>:null}
      {beneficiaryNotice?<p role="alert" className="sb-field-error" style={{margin:0}}>{beneficiaryNotice}</p>:null}
      <label className="sb-field" htmlFor="payment-recipient"><span>Recipient Stellar wallet address</span>
       <input className="sb-input sb-mono" id="payment-recipient" value={recipient} autoComplete="off" spellCheck={false}
        placeholder="G…, M…, C… or W… address" maxLength={69} onChange={event=>clearRecipient(event.target.value)}/>
       {recipient&&recipientKind==="unknown"?<span className="sb-field-error" role="status">Enter a valid Stellar G-, M-, C- or W-address.</span>:null}
       {parsedRecipient?<span className="sb-field-hint" role="status">{
        parsedRecipient.kind==="classic"?"Classic Stellar account (G…)":
        parsedRecipient.kind==="muxed-classic"?`Muxed classic account (M…) · underlying G-account ${parsedRecipient.baseAddress.slice(0,8)}… (mux ID #${parsedRecipient.muxedId} routing is unverified)`:
        parsedRecipient.kind==="muxed-contract"?`CAP-84 muxed contract (W…) · underlying contract ${parsedRecipient.baseAddress.slice(0,8)}… (mux ID #${parsedRecipient.muxedId} routing and contract permissions are unverified)`:
        "Soroban contract account (C…) · public instance check only"
       }</span>:null}
      </label>
      <label className="sb-field" htmlFor="payment-recipient-name"><span>Recipient nickname (optional)</span>
       <input className="sb-input" id="payment-recipient-name" value={recipientName}
        placeholder={business?"e.g. Your supplier":"e.g. Family member"} autoComplete="off" maxLength={48}
        onChange={e=>{setRecipientName(e.target.value);setRecipientConfirmed(false);invalidateReview();}}/>
       <span className="sb-field-hint">Only you see this label.</span>
      </label>
      {parsedRecipient?<div className="sb-inline-actions" style={{marginTop:0}}>
       <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={recipientPending} onClick={()=>void checkRecipient()}>
        {recipientPending?"Checking recipient…":"Check recipient account"}
       </button>
       {identityAddress&&beneficiaryState==="ready"?<button type="button" className="sb-btn sb-btn-ghost sb-btn-sm"
        disabled={beneficiaryBusy||!validBeneficiaryLabel(recipientName.trim())}
        onClick={async()=>{
         const clean=recipientName.trim();
         if(!validBeneficiaryLabel(clean)||beneficiaryBusy)return;
         setBeneficiaryBusy(true);setBeneficiaryNotice("");
         try{
          const dir=await saveAccountBeneficiary(identityAddress,{
           id:crypto.randomUUID(),recipient_address:parsedRecipient.address,
           label:clean,flow:business?"business":"personal"
          });
          setSavedBeneficiaries(dir.items);
          setBeneficiaryNotice("Recipient saved to your account.");
         }catch(e){setBeneficiaryNotice(e instanceof Error?e.message:"Could not save recipient.");}
         finally{setBeneficiaryBusy(false);}
        }}>{beneficiaryBusy?"Saving…":"Save to account"}</button>:null}
      </div>:null}
      {parsedRecipient&&recipientEvidence?<p role="status" className="sb-alert" data-tone={recipientPresent?"success":"warning"} style={{margin:0}}>{recipientPresent?
       (parsedRecipient.kind==="muxed-contract"?"Underlying contract address found on Testnet. Mux ID routing, ownership and asset support are unverified.":
        parsedRecipient.kind==="contract"?"Contract address found on Testnet. Ownership and asset support are unverified.":
        parsedRecipient.kind==="muxed-classic"?"Underlying classic Stellar account found on Testnet. Mux ID routing, ownership and asset support are unverified.":
        "Stellar account found on Testnet. Ownership and asset support are unverified."):
       "Account not found or the check has expired. Check again before review."}</p>:null}
      {parsedRecipient&&recipientError?<p role="alert" className="sb-alert" data-tone="danger" style={{margin:0}}>{recipientError}</p>:null}
      {parsedRecipient?<div className="sb-confirm">
       <details className="sb-inline-details"><summary>Review complete recipient address</summary><code className="sb-mono sb-break">{parsedRecipient.address}</code></details>
       <label className="sb-check"><input type="checkbox" checked={recipientConfirmed}
        onChange={event=>{setRecipientConfirmed(event.target.checked);invalidateReview();}}/>
        <span>I have checked this full address with my recipient. A public account check does not verify their identity.</span></label>
      </div>:null}
     </div>

     <div className="sb-step"><span>3</span><strong>{business?"Payment details":"Amount to send"}</strong></div>
     <div className="sb-form-stack">
      <div className="sb-amount-row">
       <label className="sb-field" htmlFor="payment-amount"><span>Amount</span>
        <input className="sb-input sb-num" id="payment-amount" inputMode="decimal" value={amount}
         placeholder="0.00" maxLength={24} onChange={event=>{setAmount(event.target.value);invalidateReview();}}/></label>
       <label className="sb-field" htmlFor="payment-asset"><span>Asset</span>
        <input className="sb-input" id="payment-asset" readOnly value={corridor?.asset_code??"Not selected"} aria-describedby="asset-detail"/></label>
      </div>
      <span id="asset-detail" className="sb-field-hint">From the route configuration. No exchange rate or fee is quoted.</span>
      {business?<label className="sb-field" htmlFor="payment-reference"><span>Internal payment reference</span>
       <input className="sb-input" id="payment-reference" autoComplete="off" maxLength={64}
        value={reference} onChange={event=>{setReference(event.target.value);invalidateReview();}} placeholder="Invoice_2026_001"/>
       <span className="sb-field-hint">3–64 letters, numbers, underscores or hyphens. Kept in this tab only.</span>
      </label>:null}
      <div className="sb-form-actions">
       <button type="button" className="sb-btn sb-btn-primary" disabled={!canReview||reviewPending} onClick={()=>void review()}>
        {reviewPending?"Rechecking route and network…":"Review payment details"} <ArrowRight size={15} aria-hidden/>
       </button>
       <span className="sb-subtle sb-iconline"><LockKeyhole size={13} aria-hidden/> No funds will move</span>
      </div>
      {reviewError?<p role="alert" className="sb-alert" data-tone="danger" style={{margin:0}}>{reviewError}</p>:null}
      {reviewed&&canReview&&!reviewPending?<div className="sb-review" role="status">
       <div className="sb-review-head"><CheckCircle2 size={18} aria-hidden/><strong>Reviewed · payment not submitted</strong></div>
       <p>{amount} {corridor!.asset_code} · {labelForCorridor(corridor!)}. Route and Testnet network were rechecked just now.</p>
       <p className="sb-subtle">Transfer execution is not yet available. Liquidity, recipient asset support, privacy, exchange rates and fees remain unverified. Nothing has been signed, charged or stored.</p>
       {privateReceipt?<div className="sb-fingerprint">
        <strong>Private local review fingerprint</strong>
        <p className="sb-subtle">A randomized SHA-256 fingerprint of this exact draft. Only the fingerprint is safe to share. Not encryption, a ZK proof or a receipt.</p>
        <code className="sb-mono sb-break payment-fingerprint-value">{privateReceipt.commitment}</code>
        <span className="sb-inline-actions">
         <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={async()=>{
          try{await navigator.clipboard.writeText(privateReceipt.commitment);setReceiptMessage("Fingerprint copied without payment details.");}
          catch{setReceiptMessage("Copy unavailable. Select the fingerprint above to copy it manually.");}
         }}>Copy fingerprint</button>
         <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={async()=>{
          const valid=await verifyPrivateReviewReceipt({corridorId:corridor!.id,
           originCountry:corridor!.origin_country,destinationCountry:corridor!.destination_country,
           assetCode:corridor!.asset_code,assetIssuer:corridor!.asset_issuer,privacyRail:corridor!.privacy_rail,
           sender:connected!,recipient:recipientAddress,amount,reference:business?reference.trim():""},privateReceipt);
          setReceiptMessage(valid?"Local draft integrity verified. No payment authorization was performed.":"Review integrity failed. Recheck the draft.");
         }}>Verify locally</button>
        </span>
        {receiptMessage?<p role="status" className="sb-subtle">{receiptMessage}</p>:null}
       </div>:null}
      </div>:null}
     </div>
    </section>
    {identityAddress?<PaymentInstructions key={identityAddress} address={identityAddress} draft={reviewed&&canReview?persistableDraft:null} route={corridor}/>:null}
    {identityAddress?<CustomerDraftVault address={identityAddress} draft={persistableDraft} onRestore={restoreDraft}/>:null}
    {identityAddress?<details className="sb-card sb-diagnostics sb-legacy"><summary>Testnet settlement diagnostics</summary>
     <SettlementLifecyclePanel key={"sl-"+identityAddress} address={identityAddress} route={corridor} recipientAddress={parsedRecipient?.address??""} amount={amount}/>
    </details>:null}
   </div>

   <aside className="sb-pay-side" aria-label="Payment account and summary">
    <section className="sb-card" aria-labelledby="payment-summary-heading">
     <div className="sb-card-intro"><h2 id="payment-summary-heading">{business?"Settlement summary":"Transfer summary"}</h2></div>
     <dl className="sb-summary">
      <dt>Destination</dt><dd>{corridor?country(corridor.destination_country):"Not selected"}</dd>
      <dt>Send amount</dt><dd>{amountValid(amount)&&corridor?amount+" "+corridor.asset_code:"—"}</dd>
      <dt>Recipient</dt><dd>{parsedRecipient?recipientName.trim()||parsedRecipient.address.slice(0,8)+"…"+parsedRecipient.address.slice(-6):"Not entered"}</dd>
      <dt>Recipient check</dt><dd>{recipientPresent?"Found on Testnet":"Not confirmed"}</dd>
      <dt>Privacy option</dt><dd>{disclosure?disclosure.title:"Not selected"}</dd>
      <dt>On-chain visibility</dt><dd>{corridor?"Public on Stellar":"—"}</dd>
      <dt>FX rate</dt><dd>Unavailable</dd>
      <dt>Fees</dt><dd>Not quoted</dd>
      <dt>Recipient receives</dt><dd>Not quoted</dd>
     </dl>
     <button type="button" className="sb-btn sb-btn-primary sb-btn-block" disabled aria-disabled="true" style={{marginTop:16}}>
      {business?"Submit settlement":"Confirm and send"} <LockKeyhole size={15} aria-hidden/>
     </button>
     <p className="sb-subtle" style={{margin:"10px 0 0",fontSize:12.5}}>Payment services are not open on this route yet.</p>
    </section>
    <section className="sb-card sb-card-compact" aria-label="Account and network">
     {identityAddress?<div className="sb-iconline"><CheckCircle2 size={15} aria-hidden style={{color:"var(--sb-success)"}}/>
      <span><strong>Signed in securely</strong><span className="sb-subtle" style={{display:"block"}}>Your session can&apos;t authorize a transfer.</span>
       <details className="sb-inline-details"><summary>View my public wallet address</summary><code className="sb-mono sb-break">{identityAddress}</code></details></span>
     </div>:<WalletConnect compact expectedNetworkPassphrase={network?.passphrase}
      backendNetworkVerified={networkFresh} onWalletChange={onWalletChange}/>}
     <div className="sb-iconline sb-network-line">
      <Globe2 size={15} aria-hidden/>
      <span>{networkFresh?"Network check completed":networkState==="loading"?"Checking availability":"Network check unavailable"}
       <span className="sb-subtle" style={{display:"block"}}>Transfers are not enabled</span></span>
      <button type="button" className="sb-icon-btn" onClick={()=>{invalidateReview();setNetworkRevision(n=>n+1);}} aria-label="Refresh network status"><RefreshCw size={14} aria-hidden/></button>
     </div>
    </section>
   </aside>
  </div>
 </Wrapper>;
}
