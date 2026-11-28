'use client';
import {createContext,useContext,useEffect,useState, type ReactNode} from 'react';
import {sampleCatalogue,type Catalogue,type SetItem} from '@/lib/catalog';
type Store={catalogue:Catalogue;items:SetItem[];loaded:boolean;error:string;mode:string;shipping:number|null;add:(item:SetItem)=>void;remove:(id:string)=>void;quantity:(id:string,n:number)=>void;clear:()=>void};
const Context=createContext<Store|null>(null);
export function StoreProvider({children}:{children:ReactNode}){
 const[catalogue,setCatalogue]=useState<Catalogue>(sampleCatalogue);const[items,setItems]=useState<SetItem[]>([]);const[loaded,setLoaded]=useState(false);const[hydrated,setHydrated]=useState(false);const[error,setError]=useState('');const[mode,setMode]=useState('demo');const[shipping,setShipping]=useState<number|null>(null);
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('clt-bag-v1')||'[]');if(Array.isArray(saved))setItems(saved.filter(i=>typeof i.id==='string'&&typeof i.caseId==='string'&&Array.isArray(i.perfumeIds)&&i.perfumeIds.length===3&&new Set(i.perfumeIds).size===3&&Number.isInteger(i.quantity)&&i.quantity>0&&i.quantity<=5).slice(0,10));}catch{}setHydrated(true);
  fetch('/api/catalog').then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setCatalogue({cases:d.cases,perfumes:d.perfumes});setMode(d.mode);setShipping(d.shipping);setLoaded(true);}).catch(()=>setError('The catalogue could not load. Refresh before checkout.'));
 },[]);
 useEffect(()=>{if(hydrated)localStorage.setItem('clt-bag-v1',JSON.stringify(items));},[items,hydrated]);
 return <Context.Provider value={{catalogue,items,loaded,error,mode,shipping,add:item=>setItems(prev=>[...prev.filter(i=>i.id!==item.id),item].slice(-10)),remove:id=>setItems(p=>p.filter(i=>i.id!==id)),quantity:(id,n)=>setItems(p=>p.map(i=>i.id===id?{...i,quantity:Math.max(1,Math.min(5,n))}:i)),clear:()=>setItems([])}}>{children}</Context.Provider>;
}
export const useStore=()=>{const c=useContext(Context);if(!c)throw new Error('StoreProvider missing');return c;};
