/*!
 * C*LT – The Vault · scroll-controlled frame sequence
 * Plain JavaScript, no dependencies. Draws one WebP frame at a time onto a <canvas>,
 * picked from the page's scroll position. Scroll down = forward, scroll up = backward,
 * stop scrolling = the picture stops.
 *
 * Uses the 9:16 frames on portrait screens and the 16:9 frames (DESKTOP_16x9/) on landscape
 * screens, and swaps sets on rotate/resize without losing its place (frame N is the same
 * moment in both). Pass useDesktopFrames: false to use the 9:16 set everywhere.
 *
 *   const seq = new CLTFrameSequence({
 *     section:  document.querySelector('#vault'),        // tall element that holds the pinned canvas
 *     canvas:   document.querySelector('#vault-canvas'),
 *     manifest: window.CLT_VAULT_MANIFEST,               // or the parsed DOCUMENTATION/frame_manifest.json
 *     basePath: '/assets/CLT_VAULT_ANIMATION/',          // folder holding 01_UNLOCK/ … 05_FINAL_REVEAL/ and DESKTOP_16x9/
 *   });
 *
 * With GSAP ScrollTrigger (or any other scroll library) pass manageScroll: false and call
 * seq.setProgress(p) yourself with p from 0 to 1. See gsap-example.html.
 */
(function (global) {
  'use strict';

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function CLTFrameSequence(opts) {
    if (!(this instanceof CLTFrameSequence)) return new CLTFrameSequence(opts);
    this.section = opts.section;
    this.canvas = opts.canvas;
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.manifest = opts.manifest;
    this.basePath = opts.basePath || '';
    this.holdEnd = opts.holdEnd != null ? opts.holdEnd : 0.1;        // last 10% of the scroll holds the hero frame
    this.smoothing = opts.smoothing != null ? opts.smoothing : 0.35; // 0 = jump straight to the frame, closer to 1 = softer
    this.concurrency = opts.concurrency || 6;
    this.onFrame = opts.onFrame || null;
    this.manageScroll = opts.manageScroll !== false;

    var m = this.manifest;
    // Two frame sets with identical frames: 9:16 for portrait screens, 16:9 for landscape screens.
    // maxCoverCrop = how much may be trimmed per side to fill the screen edge to edge. The 9:16 set's sides hold the
    // vault, so trim almost nothing; the 16:9 set's sides are plain background, so a little more is fine.
    var V = m.variants || {};
    this.variants = {
      portrait:  { prefix: (V.mobile_9x16 && V.mobile_9x16.path_prefix) || '', maxCoverCrop: 0.04 },
      landscape: (opts.useDesktopFrames !== false && V.desktop_16x9)
                 ? { prefix: V.desktop_16x9.path_prefix, maxCoverCrop: 0.08 }
                 : { prefix: (V.mobile_9x16 && V.mobile_9x16.path_prefix) || '', maxCoverCrop: 0.04 }
    };
    if (opts.maxCoverCrop != null) { this.variants.portrait.maxCoverCrop = this.variants.landscape.maxCoverCrop = opts.maxCoverCrop; }
    this.variantKey = null;
    this.gen = 0;          // bumps on every frame-set switch; late loads from the old set are ignored
    this.frames = m.playback_order.map(function (f) { return f.file; });
    this.sequences = m.sequences.map(function (s) {
      return { name: s.sequence_name, start: s.global_index_range[0] - 1, end: s.global_index_range[1] - 1,
               r0: s.scroll_range[0], r1: s.scroll_range[1] };
    });
    this.fallbackTop = m.background_color_top || '#000';
    this.fallbackBottom = m.background_color_bottom || '#7a0a0a';
    this.images = new Array(this.frames.length);
    this.loaded = new Uint8Array(this.frames.length);
    this.requested = new Uint8Array(this.frames.length);
    this.edgeCache = new Map();
    this.inFlight = 0;
    this.current = 0;      // frame on screen (can be fractional while easing)
    this.target = 0;       // frame the scroll position asks for
    this.drawn = -1;
    this.progress = 0;
    this._raf = 0;
    this._feather = document.createElement('canvas');
    this._probe = document.createElement('canvas');
    this._probe.width = 9; this._probe.height = 32;

    this._onScroll = this._onScroll.bind(this);
    this._onResize = this._onResize.bind(this);
    this._tick = this._tick.bind(this);

    this.reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._onResize();
    global.addEventListener('resize', this._onResize);
    if (this.reducedMotion) {
      // No scrubbing: show the hero frame only.
      this.section.classList.add('reduced');
      this.target = this.current = this.frames.length - 1;
      this._load(this.target, true);
      return;
    }
    if (this.manageScroll) global.addEventListener('scroll', this._onScroll, { passive: true });
    this._load(0, true);       // locked vault first
    this._pump();
    this._onScroll();
  }

  /* ---------- scroll → frame ---------- */

  CLTFrameSequence.prototype.frameForProgress = function (p) {
    var q = clamp(p / (1 - this.holdEnd), 0, 1);
    var seqs = this.sequences;
    for (var i = 0; i < seqs.length; i++) {
      var s = seqs[i];
      if (q <= s.r1 || i === seqs.length - 1) {
        var local = s.r1 > s.r0 ? clamp((q - s.r0) / (s.r1 - s.r0), 0, 1) : 1;
        return s.start + Math.round(local * (s.end - s.start));
      }
    }
    return 0;
  };

  CLTFrameSequence.prototype.setProgress = function (p) {
    this.progress = clamp(p, 0, 1);
    this.target = this.frameForProgress(this.progress);
    this._prioritise(this.target);
    if (!this._raf) this._raf = global.requestAnimationFrame(this._tick);
  };

  CLTFrameSequence.prototype._onScroll = function () {
    var r = this.section.getBoundingClientRect();
    var total = r.height - global.innerHeight;
    this.setProgress(total > 0 ? -r.top / total : 0);
  };

  CLTFrameSequence.prototype._tick = function () {
    this._raf = 0;
    var d = this.target - this.current;
    // ease towards the target so trackpads and mouse wheels both feel smooth; settles when scrolling stops
    this.current = Math.abs(d) < 0.5 || this.smoothing === 0 ? this.target : this.current + d * (1 - this.smoothing);
    this._render(Math.round(this.current));
    if (this.current !== this.target) this._raf = global.requestAnimationFrame(this._tick);
  };

  /* ---------- loading ---------- */

  CLTFrameSequence.prototype._load = function (i, urgent) {
    if (this.requested[i]) return;
    this.requested[i] = 1;
    this.inFlight++;
    var self = this, img = new Image(), gen = this.gen;
    img.decoding = 'async';
    if (urgent) img.fetchPriority = 'high';
    img.onload = function () {
      var done = function () {
        if (self.destroyed || gen !== self.gen) return;   // finished after a frame-set switch
        self.images[i] = img; self.loaded[i] = 1; self.inFlight--;
        if (i === Math.round(self.current) || self.drawn < 0 || Math.abs(i - self.current) < Math.abs(self.drawn - self.current)) {
          self.drawn = -1; self._render(Math.round(self.current));
        }
        self._pump();
      };
      img.decode ? img.decode().then(done, done) : done();
    };
    img.onerror = function () { if (self.destroyed || gen !== self.gen) return; self.inFlight--; self._pump(); };
    img.src = this.basePath + this.variants[this.variantKey].prefix + this.frames[i];
  };

  // Load frames around where the visitor is first, then everything else in playback order.
  CLTFrameSequence.prototype._prioritise = function (center) {
    for (var k = 0; k <= 12 && this.inFlight < this.concurrency + 4; k++) {
      if (center + k < this.frames.length) this._load(center + k);
      if (k && center - k >= 0) this._load(center - k);
    }
  };

  CLTFrameSequence.prototype._pump = function () {
    if (this.destroyed || this.reducedMotion) return;
    for (var i = 0; i < this.frames.length && this.inFlight < this.concurrency; i++) {
      if (!this.requested[i]) this._load(i);
    }
  };

  /* ---------- drawing ---------- */

  CLTFrameSequence.prototype._onResize = function () {
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var cw = this.canvas.clientWidth, ch = this.canvas.clientHeight;
    var w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    var key = cw && ch && cw / ch >= 1 ? 'landscape' : 'portrait';
    if (key !== this.variantKey) this._useVariant(key);
    if (w && h && (w !== this.canvas.width || h !== this.canvas.height)) {
      this.canvas.width = w; this.canvas.height = h;
      this.drawn = -1;
      this._render(Math.round(this.current));
    }
  };

  // Switch frame set (on load, rotate or resize). Same frame numbers in both sets, so the animation keeps its place.
  CLTFrameSequence.prototype._useVariant = function (key) {
    var first = this.variantKey === null;
    this.variantKey = key;
    this.maxCoverCrop = this.variants[key].maxCoverCrop;
    if (first) return;                       // the constructor starts loading after this
    this.gen++;
    this.images = new Array(this.frames.length);
    this.loaded = new Uint8Array(this.frames.length);
    this.requested = new Uint8Array(this.frames.length);
    this.edgeCache.clear();
    this.inFlight = 0;
    this.drawn = -1;
    var at = Math.round(this.target);
    this._load(at, true);
    this._prioritise(at);
    this._pump();
  };

  CLTFrameSequence.prototype._nearestLoaded = function (i) {
    if (this.loaded[i]) return i;
    for (var k = 1; k < this.frames.length; k++) {
      if (i - k >= 0 && this.loaded[i - k]) return i - k;
      if (i + k < this.frames.length && this.loaded[i + k]) return i + k;
    }
    return -1;
  };

  // Background colours down the frame's left and right edges (the darker of the two per row, so cloth, chains or
  // smoke touching an edge are ignored). Used to fill the screen beside the picture on wide screens.
  CLTFrameSequence.prototype._edgeStops = function (i, img) {
    if (this.edgeCache.has(i)) return this.edgeCache.get(i);
    var stops = null;
    try {
      var p = this._probe, c = p.getContext('2d', { willReadFrequently: true });
      c.drawImage(img, 0, 0, p.width, p.height);
      var d = c.getImageData(0, 0, p.width, p.height).data;
      stops = [];
      for (var y = 0; y < p.height; y++) {
        var a = (y * p.width) * 4, b = (y * p.width + p.width - 1) * 4;
        var la = d[a] + d[a + 1] + d[a + 2], lb = d[b] + d[b + 1] + d[b + 2];
        var o = la <= lb ? a : b;
        stops.push('rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')');
      }
    } catch (e) { stops = null; }  // pages opened from file:// can't read pixels: fall back to the brand gradient
    this.edgeCache.set(i, stops);
    return stops;
  };

  CLTFrameSequence.prototype._render = function (i) {
    var j = this._nearestLoaded(i);
    if (j < 0 || j === this.drawn) return;
    var img = this.images[j], ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    if (!W || !H) return;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var coverScale = Math.max(W / iw, H / ih), containScale = Math.min(W / iw, H / ih);
    var cropPerSide = (iw * coverScale - W) / 2 / (iw * coverScale);
    var cover = cropPerSide <= this.maxCoverCrop && (ih * coverScale - H) / 2 / (ih * coverScale) <= this.maxCoverCrop;
    var s = cover ? coverScale : containScale;
    var dw = iw * s, dh = ih * s, dx = (W - dw) / 2, dy = (H - dh) / 2;

    if (cover) {
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      // wide screen: the frame in the middle, its own background carried out to the sides, soft seam
      var stops = this._edgeStops(j, img), g = ctx.createLinearGradient(0, dy, 0, dy + dh);
      if (stops) stops.forEach(function (c, k) { g.addColorStop(k / (stops.length - 1), c); });
      else { g.addColorStop(0, this.fallbackTop); g.addColorStop(1, this.fallbackBottom); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (dy > 1) {
        // tall screen: carry the frame's own top and bottom rows into the margins above and below it
        ctx.drawImage(img, 0, 0, iw, 1, dx, 0, dw, Math.ceil(dy) + 1);
        ctx.drawImage(img, 0, ih - 1, iw, 1, dx, Math.floor(dy + dh) - 1, dw, H - Math.floor(dy + dh) + 1);
      }
      var f = this._feather, fc = f.getContext('2d');
      if (f.width !== Math.round(dw) || f.height !== Math.round(dh)) { f.width = Math.round(dw); f.height = Math.round(dh); }
      fc.globalCompositeOperation = 'source-over';
      fc.clearRect(0, 0, f.width, f.height);
      fc.drawImage(img, 0, 0, f.width, f.height);
      if (dx > 1) {
        var e = Math.min(0.12 * f.width, dx), m = fc.createLinearGradient(0, 0, f.width, 0);
        m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(e / f.width, 'rgba(0,0,0,1)');
        m.addColorStop(1 - e / f.width, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
        fc.globalCompositeOperation = 'destination-in';
        fc.fillStyle = m; fc.fillRect(0, 0, f.width, f.height);
      }
      ctx.drawImage(f, Math.round(dx), Math.round(dy));
    }
    this.drawn = j;
    if (this.onFrame) this.onFrame(j, this._sequenceOf(j), this);
  };

  CLTFrameSequence.prototype._sequenceOf = function (i) {
    for (var k = 0; k < this.sequences.length; k++) if (i <= this.sequences[k].end) return this.sequences[k];
    return this.sequences[this.sequences.length - 1];
  };

  CLTFrameSequence.prototype.destroy = function () {
    this.destroyed = true; this.gen++; this.images = [];
    global.removeEventListener('scroll', this._onScroll);
    global.removeEventListener('resize', this._onResize);
    if (this._raf) global.cancelAnimationFrame(this._raf);
  };

  global.CLTFrameSequence = CLTFrameSequence;
})(window);
