import { eq, sql } from 'drizzle-orm';
import { db, mode } from './db';
import { notifications, orders } from './schema';
import { money } from './catalog';
export async function deliverNotifications(){
 if(mode()==='demo')return {processed:0};
 let processed=0;
 for(let i=0;i<10;i++){
  // Transaction lock prevents concurrent workers from sending the same job.
  const worked=await db().transaction(async tx=>{
   const[job]=await tx.select().from(notifications).where(sql`${notifications.status} = 'pending' AND ${notifications.nextAttempt} <= now()`).for('update',{skipLocked:true}).limit(1);
   if(!job)return false;
   const[o]=await tx.select().from(orders).where(eq(orders.id,job.orderId));
   if(!o)return false;
   try{
    if(mode()==='test'){await tx.update(notifications).set({status:'test_recorded',attempts:job.attempts+1,lastError:'Test mode: external delivery intentionally disabled.'}).where(eq(notifications.id,job.id));return true;}
    const summary=o.quote.lines.map(l=>`${l.quantity} × ${l.case.name}: ${l.perfumes.map(p=>p.name).join(', ')}`).join('\n');
    let response:Response;
    if(job.channel==='email'){
     if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)throw new Error('Email provider not configured.');
     response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':job.id},body:JSON.stringify({from:process.env.EMAIL_FROM,to:[o.customer.email],subject:`C*LT — ${o.status==='paid_review'?'payment received, order under review':'your set is confirmed'} · ${o.id}`,text:`Hello ${o.customer.name},\n\nPayment of ${money(o.quote.total)} received.\nOrder ${o.id}\n\n${summary}\n\n${o.status==='paid_review'?'Your selection needs a stock review. Our team will contact you about fulfilment or a refund.':'We will share an update when your order is dispatched.'}\n\nC*LT — Carry your character.`}),signal:AbortSignal.timeout(12000)});
    }else{
     const endpoint=process.env.ZOHO_WHATSAPP_ENDPOINT;if(!endpoint||!process.env.ZOHO_API_KEY||!process.env.ZOHO_FROM||!process.env.ZOHO_ORDER_TEMPLATE_KEY)throw new Error('Approved WhatsApp order template/provider not configured.');
     const url=new URL(endpoint);if(url.protocol!=='https:'||!['cpaas.zoho.in','cpaas.zoho.com'].includes(url.hostname))throw new Error('Invalid Zoho endpoint.');
     response=await fetch(url,{method:'POST',headers:{Authorization:'Zoho-enczapikey '+process.env.ZOHO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.ZOHO_FROM,to:o.customer.phone,template_key:process.env.ZOHO_ORDER_TEMPLATE_KEY,merge_info:{customer_name:o.customer.name,order_id:o.id,amount:money(o.quote.total),order_status:o.status==='paid_review'?'Payment received; stock review pending':'Confirmed'}}),signal:AbortSignal.timeout(12000)});
    }
    if(!response.ok)throw new Error(`Provider returned HTTP ${response.status}.`);
    const result=await response.json();if(result.error||result.errors)throw new Error('Provider rejected notification.');
    // Accepted/queued is not proof of delivery; delivery receipts are provider-owned.
    await tx.update(notifications).set({status:'accepted',attempts:job.attempts+1,lastError:null}).where(eq(notifications.id,job.id));
   }catch(error){const attempts=job.attempts+1;await tx.update(notifications).set({attempts,status:attempts>=5?'failed':'pending',lastError:error instanceof Error?error.message:'Delivery error',nextAttempt:new Date(Date.now()+Math.min(3600,60*2**attempts)*1000)}).where(eq(notifications.id,job.id));}
   return true;
  });
  if(!worked)break;processed++;
 }
 return {processed};
}
