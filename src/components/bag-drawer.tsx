'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,type RefObject} from 'react';
import {ArrowRight,Minus,Plus,X} from 'lucide-react';
import {money,quote,shippingPaise,supplement,type Quote} from '@/lib/catalog';
import {CasePhoto} from './case-photos';
import {CouponField} from './coupon-field';
import {useStore} from './store-provider';

const steps=['Pick your scent','Pick your size and case colour','Switch, refill or upgrade','Curate your collection'];

export function BagDrawer({dialog}:{dialog:RefObject<HTMLDialogElement|null>}){
 const {items,catalogue,shipping,quantity,remove,coupon,loaded,error}=useStore();
 const path=usePathname();
 useEffect(()=>{dialog.current?.close()},[path,dialog]);
 const close=()=>dialog.current?.close();
 const editHref=(id:string,caseId:string)=>'/build?'+new URLSearchParams({case:caseId,edit:id});
 const count=items.reduce((sum,i)=>sum+i.quantity,0);
 let bag:Quote|undefined;
 try{if(items.length)bag=quote(items,catalogue,shipping??shippingPaise)}catch{/* Allow stale selections to be removed below. */}
 const total=(bag?.total??0)-(coupon.active?.discount??0);
 return <dialog ref={dialog} aria-labelledby="bag-title" className="bag-drawer"
   onClick={event=>{if(event.target===event.currentTarget)close()}}>
  <div className="bag-shell">
   <div className="bag-heading">
    <h2 id="bag-title">Your bag <sup>{count}</sup></h2>
    <button aria-label="Close bag" onClick={close}><X/></button>
   </div>
   <div className="bag-ticker">
    {steps.map((step,i)=><span key={step}>{i+1}. {step}</span>)}
   </div>
   <div className="bag-scroll">
    {!items.length?<div className="bag-empty"><h3>Your bag is empty.</h3>
     <Link href="/shop" onClick={close}>Explore the collection <ArrowRight size={16}/></Link></div>
    :!bag?<><p>A saved selection is unavailable.</p>
     {items.filter(i=>!catalogue.cases.some(c=>c.id===i.caseId)||i.perfumeIds.some(id=>!catalogue.perfumes.some(p=>p.id===id))).map(i=>
       <button key={i.id} onClick={()=>remove(i.id)}>Remove {i.caseId} ×</button>)}</>
    :<>
     {bag.lines.map(line=><article className="bag-set" key={line.id}>
       <CasePhoto item={line.case}/>
       <div>
        <div className="bag-row"><h3>{line.case.name}</h3>
         <button aria-label={'Remove '+line.case.name+' set'} onClick={()=>remove(line.id)}><X size={18}/></button></div>
        <div className="bag-row">Case <span>{money(line.case.price*line.quantity)}</span></div>
        <div className="bag-row">Perfume trio <span>{money(line.trioPrice*line.quantity)}</span></div>
        {line.perfumes.map(p=><div key={p.id} className="bag-row bag-scent"><span>{p.name}</span><span>{supplement(p.price*line.quantity)}</span></div>)}
        <div className="bag-row bag-controls">
         <div><button aria-label={'Decrease '+line.case.name+' quantity'} disabled={line.quantity<=1} onClick={()=>quantity(line.id,line.quantity-1)}><Minus size={14}/></button>
         <span key={line.quantity}>{line.quantity}</span>
         <button aria-label={'Increase '+line.case.name+' quantity'} disabled={line.quantity>=5} onClick={()=>quantity(line.id,line.quantity+1)}><Plus size={14}/></button></div>
         {path==='/build'?<a href={editHref(line.id,line.caseId)}>Edit perfumes</a>:
           <Link onClick={close} href={editHref(line.id,line.caseId)}>Edit perfumes</Link>}
        </div>
       </div>
     </article>)}
     <Link className="bag-add" href="/shop" onClick={close}><Plus size={16}/> Add another case</Link>
    </>}
   </div>
   {bag&&<div className="bag-bill">
    <CouponField/>
    <div className="bag-row">Subtotal <span>{money(bag.subtotal)}</span></div>
    <div className="bag-row">Shipping <span>{money(bag.shipping)}</span></div>
    {coupon.active&&<div className="bag-row">Discount <span>−{money(coupon.active.discount)}</span></div>}
    <strong className="bag-row" aria-live="polite">Total <span>{coupon.checking?'…':money(total)}</span></strong>
    {error&&<p role="alert">{error}</p>}
    {loaded&&!coupon.checking?<Link href="/checkout" className="bag-pay" onClick={close}>Checkout <ArrowRight size={19}/></Link>
     :<button disabled className="bag-pay">Checkout</button>}
    <button className="bag-continue" onClick={close}>Continue shopping</button>
   </div>}
  </div>
 </dialog>;
}
