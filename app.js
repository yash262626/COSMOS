/* COSMOS — engine: renderer, continuous log-scale camera, cinematic flights, input */
(function (C) {
  'use strict';
  const fatal = (msg) => { const f = document.getElementById('fatal'); f.style.display = 'flex'; f.innerHTML = msg; document.getElementById('loader').classList.add('out'); };
  if (!window.THREE) { fatal('The 3D engine (Three.js) could not be loaded.<br>Please reload the page.'); return; }
  const V3 = THREE.Vector3, D2R = C.D2R;
  const canvas = document.getElementById('gl');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { fatal('WebGL could not be started in this browser.<br>Enable hardware acceleration and reload.'); return; }
  renderer.autoClear = false; renderer.setClearColor(0x000000, 1);
  C.renderer = renderer;
  const camera = new THREE.PerspectiveCamera(50, 1, 1, 10);
  const projCam = new THREE.PerspectiveCamera(50, 1, 1e-6, 1e9);
  C.projCam = projCam;

  C.WARPS = [[1, 'Real time'], [60, '1 min/s'], [600, '10 min/s'], [3600, '1 hour/s'], [86400, '1 day/s'], [604800, '1 week/s'], [2629800, '1 month/s'], [31557600, '1 year/s']];
  const S = C.state = {
    L: 8.4, Lt: 8.4, yaw: 0, pitch: 0.22, vy: 0, vp: 0, focus: C.byId.earth, target: [0, 0, 0],
    simMs: Date.now(), warpIdx: 2, paused: false, auto: false, flight: null, chart: false, chartPitch: 0,
    d: 0, layerOps: {}, dir: new V3(0, 0, 1), q: new THREE.Quaternion(), D: 1, dragging: false, booted: false
  };
  C.uiOrbits = true;

  /* ---------------- helpers ---------------- */
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const lerpAngle = (a, b, t) => { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * t; };
  const SOLID = { planet: 1, moon: 1, dwarf: 1, star: 1 };
  C.viewL = (o) => o.viewL != null ? o.viewL : Math.log10(o.radius * ({ star: 6, galaxy: 2.3, nebula: 2.8, cluster: 3.2, craft: 1e6 }[o.kind] || 4.2));
  C.minL = (o) => SOLID[o.kind] ? Math.log10(o.radius * (o.id === 'earth' ? 1.063 : 1.12)) : Math.log10(Math.max(o.radius * 0.12, 1e3));
  const MAXL = 27.35;

  /* camera target: focus position, smoothly re-anchored to the "parent" structure as you zoom out */
  function anchorTarget(f, L) {
    let T = f.pos.slice();
    if (f.kind === 'moon' && f.parent) { const lo = Math.log10(f.orbitR || 3.844e8); T = lerp3(T, C.byId[f.parent].pos, C.smooth(lo + 0.1, lo + 1.0, L)); }
    if (f.kind === 'site') T = f.body.pos.slice();
    const lv = f.level;
    if (lv <= 0) T = lerp3(T, [0, 0, 0], C.smooth(10.9, 12.3, L));
    if (lv <= 1) T = lerp3(T, C.GC, C.smooth(20.3, 21.4, L));
    if (lv <= 2) T = lerp3(T, C.LGC, C.smooth(22.8, 23.8, L));
    T = lerp3(T, C.GC, C.smooth(25.2, 26.2, L));
    return T;
  }
  C.anchorTarget = anchorTarget;

  /* ---------------- sizing ---------------- */
  function resize() {
    if (!C.sky) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75), w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = projCam.aspect = C.sky.camera.aspect = w / h;
    projCam.updateProjectionMatrix(); C.sky.camera.updateProjectionMatrix();
    C.U.pxScale.value = (h * dpr) / (2 * Math.tan(25 * D2R));
    C.pxScaleCSS = h / (2 * Math.tan(25 * D2R));
    C.sky.smat.uniforms.uDpr.value = dpr; C.sky.fmat.uniforms.uDpr.value = dpr;
    C.W = w; C.H = h;
    C.map2d && C.map2d.resize();
  }

  /* ---------------- orientation: blends from ecliptic to galactic "up" during interstellar zoom ---------------- */
  const frameQ = new THREE.Quaternion(), qI = new THREE.Quaternion(), mtx = new THREE.Matrix4(), upV = new V3(), zero = new V3();
  function orient() {
    frameQ.copy(qI).slerp(C.galQ, C.smooth(16.3, 19.2, S.L));
    S.dir.set(Math.cos(S.pitch) * Math.sin(S.yaw), Math.sin(S.pitch), Math.cos(S.pitch) * Math.cos(S.yaw)).applyQuaternion(frameQ);
    upV.set(0, 1, 0).applyQuaternion(frameQ);
    mtx.lookAt(S.dir, zero, upV); S.q.setFromRotationMatrix(mtx);
    S.up = upV;
  }
  // yaw/pitch that puts world direction v (unit, world frame) facing the camera
  C.yawPitchFor = (v) => { const inv = frameQ.clone().invert(); const l = v.clone().applyQuaternion(inv); return { yaw: Math.atan2(l.x, l.z), pitch: Math.asin(C.clamp(l.y, -1, 1)) }; };

  /* ---------------- layer visibility ---------------- */
  function computeOps(T, L, D) {
    const homes = { solar: [[0, 0, 0], 3e13], neigh: [[0, 0, 0], 7e18], galaxy: [C.GC, 6.5e20], local: [C.LGC, 3.5e22] };
    const fl = { [S.focus.layer]: 1 }; if (S.flight) { fl[S.flight.obj.layer] = 1; fl[S.flight.from.layer] = 1; }
    C.layerOrder.forEach((name) => {
      const Ly = C.layers[name], f = Ly.fade;
      let fin = f[0] < -50 ? 1 : C.smooth(f[0], f[1], L); if (fl[name]) fin = 1;
      const fout = f[2] > 50 ? 1 : 1 - C.smooth(f[2], f[3], L);
      let vis = 1; const h = homes[name]; if (h) vis = 1 - C.smooth(h[1] + D * 1.0, h[1] + D * 4, dist3(T, h[0]));
      Ly.op = fin * fout * vis; S.layerOps[name] = Ly.op;
    });
  }

  /* ---------------- flights ---------------- */
  C.flyTo = function (obj, opts) {
    opts = opts || {};
    if (!obj || !obj.pos) return;
    if (C.map2d.active && !opts.keepMap) C.setView2D(false);
    if (S.chart && !opts.keepChart) C.setChart(false);
    const L1 = C.clamp(opts.L != null ? opts.L : C.viewL(obj), C.minL(obj), MAXL);
    const T0 = S.target.slice(), Te = anchorTarget(obj, L1), dist = dist3(Te, T0);
    const need = dist > 0 ? Math.log10(dist) + 0.55 : -99;
    const arc = Math.max(S.L, L1) < need;
    const peak = arc ? need : Math.max(S.L, L1);
    const span = arc ? (peak - S.L) + (peak - L1) : Math.abs(L1 - S.L);
    const dur = opts.dur || C.clamp(1.5 + span * 0.32, 1.3, 7.5);
    S.flight = { obj, from: S.focus, T0, L0: S.L, L1, peak, arc, t: 0, dur, yaw0: S.yaw, pitch0: S.pitch, yaw1: opts.yaw, pitch1: opts.pitch };
    S.vy = S.vp = 0;
    C.ui.onFlight(obj, opts);
  };
  function updateFlight(dt) {
    const f = S.flight; f.t += dt; const u = Math.min(1, f.t / f.dur);
    const Te = anchorTarget(f.obj, f.L1);
    const L = f.arc ? (u < 0.5 ? C.lerp(f.L0, f.peak, C.ease(u * 2)) : C.lerp(f.peak, f.L1, C.ease((u - 0.5) * 2))) : C.lerp(f.L0, f.L1, C.ease(u));
    const dist = dist3(Te, f.T0), a = dist > 0 ? (0.3 * Math.pow(10, L)) / dist : 1, e = C.ease(u);
    let m = f.arc ? (u < 0.5 ? Math.min(e, a) : Math.max(e, 1 - a)) : (f.L1 >= f.L0 ? Math.min(e, a) : Math.max(e, 1 - a));
    if (u >= 1) m = 1;
    S.L = S.Lt = L; S.target = lerp3(f.T0, Te, C.clamp(m, 0, 1));
    if (f.yaw1 != null) { S.yaw = lerpAngle(f.yaw0, f.yaw1, e); S.pitch = C.lerp(f.pitch0, f.pitch1, e); }
    if (u >= 1) { S.flight = null; S.focus = f.obj.kind === 'site' ? f.obj.body : f.obj; C.ui.onArrive(f.obj); }
  }
  C.zoomBy = (dl) => { if (S.flight) return; S.Lt = C.clamp(S.Lt + dl, C.minL(S.focus), MAXL); };
  C.home = () => C.flyTo(C.byId.earth, { L: 7.42 });

  /* 2D chart mode for non-planetary focus (top-down) */
  C.setChart = (on) => { S.chart = on; if (on) { S.chartPitch = S.pitch; } else { S.pitch = S.chartPitch || 0.2; } C.ui.onViewMode(); };
  C.setView2D = (on) => {
    if (on) {
      const f = S.focus;
      if (C.map2d.canShow(f)) { C.map2d.open(f); }
      else { C.setChart(true); C.ui.toast('2D ORBITAL CHART · top-down projection of ' + f.name.toUpperCase()); }
    } else { if (C.map2d.active) C.map2d.close(); if (S.chart) C.setChart(false); }
    C.ui.onViewMode();
  };

  /* ---------------- input ---------------- */
  const ptrs = new Map(); let downX = 0, downY = 0, moved = 0, lastMoveT = 0, pinchD = 0;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) { downX = e.clientX; downY = e.clientY; moved = 0; S.dragging = true; S.vy = S.vp = 0; canvas.classList.add('dragging'); }
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinchD = Math.hypot(a.x - b.x, a.y - b.y); }
    C.ui.interacted();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return;
    const p = ptrs.get(e.pointerId), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinchD > 0) C.zoomBy(-Math.log10(d / pinchD) * 1.6); pinchD = d; return; }
    moved += Math.abs(dx) + Math.abs(dy);
    let k = 0.0045;
    const f = S.focus; if (SOLID[f.kind] && !S.flight) { const D = Math.pow(10, S.L); k *= C.clamp(((D - f.radius) / f.radius) * 1.1, 0.06, 1); }
    const now = performance.now(), dtm = Math.max(8, now - lastMoveT) / 1000; lastMoveT = now;
    S.yaw -= dx * k; S.vy = (-dx * k) / dtm;
    if (!S.chart) { S.pitch = C.clamp(S.pitch + dy * k, -1.53, 1.53); S.vp = (dy * k) / dtm; }
  });
  const up = (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
    if (ptrs.size === 0) {
      S.dragging = false; canvas.classList.remove('dragging');
      if (performance.now() - lastMoveT > 80) { S.vy = S.vp = 0; }
      if (moved < 6) { const o = C.ui.pick(e.clientX, e.clientY); if (o) C.ui.activate(o); }
    }
    pinchD = 0;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); C.ui.interacted();
    let dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
    dy = C.clamp(dy, -240, 240);
    C.zoomBy(dy * 0.0011);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    const k = e.key;
    if (k === '/' || (k === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); C.ui.openSearch(); return; }
    if (k === 'Escape') { C.ui.escape(); return; }
    if (k === '+' || k === '=') C.zoomBy(-0.35);
    else if (k === '-' || k === '_') C.zoomBy(0.35);
    else if (k === 'ArrowLeft') S.yaw += 0.08; else if (k === 'ArrowRight') S.yaw -= 0.08;
    else if (k === 'ArrowUp') S.pitch = C.clamp(S.pitch + 0.06, -1.53, 1.53); else if (k === 'ArrowDown') S.pitch = C.clamp(S.pitch - 0.06, -1.53, 1.53);
    else if (k === ' ') { e.preventDefault(); C.ui.action('pause'); }
    else if (k === 'r' || k === 'R') C.ui.action('reset');
    else if (k === 'f' || k === 'F') C.ui.action('fullscreen');
    else if (k === 'l' || k === 'L') C.ui.action('labels');
    else if (k === 'o' || k === 'O') C.ui.action('rotate');
    else if (k === 'm' || k === 'M') C.ui.action(C.map2d.active || S.chart ? '3d' : '2d');
    else return;
    C.ui.interacted();
  });
  window.addEventListener('resize', resize);

  /* ---------------- projection for HUD labels ---------------- */
  const tv = new V3();
  C.project = function (pos, out) {
    const D = S.D;
    tv.set((pos[0] - S.target[0]) / D, (pos[1] - S.target[1]) / D, (pos[2] - S.target[2]) / D);
    tv.applyMatrix4(projCam.matrixWorldInverse);
    const depth = -tv.z; if (depth <= 1e-9) { out.ok = false; return out; }
    tv.applyMatrix4(projCam.projectionMatrix);
    out.x = (tv.x * 0.5 + 0.5) * C.W; out.y = (-tv.y * 0.5 + 0.5) * C.H; out.depth = depth * D; out.ok = true;
    return out;
  };
  C.camWorld = () => [S.target[0] + S.dir.x * S.D, S.target[1] + S.dir.y * S.D, S.target[2] + S.dir.z * S.D];

  /* ---------------- main loop ---------------- */
  let last = performance.now();
  const order = ['cosmic', 'local', 'galaxy', 'neigh', 'solar'];
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.paused) S.simMs += dt * 1000 * C.WARPS[S.warpIdx][0];
    S.d = C.days(S.simMs); C.U.time.value += dt;
    C.layers.solar.positions(S.d);

    if (!S.dragging) { S.yaw += S.vy * dt; S.pitch = C.clamp(S.pitch + S.vp * dt, -1.53, 1.53); const damp = Math.exp(-dt * 3.2); S.vy *= damp; S.vp *= damp; }
    if (S.auto && !S.dragging) S.yaw += dt * 0.07;
    if (S.chart) S.pitch += (1.5 - S.pitch) * (1 - Math.exp(-dt * 4));

    if (S.flight) updateFlight(dt);
    else { S.Lt = C.clamp(S.Lt, C.minL(S.focus), MAXL); S.L += (S.Lt - S.L) * (1 - Math.exp(-dt * 5.5)); S.target = anchorTarget(S.focus, S.L); }
    orient();
    const D = Math.pow(10, S.L); S.D = D;
    computeOps(S.target, S.L, D);

    projCam.position.copy(S.dir); projCam.quaternion.copy(S.q); projCam.updateMatrixWorld();

    if (!C.map2d.active) {
      renderer.clear();
      const skyOp = 1 - C.smooth(16.8, 18.8, S.L);
      const farOp = 0.55 * C.smooth(17.5, 19.5, S.L) * (1 - C.smooth(24.5, 25.5, S.L));
      C.sky.fmat.uniforms.uOpacity.value = farOp;
      if (skyOp > 0.003 || farOp > 0.003) {
        C.sky.mat.uniforms.uOpacity.value = skyOp; C.sky.smat.uniforms.uOpacity.value = skyOp;
        C.sky.camera.quaternion.copy(S.q); C.sky.camera.updateMatrixWorld(); renderer.render(C.sky.scene, C.sky.camera);
      }
      for (const name of order) {
        const Ly = C.layers[name];
        if (Ly.op <= 0.004) { Ly.root.visible = false; continue; }
        const u = Ly.unit, T = S.target;
        Ly.root.position.set((Ly.origin[0] - T[0]) / u, (Ly.origin[1] - T[1]) / u, (Ly.origin[2] - T[2]) / u);
        const dist = D / u;
        camera.position.copy(S.dir).multiplyScalar(dist); camera.quaternion.copy(S.q);
        camera.near = dist * 0.0015; camera.far = dist * 3e4 + Ly.extent * 4; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
        Ly.camPos.copy(camera.position);
        Ly.update(S);
        renderer.clearDepth(); renderer.render(Ly.scene, camera);
      }
    }
    C.ui.frame(S, dt);
  }

  /* ---------------- boot ---------------- */
  const ldLog = document.getElementById('ldLog'), ldFill = document.getElementById('ldFill');
  document.body.classList.add('booting');
  const log = (t) => { ldLog.textContent = t; };
  function reveal() {
    if (S.booted) return; S.booted = true;
    ldFill.style.width = '100%'; log('Navigation lock acquired.');
    setTimeout(() => {
      document.getElementById('loader').classList.add('out');
      document.body.classList.remove('booting');
      const e = C.byId.earth.pos, sd = new V3(-e[0], -e[1], -e[2]).normalize();
      S.yaw = Math.atan2(sd.x, sd.z) + 0.95; S.pitch = 0.28; S.L = S.Lt = 8.35;
      // deep links: #focus=saturn&L=8.5&pitch=0.3&sunside=1&info=1&view=2d&search=nebula&panel=discoveries&shot=1
      const hp = new URLSearchParams(location.hash.slice(1)), fo = hp.get('focus') && C.byId[hp.get('focus')];
      if (hp.get('shot')) { document.getElementById('loader').style.display = 'none'; document.getElementById('hint').style.display = 'none'; document.getElementById('caption').style.display = 'none'; }
      if (fo) {
        if (hp.get('info') === '1') C.ui.activate(fo); else C.flyTo(fo);
        S.flight.t = S.flight.dur;
        updateFlight(0);
        if (hp.get('L')) S.L = S.Lt = parseFloat(hp.get('L'));
        if (hp.get('pitch')) S.pitch = parseFloat(hp.get('pitch'));
        if (hp.get('sunside')) { const p = fo.pos; const yp = C.yawPitchFor(new V3(-p[0], -p[1], -p[2]).normalize()); S.yaw = yp.yaw + parseFloat(hp.get('sunside')); }
        if (hp.get('view') === '2d') setTimeout(() => C.setView2D(true), 50);
      } else {
        C.flyTo(C.byId.earth, { L: 7.42, dur: 5.5, intro: true });
        C.ui.caption('THIRD PLANET FROM THE SUN', 'EARTH', 'Scroll out to travel from our planet to the edge of the observable universe.', 4200);
      }
      if (hp.get('search')) { C.ui.openSearch(); setTimeout(() => { const i = document.getElementById('searchInput'); i.value = hp.get('search'); i.dispatchEvent(new Event('input')); }, 80); }
      if (hp.get('panel') === 'discoveries') document.querySelector('[data-nav=discoveries]').click();
    }, 450);
  }
  setTimeout(() => {
    log('Computing ephemerides & generating galaxies…');
    setTimeout(() => {
      try { C.buildLayers(); S.d = C.days(S.simMs); C.layers.solar.positions(S.d); } catch (err) { console.error(err); fatal('Failed to build the universe: ' + err.message); return; }
      C.ui.init(); C.map2d.init(); resize();
      S.target = anchorTarget(S.focus, S.L); orient();
      requestAnimationFrame((t) => { last = t; frame(t); });
      const tx = C.tex;
      const upd = (label, ok) => { ldFill.style.width = (15 + 85 * (tx.done / Math.max(1, tx.total))) + '%'; log((ok ? '✓ Loaded ' : '◌ Procedural fallback · ') + label); if (tx.pending === 0) setTimeout(reveal, 400); };
      tx.listeners.push(upd);
      ldFill.style.width = '15%';
      if (tx.pending === 0) reveal();
      setTimeout(reveal, 12000);
    }, 40);
  }, 60);
})(window.COSMOS);
