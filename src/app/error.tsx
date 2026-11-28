'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main id="main" className="empty"><h1>A little <em>interruption.</em></h1><p>Something could not load. Please try again.</p><button className="button dark" onClick={reset}>Try again</button></main>;}
