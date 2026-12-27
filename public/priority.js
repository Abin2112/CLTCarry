const form=document.querySelector('form');
const statusLine=form.querySelector('p');
const button=form.querySelector('button');
const field=form.querySelector('input');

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

form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(field.disabled||button.disabled)return;
  button.disabled=true;
  statusLine.textContent='Checking access…';
  try{
    const response=await fetch('/priority',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:field.value})});
    if(response.ok){field.blur();field.value='';enter();return;}
    statusLine.textContent=response.status===429?'Please wait a minute and try again.':'Incorrect password. Please try again.';
    field.select();
  }catch{statusLine.textContent='Could not connect. Please try again.';}
  button.disabled=false;
});
