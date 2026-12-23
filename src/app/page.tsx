'use client';
import Link from 'next/link';
import {useEffect} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {CarryFeatures} from '@/components/carry-features';
import {VideoHero} from '@/components/video-hero';
import {ExperienceGallery} from '@/components/experience-gallery';
import {casePhotoUrl,CasePhotos} from '@/components/case-photos';

import {useStore} from '@/components/store-provider';
import {exclusiveDrop} from '@/lib/exclusive-drop';

const videos = {
 silver:'v1798053417/CLT_Silver_Case_Red_Gradient_4K.mp4',
 'ferrous-green':'v1798053479/CLT_Green_Case_Red_Gradient_4K.mp4',
 'charcoal-black':'v1798053775/CLT_Black_Case_Red_Gradient_4K.mp4',
};
const videoBase='https://res.cloudinary.com/tzf9epta/video/upload/';

export default function Home(){
 const {catalogue}=useStore();
 const cases=exclusiveDrop.filter(item=>catalogue.cases.some(c=>c.id===item.id));

useEffect(()=>{const targets=document.querySelectorAll('.home-page .section-heading,.home-page .manifesto h2,.home-page .benefits article,.home-page .community h2');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.12});targets.forEach(el=>{el.classList.add('reveal-ready');observer.observe(el);});return()=>observer.disconnect();},[]);
return <main id="main" className="home-page">
 <VideoHero/>
 <section className="collection section-pad" id="collection"><div className="section-heading"><div><p className="eyebrow">A COLOUR FOR EVERY CHARACTER</p><h2>Exclusive Drop</h2></div><Link href="/shop" className="text-link">Explore the collection <ArrowUpRight size={18}/></Link></div><div className="case-grid exclusive-drop-grid">{cases.map((c,i)=><Link className={'case-card tone-'+c.tone} href={'/shop/'+c.id} key={c.id}><div className="case-card-image"><span className="product-index">0{i+1}</span>{c.volumeMl===5?<video className="home-case-video" muted loop autoPlay playsInline aria-hidden="true"
 poster={casePhotoUrl(c.photos[0],768)}>
 <source src={videoBase+'w_900,c_limit,q_auto,vc_h264/'+videos[c.slug]} type="video/mp4"/>
 <source src={videoBase+videos[c.slug]} type="video/mp4"/>
 </video>:<CasePhotos item={c}/>}<span className="round-arrow"><ArrowUpRight size={21}/></span></div><div className="case-card-title"><h3>{c.displayName}</h3></div></Link>)}</div></section>
 <CarryFeatures/>
 <ExperienceGallery/>
 </main>;}
