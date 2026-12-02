/* COSMOS — procedural texture generation + remote texture loading with fallbacks */
(function (C) {
  'use strict';
  const TX = C.tex = {};
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  TX.canvas = canvas;
  const mix = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const ramp = (stops, t) => { t = C.clamp(t, 0, 1); for (let i = 1; i < stops.length; i++) { if (t <= stops[i][0]) { const a = stops[i - 1], b = stops[i]; return mix3(a[1], b[1], (t - a[0]) / (b[0] - a[0])); } } return stops[stops.length - 1][1]; };

  /* equirectangular painter: fn(x,y,z,lat,lon) -> [r,g,b,(a)] in 0..1 */
  function paintSphere(w, h, fn) {
    const c = canvas(w, h), ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) {
      const lat = (0.5 - (y + 0.5) / h) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
      for (let x = 0; x < w; x++) {
        const lon = ((x + 0.5) / w) * 2 * Math.PI - Math.PI;
        const px = cl * Math.cos(lon), pz = -cl * Math.sin(lon);
        const col = fn(px, sl, pz, lat, lon);
        const i = (y * w + x) * 4;
        d[i] = C.clamp(col[0], 0, 1) * 255; d[i + 1] = C.clamp(col[1], 0, 1) * 255; d[i + 2] = C.clamp(col[2], 0, 1) * 255; d[i + 3] = col.length > 3 ? C.clamp(col[3], 0, 1) * 255 : 255;
      }
    }
    ctx.putImageData(img, 0, 0); return c;
  }
  function craters(ctx, w, h, n, seed, dark) {
    const r = C.rng(seed);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = h * (0.1 + 0.8 * r()), rad = Math.pow(r(), 3) * w * 0.03 + 1;
      const g = ctx.createRadialGradient(x, y, rad * 0.2, x, y, rad);
      g.addColorStop(0, `rgba(0,0,0,${dark})`); g.addColorStop(0.75, `rgba(0,0,0,${dark * 0.5})`); g.addColorStop(0.9, `rgba(255,255,255,${dark * 0.6})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  const gen = {
    rocky(tint, seed, w) {
      w = w || 512;
      const c = paintSphere(w, w / 2, (x, y, z) => { const n = C.fbm3(x * 3 + seed, y * 3, z * 3, 6) * 0.5 + 0.5; const v = 0.35 + n * 0.5; return [v * tint[0], v * tint[1], v * tint[2]]; });
      craters(c.getContext('2d'), w, w / 2, Math.round(260 * w / 512), seed, 0.25); return c;
    },
    venus() { return paintSphere(512, 256, (x, y, z, lat) => { const w = C.fbm3(x * 2, y * 6, z * 2, 5); const n = C.fbm3(x * 3 + w * 2, y * 8 + w, z * 3, 5) * 0.5 + 0.5; return ramp([[0, [0.75, 0.55, 0.3]], [0.5, [0.93, 0.8, 0.55]], [1, [1, 0.95, 0.8]]], n); }); },
    mars() { return paintSphere(512, 256, (x, y, z, lat) => { const n = C.fbm3(x * 2.5, y * 2.5, z * 2.5, 6) * 0.5 + 0.5; let col = ramp([[0, [0.3, 0.16, 0.1]], [0.45, [0.55, 0.28, 0.16]], [0.7, [0.78, 0.45, 0.26]], [1, [0.85, 0.6, 0.42]]], n); const cap = C.smooth(1.25, 1.4, Math.abs(lat) + C.fbm3(x * 6, y * 6, z * 6, 3) * 0.15); return mix3(col, [0.95, 0.93, 0.9], cap); }); },
    giant(palette, seed, spot) {
      return paintSphere(1024, 512, (x, y, z, lat, lon) => {
        const turb = C.fbm3(x * 4 + seed, y * 4, z * 4, 5) * 0.08 + C.fbm3(x * 14, y * 14, z * 14, 3) * 0.015;
        const b = (Math.sin((lat + turb) * 22 + seed) * 0.5 + 0.5) * 0.6 + (Math.sin((lat + turb) * 51) * 0.5 + 0.5) * 0.4;
        let col = ramp(palette, b);
        if (spot) { const dl = (lat + 0.39) / 0.07, dn = ((lon - 1.2 + Math.PI * 3) % (Math.PI * 2) - Math.PI) / 0.18; const s = Math.exp(-(dl * dl + dn * dn)); col = mix3(col, [0.75, 0.33, 0.2], s * 0.9); }
        return col;
      });
    },
    ice(c1, c2, seed, darkSpot) {
      return paintSphere(512, 256, (x, y, z, lat, lon) => {
        const t = C.fbm3(x * 3 + seed, y * 3, z * 3, 4) * 0.04;
        const b = Math.sin((lat + t) * 18) * 0.5 + 0.5; let col = mix3(c1, c2, b * 0.35 + C.fbm3(x * 8, y * 8, z * 8, 3) * 0.1);
        if (darkSpot) { const dl = (lat + 0.38) / 0.08, dn = (lon - 0.5) / 0.2; col = mix3(col, [0.05, 0.1, 0.35], Math.exp(-(dl * dl + dn * dn)) * 0.8); }
        return col;
      });
    },
    pluto() { return paintSphere(512, 256, (x, y, z, lat, lon) => { const n = C.fbm3(x * 3, y * 3, z * 3, 5) * 0.5 + 0.5; let col = ramp([[0, [0.35, 0.22, 0.15]], [0.5, [0.7, 0.55, 0.42]], [1, [0.92, 0.85, 0.75]]], n); const dl = (lat - 0.25) / 0.35, dn = (lon - 0.3) / 0.45; return mix3(col, [0.97, 0.94, 0.9], Math.exp(-(dl * dl + dn * dn) * 1.5) * 0.85); }); },
    earth() {
      return paintSphere(1024, 512, (x, y, z, lat) => {
        const n = C.fbm3(x * 1.6 + 3, y * 1.6, z * 1.6, 6);
        const ice = C.smooth(1.15, 1.3, Math.abs(lat) + n * 0.2);
        if (n > 0.04) { const m = C.fbm3(x * 5, y * 5, z * 5, 4) * 0.5 + 0.5; const dry = C.smooth(0.25, 0.55, 1 - Math.abs(Math.abs(lat) - 0.42) * 3) ; return mix3(mix3([0.13, 0.3, 0.1], [0.62, 0.52, 0.32], dry * m), [0.95, 0.96, 0.98], ice); }
        return mix3(mix3([0.02, 0.07, 0.22], [0.05, 0.2, 0.4], C.smooth(-0.2, 0.04, n)), [0.9, 0.93, 0.97], ice);
      });
    },
    earthNight() { return paintSphere(512, 256, (x, y, z, lat) => { const n = C.fbm3(x * 1.6 + 3, y * 1.6, z * 1.6, 6); const c = C.fbm3(x * 30, y * 30, z * 30, 2); const v = n > 0.06 && Math.abs(lat) < 1.1 ? C.smooth(0.25, 0.6, c) : 0; return [v, v * 0.8, v * 0.5]; }); },
    clouds() { return paintSphere(1024, 512, (x, y, z) => { const w = C.fbm3(x * 2, y * 2, z * 2, 3); const n = C.fbm3(x * 3 + w, y * 5, z * 3 + w, 6); const a = C.smooth(0.0, 0.45, n); return [1, 1, 1, a]; }); },
    moon() { const c = gen.rocky([0.92, 0.92, 0.92], 7); const ctx = c.getContext('2d'); ctx.fillStyle = 'rgba(20,20,25,0.35)'; [[300, 90, 50], [330, 120, 34], [250, 115, 30], [280, 150, 22]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }); return c; }
  };
  TX.gen = gen;

  TX.ringAlpha = function (faint) {
    const c = canvas(1024, 1), ctx = c.getContext('2d'), img = ctx.createImageData(1024, 1);
    const inner = 74500, outer = 140300;
    for (let i = 0; i < 1024; i++) {
      const r = inner + (outer - inner) * (i / 1023);
      let a;
      if (faint) { const t = i / 1023; a = 0.08 + 0.5 * Math.exp(-Math.pow((t - 0.95) / 0.012, 2)) + 0.2 * Math.exp(-Math.pow((t - 0.4) / 0.01, 2)); }
      else {
        if (r < 92000) a = 0.18 + 0.1 * Math.sin(r * 0.004);
        else if (r < 117580) a = 0.75 + 0.2 * Math.sin(r * 0.0021) * Math.sin(r * 0.013);
        else if (r < 122170) a = 0.06;
        else if (r < 136775) a = (Math.abs(r - 133589) < 160 ? 0.05 : 0.6 + 0.1 * Math.sin(r * 0.01));
        else if (Math.abs(r - 140180) < 250) a = 0.6; else a = 0.0;
        a *= 0.9 + 0.1 * Math.sin(r * 0.37);
      }
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = C.clamp(a, 0, 1) * 255; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); return c;
  };
  TX.ringColor = function () { const c = canvas(256, 1), ctx = c.getContext('2d'); const g = ctx.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#6e6458'); g.addColorStop(0.3, '#cbb796'); g.addColorStop(0.6, '#e8d8b5'); g.addColorStop(0.75, '#9c8c74'); g.addColorStop(1, '#bfae92'); ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 1); return c; };

  TX.glow = function (stops, size = 256) {
    const c = canvas(size, size), ctx = c.getContext('2d'), g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([t, col]) => g.addColorStop(t, col)); ctx.fillStyle = g; ctx.fillRect(0, 0, size, size); return c;
  };

  /* galaxy images (procedural, used for distant/unresolved galaxies) */
  TX.galaxy = function (opt) {
    const S = opt.size || 512, c = canvas(S, S), ctx = c.getContext('2d'), r = C.rng(opt.seed || 1), h = S / 2;
    ctx.globalCompositeOperation = 'lighter';
    const dot = (x, y, rad, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
    if (opt.type === 'elliptical') {
      for (let i = 0; i < 3500; i++) { const rr = Math.pow(r(), 2.2) * h * 0.95, a = r() * 6.283; dot(h + Math.cos(a) * rr, h + Math.sin(a) * rr * (opt.flat || 0.85), 3 + r() * 6, '255,226,190', 0.05); }
      dot(h, h, h * 0.35, '255,236,210', 0.5);
    } else if (opt.type === 'irregular') {
      for (let i = 0; i < 2500; i++) { const x = h + C.gauss(r) * h * 0.32, y = h + C.gauss(r) * h * 0.22 + (x - h) * 0.2; dot(x, y, 2 + r() * 5, r() < 0.15 ? '255,120,170' : '170,200,255', 0.08); }
      dot(h * 0.9, h, h * 0.3, '220,225,255', 0.2);
    } else {
      const arms = opt.arms || 2, k = Math.tan((opt.pitch || 14) * C.D2R);
      for (let i = 0; i < (opt.ring ? 1500 : 5200); i++) {
        const t = r(), rr = (0.08 + t * 0.92) * h * 0.92, arm = Math.floor(r() * arms);
        const th = Math.log(rr / (h * 0.08)) / k + arm * 2 * Math.PI / arms + C.gauss(r) * (opt.flocculent ? 0.55 : 0.28);
        const x = h + Math.cos(th) * rr, y = h + Math.sin(th) * rr;
        dot(x, y, 2 + r() * 5, r() < 0.12 ? '255,130,180' : (rr < h * 0.35 ? '255,225,190' : '160,195,255'), 0.07);
      }
      if (opt.ring) { for (let i = 0; i < 2200; i++) { const a = r() * 6.283, rr = h * (0.78 + C.gauss(r) * 0.05); dot(h + Math.cos(a) * rr, h + Math.sin(a) * rr, 2 + r() * 4, r() < 0.3 ? '255,140,190' : '150,190,255', 0.1); } }
      for (let i = 0; i < 1800; i++) { const rr = Math.abs(C.gauss(r)) * h * 0.12; const a = r() * 6.283; dot(h + Math.cos(a) * rr, h + Math.sin(a) * rr, 2 + r() * 4, '255,220,170', 0.08); }
      dot(h, h, h * 0.28, '255,230,200', 0.55);
    }
    if (opt.dustlane) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(10,6,4,0.6)'; ctx.beginPath(); ctx.ellipse(h, h, h * 0.9, h * 0.04, 0, 0, 7); ctx.fill(); }
    // soft circular vignette so planes never show square edges
    ctx.globalCompositeOperation = 'destination-in';
    const g = ctx.createRadialGradient(h, h, h * 0.6, h, h, h); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    return c;
  };

  TX.nebula = function (c1, c2, seed, size = 256) {
    return (function () {
      const c = canvas(size, size), ctx = c.getContext('2d'), img = ctx.createImageData(size, size), d = img.data;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const u = x / size - 0.5, v = y / size - 0.5, rr = Math.sqrt(u * u + v * v) * 2;
        const n = C.fbm3(u * 4 + seed, v * 4, seed * 0.37, 5) * 0.5 + 0.5, n2 = C.fbm3(u * 7 - seed, v * 7, 3.1, 4) * 0.5 + 0.5;
        const a = C.clamp(Math.pow(n, 2.2) * 2.2 * (1 - C.smooth(0.35, 1.0, rr)), 0, 1);
        const col = mix3(c1, c2, C.smooth(0.35, 0.75, n2));
        const i = (y * size + x) * 4; d[i] = col[0] * 255; d[i + 1] = col[1] * 255; d[i + 2] = col[2] * 255; d[i + 3] = a * 255;
      }
      ctx.putImageData(img, 0, 0); return c;
    })();
  };

  /* ---------- remote loading ---------- */
  TX.pending = 0; TX.done = 0; TX.total = 0; TX.listeners = [];
  TX.images = {}; // key -> HTMLImageElement/Canvas, used by 2D map
  const loader = new THREE.TextureLoader(); loader.setCrossOrigin('anonymous');
  TX.procedural = {}; // key -> true when the fallback is in use (shown in UI)
  /* genFn builds the procedural fallback; it only runs if the real texture fails (or has no URL). */
  TX.load = function (key, genFn, onReady, label, placeholder) {
    const url = C.TEX_URLS[key];
    const ph = canvas(4, 2); const pctx = ph.getContext('2d'); pctx.fillStyle = placeholder || '#555'; pctx.fillRect(0, 0, 4, 2);
    const tex = new THREE.CanvasTexture(url ? ph : genFn());
    tex.anisotropy = 4; TX.images[key] = tex.image;
    if (!url) { TX.procedural[key] = true; return tex; }
    TX.total++; TX.pending++;
    const finish = (ok) => { TX.pending--; TX.done++; TX.listeners.forEach((f) => f(label || key, ok)); };
    loader.load(url, (t) => { t.anisotropy = 8; TX.images[key] = t.image; onReady && onReady(t); finish(true); }, undefined, () => {
      const c = genFn(); tex.dispose(); tex.image = c; tex.needsUpdate = true; TX.images[key] = c; TX.procedural[key] = true; finish(false);
    });
    return tex;
  };
})(window.COSMOS);
