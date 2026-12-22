import {eq} from 'drizzle-orm';
import {cartOffer,type Quote} from './catalog';
import {db,mode} from './db';
import {coupons} from './schema';

type Coupon=typeof coupons.$inferSelect;
const demoCoupon:Coupon={code:'CLT200',amount:20000,enabled:true};

export async function listCoupons(){
  return mode()==='demo'?[demoCoupon]:db().select().from(coupons).orderBy(coupons.code);
}

export function discountQuote(base:Quote,offer?:Coupon):Quote {
  if(!offer?.enabled)throw new Error('Invalid coupon code or offer disabled.');
  const discount=Math.min(base.subtotal,offer.amount);
  if(!Number.isSafeInteger(discount)||discount<=0)throw new Error('Invalid coupon amount.');
  return {...base,coupon:{code:offer.code,discount},total:base.subtotal-discount+base.shipping};
}

export async function applyCoupon(base:Quote,input:string){
  const code=input.trim().toUpperCase();
  const automatic=cartOffer(base.subtotal);
  const best:Quote=automatic?{...base,coupon:automatic,total:base.total-automatic.discount}:base;
  if(!code)return best;
  if(code==='WELCOME10')return automatic?best:discountQuote(base,{code,enabled:true,amount:Math.round(base.subtotal/10)});
  if(code==='CART15'){
    if(!automatic)throw new Error('This offer requires a subtotal above ₹3,999.');
    return best;
  }
  const offer=mode()==='demo' ? (code===demoCoupon.code?demoCoupon:undefined)
    : (await db().select().from(coupons).where(eq(coupons.code,code)))[0];
  const custom=discountQuote(base,offer);
  return custom.total<best.total?custom:best;
}
