const form=document.querySelector('form');
const statusLine=form.querySelector('p');
const button=form.querySelector('button');
const field=form.querySelector('input');
const canvas=document.querySelector('canvas');
const base='/media/vault/';
const manifest=fetch(base+'manifest.json').then(r=>r.json()).catch(()=>null);

button.addEventListener('click',event=>{
  event.preventDefault();
  field.hidden=false;
  field.disabled=false;
  button.querySelector('span').hidden=true;
  button.type='submit';
  button.setAttribute('aria-label','Unlock the vault');
  field.focus();
},{once:true});

function enter(){
  const next=new URLSearchParams(location.search).get('next') || '/';
  const target=new URL(next,location.origin);
  location.replace(target.origin===location.origin ? target.href : '/');
}

async function reveal(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return enter();
  const fallback=setTimeout(enter,14000);
  const data=await manifest;
  if(!data || !window.CLTFrameSequence) return enter();
  document.body.classList.add('opening');
  canvas.hidden=false;
  const end=data.playback_order.findIndex(frame=>frame.timestamp_s>=37.2);
  const player=new window.CLTFrameSequence({
    section:document.querySelector('main'),canvas,manifest:data,basePath:base,
    manageScroll:false,smoothing:0,holdEnd:0,
    onFrame(){canvas.style.visibility='visible';document.querySelector('picture').style.visibility='hidden';}
  });
  let last=performance.now(),position=0;
  function advance(now){
    const next=Math.min(end,position+Math.min(now-last,75)/28);
    last=now;
    const frame=Math.floor(next);
    player._prioritise(frame);
    if(player.loaded[frame] || player.loaded[frame+1]){
      position=next;
      player.target=player.current=frame;
      player._render(frame);
    }
    if(position<end) requestAnimationFrame(advance);
    else {
      clearTimeout(fallback);
      setTimeout(enter,650);
    }
  }
  requestAnimationFrame(advance);
}

form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(field.disabled||button.disabled)return;
  button.disabled=true;
  statusLine.textContent='Checking access…';
  try{
    const response=await fetch('/priority',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:field.value})});
    if(response.ok){field.blur();field.value='';void reveal().catch(enter);return;}
    statusLine.textContent=response.status===429?'Please wait a minute and try again.':'Incorrect password. Please try again.';
    field.select();
  }catch{statusLine.textContent='Could not connect. Please try again.';}
  button.disabled=false;
});
