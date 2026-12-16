import {config} from 'dotenv';
config({path:'.env.local',quiet:true});
async function main(){
 if(process.env.STORE_MODE!=='test'||process.env.NOTIFICATIONS_ENABLED==='true')throw new Error('Test mode with notifications disabled required');
 const {createOrder,getOrder}=await import('../src/lib/store');
 const {randomUUID,randomBytes}=await import('node:crypto');
 const access=randomBytes(32).toString('hex');
 const idempotency=randomUUID();
 const items=[{id:'integration-smoke',caseId:'silver-10ml',perfumeIds:['hawas','supremacy','club'],quantity:1}];
 const customer={name:'Integration Test',email:'integration@example.invalid',phone:'+919000000000',address:'Test address, not for fulfilment',city:'Test City',state:'Maharashtra',pincode:'400001',whatsapp:false};
 const first=await createOrder(items,customer,idempotency,access);
 const again=await createOrder(items,customer,idempotency,access);
 if(first.id!==again.id||first.razorpayOrderId!==again.razorpayOrderId)throw new Error('Idempotency failed');
 const saved=await getOrder(first.id,access);
 if(!saved.razorpayOrderId||saved.status!=='pending')throw new Error('Order persistence failed');
 console.log('PASS: Neon persisted order, Razorpay test order created, retry reused the same order.');
 console.log('Test order:',saved.id,'status:',saved.status);
}
main().then(()=>process.exit(0)).catch(()=>{console.error('Integration check failed; inspect configuration privately.');process.exit(1);});

