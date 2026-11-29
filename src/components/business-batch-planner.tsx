"use client";

import {useEffect,useRef,useState} from "react";
import {FileSpreadsheet,LockKeyhole,RefreshCw,Trash2} from "lucide-react";
import {PageHeader} from "@/components/app/page-header";
import {
 parseBusinessBatchCsv,loadBusinessCorridorBatch,assessBusinessBatch,
 type BusinessBatchDraft,type CorridorBatch
} from "@/lib/business-batch";
import {loadBusinessCorridorBatchPreflight,matchingCorridorBatches,type CorridorBatchPreflight} from "@/lib/business-batch-preflight";

const HEADER="corridor_id,recipient,amount,reference";
type State="idle"|"loading"|"reviewed"|"unavailable";
export function BusinessBatchPlanner(){
 const [input,setInput]=useState(HEADER);
 const [draft,setDraft]=useState<BusinessBatchDraft|null>(null);
 const [coverage,setCoverage]=useState<CorridorBatch|null>(null);
 const [preflight,setPreflight]=useState<CorridorBatchPreflight|null>(null);
 const [state,setState]=useState<State>("idle");
 const [error,setError]=useState<string|null>(null);
 const controller=useRef<AbortController|null>(null);
 const revision=useRef(0);
 useEffect(()=>()=>{controller.current?.abort();revision.current++;},[]);
 const update=(value:string)=>{
  controller.current?.abort();revision.current++;
  setInput(value);setDraft(null);setCoverage(null);setPreflight(null);setState("idle");setError(null);
 };
 const importCsv=async(file:File|undefined)=>{
  if(!file)return;
  const ticket=++revision.current;
  controller.current?.abort();
  setDraft(null);setCoverage(null);setPreflight(null);setState("idle");setError(null);
  if(file.size===0||file.size>32768||!file.name.toLowerCase().endsWith(".csv")){
   setError("Choose a .csv file no larger than 32 KB. Nothing was imported.");return;
  }
  try{
   // Read in this tab only. File contents are never posted or stored.
   const text=await file.text();
   if(ticket!==revision.current)return;
   parseBusinessBatchCsv(text);
   update(text);
  }catch(error){
   if(ticket===revision.current)setError(error instanceof Error?
    error.message:"The selected file could not be read.");
  }
 };
 const review=async()=>{
  controller.current?.abort();
  const current=++revision.current;
  const ctl=new AbortController();controller.current=ctl;
  setDraft(null);setCoverage(null);setPreflight(null);setState("loading");setError(null);
  let parsed:BusinessBatchDraft;
  try{
   parsed=parseBusinessBatchCsv(input);
  }catch(e){
   setError(e instanceof Error?e.message:"The CSV cannot be reviewed.");
   setState("idle");return;
  }
  // No CSV contents, recipient, reference, amount or wallet identity is sent.
  setDraft(parsed);
  try{
   const [verified,live]=await Promise.all([
    loadBusinessCorridorBatch(parsed.routeIds,ctl.signal),
    loadBusinessCorridorBatchPreflight(parsed.routeIds,ctl.signal)
   ]);
   if(!matchingCorridorBatches(verified,live.batch))
    throw Error("The public route configuration changed between live checks.");
   if(ctl.signal.aborted||revision.current!==current)return;
   setCoverage(verified);setPreflight(live);setState("reviewed");
  }catch(error){
   if(ctl.signal.aborted||revision.current!==current)return;
   setState("unavailable");
   const known=error instanceof Error&&
    /^(The public route configuration changed|Live batch preflight |The public corridor batch )/.test(error.message);
   setError(known?error.message:
    "The live operator catalog could not be verified. Review has not succeeded.");
  }
 };
 const assessment=draft&&coverage?assessBusinessBatch(draft,coverage):null;
 const routes=new Map(coverage?.items.map(item=>[item.id,item])??[]);
 return <div className="sb-page">
  <PageHeader title="Batch planning" description="Check up to 50 draft payments against configured routes. Nothing is sent, saved or signed."/>
  <div className="sb-split-2">
   <section className="sb-card" aria-labelledby="batch-workspace-heading">
    <div className="sb-card-intro"><h2 id="batch-workspace-heading">Draft rows</h2>
     <p>Paste CSV with the header <code className="sb-mono">{HEADER}</code></p></div>
    <div className="sb-form-stack">
     <label htmlFor="batch-csv" className="sb-field"><span>CSV instructions (this browser tab only)</span>
      <textarea id="batch-csv" value={input} onChange={event=>update(event.target.value)}
       maxLength={32768} rows={9} spellCheck={false} autoComplete="off" placeholder={HEADER}
       aria-describedby="batch-csv-help" className="sb-input sb-mono sb-textarea"/>
      <span id="batch-csv-help" className="sb-field-hint">Lowercase corridor IDs, Stellar G-addresses, decimal amounts, unique references. Up to 50 rows, 8 corridors, 32 KB. No bank details.</span>
     </label>
     <label htmlFor="batch-import" className="sb-field"><span>Or import a .csv file</span>
      <input id="batch-import" type="file" accept=".csv,text/csv" className="sb-file" onChange={event=>{
       const file=event.currentTarget.files?.[0];
       event.currentTarget.value="";
       void importCsv(file);
      }}/>
     </label>
     <div className="sb-form-actions">
      <button type="button" className="sb-btn sb-btn-primary" disabled={state==="loading"||input===HEADER}
       onClick={()=>void review()}><RefreshCw size={15} aria-hidden/> Check configured corridors</button>
      <button type="button" className="sb-btn sb-btn-ghost" onClick={()=>update(HEADER)}><Trash2 size={15} aria-hidden/> Clear drafts</button>
     </div>
     {error?<p role="alert" className="sb-alert" data-tone="danger">{error}</p>:null}
     <p className="sb-subtle sb-iconline"><LockKeyhole size={14} aria-hidden/> Only public corridor IDs leave the browser. Recipients, amounts and references stay here.</p>
    </div>
   </section>
   <aside className="sb-card" aria-labelledby="batch-review-heading">
    <div className="sb-card-intro"><h2 id="batch-review-heading">Route check</h2><p>Public route metadata, not a quote.</p></div>
    {state==="idle"?<div className="sb-empty sb-empty-compact"><span className="sb-empty-icon"><FileSpreadsheet size={20} aria-hidden/></span><p>Add draft rows, then check their routes.</p></div>:null}
    {state==="loading"?<div role="status" aria-label="Checking Testnet corridor records"><span className="sb-skeleton" style={{display:"block",height:64}}/></div>:null}
    {state==="unavailable"?<div role="alert" className="sb-alert" data-tone="danger">Route verification is unavailable. No readiness result is being claimed.</div>:null}
    {assessment?<div className="sb-form-stack">
     <div className="sb-counts" role="status">
      <div><strong>{assessment.totalRows}</strong><span>Draft rows</span></div>
      <div><strong>{assessment.configuredRows}</strong><span>Configured route</span></div>
      <div><strong>{assessment.unconfiguredRows}</strong><span>No route</span></div>
     </div>
     {preflight?<div role="status" className="sb-checks">
      <strong>Independent live infrastructure checks</strong>
      <ul className="sb-status-list">
       <li><span>Stellar Testnet</span><span className="sb-badge" data-tone={preflight.network_fresh?"success":"warning"}>{preflight.network_fresh?"Fresh · ledger "+preflight.ledger_sequence?.toLocaleString():"Stale or unavailable"}</span></li>
       <li><span>Database schema</span><span className="sb-badge" data-tone={preflight.database_schema_ready?"success":"warning"}>{preflight.database_schema_ready?"Ready":"Incomplete"}</span></li>
       <li><span>Read-only services</span><span className="sb-badge" data-tone={preflight.read_only_dependencies_ready?"success":"warning"}>{preflight.read_only_dependencies_ready?"Operational":"Degraded"}</span></li>
      </ul>
      <span className="sb-subtle">Observed {new Date(preflight.observed_at_unix*1000).toLocaleString()}. Informational only.</span>
     </div>:null}
    </div>:null}
    <p className="sb-alert" data-tone="neutral" style={{marginTop:16}}><LockKeyhole size={15} aria-hidden/> <span><strong>Payments are off.</strong> This planner can&apos;t transfer funds, sign, or reserve a rate. Liquidity, FX, compliance and settlement are unverified.</span></p>
   </aside>
  </div>
  {draft&&coverage?<section className="sb-card sb-card-flush" aria-label="Validated local instruction rows">
   <div className="sb-card-head"><div><h2>Draft instruction review</h2>
    <p className="sb-subtle" style={{margin:"2px 0 0"}}>{draft.rows.length} locally validated row{draft.rows.length===1?"":"s"}. Unquoted.</p></div></div>
   <div className="sb-table-scroll">
    <table className="sb-table"><thead><tr><th scope="col">#</th><th scope="col">Route</th>
     <th scope="col">Recipient</th><th scope="col">Amount</th>
     <th scope="col">Reference</th><th scope="col">Status</th></tr></thead>
     <tbody>{draft.rows.map((row,index)=>{
      const configured=routes.get(row.corridor_id);
      return <tr key={row.reference}><td>{index+1}</td>
       <td>{configured?configured.origin_country+" → "+configured.destination_country+" · "+configured.asset_code:<span className="sb-mono">{row.corridor_id.slice(0,8)}…</span>}</td>
       <td className="sb-mono">{row.recipient.slice(0,6)}…{row.recipient.slice(-6)}</td>
       <td className="sb-num">{row.amount}</td>
       <td className="sb-mono">{row.reference}</td>
       <td><span className="sb-badge" data-tone={configured?"success":"warning"}>{configured?"Configured":"Missing"}</span></td>
      </tr>;
     })}</tbody>
    </table>
   </div>
  </section>:null}
 </div>;
}
