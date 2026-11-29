'use client';

import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import {ArrowUpRight, Pause, Play} from 'lucide-react';

export function VideoHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const mobile = window.matchMedia('(max-width: 760px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const loadVideo = () => {
      video.src = `/media/hero-${mobile.matches ? '9x16' : '16x9'}.mp4`;
      video.load();
      if (!reduced.matches && !userPaused.current) void video.play().catch(() => {});
    };
    const updateMotion = () => {
      if (reduced.matches) video.pause();
      else if (!userPaused.current) void video.play().catch(() => {});
    };
    loadVideo();
    mobile.addEventListener('change', loadVideo);
    reduced.addEventListener('change', updateMotion);
    return () => {
      video.pause();
      mobile.removeEventListener('change', loadVideo);
      reduced.removeEventListener('change', updateMotion);
    };
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      void video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return <section className="film-hero" aria-labelledby="film-hero-title">
    <picture className="film-hero-poster" aria-hidden="true">
      <source media="(max-width: 760px)" srcSet="/media/home-hero-mobile.jpg"/>
      <img src="/media/home-hero-desktop.jpg" alt="" fetchPriority="high"/>
    </picture>
    <video ref={videoRef} className="film-hero-video" muted loop playsInline preload="metadata" aria-hidden="true" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}/>
    <div className="film-hero-shade"/>
    <div className="film-hero-content">
      <div>
        <p className="eyebrow">THREE SCENTS. ONE CASE.</p>
        <h1 id="film-hero-title">Carry your <em>character.</em></h1>
        <p className="film-hero-description">Your favourites. Wherever life takes you.</p>
      </div>
      <Link href="/shop" className="film-hero-link">Discover the collection <ArrowUpRight size={20}/></Link>
    </div>
    <button type="button" className="film-hero-control" onClick={togglePlayback} aria-label={playing ? 'Pause hero video' : 'Play hero video'}>
      {playing ? <Pause size={16}/> : <Play size={16}/>}
    </button>
  </section>;
}

