import {config} from 'dotenv';
import {eq} from 'drizzle-orm';
import {sampleCatalogue as catalog} from '../src/lib/catalog';
import {db,mode} from '../src/lib/db';
import {products} from '../src/lib/schema';
config({path:'.env.local'});
config();

async function main(){
 if(mode()==='live') throw new Error('Use a reviewed live catalogue migration.');
 await db().transaction(async tx=>{
  const existing=await tx.select().from(products).for('update');
  const firstUpgrade=!existing.some(row=>row.id===catalog.trio.id);
  for(const [kind,items] of [['pricing',[catalog.trio]],['case',catalog.cases],['perfume',catalog.perfumes]] as const){
   for(const item of items){
    const old=existing.find(row=>row.id===item.id);
    if(!old) await tx.insert(products).values({id:item.id,kind,data:item,stock:item.stock});
    else if(firstUpgrade && kind==='perfume'){
     if(!old.data.sample)throw new Error('Non-sample perfume requires review.');
     await tx.update(products).set({data:{...item,stock:old.stock}}).where(eq(products.id,item.id));
    }
   }
  }
 });
 console.log('Catalogue ready. Existing stock and orders preserved.');
}
main().then(()=>process.exit(0)).catch(e=>{console.error('Seed failed:',e.cause?.code||e.code||e.name);process.exit(1);});
