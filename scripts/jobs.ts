import {config} from 'dotenv';
config({path:'.env.local'});config();
async function main(){const{reconcileOrders}=await import('../src/lib/store');const{deliverNotifications}=await import('../src/lib/notifications');console.log({reconciliation:await reconcileOrders(),notifications:await deliverNotifications()});process.exit(0);}
main().catch(()=>{console.error('Jobs failed. Check provider and database configuration.');process.exit(1);});
