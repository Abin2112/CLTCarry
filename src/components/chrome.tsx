'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {BagDrawer} from './bag-drawer';
import {useState,useEffect,useRef} from 'react';
import {ArrowUpRight,ShoppingBag,Menu,X,ArrowRight} from 'lucide-react';
import {useStore} from './store-provider';
export function Header(){const drawer=useRef<HTMLDialogElement>(null);const{items,error}=useStore();const path=usePathname();const[open,setOpen]=useState(false);const[overLight,setOverLight]=useState(false);
 useEffect(()=>{
   const header=document.querySelector('header.header');
   const update=()=>{
     const bottom=header?.getBoundingClientRect().bottom ?? 0;
     const gallery=path==='/' ? document.querySelector('.community')?.getBoundingClientRect() : null;
     const footer=document.querySelector('.footer-top')?.getBoundingClientRect();
     setOverLight(Boolean((gallery && gallery.top<bottom && gallery.bottom>0) ||
       (footer && footer.top-65<bottom && footer.bottom>0)));
   };
   update();
   window.addEventListener('scroll',update,{passive:true});
   window.addEventListener('resize',update);
   return ()=>{
     window.removeEventListener('scroll',update);
     window.removeEventListener('resize',update);
   };
 },[path]);
 useEffect(()=>setOpen(false),[path]);return <>
 <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}><defs><filter id="clt-logo-alpha" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.953 0 0 0 0 0.933 0 0 0 0 0.89 0.5 0.5 0.5 0 -0.25"/></filter></defs></svg>
 {/* Announcement ticker paused for now.
 <div className="announcement">3 Plans. 3 Perfumes. 1 case. <span>Carry c*lt</span></div>
 */}
 <header className={'header'+(path==='/'?' home-header':'')+(overLight||open?' over-light':'')}><button className="menu-toggle icon-button" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X size={22}/>:<Menu size={22}/>}</button><nav className={open?'nav open':'nav'} aria-label="Main navigation">{[['/','Home'],['/shop','Shop all'],['/about','Our story']].map(([href,label])=><Link key={href} href={href} className={path===href?'active':''}>{label}</Link>)}</nav><Link href="/" className="logo" aria-label="C*LT home"><img src="/brand/logo.png" alt="C*LT" width="170" height="37"/></Link><Link href="/cart" aria-haspopup="dialog" onClick={e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!drawer.current?.showModal)return;
 e.preventDefault();setOpen(false);drawer.current.showModal();
}} className="bag-link"  aria-label={`Bag, ${items.reduce((n,i)=>n+i.quantity,0)} sets`}><span>Bag</span><ShoppingBag size={19} strokeWidth={1.3}/><span className="bag-count">{items.reduce((n,i)=>n+i.quantity,0)}</span></Link></header>
 <BagDrawer dialog={drawer}/>
 {error&&<p className="global-error" role="alert">{error}</p>}
 </>;}
export function Footer(){return <footer className="footer"><div className="footer-top"><div><span className="eyebrow">A LITTLE CASE. A WORLD OF POSSIBILITIES.</span><h2>Take your<br/><em>character</em> with you.</h2><Link href="/shop" className="text-link">Find your colour <ArrowUpRight size={18}/></Link></div><div className="footer-links"><div><span className="eyebrow">DISCOVER</span><Link href="/shop">The collection</Link><Link href="/about">Our story</Link><Link href="/faq">A few answers</Link></div><div><span className="eyebrow">HERE TO HELP</span><Link href="/contact">Contact</Link><Link href="/policies/shipping">Shipping & returns</Link><Link href="/policies/privacy">Privacy</Link><Link href="/policies/terms">Terms of use</Link></div></div></div><Link href="/" className="footer-brand" aria-label="C*LT home"><img src="/brand/logo.png" alt="C*LT" width="680" height="146"/></Link><div className="footer-bottom"><span>© {new Date().getFullYear()} C*LT. CARRY YOUR CHARACTER.</span><span>CONSIDERED IN EVERY DETAIL.</span><button onClick={()=>{localStorage.removeItem('clt-analytics');window.dispatchEvent(new Event('clt-consent-reset'));}} className="plain-button">Cookie preferences</button></div></footer>;}
declare global{interface Window{fbq?:((...args:unknown[])=>void)&{queue?:unknown[][];loaded?:boolean;version?:string;push?:unknown;callMethod?:(...args:unknown[])=>void};_fbq?:unknown;}}
export function Consent(){const[choice,setChoice]=useState<string|null>('loading');const{mode}=useStore();const path=usePathname();
 useEffect(()=>{setChoice(localStorage.getItem('clt-analytics'));const reset=()=>setChoice(null);window.addEventListener('clt-consent-reset',reset);return()=>window.removeEventListener('clt-consent-reset',reset);},[]);
 useEffect(()=>{if(choice!=='yes'||mode!=='live'||!process.env.NEXT_PUBLIC_META_PIXEL_ID)return;if(!window.fbq){const f=function(...args:unknown[]){if(f.callMethod)f.callMethod(...args);else f.queue!.push(args);} as NonNullable<Window['fbq']>;f.queue=[];f.loaded=true;f.version='2.0';f.push=f;window.fbq=f;window._fbq=f;const s=document.createElement('script');s.src='https://connect.facebook.net/en_US/fbevents.js';s.async=true;document.head.appendChild(s);f('init',process.env.NEXT_PUBLIC_META_PIXEL_ID);}window.fbq('consent','grant');window.fbq('track','PageView');},[choice,path,mode]);
 function save(v:string){localStorage.setItem('clt-analytics',v);if(v==='no')window.fbq?.('consent','revoke');setChoice(v);}
 if(choice!==null)return null;return <aside className="consent" aria-label="Cookie preferences"><p>Our essentials keep your bag ready. May we also use analytics to improve your experience?</p><div><button onClick={()=>save('no')}>Essentials only</button><button onClick={()=>save('yes')}>Allow analytics <ArrowRight size={13}/></button></div></aside>;
}
