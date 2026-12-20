'use client';
import {useEffect,useRef,useState} from 'react';

const clips = [
  'v1797623560/AQPTMy2iU59vJeSt1JnKWkUlbMGBHrcMWENvG5AOGLDMBQzzvOqZfD6QP7PZ5owfA90v06twq_uPeCkeMZOA_p_FxmC3Q47DfbwEHNo',
  'v1797623559/AQPWue3mPix0mXS4bXiMDC5pn4NZXmZ67mw4dqvgZ0apXJMb-qWnzwaEbQCw3IVVzHx2iD9QgKUGzybJ4VEKVrbRsbmWBWyumRNHcdU',
  'v1797623558/AQNKjjqUXv5hE0EeQQMjKxDTrvkrAKk3ZbpyytyMwrSklEM2DYaNpZ1AQsoaQSXlkUL1xD6CcWByx65T70yQmdWBGI2rl-1YYSP7TLY',
  'v1797623558/AQNBVPHR0Rr7z92sefrUYEzRPeFqoElmnSqAzlbUcjZOZZ_tuyrG3j0MfXe7gm2T7eELfkYN5z35hFOGLgnbAWBzpMB66Y-6LIlb_js',
  'v1797623558/AQNduYgyUX9AWRs0i_a4ZT_K1Q2Y5DRN3qASBhqm8DSlsVyhD_RYHyMAnhqk09qdd8LoRuV4vVlRNKXpCAxKxazHSd5CDFcRf71NV5I',
  'v1797623558/AQNTdNttPTWNWVroU-dEbxStL0Zx5N_txAdiv64wV79TfWwnC638sanCAsF-wHIxTzXWg3usYZRtmOb3YonZ8Xj2ckvRaYPghxfT-DI',
  'v1797623557/AQMXA2YvWACssKloatbKcfQoFrmBPCIYj9BKWN2_Fl4lJ50tH-s_9lLVpT7czExFpJKkM26PjUD53ELHR-gpqDGPM3peRWKZL2byEhw',
  'v1797623557/AQMxziiphsfcuoib2nlJOakfcYw_LV10QZtnbqZR-UuhyvKINjOMsLORNM7Z6idvpiI-JVZTvabXLpoOV6zyp5uHvYrJw7GK6t8pOBA',
];
const cdn='https://res.cloudinary.com/tzf9epta/video/upload/';

export function ExperienceGallery(){
 const track=useRef<HTMLDivElement>(null);
 const bar=useRef<HTMLInputElement>(null);
 const viewport=useRef<HTMLDivElement>(null);
 const resumeAt=useRef(0);
 const hold=()=>{resumeAt.current=performance.now()+3000};
 const [paused,setPaused]=useState(false);
 useEffect(()=>{setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches)},[]);
 useEffect(()=>{
   const box=viewport.current!, slider=bar.current!, row=track.current!;
   // The duplicated strip allows a seamless wrap while the scrollbar spans one cycle.
   const span=()=>Math.min(row.firstElementChild!.getBoundingClientRect().width,box.scrollWidth-box.clientWidth);
   function sync(){
     const length=span();
     if(length>0)slider.value=String(1000*Math.min(box.scrollLeft/length,1));
   }
   let id=0,last=0,carry=0;
   function tick(now:number){
     const elapsed=Math.min(50,now-last);
     last=now;
     if(now>resumeAt.current&&!box.matches(':hover,:active')&&!slider.matches(':active')){
       const length=span();
       carry+=elapsed*length/100000;
       if(carry>=1&&length>0){
         box.scrollLeft=(box.scrollLeft+Math.floor(carry))%length;
         carry%=1;
       }
     }
     id=requestAnimationFrame(tick);
   }
   const observer=new IntersectionObserver(([entry])=>{
     cancelAnimationFrame(id);
     if(entry.isIntersecting&&!paused)id=requestAnimationFrame(tick);
   });
   observer.observe(box);
   box.addEventListener('scroll',sync);
   sync();
   return ()=>{observer.disconnect();cancelAnimationFrame(id);box.removeEventListener('scroll',sync)};
 },[paused]);
 useEffect(()=>{
   const videos=track.current!.querySelectorAll('video');
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries){
       const video=entry.target as HTMLVideoElement;
       if(!entry.isIntersecting||paused)video.pause();
       else video.play().catch(()=>{if(video.error)video.controls=true});
     }
   });
   videos.forEach(video=>observer.observe(video));
   return ()=>{observer.disconnect();videos.forEach(video=>video.pause())};
 },[paused]);
 return <section className="community section-pad">
   <p className="eyebrow">THE CENTRE OF EVERYTHING WE DO</p>
   <h2>The C*lt <em>Experience</em></h2>
   <button className="community-motion" onClick={()=>setPaused(!paused)} aria-pressed={paused}>
     {paused?'Play gallery':'Pause gallery'} <span aria-hidden="true">{paused?'▶':'Ⅱ'}</span>
   </button>
   <div ref={viewport} className="community-window" onWheel={hold} onTouchStart={hold} onTouchEnd={hold}>
     <div ref={track} className="community-track">
       {[false,true].map(copy=><div key={String(copy)} className="editorial-grid" aria-hidden={copy||undefined} inert={copy}>
         {clips.map((clip,i)=><div key={clip} className="editorial-tile">
           <video muted playsInline loop preload="none" aria-label={'C*lt Experience '+(i+1)}
             poster={cdn+'so_0,w_560,q_auto/'+clip+'.jpg'} src={cdn+clip+'.mp4'}/>
         </div>)}
       </div>)}
     </div>
   </div>
   <input ref={bar} className="experience-scroll" type="range" aria-label="Scroll experience videos"
     min="0" max="1000" defaultValue="0" onPointerDown={hold} onPointerUp={hold}
     onChange={e=>{
       hold();
       const box=viewport.current!,row=track.current!;
       const length=Math.min(row.firstElementChild!.getBoundingClientRect().width,box.scrollWidth-box.clientWidth);
       box.scrollLeft=length*e.currentTarget.valueAsNumber/1000;
     }}/>
 </section>;
}
