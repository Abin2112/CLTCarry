'use client';
import {useEffect,useState,useRef} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft,ArrowRight,Plus,Check,X,Search} from 'lucide-react';
import {useStore} from '@/components/store-provider';
import {exclusiveDrop} from '@/lib/exclusive-drop';
import {casePhotoUrl} from '@/components/case-photos';
import {occasions} from '@/lib/fragrances';
import {Vial} from '@/components/art';
import {money,supplement,forCase} from '@/lib/catalog';
export default function Builder(){const{catalogue,items,add,loaded,error}=useStore();const[caseId,setCaseId]=useState('silver-10ml');const[selected,setSelected]=useState<string[]>(['hawas','khamrah','lion']);const[filter,setFilter]=useState('All');const[search,setSearch]=useState('');const[edit,setEdit]=useState<string|null>(null);const[message,setMessage]=useState('');const[expanded,setExpanded]=useState(false);const router=useRouter();const setId=useRef<string|null>(null);
 useEffect(()=>{const p=new URLSearchParams(location.search);if(p.get('case'))setCaseId(p.get('case')!);if(p.get('edit'))setEdit(p.get('edit'));},[]);
 useEffect(()=>{if(edit){const existing=items.find(i=>i.id===edit);if(existing){setCaseId(existing.caseId);setSelected(existing.perfumeIds);}}},[edit,items]);
 const [pending,setPending]=useState(false);
 useEffect(()=>{
   if(!pending || !items.length)return;
   setPending(false);
   router.push('/checkout');
 },[pending,items,router]);
 const c=catalogue.cases.find(c=>c.id===caseId)||catalogue.cases[0];const variant=exclusiveDrop.find(item=>item.id===c?.id);if(!c||!variant)return <main id="main" className="empty purchase-page">The collection is being prepared.</main>;
 const priced=forCase(catalogue,c.id);
 const picks=selected.map(id=>priced.perfumes.find(p=>p.id===id)).filter(p=>!!p);const trio=priced.trioPrice;const total=c.price+trio+picks.reduce((n,p)=>n+p.price,0);
 function select(id:string){setMessage('');if(selected.includes(id)){setSelected(selected.filter(s=>s!==id));return;}if(selected.length===3){setMessage('Your trio is full. Remove a fragrance to make room for another.');return;}setSelected([...selected,id]);}
 function next(){if(!loaded||pending||picks.length!==3||new Set(selected).size!==3)return;const existing=items.find(i=>i.id===edit);
 if(edit&&!existing){setMessage('This set is no longer in your bag.');return;}
 setId.current??=crypto.randomUUID();
 add({id:edit||setId.current,caseId:c.id,perfumeIds:selected,quantity:existing?.quantity||1});setPending(true);}
 const filtered=priced.perfumes.filter(p=>(filter==='All'||(filter==='Included'&&!p.price)||(filter==='Upgrades'&&p.price>0)||occasions[filter]?.includes(p.id))&&`${p.brand} ${p.name} ${p.notes}`.toLowerCase().includes(search.toLowerCase()));
 return <main id="main" className="builder-page"><div className="builder-top"><Link href={'/shop/'+c.id}><ArrowLeft size={15}/> Your case</Link><span><b>01</b> THE CASE <i/> <b className="step-active">02 THE FRAGRANCES</b><i/> 03 CHECKOUT</span></div><div className="builder-layout"><section className="fragrance-section"><p className="eyebrow">A MOOD FOR EVERY MOMENT</p><h1>Pick your <em>three.</em></h1><p className="builder-description">Your trio starts at {money(trio)}. Remove a selected fragrance to replace it. Only upgrades cost extra.</p><div className="search-field"><Search size={17}/><input aria-label="Search fragrances" placeholder="Find a fragrance, a brand, a note…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="filter-row" aria-label="Price and occasion">{['All','Included','Upgrades',...Object.keys(occasions)].map(f=><button key={f} aria-pressed={filter===f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f}</button>)}</div><p className="selection-message" role="status">{message||`${filtered.length} fragrances to discover`}</p><div className="fragrance-grid">{filtered.map(p=>{const chosen=selected.includes(p.id);return <button key={p.id} disabled={!chosen&&p.stock<1} className={'fragrance-card '+(chosen?'chosen':'')} onClick={()=>select(p.id)} aria-pressed={chosen}><div className="fragrance-visual" style={{background:`linear-gradient(145deg,${p.color}28,#e8e1d4)`}}><span className="fragrance-family">{p.family[0]}</span>{p.image?<img loading="lazy" src={p.image} alt={p.name} style={{width:"100%",height:"100%",objectFit:"contain"}}/>:<Vial color={p.color}/>}<span className="fragrance-plus">{chosen?<Check size={17}/>:<Plus size={17}/>}</span></div><div className="fragrance-info"><span className="brand-label">{p.brand}</span><h3>{p.name}</h3><p>{p.notes}</p><div><span className={p.price>0?'upgrade-price':undefined}>{supplement(p.price)}</span><small>{p.stock<1?'OUT OF STOCK':chosen?'IN YOUR TRIO':'SELECT FRAGRANCE'}</small></div></div></button>;})}</div>{!filtered.length&&<p className="empty-search">No fragrances match. Try a different note or brand.</p>}</section><aside className={'selection-panel '+(expanded?'expanded':'')}><button className="mobile-summary-toggle" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded}>Your trio · {selected.length}/3 <span>{money(total)} {expanded?'−':'+'}</span></button>{!expanded&&<div className="pinned-trio">{[0,1,2].map(i=>{
 const p=picks[i];
 return p?<button key={p.id} onClick={()=>select(p.id)} aria-label={'Remove '+p.name}>
 <span>{p.name}</span><X size={14}/><small>{supplement(p.price)}</small></button>:<span key={i}>Choose scent {i+1}</span>;
 })}</div>}<div className="selection-content"><p className="eyebrow">A LITTLE COLLECTION OF YOU</p><div className="selected-case"><img src={casePhotoUrl(variant.photos[0],240)} alt={c.name} width="88" height="110"/><div><span>THE C*LT CASE</span><h2>{c.name}</h2><p>{money(c.price)}</p><Link href="/shop">Change colour</Link></div></div><div className="trio-slots">{[0,1,2].map(i=>{const p=picks[i];return <div key={i} className={'trio-slot '+(p?'filled':'')}><span className="slot-number">0{i+1}</span>{p?<><div><small>{p.brand}</small><strong>{p.name}</strong><span>{supplement(p.price)}</span></div><button className="icon-button" aria-label={'Remove '+p.name} onClick={()=>select(p.id)}><X size={17}/></button></>:<p>A scent to make it yours.</p>}</div>;})}</div><div className="selection-total"><span>YOUR SET</span><strong>{money(total)}</strong></div><p className="fine-print">Case + your three fragrances.</p></div><p className="welcome-note">{total>399900?'15% off at checkout':<><strong>Welcome10</strong> is waiting for you · 10% off at checkout</>}</p>{error&&<p role="alert">{error}</p>}<button className="button dark wide" disabled={!loaded||pending||picks.length!==3||picks.some(p=>p.stock<1)||c.stock<1} onClick={next}>{!loaded?(error?'Unavailable':'Loading…'):selected.length===3?'Buy now':`Choose ${3-selected.length} more`}<ArrowRight size={18}/></button></aside></div></main>;
}
