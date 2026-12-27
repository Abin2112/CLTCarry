// Shared by the React header and the standalone vault HTML.
// Crop the two original wordmarks separately so neither is mirrored.
export const headerMark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 118" width="100%" style="display:block" aria-hidden="true">
  <defs>
    <filter id="wordmark-alpha" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .4 .4 .4 0 -.1"/>
    </filter>
    <mask id="wordmark-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="118">
      <svg width="274" height="118" viewBox="383 5 274 118" overflow="hidden">
        <image href="/brand/logo.png" width="680" height="146" filter="url(#wordmark-alpha)"/>
      </svg>
      <svg x="399" width="241" height="118" viewBox="20 15 241 118" overflow="hidden">
        <image href="/brand/logo.png" width="680" height="146" filter="url(#wordmark-alpha)"/>
      </svg>
    </mask>
  </defs>
  <rect width="640" height="118" fill="currentColor" mask="url(#wordmark-mask)"/>
  <path d="M336 0v118" stroke="currentColor" stroke-width="4" opacity=".6"/>
</svg>`;
