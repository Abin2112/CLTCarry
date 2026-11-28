export type CaseItem = { id: string; name: string; color: string; accent: string; price: number; stock: number; description: string; sample: boolean };
export type Perfume = { id: string; brand: string; name: string; family: string[]; notes: string; price: number; stock: number; color: string; volumeMl: number | null; sample: boolean };
export type Catalogue = { cases: CaseItem[]; perfumes: Perfume[] };
export type SetItem = { id: string; caseId: string; perfumeIds: string[]; quantity: number };
export const sampleCatalogue: Catalogue = {
  cases: [
    { id:'oxblood',name:'Oxblood',color:'#67232a',accent:'#b56c60',price:49900,stock:20,description:'A deep red. A little dramatic. Entirely yours.',sample:true },
    { id:'forest',name:'Forest',color:'#30483b',accent:'#78947a',price:49900,stock:20,description:'An earthy green for wherever the day takes you.',sample:true },
    { id:'noir',name:'Noir',color:'#242322',accent:'#77736c',price:49900,stock:20,description:'Understated black. An everyday signature.',sample:true },
    { id:'espresso',name:'Espresso',color:'#654433',accent:'#ac8163',price:49900,stock:20,description:'Warm brown with a quietly distinctive character.',sample:true }
  ],
  perfumes: [
    {id:'hawas',brand:'Rasasi',name:'Hawas Ice',family:['Fresh','Fruity'],notes:'Citrus · Plum · Musk',price:29900,stock:40,color:'#b4c7cd',volumeMl:null,sample:true},
    {id:'supremacy',brand:'Afnan',name:'Supremacy Collector’s Edition',family:['Fresh','Woody'],notes:'Pineapple · Moss · Amber',price:34900,stock:40,color:'#d0b88d',volumeMl:null,sample:true},
    {id:'club',brand:'Armaf',name:'Club de Nuit',family:['Woody','Spicy'],notes:'Citrus · Birch · Musk',price:29900,stock:40,color:'#777a6e',volumeMl:null,sample:true},
    {id:'khamrah',brand:'Lattafa',name:'Khamrah Qahwa',family:['Sweet','Gourmand'],notes:'Coffee · Cinnamon · Vanilla',price:34900,stock:40,color:'#b4815c',volumeMl:null,sample:true},
    {id:'sauvage',brand:'Dior',name:'Sauvage EDP',family:['Fresh','Spicy'],notes:'Bergamot · Pepper · Amber',price:69900,stock:30,color:'#677e89',volumeMl:null,sample:true},
    {id:'le-male',brand:'Jean Paul Gaultier',name:'Le Male',family:['Sweet','Woody'],notes:'Lavender · Mint · Vanilla',price:54900,stock:30,color:'#83a4a2',volumeMl:null,sample:true},
    {id:'y',brand:'Yves Saint Laurent',name:'Y EDP',family:['Fresh','Woody'],notes:'Apple · Sage · Cedar',price:74900,stock:30,color:'#71877a',volumeMl:null,sample:true},
    {id:'eros',brand:'Versace',name:'Eros EDT',family:['Fresh','Sweet'],notes:'Mint · Green apple · Tonka',price:49900,stock:30,color:'#6caaa2',volumeMl:null,sample:true}
  ]
};
export const money = (paise:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(paise / 100);
export function quote(items:SetItem[],catalogue:Catalogue,shipping:number) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 10) throw new Error('Add between 1 and 10 sets to your bag.');
  const lines = items.map(item => {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 5) throw new Error('Quantity must be between 1 and 5.');
    if (!Array.isArray(item.perfumeIds) || item.perfumeIds.length !== 3 || new Set(item.perfumeIds).size !== 3) throw new Error('Choose three different fragrances for every case.');
    const c = catalogue.cases.find(c=>c.id===item.caseId);
    const perfumes = item.perfumeIds.map(id=>catalogue.perfumes.find(p=>p.id===id));
    if (!c || perfumes.some(p=>!p)) throw new Error('One of your selections is no longer available.');
    const ps=perfumes as Perfume[];
    const unitPrice = c.price + ps.reduce((n,p)=>n+p.price,0);
    return { ...item, case:c, perfumes:ps, unitPrice, total:unitPrice*item.quantity };
  });
  if (!Number.isSafeInteger(shipping) || shipping < 0) throw new Error('Shipping is not configured.');
  const subtotal=lines.reduce((n,l)=>n+l.total,0);
  return { lines, subtotal, shipping, total:subtotal+shipping, currency:'INR' as const };
}
export type Quote = ReturnType<typeof quote>;
