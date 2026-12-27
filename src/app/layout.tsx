import type {Metadata} from 'next';
import {WhatsAppSupport} from '@/components/whatsapp-support';
import {StoreProvider} from '@/components/store-provider';
import {Header,Footer,Consent} from '@/components/chrome';
import '@fontsource/bodoni-moda/400.css';
import '@fontsource/bodoni-moda/500.css';
import '@fontsource/pinyon-script/400.css';
import '@fontsource/instrument-serif/400.css';
import './globals.css';
import {Motion} from '@/components/motion';
export const metadata:Metadata={icons:{icon:'/favicon.svg?v=2'},title:{default:'C*LT — Carry your character',template:'%s · C*LT'},description:'One considered case. Three fragrances, chosen by you. Discover the world of C*LT.',robots:{index:process.env.STORE_MODE==='live',follow:process.env.STORE_MODE==='live'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en-IN"><body><StoreProvider><a href="#main" className="skip-link">Skip to content</a><Header/><Motion/>{children}<Footer/><WhatsAppSupport/><Consent/></StoreProvider></body></html>;}
