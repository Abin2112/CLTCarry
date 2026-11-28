import {config} from 'dotenv';
config({path:'.env.local'});config();
async function main(){const {db}=await import('../src/lib/db');const {products}=await import('../src/lib/schema');const {sampleCatalogue}=await import('../src/lib/catalog');for(const[kind,items]of [['case',sampleCatalogue.cases],['perfume',sampleCatalogue.perfumes]] as const)for(const p of items)await db().insert(products).values({id:p.id,kind,data:p,stock:p.stock}).onConflictDoNothing();console.log('Sample catalogue inserted. Existing products were preserved.');process.exit(0);}
main().catch(()=>{console.error('Seed failed. Check DATABASE_URL and run db:push first.');process.exit(1);});
