export type EmailMessage = {to:string; subject:string; text:string; reference:string};
// Use the exact regional URL shown in the CPaaS agent's email API sample.
export function zohoEmailRequest(message:EmailMessage, env:Record<string,string|undefined>=process.env){
 const endpoint=env.ZOHO_EMAIL_ENDPOINT;
 const key=env.ZOHO_EMAIL_API_KEY;
 const from=env.EMAIL_FROM;
 if(!endpoint||!key||!from)throw new Error('Zoho email provider not configured.');
 const url=new URL(endpoint);
 if(url.protocol!=='https:'||!['cpaas.zoho.in','cpaas.zoho.com'].includes(url.hostname)||url.pathname!=='/v1.1/email'||url.port||url.username||url.password||url.search||url.hash)throw new Error('Invalid Zoho email endpoint.');
 if(!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(from))throw new Error('EMAIL_FROM must be a verified sender email address.');
 return {url:url.href,options:{method:'POST',redirect:'error',headers:{Authorization:'Zoho-enczapikey '+key,'Content-Type':'application/json'},body:JSON.stringify({from:{address:from,name:env.EMAIL_FROM_NAME||'C*LT'},to:[{email_address:{address:message.to}}],subject:message.subject,textbody:message.text,client_reference:message.reference,track_opens:false,track_clicks:false}),signal:AbortSignal.timeout(12000)} satisfies RequestInit};
}
export async function sendOrderEmail(message:EmailMessage){
 const request=zohoEmailRequest(message);
 return fetch(request.url,request.options);
}

