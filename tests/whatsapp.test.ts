import test from 'node:test';
import assert from 'node:assert/strict';
import {receiptRequest,receiptAccepted,whatsappAvailable} from '../src/lib/whatsapp';

const env={STORE_MODE:'live',NOTIFICATIONS_ENABLED:'true',WHATSAPP_ENABLED:'true',
 ZOHO_API_KEY:'fake',ZOHO_FROM:'+919000000000',ZOHO_ORDER_TEMPLATE_KEY:'receipt',
 ZOHO_WHATSAPP_ENDPOINT:'https://cpaas.zoho.in/v1.1/whatsapp'};
const order={mode:'live',status:'paid',id:'CLT-1',quote:{total:134910},
 customer:{name:'Sample',phone:'+919000000001',whatsapp:true}};
const ref='CLT-1:whatsapp';
test('only configured connected stores offer receipt consent',()=>{
 assert.equal(whatsappAvailable('demo',env),false);
 assert.equal(whatsappAvailable('test',env),true);
 for(const key of Object.keys(env).filter(k=>k!=='STORE_MODE'))
   assert.equal(whatsappAvailable('live',{...env,[key]:''}),false);
 assert.equal(whatsappAvailable('live',{...env,ZOHO_WHATSAPP_ENDPOINT:'https://example.org/v1.1/whatsapp'}),false);
});
test('receipt requires live mode, opt-in and payment',()=>{
 for(const change of [{mode:'test'},{mode:'demo'},{status:'pending'},{status:'failed'},
  {customer:{...order.customer,whatsapp:false}}])assert.throws(()=>receiptRequest({...order,...change},ref,env));
 assert.throws(()=>receiptRequest(order,ref,{...env,STORE_MODE:'test'}));
});
test('WhatsApp uses paid total and preserves stock review status',()=>{
 const {options}=receiptRequest(order,ref,env);
 const body=JSON.parse(options.body);
 assert.equal(body.client_reference,ref);
 assert.equal(body.to,order.customer.phone);
 assert.equal(body.template_key,'receipt');
 assert.deepEqual(body.merge_info,{order_id:'CLT-1',customer_name:'Sample',amount:'₹1,349.10',order_status:'Confirmed'});
 const review=receiptRequest({...order,status:'paid_review'},ref,env);
 assert.match(JSON.parse(review.options.body).merge_info.order_status,/review pending/);
});
test('only a queued response with a message ID counts as accepted',()=>{
 assert.equal(receiptAccepted({status:'success',data:{message_id:'abc'}}),true);
 assert.equal(receiptAccepted({status:'success'}),false);
 assert.equal(receiptAccepted({status:'failure'}),false);
});
