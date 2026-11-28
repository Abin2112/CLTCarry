import OrderStatus from '@/components/order-status';
export default async function Page({params}:{params:Promise<{id:string}>}){return <OrderStatus id={(await params).id}/>;}
