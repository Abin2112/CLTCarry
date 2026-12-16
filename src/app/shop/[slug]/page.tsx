import CaseDetail from '@/components/case-detail';
import DropCaseDetail from '@/components/drop-case-detail';
import {exclusiveDrop} from '@/lib/exclusive-drop';
export default async function Page({params}:{params:Promise<{slug:string}>}){const{slug}=await params;const item=exclusiveDrop.find(c=>c.id===slug);return item?<DropCaseDetail key={item.id} item={item}/>:<CaseDetail slug={slug}/>;}
