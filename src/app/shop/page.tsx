'use client';
import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {useStore} from '@/components/store-provider';
import {CaseArt} from '@/components/art';
export default function Shop(){const{catalogue}=useStore();return <main id="main" className="shop-page"><section className="page-intro"><p className="eyebrow">THE C*LT CARRY COLLECTION</p><h1>Choose your <em>character.</em></h1><p>Start with a colour. Fill it with your favourites.<br/>A little case that says a lot about you.</p></section><div className="shop-grid section-pad">{catalogue.cases.map((c,i)=><Link className={'case-card tone-'+c.id} key={c.id} href={'/shop/'+c.id}><div className="case-card-image"><span className="product-index">0{i+1} / CARRY COLLECTION</span><CaseArt item={c}/><span className="round-arrow"><ArrowUpRight/></span>{c.stock<1&&<span className="sold-out">Sold out</span>}</div><div className="case-card-title"><h2>{c.name}</h2><span>EXPLORE THE CASE <ArrowUpRight size={15}/></span></div><p>{c.description}</p></Link>)}</div><div className="collection-note"><span>✳</span><p>ONE CASE. THREE FRAGRANCES.<br/>A COMBINATION THAT’S ENTIRELY YOURS.</p></div></main>;}
