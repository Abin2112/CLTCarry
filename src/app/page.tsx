'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {ArrowUpRight,ArrowRight} from 'lucide-react';
import {CarryFeatures} from '@/components/carry-features';
import {VideoHero} from '@/components/video-hero';
import {CasePhoto} from '@/components/case-photos';
import {CasePhotos} from '@/components/case-photos';
import {useStore} from '@/components/store-provider';
import {exclusiveDrop} from '@/lib/exclusive-drop';

export default function Home(){const{catalogue}=useStore();const[paused,setPaused]=useState(false);
useEffect(()=>{const targets=document.querySelectorAll('.home-page .section-heading,.home-page .manifesto h2,.home-page .benefits article,.home-page .community h2');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.12});targets.forEach(el=>{el.classList.add('reveal-ready');observer.observe(el);});return()=>observer.disconnect();},[]);
return <main id="main" className="home-page">
 <VideoHero/>
 <section className="collection section-pad" id="collection"><div className="section-heading"><div><p className="eyebrow">A COLOUR FOR EVERY CHARACTER</p><h2>Exclusive Drop</h2></div><Link href="/shop" className="text-link">Explore the collection <ArrowUpRight size={18}/></Link></div><div className="case-grid exclusive-drop-grid">{exclusiveDrop.map((c,i)=><Link className={'case-card tone-'+c.tone} href={'/shop/'+c.id} key={c.id}><div className="case-card-image"><span className="product-index">0{i+1}</span><CasePhotos item={c}/><span className="round-arrow"><ArrowUpRight size={21}/></span></div><div className="case-card-title"><h3>{c.name}</h3></div></Link>)}</div></section>
 <CarryFeatures/>
 <section className="community section-pad"><p className="eyebrow">THE CENTRE OF EVERYTHING WE DO</p><h2>All your doubts <em>end here</em></h2><button className="community-motion" onClick={()=>setPaused(!paused)} aria-pressed={paused}>{paused?'Play gallery':'Pause gallery'} <span aria-hidden="true">{paused?'▶':'Ⅱ'}</span></button><div className={'community-window'+(paused?' is-paused':'')}><div className="community-track"><div className="editorial-grid"><div className="editorial-tile tile-green"><span>01 / THE EVERYDAY</span><CasePhoto width={960} item={catalogue.cases[1]} open/><p>Room for every<br/><em>version of you.</em></p></div><div className="editorial-tile tile-ivory"><span>02 / THE RITUAL</span><div className="editorial-big">Three<br/><em>is a mood.</em></div><Link href="/shop">Choose your three <ArrowRight size={19}/></Link></div><div className="editorial-tile tile-brown"><span>03 / THE COMPANION</span><CasePhoto width={960} item={catalogue.cases[3]}/><p>Where to <em>next?</em></p></div></div><div className="editorial-grid" aria-hidden="true" inert><div className="editorial-tile tile-green"><span>01 / THE EVERYDAY</span><CasePhoto width={960} item={catalogue.cases[1]} open/><p>Room for every<br/><em>version of you.</em></p></div><div className="editorial-tile tile-ivory"><span>02 / THE RITUAL</span><div className="editorial-big">Three<br/><em>is a mood.</em></div><Link href="/shop">Choose your three <ArrowRight size={19}/></Link></div><div className="editorial-tile tile-brown"><span>03 / THE COMPANION</span><CasePhoto width={960} item={catalogue.cases[3]}/><p>Where to <em>next?</em></p></div></div></div></div></section>
 </main>;}
