import {money,type Quote} from '@/lib/catalog';
import {exclusiveDrop} from '@/lib/exclusive-drop';

export function BundlePrices({line}:{line:Quote['lines'][number]}){
 const volume=exclusiveDrop.find(c=>c.id===line.caseId)?.volumeMl;
 return <BundleSummary volume={volume} base={line.trioPrice+line.case.price} quantity={line.quantity}/>;
}

export function BundleSummary({volume,base,quantity=1}:{volume?:number;base:number;quantity?:number}){
 const list=99900*quantity;
 return <div className="bundle-prices">
   <div><span>Perfumes · 3 × {volume} ml</span><strong>{money(base*quantity)}</strong></div>
   <div><span>C*lt premium case</span><strong><del>{money(list)}</del> Free</strong></div>
 </div>;
}
