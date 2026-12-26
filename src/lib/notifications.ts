import {receiptAccepted,receiptRequest,whatsappAvailable} from './whatsapp';
import {sendOrderEmail} from './email';
import { eq, sql } from 'drizzle-orm';
import { db, mode } from './db';
import { notifications, orders } from './schema';
import { money } from './catalog';
export async function deliverNotifications(paymentId?:string){
 if(process.env.NOTIFICATIONS_ENABLED!=='true'||mode()==='demo')return {processed:0};
 let processed=0;
 for(let i=0;i<10;i++){
  // Transaction lock prevents concurrent workers from sending the same job.
  const worked=await db().transaction(async tx=>{
   const channelFilter=whatsappAvailable(mode())?sql`true`:sql`${notifications.channel} = 'email'`;
   const eligible=tx.select({id:orders.id}).from(orders).where(sql`${orders.mode} = ${mode()} AND ${orders.status} IN ('paid','paid_review') AND ${paymentId ? eq(orders.paymentId,paymentId) : sql`true`}`);
   const[job]=await tx.select().from(notifications).where(sql`${notifications.status} = 'pending' AND ${notifications.nextAttempt} <= now() AND ${channelFilter} AND ${notifications.orderId} IN (${eligible})`).for('update',{skipLocked:true}).limit(1);
   if(!job)return false;
   const[o]=await tx.select().from(orders).where(eq(orders.id,job.orderId));
   if(!o)return false;
   try{
    if(mode()==='test'){await tx.update(notifications).set({status:'test_recorded',attempts:job.attempts+1,lastError:'Test mode: external delivery intentionally disabled.'}).where(eq(notifications.id,job.id));return true;}
    const summary=o.quote.lines.map(l=>`${l.quantity} × ${l.case.name}: ${l.perfumes.map(p=>p.name).join(', ')}`).join('\n');
    let response:Response;
    if(job.channel==='email'){
     response=await sendOrderEmail({to:o.customer.email,subject:`C*LT — ${o.status==='paid_review'?'payment received, order under review':'your set is confirmed'} · ${o.id}`,text:`Hello ${o.customer.name},\n\nPayment of ${money(o.quote.total)} received.\nOrder ${o.id}\n\n${summary}\n\n${o.status==='paid_review'?'Your selection needs a stock review. Our team will contact you about fulfilment or a refund.':'We will share an update when your order is dispatched.'}\n\nC*LT — Carry your character.`,reference:job.id});
    }else if(job.channel==='whatsapp'){
     const {url,options}=receiptRequest(o,job.id);
     response=await fetch(url,{...options,signal:AbortSignal.timeout(12000)});
    }else throw new Error('Unsupported notification channel.');
    if(!response.ok)throw new Error(`Provider returned HTTP ${response.status}.`);
    const result=await response.json();if(result.error||result.errors||(job.channel==='whatsapp'&&!receiptAccepted(result)))throw new Error('Provider rejected notification.');
    // Accepted/queued is not proof of delivery; delivery receipts are provider-owned.
    await tx.update(notifications).set({status:'accepted',attempts:job.attempts+1,lastError:null}).where(eq(notifications.id,job.id));
   }catch(error){const attempts=job.attempts+1;await tx.update(notifications).set({attempts,status:attempts>=5?'failed':'pending',lastError:error instanceof Error?error.message:'Delivery error',nextAttempt:new Date(Date.now()+Math.min(3600,60*2**attempts)*1000)}).where(eq(notifications.id,job.id));}
   return true;
  });
  if(!worked)break;processed++;
 }
 return {processed};
}
