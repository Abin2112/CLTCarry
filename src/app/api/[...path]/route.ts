import {after} from 'next/server';
function queueReceiptDelivery(paymentId:string){
 if(process.env.NOTIFICATIONS_ENABLED==='true') after(async()=>{
   try{await deliverNotifications(paymentId)}
   catch{console.error('Payment notification worker unavailable. Pending jobs will retry.')}
 });
}
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, desc, inArray, sql } from 'drizzle-orm';
import {applyCoupon,listCoupons} from '@/lib/coupons';
import {quote,shippingPaise,sampleCatalogue} from '@/lib/catalog';
import { catalogue, publicCatalogue, createOrder, getOrder, publicOrder, simulate, confirmPayment, reconcileOrders } from '@/lib/store';
import { body, requireOrigin, limit, hash, safeEqual, validSignature, requireAdmin, signAdmin } from '@/lib/security';
import { mode, db } from '@/lib/db';
import { notifications, orders, products, coupons } from '@/lib/schema';
import { deliverNotifications } from '@/lib/notifications';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const item=z.object({id:z.string().min(1).max(80),caseId:z.string().max(80),perfumeIds:z.array(z.string().max(80)).length(3),quantity:z.number().int().min(1).max(5)});
const customer=z.object({name:z.string().trim().min(2).max(100),email:z.email().max(254).transform(s=>s.toLowerCase()),phone:z.string().regex(/^\+91[6-9]\d{9}$/,'Enter a valid Indian mobile number.'),address:z.string().trim().min(8).max(300),city:z.string().trim().min(2).max(80),state:z.string().min(2).max(80),pincode:z.string().regex(/^[1-9]\d{5}$/,'Enter a six-digit PIN code.'),whatsapp:z.boolean()});
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
function failure(error:unknown){if(error instanceof z.ZodError)return json({error:error.issues[0]?.message||'Please check your details.'},400);const msg=error instanceof Error?error.message:'Request failed.';const safe=/^(Add |Choose |Quantity|One of|Shipping|The store|Configure|Matching|Payment provider|This request|This checkout|Start a new|A selected|Too many|Order not|Admin sign|Invalid |Enter |Simulation|Request too|Payment details)/.test(msg);return json({error:safe?msg:'Unable to complete this request. Check configuration or try again.'},msg.includes('Admin sign')?401:400);}
type Context={params:Promise<{path:string[]}>};
export async function GET(req:Request,ctx:Context){try{const p=(await ctx.params).path;
 if(p[0]==='catalog')return json(await publicCatalogue());
 if(p[0]==='orders'&&p[1])return json(publicOrder(await getOrder(p[1],req.headers.get('x-order-token')||'')));
 if(p[0]==='admin'){requireAdmin(req);if(mode()==='demo')return json({catalogue:await catalogue(true),coupons:await listCoupons(),orders:[],notifications:[],demo:true});return json({catalogue:await catalogue(true),coupons:await listCoupons(),orders:await db().select({id:orders.id,status:orders.status,lastPaymentFailure:orders.lastPaymentFailure,customer:orders.customer,quote:orders.quote,createdAt:orders.createdAt,tracking:orders.tracking,fulfilment:orders.fulfilment,mode:orders.mode}).from(orders).orderBy(desc(orders.createdAt)).limit(100),notifications:await db().select().from(notifications).limit(100),demo:false});}
 return json({error:'Not found.'},404);
}catch(e){return failure(e);}}
export async function POST(req:Request,ctx:Context){const p=(await ctx.params).path;try{
 if(p[0]==='webhooks'&&p[1]==='razorpay'){
  if(mode()==='demo')return json({error:'Webhooks disabled in demo.'},400);
  const raw=await req.text();if(Buffer.byteLength(raw)>1000000)return json({error:'Payload too large.'},413);
  const secret=process.env.RAZORPAY_WEBHOOK_SECRET;const signature=req.headers.get('x-razorpay-signature')||'';
  if(!secret||!validSignature(raw,signature,secret))return json({error:'Invalid signature.'},401);
  const payload=JSON.parse(raw);const payment=payload.payload?.payment?.entity;
  if(['payment.captured','order.paid','payment.failed'].includes(payload.event)&&payment?.id){
    if(await confirmPayment(payment.id,req.headers.get('x-razorpay-event-id')||hash(raw)))queueReceiptDelivery(payment.id);
  }
  return json({received:true});
 }
 if(p[0]==='jobs'){
  const secret=process.env.JOBS_SECRET;if(!secret||secret.length<32||!safeEqual(req.headers.get('authorization')||'','Bearer '+secret))return json({error:'Unauthorized.'},401);
  return json({reconciliation:await reconcileOrders(),notifications:await deliverNotifications()});
 }
 requireOrigin(req);
 if(p[0]==='admin'&&p[1]==='login'){
  await limit('admin-login',10,900);const data=z.object({password:z.string().max(256)}).parse(await body(req));const password=process.env.ADMIN_PASSWORD;
  if(!password||password.length<16||!safeEqual(hash(data.password),hash(password)))return json({error:'Invalid password or admin is not configured.'},401);
  const res=json({ok:true});res.cookies.set('clt_admin',signAdmin(),{httpOnly:true,secure:new URL(req.url).protocol==='https:',sameSite:'strict',path:'/',maxAge:8*60*60});return res;
 }
 if(p[0]==='admin'&&p[1]==='logout'){const res=json({ok:true});res.cookies.delete('clt_admin');return res;}
 if(p[0]==='admin'){
  requireAdmin(req);if(mode()==='demo')return json({error:'Demo catalogue is read-only. Configure Neon to save changes.'},400);
  if(p[1]==='coupons'){
   const {action,code,rupees,enabled}=z.object({
    action:z.enum(['create','update']),
    code:z.string().trim().min(1).max(40).regex(/^[a-zA-Z0-9_-]+$/,'Use letters, numbers, hyphens or underscores.').toUpperCase(),
    rupees:z.number().int().positive().max(100000),
    enabled:z.boolean()
   }).strict().parse(await body(req));
   if(code==='WELCOME10'||code==='CART15')return json({error:'That code is reserved for a built-in discount.'},409);
   const values={amount:rupees*100,enabled};
   if(action==='create'){
    const created=await db().insert(coupons).values({code,...values}).onConflictDoNothing().returning();
    if(!created.length)return json({error:'That coupon already exists.'},409);
   }else{
    const updated=await db().update(coupons).set(values).where(eq(coupons.code,code)).returning();
    if(!updated.length)return json({error:'Coupon not found.'},404);
   }
   return json({ok:true});
  }
  if(p[1]==='ten-ml'){
   const {published}=z.object({published:z.boolean()}).strict().parse(await body(req));
   const ids=sampleCatalogue.cases.filter(c=>c.id.endsWith('-10ml')).map(c=>c.id);
   await db().transaction(async tx=>{
    const saved=await tx.update(products).set({
     data:sql`jsonb_set(${products.data}, '{published}', to_jsonb(${published}::boolean))`
    }).where(inArray(products.id,ids)).returning({id:products.id});
    if(saved.length!==ids.length)throw new Error('Missing 10 ml case inventory.');
   });
   return json({ok:true});
  }
  if(p[1]==='product'){
   const price=z.number().int().min(0).max(10000000);
   const d=z.object({id:z.string(),price,price10:price.optional(),previousStock:z.number().int().nonnegative(),stock:z.number().int().min(0).max(100000),sample:z.boolean()}).parse(await body(req));
   const base=[sampleCatalogue.trio,...sampleCatalogue.cases,...sampleCatalogue.perfumes].find(p=>p.id===d.id);
   if(!base || (base.price10===undefined)!==(d.price10===undefined))return json({error:'Check the product and both size prices.'},400);
   const kind='brand' in base?'perfume':base.id==='trio-base'?'pricing':'case';
   if((kind==='case'&&d.price<49900)||(kind==='pricing'&&Math.min(d.price,d.price10!)<100000))
     return json({error:'Minimum case price is ₹499 and minimum trio price is ₹1,000.'},400);
   const {previousStock,...values}=d;
   const data={...base,...values,bundlePricing:true};
   const saved=await db().insert(products).values({id:d.id,kind,data,stock:d.stock})
    .onConflictDoUpdate({target:products.id,set:{data:d.id.endsWith('-10ml')?sql`jsonb_set(${JSON.stringify(data)}::jsonb, '{published}', coalesce(${products.data}->'published','false'::jsonb))`:data,stock:d.stock},setWhere:eq(products.stock,previousStock)})
    .returning({id:products.id});
   if(!saved.length)return json({error:'Inventory changed. Refresh the catalogue before saving.'},409);
   return json({ok:true});
  }
  if(p[1]==='fulfilment'){
   const d=z.object({id:z.string(),tracking:z.string().trim().max(200),fulfilment:z.enum(['unfulfilled','processing','shipped','delivered'])}).parse(await body(req));
   if(['shipped','delivered'].includes(d.fulfilment)&&!d.tracking)throw new Error('Enter a tracking reference.');
   const updated=await db().update(orders).set({tracking:d.tracking,fulfilment:d.fulfilment}).where(andPaid(d.id)).returning();if(!updated.length)throw new Error('Order not paid or requires review.');return json({ok:true});
  }
  if(p[1]==='run-jobs')return json({reconciliation:await reconcileOrders(),notifications:await deliverNotifications()});
 }
 const couponCode=z.string().trim().min(1).max(40);
 if(p[0]==='coupon'){
  await limit('coupon-global',120,60);
  const data=z.object({items:z.array(item).min(1).max(10),coupon:couponCode}).parse(await body(req));
  const priced=await applyCoupon(quote(data.items,await catalogue(),shippingPaise),data.coupon);
  return json({coupon:priced.coupon,total:priced.total});
 }
 if(p[0]==='checkout'){
  await limit('checkout-global',100,60);
  const data=z.object({items:z.array(item).min(1).max(10),customer,coupon:couponCode.optional(),expectedTotal:z.number().int().positive().optional(),idempotency:z.uuid(),access:z.string().regex(/^[a-f0-9]{64}$/)}).parse(await body(req));
  await limit('checkout:'+data.customer.email,10,600);
  const o=await createOrder(data.items,data.customer,data.idempotency,data.access,data.coupon,data.expectedTotal);
  return json({id:o.id,amount:o.quote.total,currency:'INR',mode:o.mode,status:o.status,razorpayOrderId:o.razorpayOrderId,keyId:mode()==='demo'?null:process.env.RAZORPAY_KEY_ID});
 }
 if(p[0]==='payments'&&p[1]==='verify'){
  const d=z.object({id:z.string(),paymentId:z.string().max(100),signature:z.string().max(256)}).parse(await body(req));
  const o=await getOrder(d.id,req.headers.get('x-order-token')||'');const secret=process.env.RAZORPAY_KEY_SECRET;
  if(mode()==='demo'||!secret||!o.razorpayOrderId||!validSignature(o.razorpayOrderId+'|'+d.paymentId,d.signature,secret))return json({error:'Invalid payment signature.'},400);
  if(await confirmPayment(d.paymentId))queueReceiptDelivery(d.paymentId);
  return json(publicOrder(await getOrder(d.id,req.headers.get('x-order-token')||'')));
 }
 if(p[0]==='payments'&&p[1]==='simulate'){
  const d=z.object({id:z.string(),result:z.enum(['success','failed'])}).parse(await body(req));return json(publicOrder(await simulate(d.id,req.headers.get('x-order-token')||'',d.result)));
 }
 return json({error:'Not found.'},404);
}catch(e){return failure(e);}}
import { and } from 'drizzle-orm';
function andPaid(id:string){return and(eq(orders.id,id),eq(orders.status,'paid'));}
