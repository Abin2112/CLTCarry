import {NextRequest,NextResponse} from 'next/server';
import {headerMark} from '@/lib/header-mark';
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
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2">
  <title>Access now | C*LT</title>
  <style>
  @font-face{font-family:Instrument;src:url('/media/vault/instrument-serif-latin-400-normal.woff2') format('woff2');font-display:swap}
  @font-face{font-family:Instrument;font-style:italic;src:url('/media/vault/instrument-serif-latin-400-italic.woff2') format('woff2');font-display:swap}
  *{box-sizing:border-box}
  body{margin:0;background:#0e0e0e;color:#f1e7d3;font-family:Arial,sans-serif}
  main{min-height:100svh;display:flex;flex-direction:column;text-align:center}
  .stage{flex:1 0 max(245px,44svh);position:relative;overflow:hidden;mask-image:linear-gradient(black 90%,transparent)}
  picture,canvas{position:absolute;top:44%;left:50%;transform:translate(-50%,-50%) scaleX(-1);width:min(118svh,120vw);aspect-ratio:16/9;height:auto;mask-image:linear-gradient(90deg,transparent,black 13% 87%,transparent)}
  picture img{display:block;width:100%;height:auto}
  form{width:min(650px,92%);margin:0 auto calc(18px + env(safe-area-inset-bottom,0px));transition:opacity .35s}
  header{width:clamp(150px,15vw,210px);margin:12px auto 0;color:#f6e9cb}
  .note,.progress{font-size:clamp(10px,1.45svh,14px);letter-spacing:.21em;text-transform:uppercase;color:#d8d0c4}
  .progress{margin-top:clamp(16px,2.5svh,26px)}
  header{margin-bottom:clamp(12px,2svh,20px)}
  h1{font:400 clamp(46px,7.6svh,74px)/1.02 Instrument,Georgia,serif;margin:0}
  .note{line-height:1.65;letter-spacing:.12em;margin:clamp(12px,2svh,20px) auto}
  .progress{display:flex;justify-content:space-between;align-items:center}
  .progress strong{color:#f1e7d3}
  .track{position:relative;height:6px;border-radius:9px;background:currentColor;margin:clamp(12px,2svh,20px) 0 clamp(24px,3.8svh,38px)}
  .track:after{content:"";position:absolute;right:-2px;top:50%;transform:translateY(-50%);width:28px;aspect-ratio:1;background:currentColor;clip-path:polygon(50% 0,59% 30%,85% 15%,70% 41%,100% 50%,70% 59%,85% 85%,59% 70%,50% 100%,41% 70%,15% 85%,30% 59%,0 50%,30% 41%,15% 15%,41% 30%)}
  .access{display:flex;align-items:center;background:#c60000;color:inherit;min-height:clamp(52px,6.7svh,68px)}
  .progress,.track,.access{width:84%;margin-inline:auto}
  .access:focus-within{outline:2px solid currentColor;outline-offset:-3px}
  button,input{font:600 clamp(16px,2.25svh,22px) Arial,sans-serif;color:inherit;background:transparent;border:none;border-radius:0}
  button{display:flex;align-items:center;justify-content:center;gap:12px;align-self:stretch;cursor:pointer;padding:0 20px}
  button[type=button]{width:100%;background:#df0000}
  @media(prefers-reduced-motion:no-preference){
    button[type=button] svg{animation:vault-nudge 1.5s ease-in-out infinite}
  }
  @keyframes vault-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(8px)}}
  button:hover{background:#0002}
  button:disabled{cursor:wait;opacity:.65}
  input{flex:1;min-width:0;outline:none;padding:14px 0 14px 20px}
  input::placeholder{color:inherit;opacity:1}
  [hidden],p:empty{display:none}
  p{margin:10px;font-size:14px}
  .opening{overflow:hidden}
  .opening form{visibility:hidden;opacity:0;pointer-events:none}
  .opening .stage{position:fixed;inset:0;mask-image:none;background:#000}
  .opening picture,.opening canvas{top:50%;width:min(100vw,177.77778dvh)}
  @media(orientation:portrait){
    picture,canvas{width:min(114vw,54svh);aspect-ratio:9/16;top:50%;mask-image:none}
    .opening picture,.opening canvas{width:min(100vw,56.25dvh)}
  }
  @media(max-width:760px){
    .stage{flex-basis:max(220px,45svh)}
    header{width:clamp(108px,28vw,160px);margin-top:17px}
    h1{font-size:clamp(40px,11vw,58px)}
    .note,.progress{font-size:clamp(10px,2.5vw,13px)}
    .note{margin:16px 0}
    .track{height:4px;margin-block:14px 26px}
    .track:after{width:21px}
    .progress,.track,.access{width:94%}
  }
  </style></head><body><main>
  <div class="stage">
  <picture><source media="(orientation: landscape)" srcset="/media/vault/DESKTOP_16x9/01_UNLOCK/frame_0001.webp"><img src="/media/vault/01_UNLOCK/frame_0001.webp" alt="Locked vault"></picture>
  <canvas hidden aria-hidden="true" style="visibility:hidden"></canvas>
  </div>
  <form>
  <header aria-label="C*LT">${headerMark}</header>
  <h1>your next scent<br>is in the <em>vault</em>.</h1>
  <div class="progress"><span>Vault progress</span><strong>100% unlocked</strong></div>
  <div class="track" aria-hidden="true"></div>
  <div class="access"><input hidden disabled type="password" required autocomplete="current-password" aria-label="Vault password" placeholder="Enter the password" enterkeyhint="go">
  <button type="button" aria-describedby="vault-hint"><span>Open the vault</span><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h17m-6-6 6 6-6 6"/></svg></button></div>
  <p role="status"></p>
  <div class="note" id="vault-hint">The vault is open. Enter your password to access the exclusive drop.</div>
  </form></main>
  <script src="/media/vault/player.js" defer></script><script src="/priority.js" defer></script></body></html>`,
  {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}});
}
