/* COSMOS — core: constants, astronomy math, noise, formatting */
window.COSMOS = window.COSMOS || {};
(function (C) {
  'use strict';
  const D2R = Math.PI / 180;
  C.D2R = D2R;
  C.AU = 1.495978707e11;
  C.LY = 9.4607304725808e15;
  C.KLY = C.LY * 1e3;
  C.MLY = C.LY * 1e6;
  C.PC = 3.0856775814913673e16;
  C.KM = 1000;
  C.C_LIGHT = 299792458;
  C.J2000 = Date.UTC(2000, 0, 1, 12, 0, 0);
  C.days = (ms) => (ms - C.J2000) / 86400000;

  /* ---------- math helpers ---------- */
  C.clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  C.lerp = (a, b, t) => a + (b - a) * t;
  C.smooth = (a, b, x) => { const t = C.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  C.ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  C.easeOut = (t) => 1 - Math.pow(1 - t, 3);
  C.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  C.gauss = (r) => { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  /* ---------- reference frames ----------
     World ("three") frame = heliocentric ecliptic J2000 with Y = ecliptic north:
       three = (x_ecl, z_ecl, -y_ecl)                                        */
  const EPS = 23.4392911 * D2R, cE = Math.cos(EPS), sE = Math.sin(EPS);
  C.OBLIQUITY = EPS;
  C.eclToThree = (x, y, z) => [x, z, -y];
  C.eqToThree = (x, y, z) => { const ye = cE * y + sE * z, ze = -sE * y + cE * z; return [x, ze, -ye]; };
  C.raDec = (raH, decD, dist) => {
    const ra = raH * 15 * D2R, de = decD * D2R;
    return C.eqToThree(dist * Math.cos(de) * Math.cos(ra), dist * Math.cos(de) * Math.sin(ra), dist * Math.sin(de));
  };
  // hms/dms helpers: hms(0,42,44.3) -> hours
  C.hms = (h, m, s) => h + (m || 0) / 60 + (s || 0) / 3600;
  C.dms = (d, m, s) => { const sg = d < 0 || Object.is(d, -0) ? -1 : 1; return sg * (Math.abs(d) + (m || 0) / 60 + (s || 0) / 3600); };
  // Galactic -> equatorial (J2000), transpose of the IAU rotation matrix
  const T = [[-0.0548755604, -0.8734370902, -0.4838350155], [0.4941094279, -0.44482963, 0.7469822445], [-0.867666149, -0.1980763734, 0.4559837762]];
  C.galVecToThree = (gx, gy, gz) => {
    const x = T[0][0] * gx + T[1][0] * gy + T[2][0] * gz;
    const y = T[0][1] * gx + T[1][1] * gy + T[2][1] * gz;
    const z = T[0][2] * gx + T[1][2] * gy + T[2][2] * gz;
    return C.eqToThree(x, y, z);
  };
  C.gal = (l, b, dist) => { const L = l * D2R, B = b * D2R; return C.galVecToThree(dist * Math.cos(B) * Math.cos(L), dist * Math.cos(B) * Math.sin(L), dist * Math.sin(B)); };
  C.threeToRaDec = (x, y, z) => {
    const xe = x, ye = -z, ze = y;
    const xq = xe, yq = cE * ye - sE * ze, zq = sE * ye + cE * ze;
    const r = Math.hypot(xq, yq, zq) || 1;
    let ra = Math.atan2(yq, xq) / D2R / 15; if (ra < 0) ra += 24;
    return { ra, dec: Math.asin(C.clamp(zq / r, -1, 1)) / D2R, r };
  };
  C.fmtRA = (ra) => { const h = Math.floor(ra), m = Math.floor((ra - h) * 60), s = ((ra - h) * 60 - m) * 60; return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${s.toFixed(0).padStart(2, '0')}s`; };
  C.fmtDec = (d) => { const s = d < 0 ? '−' : '+'; const a = Math.abs(d), g = Math.floor(a), m = Math.floor((a - g) * 60); return `${s}${String(g).padStart(2, '0')}° ${String(m).padStart(2, '0')}′`; };

  /* ---------- orbital mechanics (JPL approximate elements, J2000) ---------- */
  C.orbitPoint = (el, E) => {
    const a = el.a * C.AU, e = el.e, I = el.i * D2R, wb = el.w * D2R, O = el.O * D2R, w = wb - O;
    const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    const x = (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp;
    const y = (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp;
    const z = (sw * sI) * xp + (cw * sI) * yp;
    return C.eclToThree(x, y, z);
  };
  C.kepler = (el, d) => {
    const Tc = d / 36525;
    const L = (el.L + el.Lr * Tc) * D2R, wb = el.w * D2R, e = el.e;
    let M = L - wb; M = ((M % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
    let E = M + e * Math.sin(M);
    for (let k = 0; k < 10; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    return C.orbitPoint(el, E);
  };
  // Geocentric Moon (low-precision series), metres, world frame
  C.moonPos = (d) => {
    const L = (218.316 + 13.176396 * d) * D2R, M = (134.963 + 13.064993 * d) * D2R, F = (93.272 + 13.22935 * d) * D2R;
    const lon = L + 6.289 * D2R * Math.sin(M), lat = 5.128 * D2R * Math.sin(F), r = (385001 - 20905 * Math.cos(M)) * 1000;
    return C.eclToThree(r * Math.cos(lat) * Math.cos(lon), r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat));
  };
  C.gmst = (d) => (((280.46061837 + 360.98564736629 * d) % 360) + 360) % 360 * D2R;

  /* ---------- value noise (JS, for procedural textures) ---------- */
  const perm = new Uint8Array(512);
  (function () { const r = C.rng(1337); const p = []; for (let i = 0; i < 256; i++) p[i] = i; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; })();
  const grad = new Float32Array(256); (function () { const r = C.rng(99); for (let i = 0; i < 256; i++) grad[i] = r() * 2 - 1; })();
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  C.noise3 = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const fx = x - X, fy = y - Y, fz = z - Z, u = fade(fx), v = fade(fy), w = fade(fz);
    const xi = X & 255, yi = Y & 255, zi = Z & 255;
    const h = (a, b, c) => grad[perm[perm[perm[a] + b] + c]];
    const a000 = h(xi, yi, zi), a100 = h(xi + 1, yi, zi), a010 = h(xi, yi + 1, zi), a110 = h(xi + 1, yi + 1, zi);
    const a001 = h(xi, yi, zi + 1), a101 = h(xi + 1, yi, zi + 1), a011 = h(xi, yi + 1, zi + 1), a111 = h(xi + 1, yi + 1, zi + 1);
    const x1 = a000 + (a100 - a000) * u, x2 = a010 + (a110 - a010) * u, x3 = a001 + (a101 - a001) * u, x4 = a011 + (a111 - a011) * u;
    const y1 = x1 + (x2 - x1) * v, y2 = x3 + (x4 - x3) * v;
    return y1 + (y2 - y1) * w; // ~[-1,1]
  };
  C.fbm3 = (x, y, z, oct = 5, lac = 2.0, gain = 0.5) => {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) { s += a * C.noise3(x * f, y * f, z * f); n += a; a *= gain; f *= lac; }
    return s / n;
  };

  /* ---------- formatting ---------- */
  const nf = (v, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  C.nf = nf;
  C.fmtDist = (m) => {
    const a = Math.abs(m);
    if (a < 1e3) return nf(a, 0) + ' m';
    if (a < 1e9) return nf(a / 1e3, a < 1e5 ? 1 : 0) + ' km';
    if (a < 0.02 * C.AU) return nf(a / 1e9, 2) + ' M km';
    if (a < 0.05 * C.LY) return nf(a / C.AU, a < 10 * C.AU ? 3 : 1) + ' AU';
    if (a < 1e3 * C.LY) return nf(a / C.LY, 2) + ' ly';
    if (a < 1e6 * C.LY) return nf(a / C.KLY, 1) + ' kly';
    if (a < 1e9 * C.LY) return nf(a / C.MLY, 1) + ' Mly';
    return nf(a / (C.LY * 1e9), 2) + ' Gly';
  };
  C.fmtLight = (m) => {
    const s = Math.abs(m) / C.C_LIGHT;
    if (s < 60) return nf(s, 2) + ' light-sec';
    if (s < 3600) return nf(s / 60, 2) + ' light-min';
    if (s < 86400 * 2) return nf(s / 3600, 2) + ' light-hr';
    if (s < 86400 * 365.25) return nf(s / 86400, 1) + ' light-days';
    const y = s / (86400 * 365.25);
    if (y < 1e6) return nf(y, y < 100 ? 2 : 0) + ' ly';
    if (y < 1e9) return nf(y / 1e6, 2) + ' million ly';
    return nf(y / 1e9, 2) + ' billion ly';
  };
  C.niceScale = (metersMax) => {
    const units = [['m', 1], ['km', 1e3], ['AU', C.AU], ['ly', C.LY], ['kly', C.KLY], ['Mly', C.MLY], ['Gly', C.LY * 1e9]];
    let u = units[0];
    for (const x of units) { if (metersMax / x[1] >= 1) u = x; }
    if (u[0] === 'AU' && metersMax / C.AU > 5000) u = units[3];
    const v = metersMax / u[1];
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    let n = p; for (const k of [5, 2, 1]) { if (k * p <= v) { n = k * p; break; } }
    return { value: n, unit: u[0], meters: n * u[1] };
  };
})(window.COSMOS);
