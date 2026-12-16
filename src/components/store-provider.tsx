'use client';
import {createContext,useContext,useEffect,useState, type ReactNode} from 'react';
import {quote,shippingPaise,saveSet,sampleCatalogue,type Catalogue,type SetItem} from '@/lib/catalog';
type Store={coupon:ReturnType<typeof useBagCoupon>;catalogue:Catalogue;items:SetItem[];loaded:boolean;error:string;mode:string;shipping:number|null;add:(item:SetItem)=>void;remove:(id:string)=>void;quantity:(id:string,n:number)=>void;clear:()=>void};
function useBagCoupon(items:SetItem[],catalogue:Catalogue,shipping:number|null,loaded:boolean){
 const [code,setCode]=useState('');
 const [revision,retry]=useState(0);
 const [result,setResult]=useState<{key:string;discount?:number;error?:string}>();
 useEffect(()=>{try{setCode(sessionStorage.getItem('clt-coupon')||'')}catch{}},[]);
 const key=JSON.stringify([code,items,revision]);
 useEffect(()=>{
   if(!loaded)return;
   if(!items.length&&code){setCode('');return;}
   try{if(code)sessionStorage.setItem('clt-coupon',code);else sessionStorage.removeItem('clt-coupon')}catch{}
   if(!code){setResult(undefined);return;}
   const request=new AbortController();
   async function validate(){
     try{
       const base=quote(items,catalogue,shipping??shippingPaise);
       const response=await fetch('/api/coupon',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items,coupon:code}),signal:request.signal});
       const data=await response.json();
       if(!response.ok)throw new Error(data.error);
       if(data.total!==base.total-data.coupon.discount)throw new Error('Prices changed. Refresh and try again.');
       if(!request.signal.aborted)setResult({key,discount:data.coupon.discount});
     }catch(e){
       if(!request.signal.aborted){
         setResult({key,error:e instanceof Error?e.message:'Unable to apply coupon.'});
         try{sessionStorage.removeItem('clt-coupon')}catch{}
       }
     }
   }
   validate();
   return ()=>request.abort();
 },[code,items,catalogue,shipping,loaded,key]);
 const current=result?.key===key?result:undefined;
 return {active:current?.discount?{code,discount:current.discount}:null,
   checking:!!code&&!!items.length&&!current,error:current?.error,
   apply:(value:string)=>{retry(n=>n+1);setCode(value.trim().toUpperCase())}};
}
const Context=createContext<Store|null>(null);
export function StoreProvider({children}:{children:ReactNode}){
 const[catalogue,setCatalogue]=useState<Catalogue>(sampleCatalogue);const[items,setItems]=useState<SetItem[]>([]);const[loaded,setLoaded]=useState(false);const[hydrated,setHydrated]=useState(false);const[error,setError]=useState('');const[mode,setMode]=useState('demo');const[shipping,setShipping]=useState<number|null>(null);
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('clt-bag-v1')||'[]');if(Array.isArray(saved))setItems(saved.filter(i=>typeof i.id==='string'&&typeof i.caseId==='string'&&Array.isArray(i.perfumeIds)&&i.perfumeIds.length===3&&new Set(i.perfumeIds).size===3&&Number.isInteger(i.quantity)&&i.quantity>0&&i.quantity<=5).slice(0,10));}catch{}setHydrated(true);
  fetch('/api/catalog').then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setCatalogue({trio:d.trio,cases:d.cases,perfumes:d.perfumes});setMode(d.mode);setShipping(d.shipping);setLoaded(true);}).catch(()=>setError('The catalogue could not load. Refresh before checkout.'));
 },[]);
 useEffect(()=>{if(hydrated)localStorage.setItem('clt-bag-v1',JSON.stringify(items));},[items,hydrated]);
 const coupon=useBagCoupon(items,catalogue,shipping,loaded);
 return <Context.Provider value={{coupon,catalogue,items,loaded,error,mode,shipping,add:item=>setItems(prev=>saveSet(prev,item)),remove:id=>setItems(p=>p.filter(i=>i.id!==id)),quantity:(id,n)=>setItems(p=>p.map(i=>i.id===id?{...i,quantity:Math.max(1,Math.min(5,n))}:i)),clear:()=>setItems([])}}>{children}</Context.Provider>;
}
export const useStore=()=>{const c=useContext(Context);if(!c)throw new Error('StoreProvider missing');return c;};
