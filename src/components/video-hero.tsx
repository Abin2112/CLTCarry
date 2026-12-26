"use client";
import Link from 'next/link';
import {useEffect,useRef} from 'react';

type Player = {destroy:()=>void};
declare global {interface Window {CLTFrameSequence?:new (options:Record<string,unknown>)=>Player}}
export function VideoHero(){
 const section=useRef<HTMLElement>(null),canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  let cancelled=false,player:Player|undefined;
  const script=document.createElement('script');
  script.src='/media/vault/player.js';
  script.onload=()=>{void fetch('/media/vault/manifest.json').then(r=>{if(!r.ok)throw new Error('Manifest unavailable');return r.json();}).then(manifest=>{
   if(cancelled||!window.CLTFrameSequence)return;
   player=new window.CLTFrameSequence({section:section.current,canvas:canvas.current,manifest,basePath:'/media/vault/',holdEnd:.1,
     onFrame:()=>{if(!cancelled)canvas.current?.classList.add('frame-ready');}
   });
  }).catch(()=>{});};
  document.body.appendChild(script);
  return()=>{cancelled=true;player?.destroy();script.remove();};
 },[]);
 return <section ref={section} className="vault" aria-labelledby="vault-title"><div className="vault-sticky">
  <picture className="vault-poster"><source media="(orientation: landscape)" srcSet="/media/vault/DESKTOP_16x9/01_UNLOCK/frame_0001.webp"/><img src="/media/vault/01_UNLOCK/frame_0001.webp" fetchPriority="high" alt="The locked C*LT vault"/></picture>
  <canvas ref={canvas} aria-label="Scroll to unlock the vault and reveal the C*LT case, its three decants and embossed logo." role="img"/>
  <div className="vault-copy"><div><p className="eyebrow">SCROLL TO UNLOCK</p><h1 id="vault-title">Your next scent is in the <em>vault</em></h1></div><Link className="text-link" href="#collection">Discover the collection ↗</Link></div>
 </div></section>;
}
