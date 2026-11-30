"use client";

import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import Link from "next/link";
import {ArrowRight,Clock3,Globe2,LockKeyhole,RefreshCw,ShieldCheck} from "lucide-react";
import {COUNTRIES,countryName} from "@/lib/customer-countries";
import {
 loadCustomerCorridors,validCustomerCorridorFilters,
 type CustomerCorridor,type CustomerCorridorFilters
} from "@/lib/customer-corridors";

type ResultState={
 status:"loading"|"ready"|"error";
 rows:CustomerCorridor[];
 next:string|null;
 paging:boolean;
 error:string|null;
 pageError:string|null;
 checkedAt:string|null;
};
const initial:ResultState={
 status:"loading",rows:[],next:null,paging:false,error:null,pageError:null,checkedAt:null
};
const countryCode=(value:string)=>value.trim().toUpperCase();
const privacyText=(rail:CustomerCorridor["privacy_rail"])=>
 rail==="private-payments"?"Payment relationship protection under review":"Amount protection under review";
const formattedTime=()=>new Date().toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"});
function urlFilters():CustomerCorridorFilters|null{
 const params=new URLSearchParams(window.location.search);
 const keys=["origin_country","destination_country","privacy_rail"];
 if([...params.keys()].some(key=>!keys.includes(key)||params.getAll(key).length!==1))return null;
 const filter=Object.fromEntries(keys.filter(key=>params.has(key)).map(key=>[key,params.get(key)]));
 return validCustomerCorridorFilters(filter)?filter:null;
}
export function CustomerRouteExplorer(){
 const [intent,setIntent]=useState<"personal"|"business">("personal");
 const [origin,setOrigin]=useState("");
 const [destination,setDestination]=useState("");
 const [rail,setRail]=useState("");
 const [filters,setFilters]=useState<CustomerCorridorFilters>({});
 const [hydrated,setHydrated]=useState(false);
 const [revision,setRevision]=useState(0);
 const [validation,setValidation]=useState<string|null>(null);
 const [state,setState]=useState<ResultState>(initial);
 const pageRequest=useRef<AbortController|null>(null);
 useEffect(()=>{
  const parsed=urlFilters();
  if(parsed){
   setOrigin(parsed.origin_country??"");
   setDestination(parsed.destination_country??"");
   setRail(parsed.privacy_rail??"");
   setFilters(parsed);
  }else{
   setValidation("The link included unsupported filters. The full catalog is shown instead.");
  }
  setHydrated(true);
 },[]);
 useEffect(()=>{
  if(!hydrated)return;
  pageRequest.current?.abort();
  const controller=new AbortController();
  setState(initial);
  void loadCustomerCorridors(controller.signal,undefined,filters)
   .then(page=>{
    if(!controller.signal.aborted)setState({
     status:"ready",rows:page.items,next:page.next_cursor,paging:false,error:null,
     pageError:null,checkedAt:formattedTime()
    });
   })
   .catch(()=>{
    if(!controller.signal.aborted)setState({
     status:"error",rows:[],next:null,paging:false,error:"We couldn't reach the live corridor catalog.",
     pageError:null,checkedAt:null
    });
   });
  return ()=>{controller.abort();pageRequest.current?.abort();};
 },[filters,hydrated,revision]);
 const refresh=useCallback(()=>{
  pageRequest.current?.abort();
  setRevision(current=>current+1);
 },[]);
 const apply=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();
  const next:CustomerCorridorFilters={
   ...(origin.trim()?{origin_country:countryCode(origin)}:{}),
   ...(destination.trim()?{destination_country:countryCode(destination)}:{}),
   ...(rail?{privacy_rail:rail as CustomerCorridorFilters["privacy_rail"]}:{})
  };
  if(!validCustomerCorridorFilters(next)){
   setValidation("Choose valid sending and receiving countries.");
   return;
  }
  setValidation(null);
  setOrigin(next.origin_country??"");
  setDestination(next.destination_country??"");
  pageRequest.current?.abort();
  const params=new URLSearchParams();
  if(next.origin_country)params.set("origin_country",next.origin_country);
  if(next.destination_country)params.set("destination_country",next.destination_country);
  if(next.privacy_rail)params.set("privacy_rail",next.privacy_rail);
  const suffix=params.toString();
  window.history.replaceState(window.history.state,"",window.location.pathname+(suffix?"?"+suffix:""));
  setFilters(next);
  setRevision(current=>current+1);
 };
 const reset=()=>{
  setOrigin("");setDestination("");setRail("");
  setValidation(null);pageRequest.current?.abort();
  window.history.replaceState(window.history.state,"",window.location.pathname);
  setFilters({});
  setRevision(current=>current+1);
 };
 const nextPage=async()=>{
  if(!state.next||state.paging||state.status!=="ready")return;
  const cursor=state.next;
  pageRequest.current?.abort();
  const controller=new AbortController();
  pageRequest.current=controller;
  setState(previous=>({...previous,paging:true,pageError:null}));
  try{
   const page=await loadCustomerCorridors(controller.signal,cursor,filters);
   if(controller.signal.aborted)return;
   setState(previous=>{
    const existing=new Set(previous.rows.map(row=>row.id.toLowerCase()));
    // A backend pagination inconsistency must never silently duplicate a
    // route or lead users to believe all records were searched.
    if(page.items.some(item=>existing.has(item.id.toLowerCase()))||
      page.next_cursor===cursor||page.items.length===0&&page.next_cursor!==null)
     return {...previous,paging:false,next:null,
      pageError:"The catalog changed while browsing. Refresh to verify the results."};
    return {...previous,rows:[...previous.rows,...page.items],next:page.next_cursor,
     paging:false,pageError:null,checkedAt:formattedTime()};
   });
  }catch{
   if(!controller.signal.aborted)setState(previous=>({...previous,paging:false,
    pageError:"The next page couldn't be verified. Your earlier results are still visible."}));
  }
 };
 const narrowed=Boolean(filters.origin_country||filters.destination_country||filters.privacy_rail);
 const seg=(on:boolean)=>"flex-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors "+(on?"bg-sb-primary text-sb-on-primary":"text-sb-ink-2 hover:text-sb-ink");
 return <div className="grid gap-5">
  <div className="grid items-start gap-5 lg:grid-cols-[0.85fr_1.15fr]">
   <section className="sb-card" aria-labelledby="routes-filter-title">
    <div className="sb-card-intro"><h2 id="routes-filter-title">Where are you sending money?</h2>
     <p>We only show routes we can verify, never invented prices or availability.</p></div>
    <div className="flex rounded-full border border-sb-line bg-sb-bg p-1" role="group" aria-label="What are you planning?">
     <button type="button" className={seg(intent==="personal")} aria-pressed={intent==="personal"} onClick={()=>setIntent("personal")}>For myself</button>
     <button type="button" className={seg(intent==="business")} aria-pressed={intent==="business"} onClick={()=>setIntent("business")}>For my business</button>
    </div>
    <form onSubmit={apply} className="sb-form-stack" style={{marginTop:20}}>
     <label className="sb-field" htmlFor="route-origin"><span>Sending from</span>
      <select className="sb-input" id="route-origin" value={origin} onChange={e=>setOrigin(e.target.value)}>
       <option value="">Any sending country</option>
       {COUNTRIES.map(([code,name])=><option key={code} value={code}>{name}</option>)}
      </select></label>
     <label className="sb-field" htmlFor="route-destination"><span>Receiving in</span>
      <select className="sb-input" id="route-destination" value={destination} onChange={e=>setDestination(e.target.value)}>
       <option value="">Any receiving country</option>
       {COUNTRIES.map(([code,name])=><option key={code} value={code}>{name}</option>)}
      </select></label>
     {validation?<p role="alert" className="sb-field-error" style={{margin:0}}>{validation}</p>:null}
     <div className="sb-form-actions">
      <button type="submit" className="sb-btn sb-btn-primary">Check this route <ArrowRight size={15} aria-hidden/></button>
      <button type="button" className="sb-btn sb-btn-ghost" onClick={reset}>Clear</button>
     </div>
    </form>
    <p className="sb-signin-note"><ShieldCheck size={14} aria-hidden/> No account needed to explore. Nothing you choose here is saved.</p>
   </section>
   <section className="sb-card sb-card-flush" aria-labelledby="routes-results-title">
    <div className="sb-card-head">
     <div><h2 id="routes-results-title">Your route information</h2>
      <p className="sb-subtle" style={{margin:"2px 0 0"}}>A listed route is not yet an open payment service.</p></div>
     <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={state.status==="loading"||state.paging} onClick={refresh}>
      <RefreshCw size={14} aria-hidden/> Refresh</button>
    </div>
    <div className="sb-card-foot" role="status" aria-live="polite" style={{paddingTop:12,paddingBottom:12,borderBottom:"1px solid var(--sb-line)"}}>
     <span className="sb-subtle">{state.status==="loading"?"Checking the live catalog…":
      state.status==="error"?"Catalog unavailable":
      `${state.rows.length} configured route${state.rows.length===1?"":"s"} loaded`}</span>
     {state.checkedAt?<span className="sb-subtle">Last checked at {state.checkedAt}</span>:null}
    </div>
    {state.status==="loading"?<div className="sb-empty sb-empty-compact" role="status">
     <span className="sb-empty-icon"><Clock3 size={20} aria-hidden/></span><p>Checking current route configurations.</p>
    </div>:null}
    {state.status==="error"?<div className="sb-empty sb-empty-compact" role="alert">
     <span className="sb-empty-icon"><Globe2 size={20} aria-hidden/></span>
     <h3>We can&apos;t verify routes right now.</h3>
     <p>{state.error} We won&apos;t show made-up availability or rates.</p>
     <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" onClick={refresh}>Try again</button>
    </div>:null}
    {state.status==="ready"&&state.rows.length===0?<div className="sb-empty sb-empty-compact" role="status">
     <span className="sb-empty-icon"><Globe2 size={20} aria-hidden/></span>
     <h3>{narrowed?"We aren’t ready to offer this route yet.":"We’re preparing our first payment routes."}</h3>
     <p>{narrowed?"Try another sending or receiving country. We don't show routes that haven't been configured.":"As we verify partners and routes, they will appear here. We are not accepting transfers yet."}</p>
    </div>:null}
    {state.status==="ready"&&state.rows.length>0?<ul className="sb-list">
     {state.rows.map(row=><li className="sb-route-result" key={row.id}>
      <div className="sb-card-row" style={{alignItems:"center"}}>
       <h3 aria-label={row.origin_country+" to "+row.destination_country}>
        {countryName(row.origin_country)} <span aria-hidden className="sb-subtle">→</span> {countryName(row.destination_country)}</h3>
       <span className="sb-badge" data-tone="neutral">Transfers not open yet</span>
      </div>
      <p className="sb-subtle" style={{margin:0}}>Sending asset <strong style={{color:"var(--sb-ink)"}}>{row.asset_code}</strong> · {privacyText(row.privacy_rail)}</p>
      <p className="sb-subtle sb-iconline" style={{margin:0}}><Clock3 size={13} aria-hidden/> Pricing and transfers are not open on this route yet.</p>
      <Link className="sb-link" href={"/login?"+new URLSearchParams({
       next:(intent==="business"?"/app/business/payments":"/app/send")+"?corridor="+row.id
      }).toString()}>{intent==="business"?"Review for my business":"Review personal transfer"} <ArrowRight size={14} aria-hidden/></Link>
     </li>)}
    </ul>:null}
    {state.status==="ready"&&state.pageError?<p role="alert" className="sb-alert" data-tone="danger" style={{margin:16}}>{state.pageError}</p>:null}
    {state.status==="ready"&&state.next?<div className="sb-card-foot">
     <span className="sb-subtle">More matching routes are available.</span>
     <button type="button" className="sb-btn sb-btn-secondary sb-btn-sm" disabled={state.paging} onClick={()=>void nextPage()}>
      {state.paging?"Loading more…":"Load more routes"} <ArrowRight size={14} aria-hidden/></button>
    </div>:null}
    {state.status==="ready"&&state.rows.length>0&&!state.next&&!state.pageError?
     <div className="sb-card-foot"><span className="sb-subtle">That&apos;s every matching configured route.</span></div>:null}
   </section>
  </div>
  <aside className="sb-card sb-iconline" aria-label="Route availability and pricing" style={{gap:14}}>
   <LockKeyhole size={20} aria-hidden style={{color:"var(--sb-brand)"}}/><div className="grid gap-2">
    <h2 className="sb-section-title" style={{fontSize:16}}>What will my recipient actually receive?</h2>
    <p className="sb-muted" style={{margin:0}}>You should see the exact receiving amount, exchange rate, fees and delivery estimate before paying. We won&apos;t issue quotes or accept transfers until real providers can confirm them.</p>
    <div className="flex flex-wrap gap-4"><Link className="sb-link" href="/send">About personal transfers <ArrowRight size={14} aria-hidden/></Link>
     <Link className="sb-link" href="/business">For businesses <ArrowRight size={14} aria-hidden/></Link></div>
   </div>
  </aside>
 </div>;
}
