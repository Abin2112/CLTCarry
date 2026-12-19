'use client';
import Link from 'next/link';
import {Plus} from 'lucide-react';
import {useState} from 'react';
import {CasePhotos,casePhotoUrl} from './case-photos';
import {type DropCase,extraFrames,caseStory,authenticityUrl} from '@/lib/exclusive-drop';
import {useStore} from './store-provider';

export default function DropCaseDetail({item}:{item:DropCase}) {
 const [frame,setFrame]=useState(0);
 const extras=(extraFrames[item.id]??[]).slice(0,3);
 const labels=['Closed case','Open case',...extras.map(f=>f.label)];
 const {catalogue}=useStore();
 const available=catalogue.cases.some(c=>c.id===item.id&&c.stock>0);
 return <main id="main" className="drop-detail">
 <div className="breadcrumb"><Link href="/shop">Shop all</Link> / {item.name}</div>
 <section className="product-detail">
 <div className={'product-gallery tone-'+item.tone}>
 <span className="gallery-label">EXCLUSIVE DROP</span>
 {frame<2?<CasePhotos item={item} open={frame===1} detail/>:
 <img className="case-photo" src={casePhotoUrl(extras[frame-2].path,1200)} alt={item.name+' '+labels[frame]}/>}
 <div className="gallery-tabs">{labels.map((label,index)=><button key={index} className={frame===index?'selected':''} aria-label={label} aria-pressed={frame===index} onClick={()=>setFrame(index)}>{labels.length>2?index+1:label}</button>)}</div>
 </div>
 <div className="product-info"><p className="eyebrow">PREMIUM C*LT CASE</p>
 <h1>{item.name}</h1><p className="product-description">Carry three {item.volumeMl} ml perfumes in one pocket-sized case.</p>
 <details>
   <summary>About this case <Plus size={18} aria-hidden="true"/></summary>
   <p>The {item.colourName.toLowerCase()} case holds {item.volumeMl * 3} ml in total. Choose three different scents and switch between them throughout the day.</p>
   {caseStory[item.id]&&<p>{caseStory[item.id]}</p>}
   {authenticityUrl&&<a className="text-link" href={authenticityUrl} target="_blank" rel="noopener noreferrer">Check authenticity ↗</a>}
 </details>
 {available?<Link className="button dark wide" href={'/build?case='+item.id}>Select your perfumes →</Link>:<button disabled className="button dark wide">Sold out</button>}
 </div></section></main>;
}
