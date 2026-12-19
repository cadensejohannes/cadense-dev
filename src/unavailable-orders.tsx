import React,{useEffect,useState} from 'react';
import type {Order} from './main';
type Props={orders:Order[];newCount:number;untrackedCount:number;isAdmin:boolean;busy:boolean;onOpen:(order:Order)=>void;onRetry:()=>Promise<void>};
export function UnavailableOrders({orders,newCount,untrackedCount,isAdmin,busy,onOpen,onRetry}:Props){
 const[search,setSearch]=useState(''),[page,setPage]=useState(0);
 const unavailable=orders.filter(o=>o.shopifyUnavailableSince);
 useEffect(()=>{setPage(0);},[search,unavailable.length]);
 if(!unavailable.length&&!untrackedCount)return null;
 const matches=unavailable.filter(o=>(o.name+' '+o.customer).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
 const pages=Math.max(1,Math.ceil(matches.length/25)),current=Math.min(page,pages-1),shown=matches.slice(current*25,current*25+25);
 return <section className="unavailable-review" aria-label="Unavailable order records">
 {untrackedCount>0&&<p role="status">{untrackedCount} newly discovered order(s) could not be retrieved in the last sync. Check Shopify access or retry.</p>}
 <details><summary>Unavailable orders ({unavailable.length}) <span>Saved separately{newCount>0?` · ${newCount} newly unavailable in the last sync`:''}</span></summary>
 <p>These records are outside active queues and current statistics. Notes, statuses and last known details are preserved. This does not mark orders fulfilled or canceled.</p>
 <p>Known-unavailable records are rechecked once every 24 hours. They return automatically if Shopify access is restored.</p>
 <div className="unavailable-review-controls"><label>Find an unavailable order<input aria-label="Search unavailable orders" placeholder="Order number or customer" value={search} onChange={e=>setSearch(e.target.value)}/></label>{isAdmin&&<button className="text-button" disabled={busy} onClick={()=>{void onRetry();}}>{busy?'Syncing…':'Recheck unavailable orders now'}</button>}</div>
 <div className="unavailable-review-list">{shown.map(o=><button key={o.id} onClick={()=>onOpen(o)}><strong>{o.name}</strong><span>{o.customer} · Last refreshed {new Date(o.checked).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</span></button>)}</div>
 {!matches.length&&<p>No matching unavailable orders.</p>}
 <div className="unavailable-review-pagination"><span>{matches.length?current*25+1:0}–{Math.min((current+1)*25,matches.length)} of {matches.length}</span><button disabled={current===0} onClick={()=>setPage(current-1)}>Previous</button><button disabled={current>=pages-1} onClick={()=>setPage(current+1)}>Next</button></div>
 </details></section>;
}
