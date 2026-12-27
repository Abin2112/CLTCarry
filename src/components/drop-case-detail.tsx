'use client';
import Link from 'next/link';
import {Plus,ChevronLeft,ChevronRight} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {casePhotoUrl} from './case-photos';
import {type DropCase} from '@/lib/exclusive-drop';
import {useStore} from './store-provider';

const caseFilms = {
 Silver: {desktop:'v1798303480/CLT_Silver_Case_Desktop_4K.mp4',mobile:'v1798303534/CLT_Silver_Case_Centered_Text_4K.mp4'},
 Green: {desktop:'v1798303667/CLT_Green_Case_Desktop_4K.mp4',mobile:'v1798303716/CLT_Green_Case_Centered_Text_4K.mp4'},
 Black: {desktop:'v1798303849/CLT_Black_Case_Desktop_4K.mp4',mobile:'v1798303890/CLT_Black_Case_Centered_Text_4K.mp4'},
};
const filmBase = 'https://res.cloudinary.com/tzf9epta/video/upload/';

function CaseFilm({colour}:{colour:DropCase['colourName']}) {
 const film = caseFilms[colour];
 const [mobile,setMobile] = useState<boolean|null>(null);
 useEffect(()=>{
   const query = window.matchMedia('(max-width: 760px)');
   const sync = ()=>setMobile(query.matches);
   sync();
   query.addEventListener('change',sync);
   return ()=>query.removeEventListener('change',sync);
 },[]);
 const src = mobile
   ? filmBase+'w_900,c_scale,vc_h264,q_auto/'+film.mobile
   : filmBase+'w_1920,c_scale,vc_h264,q_auto/'+film.desktop;
 return <section className="case-film" aria-label={colour+' case video'}>
   <video src={mobile===null?undefined:src} autoPlay muted loop playsInline aria-label={colour+' C*LT carry case'}/>
 </section>;
}

export default function DropCaseDetail({item}:{item:DropCase}) {
 const [frame,setFrame]=useState(0);
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 const start=useRef<{x:number;y:number}|null>(null);
 const count=item.frames.length;
 const move=(step:number)=>setFrame(i=>(i+step+count)%count);
 const {catalogue,loaded,error}=useStore();
 if(!catalogue.cases.some(c=>c.id===item.id))return <main id="main" className="empty purchase-page">{loaded?<Link href="/shop">This case is unavailable. View available cases →</Link>:error||'Loading cases…'}</main>;
 const available=catalogue.cases.some(c=>c.id===item.id&&c.stock>0);
 return <main id="main" className="drop-detail">
 <div className="case-overview">
 <div className="breadcrumb"><Link href="/shop">Shop all</Link> / {item.displayName}</div>
 <section className="product-detail">
 <div className={'product-gallery case-slider tone-'+item.tone} role="group" aria-label={item.name+' photos'}
   onKeyDown={e=>{
     if(e.key==='ArrowLeft')move(-1);
     if(e.key==='ArrowRight')move(1);
   }}
   onTouchStart={e=>{const t=e.touches[0];start.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null}}
   onTouchEnd={e=>{
     if(!start.current)return;
     const t=e.changedTouches[0],dx=t.clientX-start.current.x,dy=t.clientY-start.current.y;
     start.current=null;
     if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);
   }}>
   <span className="gallery-label">EXCLUSIVE DROP</span>
   {item.frames.map((path,i)=><img key={path} src={casePhotoUrl(path,1200)}
     className="case-frame" aria-hidden={frame!==i} alt={item.name+' — view '+(i+1)}
     fetchPriority={i===0?'high':'low'} draggable={false}/>)}
   <button disabled={!ready} className="frame-prev" aria-label="Previous photo" onClick={()=>move(-1)}><ChevronLeft/></button>
   <button disabled={!ready} className="frame-next" aria-label="Next photo" onClick={()=>move(1)}><ChevronRight/></button>
   <span className="frame-position" aria-live="polite">{frame+1} / {count}</span>
 </div>
 <div className="product-info"><p className="eyebrow">PREMIUM C*LT CARRY CASE</p>
 <h1>{item.colourName} (3 × {item.volumeMl}ml) Decants</h1><p className="product-description">Three Plans. Three perfumes. One compact case.</p>
 <details>
   <summary>About the case <Plus size={18} aria-hidden="true"/></summary>
   <p>A little case with room for more possibilities. Carry three of your favourite fragrances in one pocket-sized design, with {item.volumeMl * 3}ml of fragrance in total{item.volumeMl === 5 ? ' (350 sprays, lasts around 2 months)' : ''}.</p>
 </details>
 <details>
   <summary>Why you’ll love it <Plus size={18} aria-hidden="true"/></summary>
   <ul>
     <li>3 × {item.volumeMl}ml fragrance decants</li>
     <li>Customize your case with fragrances that suit your mood and occasion.</li>
     <li>Compact, portable and easy to carry.</li>
     <li>Reapply perfume, anytime &amp; anywhere.</li>
   </ul>
 </details>
 <p className="case-choice">Your case. Your fragrance combination. Your choice.</p>
 {available?<Link className="button dark wide" href={'/build?case='+item.id}>Select your three fragrances →</Link>:<button disabled className="button dark wide">Sold out</button>}
 </div></section></div>
 <CaseFilm key={item.colourName} colour={item.colourName}/>
 <section className="case-decanting" aria-label="How it’s decanted">
   <picture>
     <source media="(max-width: 760px)" srcSet="/media/decanting-mobile.png?v=941x1671" width="941" height="1671"/>
     <img src="/media/decanting-desktop.png?v=1671x941" width="1671" height="941" loading="lazy" decoding="async"
       style={{display:'block',width:'100%',height:'auto'}}
       alt="Lift the spray nozzle off your perfume. Draw the perfume into the syringe. Fill a decant, then put its cap back on. Keep it in your C*LT case. Spray at your convenience."/>
   </picture>
 </section>
 <section aria-label="Why C*LT case?">
   <picture>
     <source media="(max-width: 760px)" srcSet="/media/case-comparison-mobile.png" width="941" height="1672"/>
     <img src="/media/case-comparison-desktop.png" width="1672" height="941" loading="lazy" decoding="async"
       style={{display:'block',width:'100%',height:'auto'}}
       alt="The pocket-sized C*LT case holds three 10 ml fragrances for ₹3,000, one for each plan. A single 50 ml designer perfume costs ₹5,000 and comes in a bulkier bottle."/>
   </picture>
 </section>
 </main>;
}
