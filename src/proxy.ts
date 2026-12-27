import {NextRequest,NextResponse} from 'next/server';
import {cookieName,valid} from './lib/priority';

export function proxy(req:NextRequest){
  const {pathname,search}=req.nextUrl;
  if(pathname==='/priority' || pathname.startsWith('/_next/') || pathname.startsWith('/media/vault/')
    || ['/brand/logo.png','/priority.js','/favicon.ico','/favicon.svg','/api/webhooks/razorpay','/api/jobs'].includes(pathname)) return NextResponse.next();
  if(valid(req.cookies.get(cookieName)?.value)){
    const response=NextResponse.next();
    response.headers.set('Cache-Control','private, no-store');
    return response;
  }
  if(pathname.startsWith('/api/') || req.method!=='GET' && req.method!=='HEAD')
    return NextResponse.json({error:'Priority access required.'},{status:401});
  const url=new URL('/priority',req.url);
  if(pathname!=='/' || search) url.searchParams.set('next',pathname+search);
  return NextResponse.redirect(url,{headers:{'Cache-Control':'private, no-store'}});
}
