export function CarryFeatures() {
  return <section className="carry-features" aria-labelledby="carry-features-title">
    <picture>
      <source media="(max-width: 760px)" srcSet="/media/section-three/mobile.png?v=2160x3840" width="2160" height="3840"/>
      <img src="/media/section-three/desktop.png?v=3840x2160" width="3840" height="2160" loading="lazy" decoding="async" alt="Open and closed C*LT cases held in the hand."/>
    </picture>
    <div className="carry-features-text">
      <h2 id="carry-features-title">Built To Leave The House</h2>
      <ul>
        <li>Fits In Your Pocket. Compact. Travel-friendly. Easy to carry.</li>
        <li>Carry It Anywhere. Office, travel, gym or a night out.</li>
        <li>Re-apply At Your Ease. Stay fresh and confident through the day.</li>
        <li>Same Premium Scent. Your special fragrance, decanted into a compact case.</li>
      </ul>
      <p>Discover. Experience. Carry.</p>
    </div>
  </section>;
}
