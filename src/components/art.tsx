'use client';
import {useId} from 'react';
import type {CaseItem} from '@/lib/catalog';
export function CaseArt({item,open=false,className=''}:{item:Pick<CaseItem,'name'|'color'|'accent'>;open?:boolean;className?:string}){
 const uid=useId().replace(/:/g,'');
 return <svg className={'case-art '+className} viewBox="0 0 380 480" role="img" aria-label={`${item.name} C*LT case, illustrative render${open?', open with three atomisers':''}`}>
  <defs>
   <linearGradient id={uid+'body'} x1="0" y1="0" x2="1" y2=".25"><stop stopColor="#0c0b0a"/><stop offset=".13" stopColor={item.accent}/><stop offset=".25" stopColor={item.color}/><stop offset=".65" stopColor={item.color}/><stop offset=".92" stopColor="#171411"/><stop offset="1" stopColor={item.accent}/></linearGradient>
   <linearGradient id={uid+'rim'} x1="0" y1="0" x2="1" y2="1"><stop stopColor={item.accent}/><stop offset=".4" stopColor={item.color}/><stop offset=".8" stopColor="#100c0b"/><stop offset="1" stopColor={item.accent}/></linearGradient>
   <linearGradient id={uid+'metal'}><stop stopColor="#4f4a3e"/><stop offset=".28" stopColor="#e9dfc2"/><stop offset=".5" stopColor="#87795d"/><stop offset=".8" stopColor="#d4c3a1"/><stop offset="1" stopColor="#494333"/></linearGradient>
   <filter id={uid+'shadow'} x="-60%" y="-30%" width="220%" height="200%"><feDropShadow dx="8" dy="24" stdDeviation="13" floodColor="#000" floodOpacity=".4"/></filter>
  </defs>
  <ellipse cx="194" cy="431" rx="110" ry="15" fill="#000" opacity=".12"/>
  <g filter={`url(#${uid}shadow)`} transform="rotate(-12 190 240)">
   {open&&<g>{[122,190,258].map(x=><g key={x}><rect x={x-24} y="82" width="48" height="122" rx="15" fill={`url(#${uid}metal)`}/><rect x={x-10} y="66" width="20" height="30" rx="5" fill="#282622"/><circle cx={x} cy="74" r="3" fill="#b6aa8b"/></g>)}</g>}
   <rect x="80" y={open?157:79} width="223" height={open?253:331} rx="47" fill={`url(#${uid}body)`} stroke={item.accent} strokeOpacity=".4"/>
   {!open&&<><path d="M81 165H301" stroke="#090807" strokeWidth="5"/><path d="M84 162H300" stroke={item.accent} strokeOpacity=".45"/></>}
   <g fill="none" stroke={`url(#${uid}rim)`} strokeWidth="11" strokeLinecap="round">
    <path d="M88 113C134 161 163 98 199 86S281 91 291 117"/>
    <path d="M90 206C124 178 132 190 158 232S213 295 260 236S294 172 301 183"/>
    <path d="M83 306C122 269 150 249 178 279S178 362 226 366S281 337 299 311"/>
    <path d="M105 394C133 358 138 338 115 307"/>
   </g>
   <path d="M97 116C94 95 112 89 129 88" stroke="#fff" strokeOpacity=".23" strokeWidth="2" fill="none"/>
   <text x="190" y="339" textAnchor="middle" fill={item.accent} opacity=".7" fontFamily="Georgia,serif" fontSize="28" fontStyle="italic">c*lt</text>
  </g>
 </svg>;
}
export function Vial({color,className=''}:{color:string;className?:string}){const id=useId().replace(/:/g,'');return <svg className={'vial-art '+className} viewBox="0 0 150 210" aria-hidden="true"><defs><linearGradient id={id}><stop stopColor="#ddd2b6"/><stop offset=".32" stopColor="#fff8e8"/><stop offset=".62" stopColor="#c1b49a"/><stop offset="1" stopColor="#f5e9cd"/></linearGradient></defs><ellipse cx="78" cy="192" rx="30" ry="7" fill="#1c1b16" opacity=".08"/><rect x="49" y="48" width="53" height="139" rx="12" fill={color} opacity=".75"/><rect x="49" y="48" width="53" height="139" rx="12" fill="none" stroke="#fff" strokeOpacity=".6"/><rect x="49" y="23" width="53" height="37" rx="5" fill={`url(#${id})`}/><rect x="56" y="102" width="39" height="56" fill="#f4efe4"/><text x="75" y="129" textAnchor="middle" fontSize="16" fontFamily="Georgia" fill="#2f2e28">c*lt</text><path d="M60 69v22" stroke="#fff" strokeWidth="3" opacity=".6"/></svg>;}
