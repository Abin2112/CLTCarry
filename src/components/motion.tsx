'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

export function Motion(){
 const path=usePathname();
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const animations:Animation[]=[];
  const main=document.querySelector('main');
  if(main)animations.push(main.animate([{opacity:.2},{opacity:1}],{duration:550,easing:'ease-out'}));
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   const el=entry.target as HTMLElement;
   animations.push(el.animate([{opacity:.15,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],{duration:850,easing:'cubic-bezier(.2,.65,.2,1)',delay:Number(el.dataset.motionDelay||0)}));
   observer.unobserve(el);
  }),{threshold:.08});
  const targets=document.querySelectorAll('main:not(.home-page) .page-intro, main .case-card, main .about-case-pair figure, main .original-feature-grid li, main .product-info, main .product-gallery, main .fragrance-card, .footer-top, .footer-brand');
  targets.forEach((el,i)=>{(el as HTMLElement).dataset.motionDelay=String((i%4)*65);observer.observe(el);});
  return()=>{observer.disconnect();animations.forEach(a=>a.cancel());};
 },[path]);
 return null;
}
