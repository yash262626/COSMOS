/* COSMOS — 2D planetary map (equirectangular) with live day/night terminator and city lights */
(function (C) {
  'use strict';
  const M = C.map2d = { active: false, obj: null };
  let cv, ctx, k = 3, cLon = 0, cLat = 0, drag = null, hover = null, maskT = 0, dpr = 1;
  const mask = document.createElement('canvas'); mask.width = 360; mask.height = 180;
  const lights = document.createElement('canvas'); lights.width = 1024; lights.height = 512;
  const dark = document.createElement('canvas'); dark.width = 360; dark.height = 180;
  let sub = { lat: 0, lon: 0 };

  const imgFor = (o) => C.tex.images[o.id === 'earth' ? 'earthDay' : o.tex];
  M.canShow = (o) => !!o && (o.kind === 'planet' || o.kind === 'dwarf' || o.id === 'moon') && !!(o.id === 'earth' || (o.tex && C.tex.images[o.tex]));

  M.init = function () {
    cv = document.getElementById('map2d'); ctx = cv.getContext('2d');
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, lon: cLon, lat: cLat, moved: 0 }; });
    cv.addEventListener('pointermove', (e) => {
      const ll = toLL(e.clientX, e.clientY); document.getElementById('mapCursor').textContent = fmtLL(ll.lat, ll.lon);
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); cLon = drag.lon - dx / k; cLat = clampLat(drag.lat + dy / k); }
      hover = siteAt(e.clientX, e.clientY);
      cv.style.cursor = hover ? 'pointer' : drag ? 'grabbing' : 'crosshair';
    });
    cv.addEventListener('pointerup', (e) => { if (drag && drag.moved < 5) { const s = siteAt(e.clientX, e.clientY); if (s) C.ui.showInfo(s); } drag = null; });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const before = toLL(e.clientX, e.clientY);
      k = C.clamp(k * Math.exp(-e.deltaY * 0.0015), minK(), 80);
      cLat = clampLat(cLat); const after = toLL(e.clientX, e.clientY);
      cLon += before.lon - after.lon; cLat = clampLat(cLat + before.lat - after.lat);
    }, { passive: false });
  };
  M.resize = function () { if (!cv) return; dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; k = Math.max(k, minK()); };
  const minK = () => Math.max(innerWidth / 360, (innerHeight - 160) / 180) * 0.92;
  const clampLat = (lat) => { const half = innerHeight / 2 / k; const lim = Math.max(0, 90 - half + 40 / k); return C.clamp(lat, -lim, lim); };
  const toLL = (x, y) => ({ lon: ((cLon + (x - innerWidth / 2) / k + 540) % 360) - 180, lat: cLat - (y - innerHeight / 2) / k });
  const fmtLL = (lat, lon) => (lat > 90 || lat < -90) ? 'OFF MAP' : `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;
  const sitesFor = (o) => (C.sitesObjs || []).filter((s) => s.body === o);
  function screen(lat, lon, wrap) { let dx = lon - cLon; dx = ((dx + 540) % 360) - 180; return { x: innerWidth / 2 + (dx + wrap * 360) * k, y: innerHeight / 2 - (lat - cLat) * k }; }
  function siteAt(x, y) { if (!M.obj) return null; for (const s of sitesFor(M.obj)) { const p = screen(s.lat, s.lon, 0); if (Math.hypot(p.x - x, p.y - y) < 10) return s; } return null; }

  M.open = function (o) {
    M.obj = o; M.active = true; document.body.classList.add('map-on');
    document.getElementById('mapTitle').textContent = o.name.toUpperCase() + ' · PLANETARY MAP';
    M.resize(); k = minK(); cLat = 0;
    // centre on the longitude currently facing the camera
    const q = C.bodyQuat(o).invert(); const v = C.state.dir.clone().applyQuaternion(q); cLon = Math.atan2(-v.z, v.x) / C.D2R;
    maskT = 0; loop();
    C.ui.toast('2D MAP · ' + o.name.toUpperCase() + ' · live day/night terminator');
  };
  M.close = function () { M.active = false; M.obj = null; document.body.classList.remove('map-on'); };

  function updateMask() {
    const o = M.obj; const q = C.bodyQuat(o).invert();
    const s = new THREE.Vector3(-o.pos[0], -o.pos[1], -o.pos[2]).normalize().applyQuaternion(q);
    sub = { lat: Math.asin(C.clamp(s.y, -1, 1)) / C.D2R, lon: Math.atan2(-s.z, s.x) / C.D2R };
    const mx = mask.getContext('2d'), img = mx.createImageData(360, 180), d = img.data;
    for (let y = 0; y < 180; y++) {
      const la = (89.5 - y) * C.D2R, cl = Math.cos(la), sl = Math.sin(la);
      for (let x = 0; x < 360; x++) {
        const lo = (x - 179.5) * C.D2R; const dot = cl * Math.cos(lo) * s.x + sl * s.y - cl * Math.sin(lo) * s.z;
        const night = 1 - C.smooth(-0.1, 0.06, dot); const i = (y * 360 + x) * 4; d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = night * 255;
      }
    }
    mx.putImageData(img, 0, 0);
    const dx = dark.getContext('2d'); dx.clearRect(0, 0, 360, 180); dx.fillStyle = 'rgba(1,4,14,0.8)'; dx.fillRect(0, 0, 360, 180); dx.globalCompositeOperation = 'destination-in'; dx.drawImage(mask, 0, 0); dx.globalCompositeOperation = 'source-over';
    if (o.id === 'earth' && C.tex.images.earthNight) {
      const lx = lights.getContext('2d'); lx.clearRect(0, 0, 1024, 512); lx.drawImage(C.tex.images.earthNight, 0, 0, 1024, 512);
      lx.globalCompositeOperation = 'destination-in'; lx.drawImage(mask, 0, 0, 1024, 512); lx.globalCompositeOperation = 'source-over';
    }
  }

  function loop() {
    if (!M.active) return; requestAnimationFrame(loop);
    const o = M.obj; const W = innerWidth, H = innerHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#02040b'; ctx.fillRect(0, 0, W, H);
    maskT -= 1 / 60; if (maskT <= 0) { updateMask(); maskT = 0.25; }
    const img = imgFor(o), wpx = 360 * k, hpx = 180 * k;
    const x0 = W / 2 - (cLon + 180) * k, y0 = H / 2 - (90 - cLat) * k;
    const wrapStart = Math.floor(-x0 / wpx) - 1;
    for (let i = wrapStart; i * wpx + x0 < W; i++) {
      const xx = x0 + i * wpx;
      if (img) ctx.drawImage(img, xx, y0, wpx, hpx);
      ctx.drawImage(dark, xx, y0, wpx, hpx);
      if (o.id === 'earth') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.95; ctx.drawImage(lights, xx, y0, wpx, hpx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    }
    // graticule
    const step = k > 14 ? 10 : k > 6 ? 15 : 30;
    ctx.lineWidth = 1; ctx.font = '10px JetBrains Mono, monospace';
    for (let lon = -180; lon < 180; lon += step) for (let w = -1; w <= 1; w++) {
      const p = screen(0, lon, w); if (p.x < -2 || p.x > W + 2) continue;
      ctx.strokeStyle = lon === 0 ? 'rgba(138,232,255,0.45)' : 'rgba(150,195,255,0.13)'; ctx.beginPath(); ctx.moveTo(p.x, Math.max(0, y0)); ctx.lineTo(p.x, Math.min(H, y0 + hpx)); ctx.stroke();
      ctx.fillStyle = 'rgba(190,210,255,0.55)'; ctx.fillText((Math.abs(lon)) + '°' + (lon < 0 ? 'W' : lon > 0 ? 'E' : ''), p.x + 4, Math.max(14, y0 + 14));
    }
    for (let lat = -90 + step; lat < 90; lat += step) {
      const p = screen(lat, cLon, 0);
      ctx.strokeStyle = lat === 0 ? 'rgba(138,232,255,0.45)' : 'rgba(150,195,255,0.13)'; ctx.beginPath(); ctx.moveTo(0, p.y); ctx.lineTo(W, p.y); ctx.stroke();
      ctx.fillStyle = 'rgba(190,210,255,0.55)'; ctx.fillText(Math.abs(lat) + '°' + (lat < 0 ? 'S' : lat > 0 ? 'N' : ''), 8, p.y - 4);
    }
    if (o.id === 'earth') { // tropics & polar circles
      ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,207,154,0.25)';
      [23.44, -23.44, 66.56, -66.56].forEach((la) => { const p = screen(la, cLon, 0); ctx.beginPath(); ctx.moveTo(0, p.y); ctx.lineTo(W, p.y); ctx.stroke(); });
      ctx.setLineDash([]);
    }
    // subsolar point
    for (let w = -1; w <= 1; w++) {
      const p = screen(sub.lat, sub.lon, w); if (p.x < -20 || p.x > W + 20) continue;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26); g.addColorStop(0, 'rgba(255,230,160,0.9)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffd28a'; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 7); ctx.stroke(); ctx.fillStyle = '#ffd28a'; ctx.fillText('SUBSOLAR POINT', p.x + 12, p.y + 4);
    }
    // sites
    ctx.font = '500 10px Inter, sans-serif';
    sitesFor(o).forEach((s) => {
      for (let w = -1; w <= 1; w++) {
        const p = screen(s.lat, s.lon, w); if (p.x < -40 || p.x > W + 40 || p.y < -20 || p.y > H + 20) continue;
        const hov = hover === s; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4); ctx.strokeStyle = '#9ff0c4'; ctx.lineWidth = hov ? 2 : 1.2; ctx.strokeRect(-4, -4, 8, 8); ctx.fillStyle = 'rgba(159,240,196,0.5)'; ctx.fillRect(-2, -2, 4, 4); ctx.restore();
        ctx.fillStyle = hov ? '#fff' : 'rgba(230,240,255,0.85)'; ctx.shadowColor = '#000'; ctx.shadowBlur = 4; ctx.fillText(s.name.toUpperCase(), p.x + 10, p.y + 4); ctx.shadowBlur = 0;
      }
    });
    // frame
    ctx.strokeStyle = 'rgba(138,232,255,0.35)'; ctx.strokeRect(0.5, y0 + 0.5, W - 1, hpx - 1);
  }
})(window.COSMOS);
