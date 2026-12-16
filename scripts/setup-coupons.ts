import {config} from 'dotenv';
import {sql} from 'drizzle-orm';
import {db,mode} from '../src/lib/db';
import {coupons} from '../src/lib/schema';
config({path:'.env.local'});
config();

async function setup(){
 if(mode()!=='test')throw new Error('Test database required');
 await db().transaction(async tx=>{
   await tx.execute(sql`CREATE TABLE IF NOT EXISTS clt_coupons (
     code text PRIMARY KEY, amount integer NOT NULL, enabled boolean NOT NULL DEFAULT true
   )`);
   await tx.insert(coupons).values({code:'CLT200',amount:20000,enabled:true}).onConflictDoNothing();
 });
 console.log(await db().select().from(coupons).where(sql`code='CLT200'`));
}
setup().then(()=>process.exit(0)).catch(e=>{console.error(e.cause?.code??e.message);process.exit(1)});
