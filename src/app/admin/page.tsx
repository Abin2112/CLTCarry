'use client';
import {useState} from 'react';
import {money,type Catalogue,type Quote} from '@/lib/catalog';
type Dashboard={coupons:{code:string;amount:number;enabled:boolean}[];catalogue:Catalogue;demo:boolean;orders:{id:string;status:string;lastPaymentFailure:string|null;customer:{name:string;email:string;phone:string;address:string;city:string;state:string;pincode:string};quote:Quote;tracking:string|null;fulfilment:string;mode:string}[];notifications:{id:string;channel:string;status:string;attempts:number;lastError:string|null}[]};
export default function Admin(){const[data,setData]=useState<Dashboard|null>(null);const[error,setError]=useState('');const[busy,setBusy]=useState(false);const[message,setMessage]=useState('');
 async function load(){const r=await fetch('/api/admin');const d=await r.json();if(!r.ok)throw new Error(d.error);setData(d);}
 async function post(path:string,value:unknown){const r=await fetch('/api/admin/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});const d=await r.json();if(!r.ok)throw new Error(d.error);return d;}
 async function act(fn:()=>Promise<void>){setBusy(true);setError('');setMessage('');try{await fn();}catch(e){setError(e instanceof Error?e.message:'Request failed.');}finally{setBusy(false);}}
 return <main id="main" className="admin-page section-pad"><p className="eyebrow">C*LT / PRIVATE OPERATIONS</p><h1>The <em>back room.</em></h1>{error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="success-note" role="status">{message}</p>}{!data?<form className="admin-login" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);act(async()=>{await post('login',{password:f.get('password')});await load();});}}><p>Sign in to manage prices, stock and fulfilment.</p><label>Admin password<input name="password" type="password" autoComplete="current-password" required/></label><button disabled={busy} className="button dark">{busy?'Signing in…':'Sign in'}</button><p className="fine-print">Admin access must be configured on the server before use.</p></form>:<><div className="admin-toolbar"><span>{data.demo?'DEMO · READ ONLY':'CONNECTED TO NEON'}</span><button disabled={busy} onClick={()=>act(load)}>Refresh</button><button disabled={busy||data.demo} onClick={()=>act(async()=>{await post('run-jobs',{});await load();setMessage('Reconciliation and notification jobs finished.');})}>Reconcile payments & retry messages</button><button onClick={()=>act(async()=>{await post('logout',{});setData(null);})}>Sign out</button></div>
<h2>Coupons</h2><p>Automatic discounts are 10% on every order and 15% above ₹3,999. Only the best offer applies.</p>
<p className="fine-print">Fixed discounts in whole rupees. Shipping is separate. Uncheck Enabled and save to pause an offer.</p>
<div className="admin-products">
{[null,...data.coupons].map(offer=><form key={offer?JSON.stringify(offer):'new'} onSubmit={e=>{
 e.preventDefault();
 const form=e.currentTarget;
 const fields=new FormData(form);
 const code=String(fields.get('code')).trim().toUpperCase();
 const enabled=fields.has('enabled');
 act(async()=>{
  await post('coupons',{action:offer?'update':'create',code,rupees:Number(fields.get('rupees')),enabled});
  if(!offer)form.reset();
  await load();
  setMessage(code+(enabled?' enabled.':' disabled.'));
 });
}}>
 <strong>{offer?(offer.enabled?'Enabled':'Disabled'):'New coupon'}</strong>
 <label>Coupon code<input name="code" required maxLength={40} readOnly={!!offer} defaultValue={offer?.code} placeholder="e.g. LAUNCH200"/></label>
 <label>Discount (₹)<input name="rupees" type="number" min={1} max={100000} step={1} required defaultValue={offer?offer.amount/100:undefined}/></label>
 <label className="checkbox"><input name="enabled" type="checkbox" defaultChecked={offer?.enabled??true}/> Enabled</label>
 <button className="button outline" disabled={busy||data.demo}>{offer?'Save changes':'Create coupon'}</button>
</form>)}
</div>
<h2>Catalogue</h2>
<label style={{display:'flex',alignItems:'center',gap:10,marginBlock:18}}>
 <input type="checkbox" style={{width:20,height:20,accentColor:'#31684d'}} disabled={busy||data.demo}
  checked={data.catalogue.cases.filter(c=>c.id.endsWith('-10ml')).every(c=>c.published)}
  onChange={e=>{
   const published=e.currentTarget.checked;
   act(async()=>{
    await post('ten-ml',{published});
    await load();
    window.dispatchEvent(new Event('catalogue-saved'));
    setMessage(published?'10 ml cases published.':'10 ml cases archived.');
   });
  }}/>
 Publish all 10 ml cases
</label>
<p className="fine-print">Uncheck to archive all three colours. Prices and stock are preserved.</p><p className="fine-print">Stock is available inventory, excluding reserved orders. Enter prices in rupees. Set an upgrade to zero to include it at that size. Trio prices exclude the case. Stock is shared across sizes for each fragrance.</p><div className="admin-products">{[data.catalogue.trio,...data.catalogue.cases,...data.catalogue.perfumes].map(p=><form key={[p.id,p.price,p.price10,p.stock,p.sample].join("-")} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);act(async()=>{await post('product',{id:p.id,price:Math.round(Number(f.get('price'))*100),stock:Number(f.get('stock')),previousStock:p.stock,sample:f.get('sample')==='on',price10:f.has('price10')?Math.round(Number(f.get('price10'))*100):undefined});window.dispatchEvent(new Event('catalogue-saved'));await load();setMessage('Product updated.');});}}><strong>{'brand'in p&&p.brand?p.brand+' — ':''}{p.name}</strong><label>{'brand' in p?'5 ml upgrade':p.price10!==undefined?'3 × 5 ml trio':'Case'} (₹)<input name="price" type="number" min={'brand' in p?0:p.price10!==undefined?1000:499} step="0.01" defaultValue={p.price/100} required/></label>
{p.price10!==undefined&&<label>{'brand' in p?'10 ml upgrade':'3 × 10 ml trio'} (₹)<input name="price10" type="number" min={'brand' in p?0:1000} step="0.01" defaultValue={p.price10/100} required/></label>}<label hidden={p.id==="trio-base"}>Available stock<input name="stock" type="number" min="0" defaultValue={p.stock} required/></label><label hidden={p.id==="trio-base"} className="checkbox"><input name="sample" type="checkbox" defaultChecked={p.sample}/>Sample product</label><button className="button outline" disabled={busy||data.demo}>Save</button></form>)}</div><h2>Orders</h2>{!data.orders.length&&<p>No connected orders yet.</p>}{data.orders.map(o=><article className="admin-order" key={o.id}><div><h3>{o.id} · {money(o.quote.total)}</h3><span>{o.status.toUpperCase()} / {o.mode}</span><p>{o.lastPaymentFailure}</p><p>{o.customer.name} · {o.customer.email} · {o.customer.phone}</p><p>{o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pincode}</p>{o.quote.lines.map(l=><p key={l.id}>{l.quantity} × {l.case.name} / {l.perfumes.map(p=>p.name).join(', ')}</p>)}{o.status==='paid_review'&&<p className="form-error">Payment received after stock expiry. Resolve fulfilment or refund in Razorpay before contacting the customer.</p>}</div><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);act(async()=>{await post('fulfilment',{id:o.id,tracking:f.get('tracking'),fulfilment:f.get('fulfilment')});await load();setMessage('Fulfilment updated.');});}}><label>Fulfilment<select name="fulfilment" defaultValue={o.fulfilment}>{['unfulfilled','processing','shipped','delivered'].map(s=><option key={s}>{s}</option>)}</select></label><label>Tracking reference<input name="tracking" defaultValue={o.tracking||''}/></label><button disabled={busy||o.status!=='paid'} className="button outline">Update</button></form></article>)}<h2>Notification log</h2><div className="notification-log">{data.notifications.map(n=><div key={n.id}><strong>{n.id}</strong><span>{n.status} · {n.attempts} attempts</span><p>{n.lastError}</p></div>)}</div></>}</main>;
}
