'use client';
import Link from 'next/link';
import {Plus,ChevronLeft,ChevronRight} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {casePhotoUrl} from './case-photos';
import {type DropCase,caseStory,authenticityUrl} from '@/lib/exclusive-drop';
import {useStore} from './store-provider';

export default function DropCaseDetail({item}:{item:DropCase}) {
 const [frame,setFrame]=useState(0);
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 const start=useRef<{x:number;y:number}|null>(null);
 const count=item.frames.length;
 const move=(step:number)=>setFrame(i=>(i+step+count)%count);
 const {catalogue}=useStore();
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
 <div className="product-info"><p className="eyebrow">PREMIUM C*LT CASE</p>
 <h1>{item.displayName}</h1><p className="product-description">Carry three {item.volumeMl} ml perfumes in one pocket-sized case.</p>
 <details>
   <summary>About this case <Plus size={18} aria-hidden="true"/></summary>
   <p>The {item.colourName.toLowerCase()} case holds {item.volumeMl * 3} ml in total. Choose three different scents and switch between them throughout the day.</p>
   {caseStory[item.id]&&<p>{caseStory[item.id]}</p>}
   {authenticityUrl&&<a className="text-link" href={authenticityUrl} target="_blank" rel="noopener noreferrer">Check authenticity ↗</a>}
 </details>
 {available?<Link className="button dark wide" href={'/build?case='+item.id}>Select your perfumes →</Link>:<button disabled className="button dark wide">Sold out</button>}
 </div></section></main>;
}
