import {money,type Quote} from '@/lib/catalog';
import {exclusiveDrop} from '@/lib/exclusive-drop';

export function BundlePrices({line}:{line:Quote['lines'][number]}){
 const volume=exclusiveDrop.find(c=>c.id===line.caseId)?.volumeMl;
 const list=99900*line.quantity;
 const price=line.case.price*line.quantity;
 return <div className="bundle-prices">
   <div><span>Perfumes · 3 × {volume} ml</span><strong>{money(line.trioPrice*line.quantity)}</strong></div>
   <div><span>C*lt premium case</span><strong>{price<list&&<del>{money(list)}</del>} {money(price)}</strong></div>
 </div>;
}
