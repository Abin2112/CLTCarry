import {money} from './catalog';

type Env = Record<string,string | undefined>;
type Receipt = {
 id:string; mode:string; status:string; customer:{name:string;phone:string;whatsapp:boolean}; quote:{total:number};
};

function config(env:Env){
 const {ZOHO_WHATSAPP_ENDPOINT:url,ZOHO_API_KEY:key,ZOHO_FROM:from,ZOHO_ORDER_TEMPLATE_KEY:template}=env;
 if(!url || !/^https:\/\/cpaas\.zoho\.(in|com)\/v1\.1\/whatsapp$/.test(url) ||
    !key?.trim() || !template?.trim() || !from || !/^\+[1-9]\d{7,14}$/.test(from)) return null;
 return {url,key,from,template};
}

export function whatsappAvailable(mode:string,env:Env=process.env){
 return (mode==='live'||mode==='test') && env.NOTIFICATIONS_ENABLED==='true' &&
   env.WHATSAPP_ENABLED==='true' && !!config(env);
}

export function receiptRequest(order:Receipt,reference:string,env:Env=process.env){
 const settings=config(env);
 if(!settings || order.mode!=='live' || env.STORE_MODE!=='live' || !whatsappAvailable(order.mode,env)) throw new Error('WhatsApp receipts unavailable.');
 if(!order.customer.whatsapp || !['paid','paid_review'].includes(order.status) ||
    !/^\+91[6-9]\d{9}$/.test(order.customer.phone)) throw new Error('Ineligible WhatsApp receipt.');
 const {url,key,from,template}=settings;
 return {url,options:{
   method:'POST',redirect:'error' as const,
   headers:{Authorization:'Zoho-enczapikey '+key,'Content-Type':'application/json'},
   body:JSON.stringify({
     from,to:order.customer.phone,template_key:template,client_reference:reference,
     merge_info:{customer_name:order.customer.name,order_id:order.id,amount:money(order.quote.total),
       order_status:order.status==='paid_review'?'Payment received, stock review pending':'Confirmed'}
   })
 }};
}

export function receiptAccepted(result:{status?:string;data?:{message_id?:string}}){
 return result?.status==='success' && !!result.data?.message_id;
}
