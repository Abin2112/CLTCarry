'use client';
import Link from 'next/link';
import {useEffect,useRef} from 'react';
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

function CaseRender({file,still}:{file:string;still:string}){
 const ref=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
   const video=ref.current!;
   video.defaultMuted=true;
   video.muted=true;
   video.playsInline=true;
   const play=()=>{
     if(video.paused && !document.hidden) void video.play().catch(()=>{ /* Keep the still until playback is allowed. */ });
   };
   const observer=new IntersectionObserver(([entry])=>{
     if(entry.isIntersecting) play();
     else video.pause();
   });
   observer.observe(video);
   const retry=()=>{
     const rect=video.getBoundingClientRect();
     if(rect.bottom>0 && rect.top<window.innerHeight) play();
   };
   document.addEventListener('touchend',retry,{passive:true});
   document.addEventListener('visibilitychange',retry);
   return ()=>{
     observer.disconnect();
     document.removeEventListener('touchend',retry);
     document.removeEventListener('visibilitychange',retry);
   };
 },[]);
 return <>
   <video ref={ref} className="home-case-video" muted loop autoPlay playsInline aria-hidden="true"
     onPlaying={e=>e.currentTarget.classList.add('playing')}
     onPause={e=>e.currentTarget.classList.remove('playing')}
     onError={e=>e.currentTarget.classList.remove('playing')}>
     <source media="(max-width: 760px)" src={videoBase+'w_540,c_limit,q_auto,vc_h264,ac_none/'+file} type="video/mp4"/>
     <source src={videoBase+'w_900,c_limit,q_auto,vc_h264/'+file} type="video/mp4"/>
     <source src={videoBase+file} type="video/mp4"/>
   </video>
   <img className="home-case-still" src={still} alt="" loading="lazy"/>
 </>;
}

export default function Home(){
 const {catalogue}=useStore();
 const rail=useRef<HTMLDivElement>(null);
 const slider=useRef<HTMLInputElement>(null);
 useEffect(()=>{
   const row=rail.current!;
   const sync=()=>{
     if(slider.current) slider.current.value=String(Math.round(1000*row.scrollLeft/Math.max(1,row.scrollWidth-row.clientWidth)));
   };
   const observer=new ResizeObserver(sync);
   observer.observe(row);
   row.addEventListener('scroll',sync);
   sync();
   return ()=>{observer.disconnect();row.removeEventListener('scroll',sync)};
 },[catalogue.cases.length]);
 const cases=exclusiveDrop.filter(item=>catalogue.cases.some(c=>c.id===item.id));

useEffect(()=>{const targets=document.querySelectorAll('.home-page .section-heading,.home-page .manifesto h2,.home-page .benefits article,.home-page .community h2');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.12});targets.forEach(el=>{el.classList.add('reveal-ready');observer.observe(el);});return()=>observer.disconnect();},[]);
return <main id="main" className="home-page">
 <VideoHero/>
 <section className="collection section-pad" id="collection"><div className="section-heading"><div><p className="eyebrow">A COLOUR FOR EVERY CHARACTER</p><h2>Exclusive Drop</h2></div><Link href="/shop" className="text-link">Explore the collection <ArrowUpRight size={18}/></Link></div><div ref={rail} className="case-grid exclusive-drop-grid">{cases.map((c,i)=>(
   <article className="home-case" key={c.id}>
     <Link className={'case-card tone-'+c.tone} href={'/shop/'+c.id}>
       <div className="case-card-image">
         <span className="product-index">0{i+1}</span>
         {c.volumeMl===5 ? <CaseRender file={videos[c.slug]} still={casePhotoUrl(c.photos[0],768)}/> : <CasePhotos item={c}/>}
         <span className="round-arrow"><ArrowUpRight size={21}/></span>
       </div>
       <div className="case-card-title"><h3><span className="home-case-label">Premium C*LT Carry Case</span>{c.displayName.replace("3x ", "3 × ")}</h3></div>
     </Link>
     <Link className="home-case-buy" href={'/build?case='+c.id} aria-label={'Buy now – '+c.displayName}>Buy now</Link>
   </article>
 ))}</div>
 {cases.length>1 && <input ref={slider} className="case-scroll" type="range" min="0" max="1000" defaultValue="0"
   aria-label="Scroll through carry cases"
   onChange={e=>{
     const row=rail.current!;
     row.scrollLeft=(row.scrollWidth-row.clientWidth)*e.currentTarget.valueAsNumber/1000;
   }}/>}
 </section>
 <CarryFeatures/>
 <ExperienceGallery/>
 </main>;}
