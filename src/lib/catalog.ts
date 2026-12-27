export type CaseItem = { published?:boolean; id: string; name: string; color: string; accent: string; price: number; price10?: number; stock: number; description: string; sample: boolean };
export type Perfume = { concentration?:string; image:string; id: string; brand: string; name: string; family: string[]; notes: string; price: number; price10?: number; stock: number; color: string; volumeMl: number | null; sample: boolean };
export type Catalogue = { trio:CaseItem; cases: CaseItem[]; perfumes: Perfume[] };
export type SetItem = { id: string; caseId: string; perfumeIds: string[]; quantity: number };
import {exclusiveDrop} from './exclusive-drop';
import {fragrances} from './fragrances';
export const shippingPaise=0;
export const sampleCatalogue:Catalogue={
 cases:exclusiveDrop.map(c=>({...c,price:49900,description:'Three fragrances in one case.',sample:true,stock:20})),
 perfumes:fragrances.map(({upgrade,upgrade10,...p})=>({...p,price:upgrade*100,price10:upgrade10*100,notes:p.family.join(' · '),color:'#b99768',sample:true,stock:30,volumeMl:null})),
 trio:{id:'trio-base',name:'Perfume trio',price:100000,price10:150000,stock:0,sample:false,color:'',accent:'',description:''}
};
export function storefront(cat:Catalogue):Catalogue {
 return {...cat,cases:cat.cases.filter(c=>!c.id.endsWith('-10ml')||c.published===true)};
}
export const supplement=(price:number)=>price?'+'+money(price):'Included';
export const money = (paise:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:paise%100?2:0}).format(paise / 100);
// Both builder and order validation derive the volume from the case ID.
export function forCase(catalogue:Catalogue,caseId:string){
  const variant=exclusiveDrop.find(c=>c.id===caseId);
  if(!variant)throw new Error('One of your selections is no longer available.');
  const price=(product:CaseItem|Perfume)=>variant.volumeMl===10?product.price10!:product.price;
  return {trioPrice:price(catalogue.trio),perfumes:catalogue.perfumes.map(p=>({...p,price:price(p)}))};
}

export function cartOffer(subtotal:number){
  if(subtotal<=399900)return undefined;
  return {code:'CART15',discount:Math.round(subtotal*15/100)};
}

export function quote(items:SetItem[],catalogue:Catalogue,shipping:number) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 10) throw new Error('Add between 1 and 10 sets to your bag.');
  const lines = items.map(item => {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 5) throw new Error('Quantity must be between 1 and 5.');
    if (!Array.isArray(item.perfumeIds) || item.perfumeIds.length !== 3 || new Set(item.perfumeIds).size !== 3) throw new Error('Choose three different fragrances for every case.');
    const c = catalogue.cases.find(c=>c.id===item.caseId);
    const priced=forCase(catalogue,item.caseId);
    const perfumes = item.perfumeIds.map(id=>priced.perfumes.find(p=>p.id===id));
    if (!c || perfumes.some(p=>!p)) throw new Error('One of your selections is no longer available.');
    const ps=perfumes as Perfume[];
    const trioPrice=priced.trioPrice;
    if(c.price+trioPrice<149900)throw new Error('The case and trio must total at least ₹1,499.');
    const unitPrice = c.price + trioPrice + ps.reduce((n,p)=>n+p.price,0);
    if(!Number.isSafeInteger(unitPrice))throw new Error("Invalid price for this size.");
    return { ...item, case:c, perfumes:ps, trioPrice, unitPrice, total:unitPrice*item.quantity };
  });
  if (!Number.isSafeInteger(shipping) || shipping < 0) throw new Error('Shipping is not configured.');
  const subtotal=lines.reduce((n,l)=>n+l.total,0);
  return { lines, subtotal, shipping, total:subtotal+shipping, currency:'INR' as const };
}
export type Quote = ReturnType<typeof quote> & {coupon?:{code:string;discount:number}};

export function saveSet(items:SetItem[], item:SetItem) {
  const previous=items.find(i=>i.id===item.id) ?? items.find(i=>
    i.caseId===item.caseId && i.perfumeIds.length===item.perfumeIds.length &&
    i.perfumeIds.every(id=>item.perfumeIds.includes(id))
  );
  if(!previous)return [...items,item].slice(-10);
  return [...items.filter(i=>i.id!==previous.id),
    {...item,id:previous.id,quantity:previous.quantity}];
}
