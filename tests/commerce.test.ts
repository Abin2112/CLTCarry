import {discountQuote} from '../src/lib/coupons';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {saveSet,sampleCatalogue,quote,type SetItem} from '../src/lib/catalog';
import {demand,createOrder,getOrder,simulate} from '../src/lib/store';
import {validSignature,requireOrigin} from '../src/lib/security';
process.env.STORE_MODE='demo';
const set:SetItem={id:'set-1',caseId:'silver-10ml',perfumeIds:['hawas','supremacy','club'],quantity:1};
test('case, three perfumes, quantity and shipping are priced in integer paise',()=>{const q=quote([{...set,quantity:2}],sampleCatalogue,9900);assert.equal(q.subtotal,(50000+99900)*2);assert.equal(q.total,q.subtotal+9900);});
test('client-supplied prices cannot alter the authoritative total',()=>{const malicious={...set,price:1,total:1};assert.equal(quote([malicious],sampleCatalogue,0).total,149900);});
test('rejects incomplete, repeated and unknown fragrances',()=>{for(const perfumeIds of [['hawas'],['hawas','hawas','club'],['hawas','club','unknown']])assert.throws(()=>quote([{...set,perfumeIds}],sampleCatalogue,0));});
test('rejects invalid quantities, empty carts and unset shipping',()=>{for(const quantity of [0,-1,1.5,6,NaN])assert.throws(()=>quote([{...set,quantity}],sampleCatalogue,0));assert.throws(()=>quote([],sampleCatalogue,0));assert.throws(()=>quote([set],sampleCatalogue,NaN));});
test('inventory demand aggregates shared fragrances across different cases',()=>{const d=new Map(demand([set,{...set,id:'set-2',caseId:'ferrous-green-5ml',quantity:2}]));assert.equal(d.get('hawas'),3);assert.equal(d.get('silver-10ml'),1);assert.equal(d.get('ferrous-green-5ml'),2);});
test('signatures reject modified payloads and wrong secrets',()=>{const raw='order_123|pay_123';const sig=createHmac('sha256','test-secret').update(raw).digest('hex');assert.ok(validSignature(raw,sig,'test-secret'));assert.equal(validSignature(raw+'x',sig,'test-secret'),false);assert.equal(validSignature(raw,sig,'wrong'),false);assert.equal(validSignature(raw,'short','test-secret'),false);});
test('checkout mutations require the configured origin',()=>{process.env.APP_URL='http://127.0.0.1:3000';assert.throws(()=>requireOrigin(new Request('http://127.0.0.1:3000/api/checkout')));assert.throws(()=>requireOrigin(new Request('http://127.0.0.1:3000/api/checkout',{headers:{Origin:'https://other.example'}})));assert.doesNotThrow(()=>requireOrigin(new Request('http://127.0.0.1:3000/api/checkout',{headers:{Origin:'http://127.0.0.1:3000'}})));});
test('demo checkout is idempotent, private, and payment completion cannot be reversed by a retry',async()=>{const customer={name:'Demo Tester',email:'demo@example.com',phone:'+919876543210',address:'1 Test Street',city:'Mumbai',state:'Maharashtra',pincode:'400001',whatsapp:true};const access='a'.repeat(64);const idempotency=crypto.randomUUID();const a=await createOrder([set],customer,idempotency,access);const b=await createOrder([set],customer,idempotency,access);assert.equal(a.id,b.id);await assert.rejects(()=>getOrder(a.id,'wrong'));await assert.rejects(()=>createOrder([{...set,quantity:2}],customer,idempotency,access));await simulate(a.id,access,'success');assert.equal((await simulate(a.id,access,'failed')).status,'paid');assert.equal((await getOrder(a.id,access)).mode,'demo');});

test('flat delivery, included trio and per-set upgrades',()=>{
 const upgraded={...set,id:'upgrade',perfumeIds:['hawas','eros','club'],quantity:2};
 assert.equal(quote([set],sampleCatalogue,6900).total,156800);
 assert.equal(quote([set,upgraded],sampleCatalogue,6900).total,496400);
});

test('editing a trio or reselecting it keeps one set and preserves quantity',()=>{
  const original={...set,quantity:2};
  const edited={...original,perfumeIds:['hawas','khamrah','club']};
  const bag=saveSet([original],edited);
  assert.deepEqual(bag,[edited]);
  const retry=saveSet(bag,{...edited,id:'new',quantity:1,perfumeIds:[...edited.perfumeIds].reverse()});
  assert.deepEqual(retry.map(i=>[i.id,i.quantity]),[[original.id,2]]);
  assert.equal(saveSet(bag,{...edited,id:'other',caseId:'silver-5ml'}).length,2);
});

test('coupon is calculated once per order, saved and checked on retries',async()=>{
 const customer={name:'Demo Tester',email:'demo@example.com',phone:'+919876543210',address:'1 Test Street',city:'Mumbai',state:'Maharashtra',pincode:'400001',whatsapp:false};
 const id=crypto.randomUUID(), access='c'.repeat(64);
 const create=(code:string,total:number)=>createOrder([{...set,quantity:2}],customer,id,access,code,total);
 await assert.rejects(create('missing',1),/Invalid coupon/);
 await assert.rejects(create('CLT200',1),/total changed/);
 const order=await create(' clt200 ',286700);
 assert.equal(order.quote.total,286700);
 assert.equal(order.quote.shipping,6900);
 assert.deepEqual(order.quote.coupon,{code:'CLT200',discount:20000});
 assert.equal((await create('CLT200',286700)).id,order.id);
 await assert.rejects(createOrder([{...set,quantity:2}],customer,id,access),/does not match/);
});

test('disabled coupons are rejected and discounts cannot offset shipping',()=>{
 const base=quote([set],sampleCatalogue,6900);
 const offer={code:'EVENT',amount:200000,enabled:false};
 assert.throws(()=>discountQuote(base,offer),/disabled/);
 assert.equal(discountQuote(base,{...offer,enabled:true}).total,6900);
});
