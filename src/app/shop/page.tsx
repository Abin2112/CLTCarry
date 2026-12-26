'use client';
import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {useStore} from '@/components/store-provider';
import {exclusiveDrop} from '@/lib/exclusive-drop';
import {CasePhotos} from '@/components/case-photos';
export default function Shop(){
 const {catalogue}=useStore();
 const cases=exclusiveDrop.filter(item=>catalogue.cases.some(c=>c.id===item.id));
return <main id="main" className="shop-page"><section className="page-intro"><p className="eyebrow">THE C*LT CARRY COLLECTION</p><h1>Choose your <em>character.</em></h1><p>Start with a colour. Fill it with your favourites.<br/>A little case that says a lot about you.</p></section><div className="shop-grid drop-shop-grid section-pad">{[...cases].sort((a,b)=>a.volumeMl-b.volumeMl).map((c,i)=>
  <article className="home-case" key={c.id}>
    <Link className={'case-card tone-'+c.tone} href={'/shop/'+c.id}><div className="case-card-image"><span className="product-index">0{i+1} / CARRY COLLECTION</span><CasePhotos item={c}/><span className="round-arrow"><ArrowUpRight/></span></div><div className="case-card-title"><h2>{c.displayName}</h2><span>EXPLORE THE CASE <ArrowUpRight size={15}/></span></div></Link>
    <Link className="home-case-buy" href={'/build?case='+c.id} aria-label={'Buy now – '+c.displayName}>Buy now</Link>
  </article>
)}</div><div className="collection-note"><span>✳</span><p>ONE CASE. THREE FRAGRANCES.<br/>A COMBINATION THAT’S ENTIRELY YOURS.</p></div></main>;}
