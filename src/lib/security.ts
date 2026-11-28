import { createHmac, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { rateLimits } from './schema';
import { db, mode } from './db';
import { sql } from 'drizzle-orm';
export const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export const token=()=>randomBytes(32).toString('hex');
export function safeEqual(a:string,b:string){const aa=Buffer.from(a);const bb=Buffer.from(b);return aa.length===bb.length&&timingSafeEqual(aa,bb);}
export function validSignature(message:string,signature:string,secret:string){return safeEqual(createHmac('sha256',secret).update(message).digest('hex'),signature);}
export function requireOrigin(req:Request){
 const origin=req.headers.get('origin');const configured=process.env.APP_URL;
 const expected=configured ? new URL(configured).origin : new URL(req.url).origin;
 if(!origin || origin!==expected) throw new Error('This request must come from the store.');
}
export async function body(req:Request){const text=await req.text();if(Buffer.byteLength(text)>20000)throw new Error('Request too large.');return JSON.parse(text);}
const buckets=new Map<string,{count:number;expires:number}>();
export async function limit(key:string,max=20,seconds=60){
 if(mode()!=='demo'){
  const until=new Date(Date.now()+seconds*1000);
  const [row]=await db().insert(rateLimits).values({key:hash(key),count:1,expiresAt:until}).onConflictDoUpdate({target:rateLimits.key,set:{count:sql`CASE WHEN ${rateLimits.expiresAt} < now() THEN 1 ELSE ${rateLimits.count}+1 END`,expiresAt:sql`CASE WHEN ${rateLimits.expiresAt} < now() THEN ${until.toISOString()}::timestamptz ELSE ${rateLimits.expiresAt} END`}}).returning();
  if(row.count>max)throw new Error('Too many attempts. Please try again shortly.');return;
 }
 const now=Date.now();for(const[k,b]of buckets)if(b.expires<now)buckets.delete(k);
 const b=buckets.get(key);if(b&&b.expires>now){b.count++;if(b.count>max)throw new Error('Too many attempts. Please try again shortly.');}else buckets.set(key,{count:1,expires:now+seconds*1000});
}
export function adminSecret(){const s=process.env.SESSION_SECRET;if(!s||s.length<32)throw new Error('Configure a SESSION_SECRET of at least 32 characters.');return s;}
export function signAdmin(){const value=String(Date.now()+8*60*60*1000);return value+'.'+createHmac('sha256',adminSecret()).update(value).digest('hex');}
export function requireAdmin(req:Request){const cookie=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith('clt_admin='))?.slice(10)||'';const [expiry,sig]=cookie.split('.');if(!expiry||!sig||Number(expiry)<Date.now()||!validSignature(expiry,sig,adminSecret()))throw new Error('Admin sign-in required.');}
