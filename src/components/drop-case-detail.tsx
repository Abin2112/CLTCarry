'use client';
import Link from 'next/link';
import {Plus} from 'lucide-react';
import {useState} from 'react';
import {CasePhotos} from './case-photos';
import {type DropCase} from '@/lib/exclusive-drop';
import {useStore} from './store-provider';

export default function DropCaseDetail({item}:{item:DropCase}) {
 const [open,setOpen]=useState(false);
 const {catalogue}=useStore();
 const available=catalogue.cases.some(c=>c.id===item.id&&c.stock>0);
 return <main id="main" className="drop-detail">
 <div className="breadcrumb"><Link href="/shop">Shop all</Link> / {item.name}</div>
 <section className="product-detail">
 <div className={'product-gallery tone-'+item.tone}>
 <span className="gallery-label">EXCLUSIVE DROP</span>
 <CasePhotos item={item} open={open} detail/>
 <div className="gallery-tabs">{[false,true].map(value=><button key={String(value)} className={open===value?'selected':''} aria-pressed={open===value} onClick={()=>setOpen(value)}>{value?'Open case':'Closed case'}</button>)}</div>
 </div>
 <div className="product-info"><p className="eyebrow">PREMIUM C*LT CASE</p>
 <h1>{item.name}</h1><p className="product-description">Carry three {item.volumeMl} ml perfumes in one pocket-sized case.</p>
 <details>
   <summary>About this case <Plus size={18} aria-hidden="true"/></summary>
   <p>The {item.colourName.toLowerCase()} case holds {item.volumeMl * 3} ml in total. Choose three different scents and switch between them throughout the day.</p>
 </details>
 {available?<Link className="button dark wide" href={'/build?case='+item.id}>Select your perfumes →</Link>:<button disabled className="button dark wide">Sold out</button>}
 </div></section></main>;
}
