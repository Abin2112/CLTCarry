import {NextRequest,NextResponse} from 'next/server';
import {cookieName,matches,sign} from '@/lib/priority';

const attempts=new Map<string,{until:number,count:number}>();
export async function POST(req:NextRequest){
  const ip=req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-real-ip') || 'local';
  const now=Date.now();
  for(const [key,row] of attempts) if(row.until<=now) attempts.delete(key);
  const row=attempts.get(ip) ?? {until:now+60000,count:0};
  if(row.count>=10) return new Response(null,{status:429});
  if(!req.headers.get('content-type')?.startsWith('application/json')) return new Response(null,{status:415});
  const body=await req.json().catch(()=>null);
  if(typeof body?.password!=='string'||!matches(body.password)){
    row.count++;
    attempts.set(ip,row);
    return new Response(null,{status:401});
  }
  attempts.delete(ip);
  const expires=String(now+86400000);
  const res=NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store'}});
  res.cookies.set(cookieName,expires+'.'+sign(expires+':'+process.env.VAULT_PASSWORD),
    {httpOnly:true,secure:req.nextUrl.protocol==='https:',sameSite:'lax',path:'/'});
  return res;
}

export function GET(){
  return new Response(`<!doctype html><html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Access now | C*LT</title>
  <style>
  *{box-sizing:border-box}body{margin:0;background:#090000;color:#fff2de;font-family:Arial,sans-serif}
  main{position:relative;min-height:max(100svh,540px);overflow:hidden;background:linear-gradient(#000 15%,#870e03)}
  canvas,picture,img{display:block;width:100%;height:100%;object-fit:contain}
  canvas,picture{position:absolute;inset:10% 0 auto;height:76%;mask-image:linear-gradient(transparent,black 12%,black 85%,transparent)}
  picture{display:grid;place-items:center;container-type:size;mask-image:none}
  picture img{width:min(100cqw,177.77778cqh);height:min(100cqh,56.25cqw)}
  picture img,canvas{--edge:17%;mask-image:linear-gradient(90deg,transparent,#000 var(--edge),#000 calc(100% - var(--edge)),transparent),linear-gradient(black 85%,transparent);mask-composite:intersect}
  @media(orientation:portrait){
    picture img{width:min(100cqw,56.25cqh);height:min(100cqh,177.77778cqw)}
    picture img,canvas{--edge:6%}
  }
  header{position:absolute;top:4%;left:50%;transform:translateX(-50%);width:min(230px,54vw);mix-blend-mode:screen}
  header img{filter:contrast(1.35)}
  form{position:absolute;top:min(62%,calc(100% - 258px));left:50%;transform:translateX(-50%);width:min(340px,84%);text-align:center;transition:opacity .35s}
  .progress{font:600 10px Arial,sans-serif;text-transform:uppercase;letter-spacing:.16em}
  .progress::after{content:"";display:block;width:112px;height:2px;background:#ffe4b8;margin:10px auto 19px}
  .scent{font:400 clamp(15px,2.1svh,20px)/1.3 Arial,sans-serif}
  h1{font:normal clamp(30px,4.6svh,46px)/1.08 Georgia,serif;letter-spacing:-.045em;margin:18px 0 22px}
  h1 em{font-size:1.13em;letter-spacing:-.03em}
  .access{display:flex;align-items:center;background:#d62d25;color:white;border-radius:999px;box-shadow:0 10px 30px #ed302534;width:min(282px,100%);margin:auto}
  .access:focus-within{outline:2px solid #fff0d9;outline-offset:4px}
  input,button{border:0;background:transparent;color:inherit;font:600 16px Arial,sans-serif}
  input{flex:1;min-width:0;padding:18px 0 18px 28px;outline:none;border-radius:999px 0 0 999px}
  input::placeholder{color:white;opacity:1}
  button{display:grid;place-items:center;cursor:pointer;width:54px;height:54px;border-radius:50%;margin-right:2px}
  .access [hidden]{display:none}
  .access button[type="button"]{position:relative;width:100%;margin:0;padding:0 44px;border-radius:999px}
  .access button[type="button"] svg{position:absolute;right:16px}
  button:hover,button:focus-visible{background:#0002}
  button:disabled{opacity:.6;cursor:wait}
  p{margin:8px 0 0;min-height:17px;font-size:13px}.opening form{opacity:0;pointer-events:none}
  canvas,picture{height:70%;top:5%}
  @media(orientation:portrait){canvas,picture{width:min(100%,72svh);left:50%;transform:translateX(-50%)}}
  @media(max-height:740px){
    canvas,picture{height:60%;top:6%}
    form{top:56%}header{width:155px;top:2%}
    h1{margin:13px 0 16px}.progress::after{margin:8px auto 14px}
  }
  </style></head><body><main>
  <picture><source media="(orientation: landscape)" srcset="/media/vault/DESKTOP_16x9/01_UNLOCK/frame_0001.webp"><img src="/media/vault/01_UNLOCK/frame_0001.webp" alt="Locked vault"></picture>
  <canvas hidden aria-hidden="true" style="visibility:hidden"></canvas>
  <header><img src="/brand/logo.png" alt="C*LT"></header>
  <form>
  <div class="progress">Vault progress at 100%</div>
  <div class="scent">Your next scent is in the vault</div>
  <h1>Access <em>now:</em></h1>
  <div class="access"><input hidden disabled type="password" required autocomplete="current-password" aria-label="Vault password" placeholder="Enter the password" enterkeyhint="go">
  <button type="button"><span>Open the vault</span><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h17m-6-6 6 6-6 6"/></svg></button></div><p role="status"></p></form></main>
  <script src="/media/vault/player.js" defer></script><script src="/priority.js" defer></script></body></html>`,
  {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}});
}
