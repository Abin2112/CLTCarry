'use client';
import Link from 'next/link';
import {Plus,ChevronLeft,ChevronRight,ShieldCheck} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {casePhotoUrl} from './case-photos';
import {type DropCase,authenticityUrl} from '@/lib/exclusive-drop';
import {useStore} from './store-provider';

export default function DropCaseDetail({item}:{item:DropCase}) {
 const [frame,setFrame]=useState(0);
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 const start=useRef<{x:number;y:number}|null>(null);
 const count=item.frames.length;
 const move=(step:number)=>setFrame(i=>(i+step+count)%count);
 const {catalogue,loaded,error}=useStore();
 if(!catalogue.cases.some(c=>c.id===item.id))return <main id="main" className="empty purchase-page">{loaded?<Link href="/shop">This case is unavailable. View available cases →</Link>:error||'Loading cases…'}</main>;
 const available=catalogue.cases.some(c=>c.id===item.id&&c.stock>0);
 return <main id="main" className="drop-detail">
 <div className="breadcrumb"><Link href="/shop">Shop all</Link> / {item.displayName}</div>
 <section className="product-detail">
 <div className={'product-gallery case-slider tone-'+item.tone} role="group" aria-label={item.name+' photos'}
   onKeyDown={e=>{
     if(e.key==='ArrowLeft')move(-1);
     if(e.key==='ArrowRight')move(1);
   }}
   onTouchStart={e=>{const t=e.touches[0];start.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null}}
   onTouchEnd={e=>{
     if(!start.current)return;
     const t=e.changedTouches[0],dx=t.clientX-start.current.x,dy=t.clientY-start.current.y;
     start.current=null;
     if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);
   }}>
   <span className="gallery-label">EXCLUSIVE DROP</span>
   {item.frames.map((path,i)=><img key={path} src={casePhotoUrl(path,1200)}
     className="case-frame" aria-hidden={frame!==i} alt={item.name+' — view '+(i+1)}
     fetchPriority={i===0?'high':'low'} draggable={false}/>)}
   <button disabled={!ready} className="frame-prev" aria-label="Previous photo" onClick={()=>move(-1)}><ChevronLeft/></button>
   <button disabled={!ready} className="frame-next" aria-label="Next photo" onClick={()=>move(1)}><ChevronRight/></button>
   <span className="frame-position" aria-live="polite">{frame+1} / {count}</span>
 </div>
 <div className="product-info"><p className="eyebrow">PREMIUM C*LT CARRY CASE</p>
 <h1>{item.colourName} (3 × {item.volumeMl}ml) Decants</h1><p className="product-description">Three Plans. Three perfumes. One compact case.</p>
 <details>
   <summary>About the case <Plus size={18} aria-hidden="true"/></summary>
   <p>A little case with room for more possibilities. Carry three of your favourite fragrances in one pocket-sized design, with {item.volumeMl * 3}ml of fragrance in total.</p>
 </details>
 <details>
   <summary>Why you’ll love it <Plus size={18} aria-hidden="true"/></summary>
   <ul>
     <li>3 × {item.volumeMl}ml fragrance decants</li>
     <li>Customize your case with fragrances that suit your mood and occasion.</li>
     <li>Compact, portable and easy to carry.</li>
     <li>Reapply perfume, anytime &amp; anywhere.</li>
   </ul>
 </details>
 <p className="case-choice">Your case. Your fragrance combination. Your choice.</p>
 {available?<Link className="button dark wide" href={'/build?case='+item.id}>Select your three fragrances →</Link>:<button disabled className="button dark wide">Sold out</button>}
 <aside className="case-authenticity">
   <ShieldCheck size={30} strokeWidth={1.5} aria-hidden="true"/>
   <div>
     <strong>100% Authentic – Guaranteed</strong>
     <p>C*LT independently decants each fragrance from its original bottle. We’re not affiliated with the perfume brands.</p>
     <p>Want to check your perfume’s bottle, batch code and decanting video?</p>
     <a href={authenticityUrl} target="_blank" rel="noopener noreferrer">Do it yourself<span aria-hidden="true"> ↗</span></a>
   </div>
 </aside>
 </div></section></main>;
}
