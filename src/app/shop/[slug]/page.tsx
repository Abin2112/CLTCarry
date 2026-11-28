import CaseDetail from '@/components/case-detail';
export default async function Page({params}:{params:Promise<{slug:string}>}){const{slug}=await params;return <CaseDetail slug={slug}/>;}
