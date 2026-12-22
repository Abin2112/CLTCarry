'use client';
import Link from 'next/link';
import {useEffect} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {CarryFeatures} from '@/components/carry-features';
import {VideoHero} from '@/components/video-hero';
import {ExperienceGallery} from '@/components/experience-gallery';
import {CasePhotos} from '@/components/case-photos';

import {exclusiveDrop} from '@/lib/exclusive-drop';

export default function Home(){
useEffect(()=>{const targets=document.querySelectorAll('.home-page .section-heading,.home-page .manifesto h2,.home-page .benefits article,.home-page .community h2');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.12});targets.forEach(el=>{el.classList.add('reveal-ready');observer.observe(el);});return()=>observer.disconnect();},[]);
return <main id="main" className="home-page">
 <VideoHero/>
 <section className="collection section-pad" id="collection"><div className="section-heading"><div><p className="eyebrow">A COLOUR FOR EVERY CHARACTER</p><h2>Exclusive Drop</h2></div><Link href="/shop" className="text-link">Explore the collection <ArrowUpRight size={18}/></Link></div><div className="case-grid exclusive-drop-grid">{exclusiveDrop.map((c,i)=><Link className={'case-card tone-'+c.tone} href={'/shop/'+c.id} key={c.id}><div className="case-card-image"><span className="product-index">0{i+1}</span><CasePhotos item={c}/><span className="round-arrow"><ArrowUpRight size={21}/></span></div><div className="case-card-title"><h3>{c.displayName}</h3></div></Link>)}</div></section>
 <CarryFeatures/>
 <ExperienceGallery/>
 </main>;}
