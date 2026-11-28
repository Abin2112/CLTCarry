import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
const globalDb=globalThis as unknown as {cltDb?:ReturnType<typeof connect>};
function connect(){
 if(!process.env.DATABASE_URL) throw new Error('Neon DATABASE_URL is required for connected checkout.');
 return drizzle(postgres(process.env.DATABASE_URL,{max:3,prepare:false,ssl:'require'}),{schema});
}
export function db(){return globalDb.cltDb ??= connect();}
export function mode(): 'demo'|'test'|'live' {
 const m=process.env.STORE_MODE;
 if(m==='test'||m==='live'||m==='demo') return m;
 if(process.env.NODE_ENV==='production') throw new Error('Set STORE_MODE explicitly before deployment.');
 return 'demo';
}
