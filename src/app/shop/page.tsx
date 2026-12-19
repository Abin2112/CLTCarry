'use client';
import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {exclusiveDrop} from '@/lib/exclusive-drop';
import {CasePhotos} from '@/components/case-photos';
export default function Shop(){return <main id="main" className="shop-page"><section className="page-intro"><p className="eyebrow">THE C*LT CARRY COLLECTION</p><h1>Choose your <em>character.</em></h1><p>Start with a colour. Fill it with your favourites.<br/>A little case that says a lot about you.</p></section><div className="shop-grid drop-shop-grid section-pad">{[...exclusiveDrop].sort((a,b)=>a.volumeMl-b.volumeMl).map((c,i)=><Link className={'case-card tone-'+c.tone} key={c.id} href={'/shop/'+c.id}><div className="case-card-image"><span className="product-index">0{i+1} / CARRY COLLECTION</span><CasePhotos item={c}/><span className="round-arrow"><ArrowUpRight/></span></div><div className="case-card-title"><h2>{c.name}</h2><span>EXPLORE THE CASE <ArrowUpRight size={15}/></span></div><p>3 x{c.volumeMl}ml · {c.volumeMl*3}ml total</p></Link>)}</div><div className="collection-note"><span>✳</span><p>ONE CASE. THREE FRAGRANCES.<br/>A COMBINATION THAT’S ENTIRELY YOURS.</p></div></main>;}
