import {whatsappAvailable} from './whatsapp';
import {applyCoupon} from './coupons';
import { and, eq, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db, mode } from './db';
import { products, orders, events, notifications, type Customer } from './schema';
import { storefront, shippingPaise, sampleCatalogue, quote, type Catalogue, type SetItem } from './catalog';
import { hash, safeEqual, token } from './security';
export type Order=typeof orders.$inferSelect;
const memory=globalThis as unknown as { cltDemo?:Map<string,Order> };
const demo=()=>memory.cltDemo??=new Map();
export async function catalogue(admin=false):Promise<Catalogue>{
 if(mode()==='demo')return admin?sampleCatalogue:storefront(sampleCatalogue);
 const rows=await db().select().from(products);
 const byId=new Map(rows.map(r=>[r.id,r]));
 function product<T extends {id:string;price:number;price10?:number;stock:number}>(base:T):T{
  const row=byId.get(base.id);
  // Older rows have a single upgrade. Keep inventory, use workbook prices until admin saves both sizes.
  if(!row){
   if(!sampleCatalogue.perfumes.some(p=>p.id===base.id))throw new Error('Catalogue setup incomplete.');
   return {...base,stock:mode()==='live'?0:base.stock};
  }
  const saved=row.data;
  const prices=saved.price10!==undefined ? {price:saved.price,price10:saved.price10}
    : base.price10===undefined && (saved.price!==50000 || 'bundlePricing' in saved) ? {price:saved.price} : {};
  return {...base,...prices,...(base.id.endsWith('-10ml')?{published:'published' in saved&&saved.published===true}:{}),sample:saved.sample,stock:row.stock};
 }
 const cat={cases:sampleCatalogue.cases.map(product),perfumes:sampleCatalogue.perfumes.map(product),trio:product(sampleCatalogue.trio)};
 return admin?cat:storefront(cat);
}
export function shipping(){return shippingPaise;}
export async function publicCatalogue(){return {...await catalogue(),mode:mode(),whatsappAvailable:whatsappAvailable(mode()),shipping:shipping(),sample:mode()!=='live'};}
export async function razorpay(path:string,options:RequestInit={}){
 const m=mode();const key=process.env.RAZORPAY_KEY_ID||'';const secret=process.env.RAZORPAY_KEY_SECRET||'';
 if(m==='demo'||!secret||!key.startsWith(m==='live'?'rzp_live_':'rzp_test_'))throw new Error('Matching Razorpay credentials are not configured.');
 const response=await fetch('https://api.razorpay.com/v1/'+path,{...options,headers:{Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json',...options.headers},signal:AbortSignal.timeout(15000),cache:'no-store'});
 if(!response.ok)throw new Error('Payment provider is unavailable. Please retry shortly.');
 return response.json();
}
export function demand(items:SetItem[]){const out=new Map<string,number>();for(const i of items){for(const id of [i.caseId,...i.perfumeIds])out.set(id,(out.get(id)||0)+i.quantity);}return [...out].sort(([a],[b])=>a.localeCompare(b));}
export async function createOrder(items:SetItem[],customer:Customer,idempotency:string,access:string,coupon?:string,expectedTotal?:number){
 customer={...customer,whatsapp:whatsappAvailable(mode())&&customer.whatsapp};
 const cat=await catalogue();const m=mode();const ship=shipping();
 if(m==='live'&&(ship===null||process.env.LIVE_LAUNCH_APPROVED!=='true'||cat.cases.some(p=>p.sample)||cat.perfumes.some(p=>p.sample)))throw new Error('The store is being prepared for launch. Live checkout is not available yet.');
 if(m!=='demo'&&(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET||!process.env.RAZORPAY_WEBHOOK_SECRET))throw new Error('Configure Razorpay test credentials and webhook secret before checkout.');
 const base=quote(items,cat,ship);
 const q=await applyCoupon(base,coupon??'');
 if(expectedTotal!==undefined && expectedTotal!==q.total)throw new Error('This checkout total changed. Refresh and check your total before paying.');
 const requestHash=hash(JSON.stringify({items,customer,coupon:coupon?.trim().toUpperCase(),expectedTotal}));
 const matches=(o:Order)=>{if(o.requestHash!==requestHash||!safeEqual(o.tokenHash,hash(access)))throw new Error('This checkout attempt does not match. Start a new checkout.');return o;};
 const row:Order={id:'CLT-'+randomUUID().slice(0,8).toUpperCase(),tokenHash:hash(access),idempotency,requestHash,customer,quote:q,mode:m,status:'pending',razorpayOrderId:null,paymentId:null,stockHeld:true,lastPaymentFailure:null,tracking:null,fulfilment:'unfulfilled',createdAt:new Date(),expiresAt:new Date(Date.now()+30*60*1000),paidAt:null};
 if(m==='demo'){const existing=[...demo().values()].find(o=>o.idempotency===idempotency);if(existing)return matches(existing);for(const[id,qty]of demand(items)){const p=[...cat.cases,...cat.perfumes].find(p=>p.id===id);if(!p||p.stock<qty)throw new Error('A selected item is out of stock.');}demo().set(row.id,row);return row;}
 // Serialise repeated checkout requests before reserving inventory.
 const order=await db().transaction(async tx=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${idempotency}))`);
  const[existing]=await tx.select().from(orders).where(eq(orders.idempotency,idempotency));if(existing)return matches(existing);
  // Create missing test inventory only when a new scent is actually ordered.
  if(m==='test'){
   const needed=new Map(demand(items));
   const additions=sampleCatalogue.perfumes.filter(p=>needed.has(p.id)).map(p=>({id:p.id,kind:'perfume',data:p,stock:p.stock}));
   if(additions.length)await tx.insert(products).values(additions).onConflictDoNothing();
  }
  for(const[id,qty]of demand(items)){const updated=await tx.update(products).set({stock:sql`${products.stock}-${qty}`}).where(and(eq(products.id,id),sql`${products.stock} >= ${qty}`)).returning();if(!updated.length)throw new Error('A selected item just sold out. Please update your bag.');}
  const[created]=await tx.insert(orders).values(row).returning();return created;
 });
 if(order.razorpayOrderId)return order;
 // One provider order per local order, including concurrent request retries.
 return db().transaction(async tx=>{
  const[current]=await tx.select().from(orders).where(eq(orders.id,order.id)).for('update');
  if(current.razorpayOrderId)return current;
  if(current.status!=='pending')throw new Error('Start a new checkout attempt.');
  const rp=await razorpay('orders',{method:'POST',body:JSON.stringify({amount:current.quote.total,currency:'INR',receipt:order.id,notes:{clt_order_id:order.id,mode:m}})});
  const[updated]=await tx.update(orders).set({razorpayOrderId:rp.id}).where(eq(orders.id,order.id)).returning();return updated;
 });
}
export async function getOrder(id:string,access:string){const o=mode()==='demo'?demo().get(id):(await db().select().from(orders).where(eq(orders.id,id)))[0];if(!o||!access||!safeEqual(o.tokenHash,hash(access)))throw new Error('Order not found.');return o;}
export function publicOrder(o:Order){return {id:o.id,status:o.status,mode:o.mode,quote:o.quote,createdAt:o.createdAt,fulfilment:o.fulfilment,tracking:o.tracking,whatsapp:o.customer.whatsapp};}
export async function simulate(id:string,access:string,result:'success'|'failed'){
 if(mode()!=='demo')throw new Error('Simulation is disabled.');const o=await getOrder(id,access);
 if(o.status==='paid')return o;o.status=result==='success'?'paid':'failed';o.paymentId=result==='success'?'demo_'+token().slice(0,12):null;o.paidAt=result==='success'?new Date():null;return o;
}
export async function confirmPayment(paymentId:string,eventId?:string){
 const payment=await razorpay('payments/'+encodeURIComponent(paymentId));
 if(payment.status==='failed'){
  await db().update(orders).set({lastPaymentFailure:'Failed payment: '+payment.id}).where(and(eq(orders.razorpayOrderId,payment.order_id),eq(orders.mode,mode()),eq(orders.status,'pending')));
  return false;
 }
 if(payment.status!=='captured')return false;
 return db().transaction(async tx=>{
  const[o]=await tx.select().from(orders).where(eq(orders.razorpayOrderId,payment.order_id)).for('update');
  if(!o)throw new Error('Payment order not found.');
  if(o.mode!==mode()||payment.currency!=='INR'||payment.amount!==o.quote.total)throw new Error('Payment details do not match the order.');
  if(eventId){const inserted=await tx.insert(events).values({id:eventId}).onConflictDoNothing().returning();if(!inserted.length)return true;}
  if(o.status==='paid'||o.status==='paid_review')return true;
  let held=o.stockHeld;let status='paid';
  if(!held){
   const quantities=demand(o.quote.lines);
   // Lock all products before deciding whether a late payment can be fulfilled.
   const inventory=[];for(const[id,qty]of quantities){const[p]=await tx.select().from(products).where(eq(products.id,id)).for('update');inventory.push({p,id,qty});}
   if(inventory.some(({p,qty})=>!p||p.stock<qty))status='paid_review';
   else{for(const{id,qty}of inventory)await tx.update(products).set({stock:sql`${products.stock}-${qty}`}).where(eq(products.id,id));held=true;}
  }
  await tx.update(orders).set({status,paymentId,paidAt:new Date(),stockHeld:held}).where(eq(orders.id,o.id));
  if(process.env.NOTIFICATIONS_ENABLED==='true')for(const channel of o.customer.whatsapp?['email','whatsapp']:['email'])await tx.insert(notifications).values({id:o.id+':'+channel,orderId:o.id,channel}).onConflictDoNothing();
  return true;
 });
}
export async function reconcileOrders(){
 if(mode()==='demo')return {checked:0};
 const pending=await db().select().from(orders).where(eq(orders.status,'pending')).limit(40);
 for(const o of pending){
  if(o.razorpayOrderId){const data=await razorpay('orders/'+o.razorpayOrderId+'/payments');const captured=data.items?.find((p:{status:string})=>p.status==='captured');if(captured){await confirmPayment(captured.id);continue;}for(const payment of data.items||[])if(payment.status==='failed')await confirmPayment(payment.id);if(data.items?.some((p:{status:string})=>p.status==='authorized'))continue;}
  if(o.expiresAt.getTime()>Date.now())continue;
  await db().transaction(async tx=>{const[current]=await tx.select().from(orders).where(eq(orders.id,o.id)).for('update');if(current.status!=='pending')return;if(current.stockHeld)for(const[id,qty]of demand(current.quote.lines))await tx.update(products).set({stock:sql`${products.stock}+${qty}`}).where(eq(products.id,id));await tx.update(orders).set({status:'expired',stockHeld:false}).where(eq(orders.id,o.id));});
 }
 return {checked:pending.length};
}
