/* COSMOS — scale layers. Each layer is its own scene with its own unit, rendered with a shared camera
   orientation so the journey from Earth to the observable universe is one continuous zoom. */
(function (C) {
  'use strict';
  const V3 = THREE.Vector3, SH = C.sh, TX = C.tex, LY = C.LY, KLY = C.KLY, MLY = C.MLY, D2R = C.D2R;
  const v3 = (a) => new V3(a[0], a[1], a[2]);

  /* ---------- galactic frame ---------- */
  C.GX = v3(C.galVecToThree(1, 0, 0)); C.GY = v3(C.galVecToThree(0, 1, 0)); C.GZ = v3(C.galVecToThree(0, 0, 1));
  C.galQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(C.GX, C.GZ, C.GY.clone().negate()));
  C.galQinv = C.galQ.clone().invert();
  C.R_SUN_GC = 26670;
  C.GC = C.gal(0, 0, C.R_SUN_GC * LY);

  C.objPos = (o) => {
    if (o.fixed) return o.fixed.slice();
    if (o.radec) return C.raDec(o.radec[0], o.radec[1], o.layer === 'solar' ? o.radec[2] : o.radec[2] * LY);
    if (o.gal) return C.gal(o.gal[0], o.gal[1], o.gal[2] * LY);
    return null;
  };
  C.catalog.forEach((o) => { const p = C.objPos(o); if (p) o.pos = p; });

  const poleQuat = (pole) => new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), v3(C.raDec(pole[0] / 15, pole[1], 1)).normalize());
  // orientation for a disc galaxy: returns basis vectors a (major axis), n (normal)
  function diskBasis(raH, dec, pa, inc) {
    const s = v3(C.raDec(raH, dec, 1)).normalize(), pole = v3(C.eqToThree(0, 0, 1));
    const east = new V3().crossVectors(pole, s).normalize(), north = new V3().crossVectors(s, east).normalize();
    const a = north.clone().multiplyScalar(Math.cos(pa * D2R)).add(east.clone().multiplyScalar(Math.sin(pa * D2R))).normalize();
    const m = new V3().crossVectors(s, a).normalize();
    const n = s.clone().multiplyScalar(Math.cos(inc * D2R)).add(m.multiplyScalar(Math.sin(inc * D2R))).normalize();
    return { a, n };
  }
  const planeQuat = (b) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.a, new V3().crossVectors(b.n, b.a), b.n));
  const discQuat = (b) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.a, b.n, new V3().crossVectors(b.a, b.n)));

  function Layer(name, unit, origin, fade, extent) {
    this.name = name; this.unit = unit; this.origin = origin; this.fade = fade; this.extent = extent;
    this.scene = new THREE.Scene(); this.root = new THREE.Group(); this.scene.add(this.root);
    this.op = 0; this.camPos = new V3();
  }
  Layer.prototype.distTo = function (node) { const w = new V3(); node.getWorldPosition(w); return w.distanceTo(this.camPos); };

  const glowCanvas = TX.glow([[0, 'rgba(255,255,255,1)'], [0.06, 'rgba(255,255,255,0.9)'], [0.18, 'rgba(255,255,255,0.32)'], [0.45, 'rgba(255,255,255,0.06)'], [1, 'rgba(255,255,255,0)']]);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const sunGlowTex = new THREE.CanvasTexture(TX.glow([[0, 'rgba(255,252,240,1)'], [0.05, 'rgba(255,236,190,0.95)'], [0.16, 'rgba(255,190,110,0.4)'], [0.4, 'rgba(255,140,60,0.08)'], [1, 'rgba(0,0,0,0)']]));
  const sprite = (tex, color, opacity) => { const m = new THREE.SpriteMaterial({ map: tex, color: color || 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: opacity == null ? 1 : opacity }); const s = new THREE.Sprite(m); s.userData.base = m.opacity; return s; };
  C.specColor = { O: [0.62, 0.72, 1], B: [0.7, 0.8, 1], A: [0.85, 0.9, 1], F: [1, 0.97, 0.9], G: [1, 0.9, 0.72], K: [1, 0.76, 0.5], M: [1, 0.58, 0.38], Mred: [1, 0.45, 0.25] };
  const tempColor = (r) => { const t = r(); if (t < 0.08) return [0.65, 0.75, 1]; if (t < 0.3) return [0.85, 0.9, 1]; if (t < 0.6) return [1, 0.96, 0.88]; if (t < 0.85) return [1, 0.85, 0.65]; return [1, 0.68, 0.45]; };

  /* ===================================================== BACKGROUND SKY */
  function buildSky() {
    const scene = new THREE.Scene();
    const mat = SH.sky(C.GZ.clone(), C.GX.clone(), C.GY.clone());
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 48, 32), mat));
    const r = C.rng(42), N = 14000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let d;
      if (r() < 0.45) { const l = r() * 360, b = C.gauss(r) * 11; d = C.gal(l, b, 1); } else { const u = r() * 2 - 1, th = r() * 6.2832, s = Math.sqrt(1 - u * u); d = [s * Math.cos(th), u, s * Math.sin(th)]; }
      pos.set([d[0] * 90, d[1] * 90, d[2] * 90], i * 3);
      const br = Math.pow(r(), 7); const c = tempColor(r); const k = 0.35 + br * 1.6;
      col.set([c[0] * k, c[1] * k, c[2] * k], i * 3); size[i] = 1.1 + br * 3.4;
    }
    const smat = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 1 }, uDpr: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float size; attribute vec3 aColor; uniform float uDpr; varying vec3 vC; void main(){ vC=aColor; gl_PointSize=size*uDpr; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform float uOpacity; varying vec3 vC; void main(){ float r=length(gl_PointCoord-0.5)*2.0; float f=exp(-r*r*5.0)+exp(-r*r*30.0)*0.6; gl_FragColor=vec4(vC, f*uOpacity); }`
    });
    scene.add(C.makePoints(pos, col, size, smat));
    // faint far-galaxy backdrop (decorative), so deep-space views are not plain black
    const fr = C.rng(808), FN = 5000, fp = new Float32Array(FN * 3), fc = new Float32Array(FN * 3), fs = new Float32Array(FN);
    for (let i = 0; i < FN; i++) { const u = fr() * 2 - 1, th = fr() * 6.2832, s = Math.sqrt(1 - u * u), k = 0.25 + Math.pow(fr(), 5), c = tempColor(fr); fp.set([s * Math.cos(th) * 90, u * 90, s * Math.sin(th) * 90], i * 3); fc.set([c[0] * k, c[1] * k, c[2] * k], i * 3); fs[i] = 1.4 + Math.pow(fr(), 6) * 2.4; }
    const fmat = smat.clone(); fmat.uniforms.uOpacity.value = 0; scene.add(C.makePoints(fp, fc, fs, fmat));
    return { fmat, scene, mat, smat, camera: new THREE.PerspectiveCamera(50, 1, 1, 1000) };
  }

  /* ===================================================== SOLAR SYSTEM (unit 1,000 km) */
  function buildSolar() {
    const U = 1e6, Ly = new Layer('solar', U, [0, 0, 0], [-99, -99, 14.9, 16.0], 3e7), R = Ly.root;
    const B = Ly.bodies = {};
    const G = TX.gen;
    const jup = [[0, [0.55, 0.38, 0.25]], [0.3, [0.8, 0.65, 0.48]], [0.55, [0.93, 0.87, 0.76]], [0.8, [0.72, 0.5, 0.33]], [1, [0.96, 0.92, 0.84]]];
    const sat = [[0, [0.74, 0.64, 0.45]], [0.5, [0.9, 0.82, 0.6]], [1, [0.96, 0.9, 0.72]]];
    const gens = {
      mercury: () => G.rocky([0.75, 0.72, 0.68], 3), venus: G.venus, mars: G.mars, jupiter: () => G.giant(jup, 1.3, true), saturn: () => G.giant(sat, 2.1, false),
      uranus: () => G.ice([0.66, 0.88, 0.92], [0.55, 0.8, 0.88], 1), neptune: () => G.ice([0.2, 0.36, 0.86], [0.35, 0.55, 0.97], 2, true), pluto: G.pluto, moon: G.moon
    };

    // Sun
    const sun = C.byId.sun; sun.pos = [0, 0, 0];
    const sunTilt = new THREE.Group(); sunTilt.quaternion.copy(poleQuat(sun.pole)); R.add(sunTilt);
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(sun.radius / U, 96, 64), SH.sun()); sunTilt.add(sunMesh);
    const sunGlow = sprite(sunGlowTex, 0xffffff, 1); R.add(sunGlow);
    B.sun = { obj: sun, node: sunTilt, mesh: sunMesh };

    const planetList = C.catalog.filter((o) => o.layer === 'solar' && (o.kind === 'planet' || o.kind === 'dwarf'));
    planetList.forEach((o) => {
      const node = new THREE.Group(); R.add(node);
      const tilt = new THREE.Group(); tilt.quaternion.copy(poleQuat(o.pole)); node.add(tilt);
      const r = o.radius / U, seg = o.id === 'earth' ? 128 : (o.kind === 'dwarf' ? 48 : 96);
      let mat, mesh, clouds = null;
      if (o.id === 'earth') {
        const blank = () => { const c = TX.canvas(4, 2); c.getContext('2d').fillRect(0, 0, 4, 2); return c; };
        const day = TX.load('earthDay', G.earth, (t) => { mat.uniforms.dayMap.value = t; }, 'Earth surface map', '#1d3d6b');
        const night = TX.load('earthNight', G.earthNight, (t) => { mat.uniforms.nightMap.value = t; }, 'Earth city lights', '#000');
        const spec = TX.load('earthSpec', blank, (t) => { mat.uniforms.specMap.value = t; }, 'Ocean specular map', '#000');
        mat = SH.earth(day, night, spec);
        const cmat = SH.clouds(TX.load('earthClouds', G.clouds, (t) => { cmat.uniforms.map.value = t; }, 'Cloud layer', '#000'));
        clouds = new THREE.Mesh(new THREE.SphereGeometry(r * 1.009, 96, 64), cmat); tilt.add(clouds);
        const atm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 96, 64), SH.atmosphere([0.3, 0.58, 1.0], 0.75, 0.33)); tilt.add(atm);
      } else {
        const tex = o.tex ? TX.load(o.tex, gens[o.tex], (t) => { mat.uniforms.map.value = t; }, o.name + ' surface map', o.color)
          : new THREE.CanvasTexture(G.rocky(new THREE.Color(o.color).toArray(), o.name.length * 7, 256));
        mat = SH.planet(tex, o.atmo, o.atmoK);
        if (o.atmo) { const s = o.id === 'venus' ? 1.04 : o.id === 'mars' ? 1.02 : 1.03; const k = Math.sqrt(1 - 1 / (s * s)); tilt.add(new THREE.Mesh(new THREE.SphereGeometry(r * s, 64, 48), SH.atmosphere(o.atmo, o.id === 'mars' ? 0.35 : 0.7, k))); }
      }
      mesh = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), mat); tilt.add(mesh);
      if (o.id === 'haumea') mesh.scale.set(1.3, 0.66, 1.0);
      let ring = null;
      if (o.ring) {
        const rin = o.ring.inner / U, rout = o.ring.outer / U;
        const colorTex = o.id === 'saturn' ? TX.load('saturnRing', TX.ringColor, (t) => { ring.material.uniforms.colorMap.value = t; }, 'Saturn ring colour', '#cbb796') : new THREE.CanvasTexture(TX.glow([[0, '#8a9aa0'], [1, '#8a9aa0']], 8));
        ring = new THREE.Mesh(new THREE.RingGeometry(rin, rout, 256, 1), SH.ring(colorTex, new THREE.CanvasTexture(TX.ringAlpha(o.ring.faint)), rin, rout, r, o.ring.faint));
        ring.rotation.x = -Math.PI / 2; tilt.add(ring);
      }
      // orbit path
      const pts = new Float32Array(361 * 3);
      for (let i = 0; i <= 360; i++) { const p = C.orbitPoint(o.el, (i / 360) * Math.PI * 2); pts[i * 3] = p[0] / U; pts[i * 3 + 1] = p[1] / U; pts[i * 3 + 2] = p[2] / U; }
      const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const orbit = new THREE.Line(og, new THREE.LineBasicMaterial({ color: new THREE.Color(o.color), transparent: true, opacity: 0.4, depthWrite: false }));
      orbit.frustumCulled = false; R.add(orbit);
      B[o.id] = { obj: o, node, tilt, mesh, clouds, ring, orbit, base: o.kind === 'dwarf' ? 0.22 : 0.42 };
    });

    // Earth's Moon
    const moon = C.byId.moon;
    const moonMat = SH.planet(TX.load('moon', gens.moon, (t) => { moonMat.uniforms.map.value = t; }, 'Lunar surface map', '#8a8a8a'), null, 0, 0.012);
    const moonNode = new THREE.Group(); R.add(moonNode);
    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(moon.radius / U, 96, 64), moonMat); moonNode.add(moonMesh);
    const moonOrbit = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x9fb6d8, transparent: true, opacity: 0.5, depthWrite: false })); moonOrbit.frustumCulled = false; R.add(moonOrbit);
    B.moon = { obj: moon, node: moonNode, mesh: moonMesh, orbit: moonOrbit, lastD: -1e9 };

    // other moons
    C.catalog.filter((o) => o.kind === 'moon' && o.id !== 'moon').forEach((o, i) => {
      const node = new THREE.Group(); R.add(node);
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(o.radius / U, 48, 32), SH.planet(new THREE.CanvasTexture(G.rocky(new THREE.Color(o.color).toArray(), 11 + i * 5, 256)), null, 0, 0.012));
      if (o.radius < 20e3) mesh.scale.set(1.25, 0.85, 0.9);
      node.add(mesh);
      const circ = new Float32Array(129 * 3); const rr = o.orbitR / U;
      for (let k = 0; k <= 128; k++) { const a = (k / 128) * Math.PI * 2; circ[k * 3] = Math.cos(a) * rr; circ[k * 3 + 2] = -Math.sin(a) * rr; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(circ, 3));
      const orbit = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x8fa8c8, transparent: true, opacity: 0.35, depthWrite: false })); orbit.frustumCulled = false; R.add(orbit);
      B[o.id] = { obj: o, node, mesh, orbit, phase: (i * 2.39) % 6.283 };
    });

    // asteroid belt + trojans
    const beltMat = SH.points({ minPx: 1.1, keep: true, maxPx: 3 });
    {
      const r = C.rng(7), N = 9000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
      let n = 0;
      while (n < N) {
        const a = 2.1 + r() * 1.25; if ([2.5, 2.82, 2.95, 3.27].some((g) => Math.abs(a - g) < 0.025)) continue;
        const e = r() * 0.18, inc = Math.abs(C.gauss(r)) * 7, M = r() * 6.2832;
        const el = { a, e, i: inc, w: r() * 360, O: r() * 360 }; const p = C.orbitPoint(el, M);
        pos.set([p[0] / U, p[1] / U, p[2] / U], n * 3); const k = 0.4 + r() * 0.4; col.set([k, k * 0.92, k * 0.82], n * 3); size[n] = 150; n++;
      }
      Ly.belt = C.makePoints(pos, col, size, beltMat); R.add(Ly.belt);
      const NT = 1800, tp = new Float32Array(NT * 3), tc = new Float32Array(NT * 3), ts = new Float32Array(NT);
      for (let i = 0; i < NT; i++) { const side = i % 2 ? 1 : -1; const ang = side * 60 * D2R + C.gauss(r) * 0.28; const rr = (5.2 + C.gauss(r) * 0.15) * C.AU / U; tp.set([Math.cos(ang) * rr, C.gauss(r) * 0.08 * rr, -Math.sin(ang) * rr], i * 3); const k = 0.22 + r() * 0.2; tc.set([k, k * 0.9, k * 0.8], i * 3); ts[i] = 150; }
      Ly.trojans = C.makePoints(tp, tc, ts, beltMat); R.add(Ly.trojans);
      // Kuiper belt
      const NK = 7000, kp = new Float32Array(NK * 3), kc = new Float32Array(NK * 3), ks = new Float32Array(NK);
      for (let i = 0; i < NK; i++) { const a = r() < 0.25 ? 39.4 + C.gauss(r) * 0.6 : 30 + Math.pow(r(), 0.7) * 20; const ang = r() * 6.2832; const rr = a * C.AU / U * (1 + C.gauss(r) * 0.06); kp.set([Math.cos(ang) * rr, C.gauss(r) * 0.07 * rr, -Math.sin(ang) * rr], i * 3); const k = 0.35 + r() * 0.4; kc.set([k * 0.75, k * 0.88, k * 1.1], i * 3); ks[i] = 900; }
      Ly.kuiperMat = SH.points({ minPx: 1.1, keep: true, maxPx: 3 });
      Ly.kuiper = C.makePoints(kp, kc, ks, Ly.kuiperMat); R.add(Ly.kuiper);
    }
    Ly.beltMat = beltMat;
    // heliosphere
    Ly.helioMat = SH.bubble([0.35, 0.6, 1.0]);
    const helio = new THREE.Mesh(new THREE.SphereGeometry(120 * C.AU / U, 64, 48), Ly.helioMat); helio.scale.set(1, 0.92, 1.15); R.add(helio);
    Ly.sunGlow = sunGlow;

    const tmp = new V3();
    const moonList = C.catalog.filter((o) => o.kind === 'moon' && o.id !== 'moon');
    /* physical positions (metres) — computed every frame before the camera target is resolved */
    Ly.positions = function (d) {
      planetList.forEach((o) => { o.pos = C.kepler(o.el, d); });
      const ep = C.byId.earth.pos, mp = C.moonPos(d); moon.pos = [ep[0] + mp[0], ep[1] + mp[1], ep[2] + mp[2]]; moon.geo = mp;
      moonList.forEach((o) => {
        const pp = C.byId[o.parent].pos, ang = (2 * Math.PI * d) / o.period + B[o.id].phase;
        tmp.set(Math.cos(ang) * o.orbitR, 0, -Math.sin(ang) * o.orbitR).applyQuaternion(B[o.parent].tilt.quaternion);
        o.pos = [pp[0] + tmp.x, pp[1] + tmp.y, pp[2] + tmp.z]; o.ang = ang;
      });
      B.earth.mesh.rotation.y = C.gmst(d);
    };
    Ly.update = function (S) {
      const d = S.d, L = S.L, op = this.op;
      this.root.visible = op > 0.004;
      if (!this.root.visible) return;
      C.U.sunPos.value.copy(this.root.position);
      // planets
      planetList.forEach((o) => {
        const b = B[o.id]; const p = o.pos; b.node.position.set(p[0] / U, p[1] / U, p[2] / U);
        if (o.id === 'earth') { b.mesh.rotation.y = C.gmst(d); b.clouds.rotation.y = C.gmst(d) + d * 0.9; }
        else b.mesh.rotation.y = (2 * Math.PI * d) / o.rot;
        if (b.ring) { b.node.getWorldPosition(tmp); b.ring.material.uniforms.uPlanet.value.copy(tmp); }
        const focusR = (S.focus && (S.focus === o || S.focus.parent === o.id)) ? o.radius : 0;
        let k = b.base * C.smooth(8.0, 9.6, L) * op;
        if (focusR) k *= C.smooth(Math.log10(focusR) + 1.6, Math.log10(focusR) + 3.0, L);
        b.orbit.material.opacity = k * (C.uiOrbits ? 1 : 0); b.orbit.visible = k > 0.003 && C.uiOrbits;
      });
      sunMesh.rotation.y = (2 * Math.PI * d) / sun.rot;
      // Moon
      const mp = moon.geo, mb = B.moon;
      mb.node.position.set(moon.pos[0] / U, moon.pos[1] / U, moon.pos[2] / U);
      mb.mesh.rotation.y = Math.atan2(mp[2], -mp[0]);
      if (Math.abs(d - mb.lastD) > 0.5) {
        mb.lastD = d; const arr = new Float32Array(121 * 3);
        for (let k = 0; k <= 120; k++) { const m = C.moonPos(d - 13.66 + (k / 120) * 27.32); arr[k * 3] = m[0] / U; arr[k * 3 + 1] = m[1] / U; arr[k * 3 + 2] = m[2] / U; }
        mb.orbit.geometry.setAttribute('position', new THREE.BufferAttribute(arr, 3)); mb.orbit.geometry.attributes.position.needsUpdate = true;
      }
      mb.orbit.position.copy(B.earth.node.position);
      const mo = op * C.smooth(7.75, 8.5, L) * (1 - C.smooth(10.6, 11.6, L)) * (S.focus === moon ? C.smooth(7.6, 8.6, L) : 1);
      mb.orbit.material.opacity = 0.5 * mo; mb.orbit.visible = mo > 0.003 && C.uiOrbits;
      // other moons
      moonList.forEach((o) => {
        const b = B[o.id], pb = B[o.parent];
        b.node.position.set(o.pos[0] / U, o.pos[1] / U, o.pos[2] / U);
        b.mesh.rotation.y = o.ang + Math.PI;
        b.orbit.position.copy(pb.node.position); b.orbit.quaternion.copy(pb.tilt.quaternion);
        const lo = Math.log10(o.orbitR);
        const k = op * C.smooth(lo - 0.6, lo, L) * (1 - C.smooth(lo + 1.4, lo + 2.0, L));
        b.orbit.material.opacity = 0.32 * k; b.orbit.visible = k > 0.003 && C.uiOrbits;
      });
      // spacecraft are static
      // belts
      const jp = C.byId.jupiter.pos;
      this.belt.rotation.y = (2 * Math.PI * d) / (4.6 * 365.25);
      this.trojans.rotation.y = Math.atan2(-jp[2], jp[0]);
      this.kuiper.rotation.y = (2 * Math.PI * d) / (250 * 365.25);
      this.beltMat.uniforms.uOpacity.value = op * C.smooth(10.4, 11.3, L) * (1 - C.smooth(14.2, 15.0, L));
      this.kuiperMat.uniforms.uOpacity.value = op * C.smooth(12.0, 12.8, L);
      this.helioMat.uniforms.uOpacity.value = op * C.smooth(13.0, 13.8, L) * (1 - C.smooth(15.0, 15.8, L));
      // sun glow: physical size close up, star-like at distance
      const sd = this.distTo(sunTilt); const gs = Math.max(sun.radius / U * 9, sd * 0.05);
      sunGlow.scale.set(gs, gs, 1); sunGlow.material.opacity = op;
    };
    return Ly;
  }

  /* ===================================================== STELLAR NEIGHBOURHOOD (unit ly) */
  function buildNeigh() {
    const Ly = new Layer('neigh', LY, [0, 0, 0], [14.6, 15.6, 18.6, 19.6], 3000), R = Ly.root, r = C.rng(5);
    // field stars
    { const N = 26000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
      for (let i = 0; i < N; i++) { const rr = 15 + 700 * Math.cbrt(r()), u = r() * 2 - 1, th = r() * 6.2832, s = Math.sqrt(1 - u * u); const g = [s * Math.cos(th) * rr, s * Math.sin(th) * rr * 0.45, u * rr]; const p = C.galVecToThree(g[0], g[1], g[2]); pos.set(p, i * 3); const c = tempColor(r), k = 0.4 + Math.pow(r(), 5) * 2; col.set([c[0] * k, c[1] * k, c[2] * k], i * 3); size[i] = 0.03 + Math.pow(r(), 4) * 0.08; }
      Ly.fieldMat = SH.points({ minPx: 1.3, maxPx: 7, near0: 0.05, near1: 0.6, sharp: 1 });
      R.add(C.makePoints(pos, col, size, Ly.fieldMat)); }
    // Oort cloud
    { const N = 22000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
      for (let i = 0; i < N; i++) { const inner = r() < 0.3; const rr = inner ? 0.03 + r() * 0.3 : 0.3 + Math.pow(r(), 0.6) * 1.3; const u = inner ? C.gauss(r) * 0.25 : r() * 2 - 1, th = r() * 6.2832, s = Math.sqrt(Math.max(0, 1 - u * u)); pos.set([s * Math.cos(th) * rr, C.clamp(u, -1, 1) * rr, s * Math.sin(th) * rr], i * 3); const k = 0.12 + r() * 0.15; col.set([k * 0.8, k * 0.95, k * 1.2], i * 3); size[i] = 0.004; }
      Ly.oortMat = SH.points({ minPx: 1.0, keep: true, maxPx: 3 });
      R.add(C.makePoints(pos, col, size, Ly.oortMat)); }
    // distance rings in the galactic plane
    Ly.ringMats = [];
    [1, 5, 10, 25, 50, 100].forEach((rad) => {
      const arr = new Float32Array(257 * 3); for (let k = 0; k <= 256; k++) { const a = (k / 256) * 6.2832; arr[k * 3] = Math.cos(a) * rad; arr[k * 3 + 2] = Math.sin(a) * rad; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const m = new THREE.LineBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0.2, depthWrite: false }); const line = new THREE.Line(g, m); line.quaternion.copy(C.galQ); line.frustumCulled = false; R.add(line);
      Ly.ringMats.push({ m, rad });
      const lp = C.galVecToThree(0, -rad * LY, 0); (C.ticks = C.ticks || []).push({ text: rad + (rad === 1 ? ' light-year' : ' ly'), pos: lp, lmin: Math.log10(rad * LY) - 0.2, lmax: Math.log10(rad * LY) + 1.5, layer: 'neigh' });
    });
    // named stars
    Ly.stars = [];
    const sunStar = sprite(glowTex, new THREE.Color(1, 0.92, 0.75)); R.add(sunStar); Ly.sunStar = sunStar;
    C.catalog.filter((o) => o.layer === 'neigh' && o.kind === 'star').forEach((o) => {
      const c = C.specColor[o.spec] || [1, 1, 1];
      const p = o.pos; const node = new THREE.Group(); node.position.set(p[0] / LY, p[1] / LY, p[2] / LY); R.add(node);
      const sp = sprite(glowTex, new THREE.Color().fromArray(c)); node.add(sp);
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(o.radius / LY, 64, 48), SH.sun([c[0] * 1.05, c[1], c[2] * 1.1])); node.add(mesh);
      Ly.stars.push({ o, node, sp, mesh, big: o.radius > 1e10 ? 2.2 : 1 });
    });
    Ly.update = function (S) {
      const op = this.op; this.root.visible = op > 0.004; if (!this.root.visible) return;
      const L = S.L;
      this.fieldMat.uniforms.uOpacity.value = op;
      this.oortMat.uniforms.uOpacity.value = op * C.smooth(14.8, 15.6, L) * (1 - C.smooth(17.4, 18.2, L));
      this.ringMats.forEach(({ m, rad }) => { const l = Math.log10(rad * LY); m.opacity = 0.22 * op * C.smooth(l - 0.3, l + 0.2, L) * (1 - C.smooth(l + 1.2, l + 1.7, L)); });
      this.stars.forEach((s) => {
        const dist = this.distTo(s.node); const sz = Math.max(s.o.radius / LY * 12, dist * 0.011 * s.big);
        s.sp.scale.set(sz, sz, 1); s.sp.material.opacity = op; s.mesh.visible = dist < (s.o.radius / LY) * 3000;
      });
      const sd = this.distTo(this.sunStar); const ss = sd * 0.011; this.sunStar.scale.set(ss, ss, 1);
      this.sunStar.material.opacity = op * (S.layerOps.solar != null ? 1 - S.layerOps.solar : 1);
    };
    return Ly;
  }

  /* ===================================================== GALAXY GENERATOR */
  function spiral(o) {
    const r = C.rng(o.seed), N = o.count, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
    const k = Math.tan(o.pitch * D2R), bar = o.bar, s = o.unitScale || 1;
    const armW = o.arms.reduce((a, b) => a + b.weight, 0);
    const pickArm = () => { let x = r() * armW; for (const a of o.arms) { x -= a.weight; if (x <= 0) return a; } return o.arms[0]; };
    const dust = [];
    for (let i = 0; i < N; i++) {
      const u = r(); let X, Y, Z, c, sz;
      if (u < o.fBulge) {
        if (bar && r() < 0.55) { const t = (r() * 2 - 1) * bar.len; X = t * bar.dir[0] + C.gauss(r) * bar.w; Y = t * bar.dir[1] + C.gauss(r) * bar.w; Z = C.gauss(r) * bar.w * 0.5; }
        else { const rr = Math.abs(C.gauss(r)) * o.bulgeR, a = r() * 6.2832, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); X = q * Math.cos(a) * rr; Y = q * Math.sin(a) * rr; Z = z * rr * 0.6; }
        const t = r(); c = [1.0, 0.78 + t * 0.12, 0.5 + t * 0.15]; sz = o.size * 1.15;
      } else if (u < o.fBulge + o.fArm) {
        const arm = pickArm(); const rr = arm.rmin + (arm.rmax - arm.rmin) * Math.pow(r(), 1.25);
        const th = arm.phase + Math.log(rr / arm.rs) / k; const w = o.armWidth * (0.6 + rr / o.R);
        X = rr * Math.cos(th) + C.gauss(r) * w; Y = rr * Math.sin(th) + C.gauss(r) * w; Z = C.gauss(r) * o.thick;
        if (r() < o.hii) { c = [1.0, 0.32, 0.5]; sz = o.size * 2.2; }
        else { const t = r(); c = t < 0.5 ? [0.62, 0.74, 1.0] : t < 0.85 ? [0.88, 0.92, 1.0] : [1.0, 0.88, 0.7]; sz = o.size; }
        if (o.dust && r() < 0.35) { const th2 = th - 0.06; dust.push([rr * Math.cos(th2) + C.gauss(r) * w * 0.5, rr * Math.sin(th2) + C.gauss(r) * w * 0.5, C.gauss(r) * o.thick * 0.5]); }
      } else if (o.ring && u < o.fBulge + o.fArm + o.ring.f) {
        const a = r() * 6.2832, rr = o.ring.r + C.gauss(r) * o.ring.w; X = Math.cos(a) * rr; Y = Math.sin(a) * rr; Z = C.gauss(r) * o.thick;
        c = r() < 0.2 ? [1.0, 0.35, 0.55] : [0.65, 0.78, 1.0]; sz = o.size * 1.3;
      } else {
        const rr = Math.min(-Math.log(1 - r() * 0.995) * o.scaleLen, o.R * 1.15), a = r() * 6.2832; X = Math.cos(a) * rr; Y = Math.sin(a) * rr; Z = C.gauss(r) * o.thick * 1.6;
        const t = r(); c = [0.85 + t * 0.15, 0.82 + t * 0.1, 0.78]; sz = o.size * 0.9;
      }
      const g = o.gain || 0.16;
      pos[i * 3] = (X + (o.offX || 0)) * s; pos[i * 3 + 1] = Z * s; pos[i * 3 + 2] = -Y * s;
      col[i * 3] = c[0] * g; col[i * 3 + 1] = c[1] * g; col[i * 3 + 2] = c[2] * g; size[i] = sz * s;
    }
    let dustData = null;
    if (dust.length) {
      const n = dust.length, dp = new Float32Array(n * 3), dc = new Float32Array(n * 3), ds = new Float32Array(n);
      dust.forEach((p, i) => { dp[i * 3] = (p[0] + (o.offX || 0)) * s; dp[i * 3 + 1] = p[2] * s; dp[i * 3 + 2] = -p[1] * s; dc.set([0.03, 0.02, 0.015], i * 3); ds[i] = o.size * 3.5 * s; });
      dustData = { pos: dp, col: dc, size: ds };
    }
    return { pos, col, size, dust: dustData };
  }
  // top-down glow texture rendered from particles
  function glowFromParticles(g, extent, cx, res) {
    const S = res || 1024, c = TX.canvas(S, S), ctx = c.getContext('2d');
    ctx.globalCompositeOperation = 'lighter';
    const n = g.pos.length / 3;
    for (let i = 0; i < n; i += 2) {
      const x = ((g.pos[i * 3] - cx) / extent + 0.5) * S, y = (g.pos[i * 3 + 2] / extent + 0.5) * S;
      const k = 0.5; ctx.fillStyle = `rgba(${(g.col[i * 3] * 255 * 6) | 0},${(g.col[i * 3 + 1] * 255 * 6) | 0},${(g.col[i * 3 + 2] * 255 * 6) | 0},${k * 0.25})`;
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
    const out = TX.canvas(S, S), o = out.getContext('2d'); o.filter = 'blur(' + Math.round(S / 160) + 'px)'; o.drawImage(c, 0, 0); o.filter = 'none'; o.globalCompositeOperation = 'lighter'; o.globalAlpha = 0.35; o.drawImage(c, 0, 0);
    o.globalCompositeOperation = 'destination-in'; o.globalAlpha = 1; const gr = o.createRadialGradient(S / 2, S / 2, S * 0.35, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(0, 0, S, S);
    return out;
  }
  const MW_ARMS = [
    { name: 'Scutum–Centaurus Arm', rs: 15400, phase: Math.PI, weight: 1.0, rmin: 9500, rmax: 62000, labelR: 20500 },
    { name: 'Sagittarius–Carina Arm', rs: 21500, phase: Math.PI, weight: 0.6, rmin: 11000, rmax: 58000, labelR: 23500 },
    { name: 'Perseus Arm', rs: 30000, phase: Math.PI, weight: 1.0, rmin: 10000, rmax: 62000, labelR: 33000 },
    { name: 'Norma–Outer Arm', rs: 41900, phase: Math.PI, weight: 0.6, rmin: 9000, rmax: 60000, labelR: 46000 },
    { name: 'Orion–Cygnus Arm', rs: 26670, phase: Math.PI, weight: 0.22, rmin: 22000, rmax: 31500, labelR: 28500, home: true }
  ];
  const bar27 = [-Math.cos(27 * D2R), Math.sin(27 * D2R)];
  const mwOpts = (count, s) => ({ seed: 2026, count, R: 52000, scaleLen: 11000, bulgeR: 4200, bar: { len: 13000, w: 1600, dir: bar27 }, arms: MW_ARMS, pitch: 12, armWidth: 1100, thick: 700, fBulge: 0.2, fArm: 0.58, hii: 0.05, size: 150, dust: true, unitScale: s, gain: 0.16 });

  /* ===================================================== MILKY WAY (unit ly, galactic orientation, origin Sun) */
  function buildGalaxy() {
    const Ly = new Layer('galaxy', LY, [0, 0, 0], [18.0, 19.2, 22.2, 23.2], 4e5), R = Ly.root;
    R.quaternion.copy(C.galQ);
    const toLocal = (p) => new V3(p[0] / LY, p[1] / LY, p[2] / LY).applyQuaternion(C.galQinv);
    const toUniv = (v) => { const w = v.clone().applyQuaternion(C.galQ); return [w.x * LY, w.y * LY, w.z * LY]; };
    const g = spiral(Object.assign(mwOpts(150000, 1), { offX: C.R_SUN_GC }));
    Ly.starMat = SH.points({ minPx: 1.0, maxPx: 9, near0: 60, near1: 900 });
    R.add(C.makePoints(g.pos, g.col, g.size, Ly.starMat));
    Ly.dustMat = SH.points({ minPx: 1.0, maxPx: 14, near0: 100, near1: 1500, normal: true, gain: 0.5 });
    if (g.dust) R.add(C.makePoints(g.dust.pos, g.dust.col, g.dust.size, Ly.dustMat));
    const ext = 130000;
    Ly.glowCanvas = glowFromParticles(g, ext, C.R_SUN_GC, 1024);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(ext, ext), SH.plane(new THREE.CanvasTexture(Ly.glowCanvas), { opacity: 0.55 }));
    plane.rotation.x = -Math.PI / 2; plane.position.set(C.R_SUN_GC, 0, 0); R.add(plane); Ly.plane = plane;
    const core = sprite(new THREE.CanvasTexture(TX.glow([[0, 'rgba(255,240,210,0.9)'], [0.2, 'rgba(255,200,140,0.35)'], [0.6, 'rgba(255,160,90,0.06)'], [1, 'rgba(0,0,0,0)']])), 0xffffff, 0.8);
    core.scale.set(16000, 16000, 1); core.position.set(C.R_SUN_GC, 0, 0); R.add(core); Ly.core = core;
    // arm label objects
    MW_ARMS.forEach((a, i) => {
      const th = a.phase + Math.log(a.labelR / a.rs) / Math.tan(12 * D2R);
      const X = a.labelR * Math.cos(th), Y = a.labelR * Math.sin(th);
      const loc = new V3(X + C.R_SUN_GC, 0, -Y);
      C.addObject({ id: 'arm' + i, name: a.name, kind: 'region', layer: 'galaxy', level: 1, radius: 8000 * LY, viewL: 20.25, pos: toUniv(loc), type: a.home ? 'Minor spiral arm — our home' : 'Spiral arm of the Milky Way', system: 'Milky Way', wiki: a.home ? 'Orion_Arm' : a.name.replace(/–/g, '%E2%80%93').replace(/ /g, '_'), tags: ['spiral arm'],
        stats: a.home ? [['Length', '≈ 10,000 ly'], ['Width', '≈ 3,500 ly'], ['Contains', 'The Sun, Orion Nebula, Betelgeuse, Rigel']] : [['Type', a.weight >= 1 ? 'Major arm (old stars + gas)' : 'Minor arm (mostly gas & young stars)'], ['Pitch angle', '≈ 12° (model)']],
        facts: a.home ? ['Once thought a mere spur, now considered a substantial arm segment.', 'Our Solar System sits near its inner edge.'] : ['Arm positions are a simplified log-spiral model fitted to radio and Gaia survey maps.', 'Spiral arms are density waves — stars move through them, like cars through a traffic jam.'] });
    });
    // nebulae, clusters, black holes
    Ly.items = [];
    C.catalog.filter((o) => o.layer === 'galaxy' && o.pos && o.id !== 'milkyway' && o.id !== 'bulge' && o.kind !== 'region').forEach((o, i) => {
      const loc = toLocal(o.pos); const node = new THREE.Group(); node.position.copy(loc); R.add(node);
      const rad = o.radius / LY;
      if (o.kind === 'nebula') {
        const t = new THREE.CanvasTexture(TX.nebula(o.color, o.color2, i * 1.7 + 0.5, 192));
        const a = sprite(t, 0xffffff, 0.95); a.scale.set(rad * 2.6, rad * 2.6, 1); node.add(a);
        const b = sprite(t, 0xffffff, 0.5); b.scale.set(rad * 1.6, rad * 1.6, 1); b.material.rotation = 1.7; node.add(b);
        Ly.items.push({ o, node, sprites: [a, b], minAng: 0.012 });
      } else if (o.kind === 'cluster') {
        const glob = o.type.indexOf('Globular') >= 0, n = glob ? 900 : 160, rr = C.rng(i + 9);
        const pp = new Float32Array(n * 3), pc = new Float32Array(n * 3), ps = new Float32Array(n);
        for (let k = 0; k < n; k++) { const q = glob ? Math.abs(C.gauss(rr)) * rad * 0.35 : rr() * rad; const u = rr() * 2 - 1, th = rr() * 6.2832, s = Math.sqrt(1 - u * u); pp.set([s * Math.cos(th) * q, u * q, s * Math.sin(th) * q], k * 3); const kk = glob ? 0.5 : 0.9; pc.set([o.color[0] * kk, o.color[1] * kk, o.color[2] * kk], k * 3); ps[k] = rad * (glob ? 0.02 : 0.05); }
        const m = SH.points({ minPx: 1.2, maxPx: 6, sharp: 1 }); node.add(C.makePoints(pp, pc, ps, m));
        const gl = sprite(glowTex, new THREE.Color().fromArray(o.color), 0.6); gl.scale.set(rad * 1.6, rad * 1.6, 1); node.add(gl);
        Ly.items.push({ o, node, sprites: [gl], mats: [m], minAng: 0.008 });
      } else if (o.kind === 'blackhole') {
        const c = TX.canvas(128, 128), x = c.getContext('2d');
        const gr = x.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.18, 'rgba(255,190,110,1)'); gr.addColorStop(0.28, 'rgba(255,120,50,0.45)'); gr.addColorStop(0.6, 'rgba(120,80,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gr; x.fillRect(0, 0, 128, 128); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(64, 64, 9, 0, 7); x.fill();
        const a = sprite(new THREE.CanvasTexture(c), 0xffffff, 1); node.add(a);
        Ly.items.push({ o, node, sprites: [a], bh: true });
      }
    });
    Ly.update = function (S) {
      const op = this.op; this.root.visible = op > 0.004; if (!this.root.visible) return;
      const L = S.L;
      this.starMat.uniforms.uOpacity.value = op; this.dustMat.uniforms.uOpacity.value = op;
      this.plane.material.opacity = 0.6 * op * C.smooth(19.0, 20.4, L);
      this.core.material.opacity = 0.85 * op * C.smooth(19.2, 20.4, L);
      this.items.forEach((it) => {
        const dist = this.distTo(it.node);
        if (it.bh) { const s = Math.max(it.o.radius / LY * 30, dist * 0.018); it.sprites[0].scale.set(s, s, 1); it.sprites[0].material.opacity = op; }
        else it.sprites.forEach((sp) => { sp.material.opacity = sp.userData.base * op; });
        if (it.mats) it.mats.forEach((m) => { m.uniforms.uOpacity.value = op; });
      });
    };
    return Ly;
  }

  /* ===================================================== LOCAL GROUP (unit kly, origin = Galactic Centre) */
  const texCache = {};
  const galTex = (key, opts) => texCache[key] || (texCache[key] = new THREE.CanvasTexture(TX.galaxy(opts)));
  function galaxyVisual(o, unit, parent, seedBase) {
    const node = new THREE.Group(); parent.add(node);
    const p = o.pos, org = parent.userData.origin;
    node.position.set((p[0] - org[0]) / unit, (p[1] - org[1]) / unit, (p[2] - org[2]) / unit);
    const D = (o.radius * 2) / unit;
    let mesh;
    if (o.incl != null) {
      const b = diskBasis(o.radec[0], o.radec[1], o.pa, o.incl);
      const key = o.ringgal ? 'ring' : o.dustlane ? 'sombrero' : o.starburst ? 'edge' : 'spiral' + (seedBase % 3);
      const tex = galTex(key, o.ringgal ? { type: 'spiral', ring: true, seed: 5, size: 256 } : o.dustlane ? { type: 'elliptical', flat: 0.4, dustlane: true, seed: 6, size: 256 } : o.starburst ? { type: 'irregular', seed: 8, size: 256 } : { type: 'spiral', arms: 2 + (seedBase % 2), pitch: 12 + (seedBase % 3) * 4, seed: 10 + seedBase, size: 256 });
      mesh = new THREE.Mesh(new THREE.PlaneGeometry(D * 1.25, D * 1.25), SH.plane(tex, { opacity: 0.95 }));
      mesh.quaternion.copy(planeQuat(b));
    } else {
      const tex = o.irregular ? galTex('irr', { type: 'irregular', seed: 3, size: 256 }) : o.dustlane ? galTex('cena', { type: 'elliptical', dustlane: true, seed: 4, size: 256 }) : galTex('ell', { type: 'elliptical', seed: 2, size: 256 });
      mesh = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95 }));
      mesh.scale.set(D * 1.3, D * 1.3, 1);
    }
    node.add(mesh);
    const dot = sprite(glowTex, 0xfff0dd, 0.8); node.add(dot);
    return { dot, o, node, mesh, mat: mesh.material, D };
  }
  // keeps a far-away galaxy visible as a small glow; hidden once the galaxy itself is big enough
  function dotSize(Ly, it, op) { const d = Ly.distTo(it.node), k = 1 - C.smooth(0.01, 0.05, it.D / d), s = d * 0.014; it.dot.visible = k > 0.01; it.dot.scale.set(s, s, 1); it.dot.material.opacity = 0.8 * op * k; }
  function buildLocal() {
    const Ly = new Layer('local', KLY, C.GC, [21.3, 22.3, 25.0, 25.8], 4e4), R = Ly.root;
    R.userData.origin = C.GC;
    Ly.items = [];
    // low-res Milky Way for views from outside
    const mwg = spiral(mwOpts(40000, 1 / 1000)); mwg.col.forEach((v, i) => { mwg.col[i] = v * 1.6; });
    const mwNode = new THREE.Group(); mwNode.quaternion.copy(C.galQ); R.add(mwNode);
    Ly.mwMat = SH.points({ minPx: 1.0, maxPx: 6, near0: 0.5, near1: 4 }); mwNode.add(C.makePoints(mwg.pos, mwg.col, mwg.size, Ly.mwMat));
    const mwPlane = new THREE.Mesh(new THREE.PlaneGeometry(130, 130), SH.plane(new THREE.CanvasTexture(C.layers.galaxy.glowCanvas), { opacity: 0.7 })); mwPlane.rotation.x = -Math.PI / 2; mwNode.add(mwPlane); Ly.mwPlane = mwPlane;
    // Andromeda & Triangulum as particle galaxies
    const particleGal = (o, opts) => {
      const node = new THREE.Group(); R.add(node); const p = o.pos;
      node.position.set((p[0] - C.GC[0]) / KLY, (p[1] - C.GC[1]) / KLY, (p[2] - C.GC[2]) / KLY);
      node.quaternion.copy(discQuat(diskBasis(o.radec[0], o.radec[1], o.pa, o.incl)));
      const g = spiral(opts); const m = SH.points({ minPx: 1.0, maxPx: 7, near0: 0.3, near1: 3 });
      node.add(C.makePoints(g.pos, g.col, g.size, m));
      const dm = SH.points({ minPx: 1.0, maxPx: 10, normal: true, gain: 0.45, near0: 0.5, near1: 4 }); if (g.dust) node.add(C.makePoints(g.dust.pos, g.dust.col, g.dust.size, dm));
      const ext = opts.R * 2.6; const pl = new THREE.Mesh(new THREE.PlaneGeometry(ext, ext), SH.plane(new THREE.CanvasTexture(glowFromParticles(g, ext, 0, 512)), { opacity: 0.6 }));
      pl.rotation.x = -Math.PI / 2; node.add(pl);
      const dot = sprite(glowTex, 0xfff0dd, 0.8); node.add(dot);
      Ly.items.push({ dot, D: opts.R * 2, o, node, mats: [m, dm], planes: [pl] });
    };
    particleGal(C.byId.andromeda, { seed: 31, count: 70000, R: 76, scaleLen: 17, bulgeR: 7, bar: null, arms: [{ rs: 30, phase: 0, weight: 1, rmin: 12, rmax: 80 }, { rs: 30, phase: Math.PI, weight: 1, rmin: 12, rmax: 80 }], ring: { r: 33, w: 3, f: 0.18 }, pitch: 9, armWidth: 2.2, thick: 0.9, fBulge: 0.26, fArm: 0.3, hii: 0.04, size: 0.22, dust: true, gain: 0.17 });
    particleGal(C.byId.triangulum, { seed: 33, count: 26000, R: 30, scaleLen: 8, bulgeR: 1.5, bar: null, arms: [{ rs: 8, phase: 0, weight: 1, rmin: 2, rmax: 32 }, { rs: 8, phase: Math.PI, weight: 1, rmin: 2, rmax: 32 }], pitch: 22, armWidth: 1.6, thick: 0.5, fBulge: 0.08, fArm: 0.6, hii: 0.07, size: 0.13, dust: false, gain: 0.17 });
    C.catalog.filter((o) => o.layer === 'local' && o.pos && o.id !== 'andromeda' && o.id !== 'triangulum').forEach((o, i) => Ly.items.push(galaxyVisual(o, KLY, R, i)));
    // Local Group barycentre
    const m31 = C.byId.andromeda.pos;
    C.byId.localgroup.pos = [C.GC[0] + (m31[0] - C.GC[0]) * 0.45, C.GC[1] + (m31[1] - C.GC[1]) * 0.45, C.GC[2] + (m31[2] - C.GC[2]) * 0.45];
    C.LGC = C.byId.localgroup.pos;
    // faint intergalactic stars / dwarfs field
    { const r = C.rng(77), N = 2500, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
      const c = new V3().fromArray(C.LGC).sub(new V3().fromArray(C.GC)).divideScalar(KLY);
      for (let i = 0; i < N; i++) { const rr = Math.abs(C.gauss(r)) * 2200; const u = r() * 2 - 1, th = r() * 6.2832, s = Math.sqrt(1 - u * u); pos.set([c.x + s * Math.cos(th) * rr, c.y + u * rr, c.z + s * Math.sin(th) * rr], i * 3); const k = 0.25 + r() * 0.3; col.set([k, k * 0.95, k * 0.9], i * 3); size[i] = 3; }
      Ly.fieldMat = SH.points({ minPx: 1.0, maxPx: 3, near0: 5, near1: 40 }); R.add(C.makePoints(pos, col, size, Ly.fieldMat)); }
    Ly.update = function (S) {
      const op = this.op; this.root.visible = op > 0.004; if (!this.root.visible) return;
      const gop = S.layerOps.galaxy || 0, mwk = op * (1 - gop);
      this.mwMat.uniforms.uOpacity.value = mwk; this.mwPlane.material.opacity = 0.7 * mwk;
      this.fieldMat.uniforms.uOpacity.value = op * C.smooth(22.3, 23.2, S.L);
      this.items.forEach((it) => {
        dotSize(this, it, op);
        if (it.mats) { it.mats.forEach((m) => { m.uniforms.uOpacity.value = op; }); it.planes.forEach((p) => { p.material.opacity = 0.6 * op; }); }
        else it.mat.opacity = 0.95 * op;
      });
    };
    return Ly;
  }

  /* ===================================================== COSMIC WEB (unit Mly, origin = Galactic Centre) */
  function buildCosmic() {
    const Ly = new Layer('cosmic', MLY, C.GC, [23.3, 24.5, 99, 99], 1.2e5), R = Ly.root;
    R.userData.origin = C.GC; Ly.items = [];
    const loc = (o) => new V3((o.pos[0] - C.GC[0]) / MLY, (o.pos[1] - C.GC[1]) / MLY, (o.pos[2] - C.GC[2]) / MLY);
    const r = C.rng(1234);
    const voidC = loc(C.byId.bootes), voidR = C.byId.bootes.radius / MLY;
    const P = [], Cc = [], Sz = [];
    const push = (x, y, z, c, s) => { if (Math.hypot(x - voidC.x, y - voidC.y, z - voidC.z) < voidR * (0.85 + r() * 0.2)) return; P.push(x, y, z); Cc.push(c[0], c[1], c[2]); Sz.push(s); };
    const pal = (t) => (t < 0.33 ? [0.55, 0.62, 1.0] : t < 0.75 ? [0.78, 0.7, 1.0] : [1.0, 0.82, 0.62]);
    const web = (nodes, scale, sizeK, density, blob, jit, gain) => {
      const n = nodes.length;
      for (let i = 0; i < n; i++) {
        const a = nodes[i]; const near = [];
        for (let j = 0; j < n; j++) { if (j === i) continue; const d = a.distanceToSquared(nodes[j]); if (near.length < 3) { near.push([d, j]); near.sort((x, y) => x[0] - y[0]); } else if (d < near[2][0]) { near[2] = [d, j]; near.sort((x, y) => x[0] - y[0]); } }
        near.forEach(([d2, j]) => {
          if (j < i && near.length) { /* allow duplicates sparsely */ if (r() < 0.6) return; }
          const b = nodes[j], len = Math.sqrt(d2), cnt = Math.min(400, Math.floor(len / density));
          for (let k = 0; k < cnt; k++) { const t = r(); const w = len * jit * (1 + 1.5 * Math.abs(t - 0.5)); const br = (0.35 + r() * 0.5) * gain; const c = pal(r()); push(a.x + (b.x - a.x) * t + C.gauss(r) * w, a.y + (b.y - a.y) * t + C.gauss(r) * w, a.z + (b.z - a.z) * t + C.gauss(r) * w, [c[0] * br, c[1] * br, c[2] * br], sizeK * (0.6 + r())); }
        });
        const m = Math.floor(blob * (0.3 + r() * r() * 2.5));
        for (let k = 0; k < m; k++) { const q = Math.abs(C.gauss(r)) * scale * jit * 0.6; const u = r() * 2 - 1, th = r() * 6.2832, s = Math.sqrt(1 - u * u); push(a.x + s * Math.cos(th) * q, a.y + u * q, a.z + s * Math.sin(th) * q, [0.5 * gain, 0.42 * gain, 0.36 * gain], sizeK); }
      }
    };
    const randBall = (Rr, Rmin) => { let v; do { v = new V3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); } while (v.lengthSq() > 1); v.multiplyScalar(Rr); if (v.length() < Rmin) v.setLength(Rmin + r() * (Rr - Rmin)); return v; };
    const named = ['virgo', 'coma', 'fornax', 'greatattractor', 'shapley', 'perseuspisces', 'sloanwall'].map((id) => loc(C.byId[id]));
    const inner = named.slice(); for (let i = 0; i < 650; i++) inner.push(randBall(1800, 40));
    web(inner, 1800, 1.5, 5, 45, 0.02, 0.3);
    // supergalactic disc around the Local Supercluster
    const sgN = v3(C.gal(47.37, 6.32, 1)).normalize(), vir = loc(C.byId.virgo);
    const t1 = new V3().crossVectors(sgN, new V3(0, 1, 0)).normalize(), t2 = new V3().crossVectors(sgN, t1);
    for (let i = 0; i < 2600; i++) { const a = r() * 6.2832, q = Math.abs(C.gauss(r)) * 32; const p = vir.clone().multiplyScalar(0.55).add(t1.clone().multiplyScalar(Math.cos(a) * q)).add(t2.clone().multiplyScalar(Math.sin(a) * q)).add(sgN.clone().multiplyScalar(C.gauss(r) * 3)); push(p.x, p.y, p.z, [0.6, 0.6, 0.68], 0.3); }
    // clusters
    [['virgo', 1600, 3.2], ['coma', 1500, 4.5], ['fornax', 350, 1.4]].forEach(([id, n, sig]) => { const c = loc(C.byId[id]); for (let i = 0; i < n; i++) push(c.x + C.gauss(r) * sig, c.y + C.gauss(r) * sig, c.z + C.gauss(r) * sig, [0.75, 0.65, 0.52], 0.3); });
    Ly.webMat = SH.points({ minPx: 1.0, maxPx: 4, near0: 1.5, near1: 12, keep: true, gain: 0.85 });
    R.add(C.makePoints(new Float32Array(P), new Float32Array(Cc), new Float32Array(Sz), Ly.webMat));
    P.length = 0; Cc.length = 0; Sz.length = 0;
    const outer = []; for (let i = 0; i < 2300; i++) outer.push(randBall(46000, 1500));
    web(outer, 46000, 45, 110, 26, 0.012, 0.42);
    Ly.outerMat = SH.points({ minPx: 1.0, maxPx: 4, near0: 40, near1: 400, keep: true, gain: 0.8 });
    R.add(C.makePoints(new Float32Array(P), new Float32Array(Cc), new Float32Array(Sz), Ly.outerMat));
    // Laniakea flow lines towards the Great Attractor
    { const ga = loc(C.byId.greatattractor), pts = [], cols = [], szs = [];
      for (let s = 0; s < 420; s++) {
        const p = ga.clone().add(randBall(260, 120)); const swirl = new V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
        for (let k = 0; k < 34; k++) { const dir = ga.clone().sub(p); const dl = dir.length(); if (dl < 12) break; dir.normalize(); const tang = new V3().crossVectors(dir, swirl).multiplyScalar(0.35); p.add(dir.add(tang).normalize().multiplyScalar(Math.min(9, dl * 0.06))); const f = k / 34; pts.push(p.x, p.y, p.z); cols.push(0.55 * f + 0.1, 0.4 * f + 0.07, 0.12 * f + 0.02); szs.push(2.2); }
      }
      Ly.flowMat = SH.points({ minPx: 1.0, maxPx: 3, near0: 5, near1: 40, keep: true });
      R.add(C.makePoints(new Float32Array(pts), new Float32Array(cols), new Float32Array(szs), Ly.flowMat)); }
    // CMB shell
    Ly.cmbMat = SH.cmb(); const cmb = new THREE.Mesh(new THREE.SphereGeometry(46500, 96, 64), Ly.cmbMat); R.add(cmb);
    // named galaxies
    C.catalog.filter((o) => o.layer === 'cosmic' && o.kind === 'galaxy' && o.pos).forEach((o, i) => Ly.items.push(galaxyVisual(o, MLY, R, i + 3)));
    // Stephan's Quintet: five galaxies (procedural stand-ins)
    { const sq = C.byId.stephan; [[0, 0, 0, 5.5e4], [1.2e5, 4e4, 0, 4e4], [-1.1e5, 7e4, 3e4, 4.5e4], [-6e4, -1.1e5, -4e4, 5e4], [1.4e5, -8e4, 5e4, 3.5e4]].forEach((g, i) => Ly.items.push(galaxyVisual({ radec: sq.radec, pos: [sq.pos[0] + g[0] * LY, sq.pos[1] + g[1] * LY, sq.pos[2] + g[2] * LY], radius: g[3] * LY, incl: 30 + i * 12, pa: i * 40 }, MLY, R, i + 20))); }
    C.byId.universe.pos = C.GC.slice(); C.byId.cosmicweb.pos = C.GC.slice();
    Ly.update = function (S) {
      const op = this.op; this.root.visible = op > 0.004; if (!this.root.visible) return;
      const L = S.L;
      this.webMat.uniforms.uOpacity.value = op * (1 - 0.85 * C.smooth(25.9, 26.7, L));
      this.outerMat.uniforms.uOpacity.value = op * C.smooth(25.0, 25.9, L);
      this.flowMat.uniforms.uOpacity.value = op * C.smooth(24.3, 24.9, L) * (1 - C.smooth(25.9, 26.5, L));
      this.cmbMat.uniforms.uOpacity.value = op * C.smooth(25.8, 26.7, L);
      this.items.forEach((it) => { dotSize(this, it, op); it.mat.opacity = 0.95 * op; });
    };
    return Ly;
  }

  C.buildLayers = function () {
    C.layers = {};
    C.sky = buildSky();
    C.layers.solar = buildSolar();
    C.layers.neigh = buildNeigh();
    C.layers.galaxy = buildGalaxy();
    C.layers.local = buildLocal();
    C.layers.cosmic = buildCosmic();
    C.layerOrder = ['solar', 'neigh', 'galaxy', 'local', 'cosmic'];
    C.layerIndex = { solar: 0, neigh: 1, galaxy: 2, local: 3, cosmic: 4 };
  };
})(window.COSMOS);
