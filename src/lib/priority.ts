import {createHmac,timingSafeEqual} from 'node:crypto';

export const cookieName='clt-priority';
export function sign(value:string){
  return createHmac('sha256',process.env.SESSION_SECRET!).update('vault:'+value).digest('hex');
}
export function valid(token=''){
  const [expires,mac]=token.split('.');
  return Boolean(process.env.VAULT_PASSWORD && process.env.SESSION_SECRET && Number(expires)>Date.now()
    && mac===sign(expires+':'+process.env.VAULT_PASSWORD));
}
export function matches(input:string){
  const password=process.env.VAULT_PASSWORD;
  return !!password && !!process.env.SESSION_SECRET && timingSafeEqual(
    Buffer.from(sign(input.toLowerCase())),Buffer.from(sign(password.toLowerCase())));
}
