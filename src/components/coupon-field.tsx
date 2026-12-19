'use client';
import {useState} from 'react';
import {useStore} from './store-provider';

export function CouponField({disabled=false}:{disabled?:boolean}){
 const {coupon:{active,custom,checking,error,apply},loaded}=useStore();
 const [code,setCode]=useState('');
 return <>
   <form className="checkout-coupon" onSubmit={e=>{
     e.preventDefault();
     if(!disabled&&!checking&&loaded&&!custom&&code.trim())apply(code);
   }}>
    {custom&&active?<><span>{active.code} applied</span>
      <button type="button" disabled={disabled} onClick={()=>{setCode('');apply('')}}>Remove</button></>:<>
      <input aria-label="Coupon code" placeholder="Coupon code" maxLength={40} value={code}
        disabled={checking||disabled} onChange={e=>{setCode(e.target.value);if(error)apply('')}}/>
      <button disabled={!loaded||checking||disabled||!code.trim()}>{checking?'Checking…':'Apply'}</button>
    </>}
   </form>
   {error&&<p role="alert">{error}</p>}
 </>;
}
