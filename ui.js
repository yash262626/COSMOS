/* COSMOS — HUD: labels, telemetry, info panel, search, discoveries, ladder, dock */
(function (C) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const UI = C.ui = {};
  const V3 = () => new THREE.Vector3();
  const KIND = { star: 'Star', planet: 'Planet', dwarf: 'Dwarf planet', moon: 'Moon', belt: 'Belt', region: 'Region', craft: 'Spacecraft', nebula: 'Nebula', cluster: 'Star cluster', blackhole: 'Black hole', galaxy: 'Galaxy', gcluster: 'Galaxy cluster', structure: 'Large-scale structure', site: 'Surface site' };
  const COLOR = { star: '#ffd59a', planet: '#8ae8ff', dwarf: '#c9b8a6', moon: '#b9c8e0', belt: '#9aa7b8', region: '#8fb0ff', craft: '#9ff0c4', nebula: '#ff8fb8', cluster: '#ffe2a0', blackhole: '#ff9b52', galaxy: '#b7a6ff', gcluster: '#c7b2ff', structure: '#a9c0ff', site: '#9ff0c4' };
  const ILLUS = { oort: 1, kuiper: 1, heliopause: 1, laniakea: 1, cosmicweb: 1, localgroup: 1, localsc: 1, bulge: 1, greatattractor: 1, universe: 1 };
  const STAGE_SUB = {
    'Earth': 'Home world · 12,742 km across', 'Earth–Moon': 'Light crosses this gap in 1.3 seconds', 'Inner Planets': 'Mercury, Venus, Earth and Mars — the rocky worlds',
    'Solar System': 'Sunlight takes over 4 hours to reach Neptune', 'Kuiper Belt': 'Icy remnants of planet formation, 30–50 AU from the Sun', 'Oort Cloud': 'Perhaps a trillion comets, out to ~1.6 light-years',
    'Interstellar': 'The nearest star is 4.25 light-years away', 'Milky Way': '100–400 billion stars · we orbit 26,670 ly from the centre', 'Local Group': 'More than 80 galaxies bound by gravity',
    'Virgo Supercluster': 'Our cluster of clusters, ~110 million ly across', 'Laniakea': '100,000 galaxies flowing toward the Great Attractor', 'Cosmic Web': 'Galaxies trace filaments of dark matter',
    'Observable Universe': '93 billion light-years across — everything we can ever see'
  };

  /* ---------- body orientation (analytic, so it works even when 3D rendering is paused) ---------- */
  const qy = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  C.bodyQuat = function (o, out) {
    const B = C.layers.solar.bodies, d = C.state.d; out = out || new THREE.Quaternion();
    if (o.id === 'moon') { const mp = o.geo || C.moonPos(d); return out.setFromAxisAngle(Y, Math.atan2(mp[2], -mp[0])); }
    const b = B[o.id]; if (!b || !b.tilt) return out.identity();
    const ang = o.id === 'earth' ? C.gmst(d) : (2 * Math.PI * d) / o.rot;
    return out.copy(b.tilt.quaternion).multiply(qy.setFromAxisAngle(Y, ang));
  };
  C.latLonVec = (lat, lon) => { const la = lat * C.D2R, lo = lon * C.D2R; return new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)); };

  /* ---------- POIs ---------- */
  let pois = [];
  function range(o) {
    const lg = Math.log10;
    switch (o.kind) {
      case 'star': if (o.id === 'sun') return [9.3, 19.4]; { const dly = Math.hypot(...o.pos) / C.LY; const a = lg(dly * C.LY) - 1.25; return [a, a + 2.9]; }
      case 'planet': return [lg(o.radius * 1.7), 14.7];
      case 'dwarf': return [lg(o.radius * 2.2), 14.2];
      case 'moon': { const lo = lg(o.orbitR || 3.844e8); return [lg(o.radius * 2.6), lo + (o.id === 'moon' ? 2.2 : 1.5)]; }
      case 'belt': return o.id === 'asteroids' ? [11.3, 13.4] : [12.9, 14.9];
      case 'craft': return [12.3, 14.9];
      case 'region': if (o.id === 'heliopause') return [13.4, 15.5]; if (o.id === 'oort') return [15.4, 17.6]; if (o.id === 'bulge') return [19.7, 21.9]; return [20.0, 21.95];
      case 'nebula': case 'cluster': case 'blackhole': { const dl = lg(Math.hypot(...o.pos)); return [Math.max(17.0, dl - 1.6), 21.0]; }
      case 'galaxy':
        if (o.id === 'milkyway') return [20.55, 25.2];
        if (o.layer === 'local') return ['andromeda', 'triangulum', 'lmc', 'smc'].includes(o.id) ? [20.9, 24.6] : [21.5, 23.7];
        if (o.id === 'jades' || o.id === 'gnz11') return [25.8, 27.4];
        return [22.7, 24.7];
      case 'gcluster': return o.id === 'stephan' ? [23.6, 25.2] : [23.0, 25.5];
      case 'structure': return ({ localgroup: [22.7, 24.4], localsc: [23.9, 25.4], greatattractor: [24.1, 25.6], laniakea: [24.7, 26.2], shapley: [24.5, 26.1], perseuspisces: [24.5, 26.0], bootes: [24.6, 26.2], sloanwall: [25.2, 26.9], herculeswall: [26.0, 27.4], hudf: [25.9, 27.4], universe: [26.5, 27.4], cosmicweb: [25.7, 26.6] })[o.id] || [23, 26];
    }
    return [0, 30];
  }
  const PRI = { star: 3, planet: 9, dwarf: 4, moon: 5, belt: 2, region: 2, craft: 3, nebula: 6, cluster: 4, blackhole: 6, galaxy: 7, gcluster: 6, structure: 5, site: 4 };
  function makePoi(o, extra) {
    const el = document.createElement('div');
    const big = o.kind === 'structure' || (o.kind === 'region' && o.id.indexOf('arm') !== 0 && o.id !== 'bulge');
    el.className = 'poi' + (big ? ' big' : '') + (o.kind === 'site' ? ' site' : '') + (o.kind === 'region' ? ' region' : '') + (o.tick ? ' tick' : '') + (o.home ? ' home' : '');
    el.style.setProperty('--c', o.color && typeof o.color === 'string' && o.kind !== 'site' ? o.color : COLOR[o.kind] || '#8ae8ff');
    el.innerHTML = `<i></i><span>${o.label || o.name}</span>` + (extra ? `<em>${extra}</em>` : '');
    el.style.opacity = 0;
    if (!o.tick) el.addEventListener('click', (e) => { e.stopPropagation(); UI.activate(o.ref || o); });
    $('labels').appendChild(el);
    const [lmin, lmax] = o.range || range(o);
    const p = { o, el, lmin, lmax, pri: o.pri || PRI[o.kind] || 3, vis: false, x: 0, y: 0, w: ((o.label || o.name).length * 7.4 + 24) * (big ? 1.6 : 1), shown: -1 };
    pois.push(p); return p;
  }

  /* ---------- init ---------- */
  UI.init = function () {
    // sites
    C.sitesObjs = [];
    Object.keys(C.sites).forEach((bid) => C.sites[bid].forEach(([id, name, lat, lon, text]) => {
      const body = C.byId[bid];
      const o = { id: 'site-' + id, name, kind: 'site', body, lat, lon, level: 0, layer: 'solar', radius: 1000, tags: ['place', 'location', bid], type: bid === 'earth' ? 'Location on Earth' : 'Site on the Moon', system: body.name,
        stats: [['Latitude', (lat >= 0 ? lat.toFixed(2) + '° N' : (-lat).toFixed(2) + '° S')], ['Longitude', (lon >= 0 ? lon.toFixed(2) + '° E' : (-lon).toFixed(2) + '° W')], ['Body', body.name]], facts: [text], wiki: null, pos: body.pos.slice(), local: C.latLonVec(lat, lon) };
      C.sitesObjs.push(o); C.byId[o.id] = o;
    }));
    pois = [];
    C.catalog.forEach((o) => { if (o.pos) makePoi(o); });
    C.sitesObjs.forEach((o) => makePoi(o));
    (C.ticks || []).forEach((t) => makePoi({ id: 'tick', name: t.text, kind: 'region', tick: true, pos: t.pos, range: [t.lmin, t.lmax], layer: t.layer, pri: 1 }));
    makePoi({ id: 'home', name: 'Our Solar System', label: 'You are here · Solar System', kind: 'star', home: true, pos: [0, 0, 0], range: [16.3, 22.6], layer: 'any', pri: 20, ref: C.byId.sun });
    makePoi({ id: 'home2', name: 'Milky Way', label: 'You are here · Milky Way', kind: 'galaxy', home: true, pos: C.GC, range: [23.4, 25.6], layer: 'any', pri: 20, ref: C.byId.milkyway });
    // remove the duplicate plain Milky Way label at the very large scales
    buildLadder(); bindDock(); bindNav(); bindInfo(); bindSearch(); buildDiscoveries();
    $('logoBtn').onclick = () => C.home();
    UI.updateWarp();
  };

  /* ---------- ladder ---------- */
  let ladderBtns = [], ladderCursor;
  function buildLadder() {
    const lad = $('ladder'); lad.innerHTML = '<div class="rail"></div>';
    C.stages.forEach((s) => {
      const b = document.createElement('button'); b.innerHTML = `${s.name}<em>${s.sub}</em>`;
      b.onclick = () => { UI.interacted(); C.flyTo(C.byId.earth, { L: s.L }); };
      lad.appendChild(b); ladderBtns.push(b);
    });
    ladderCursor = document.createElement('div'); ladderCursor.className = 'cursor'; lad.appendChild(ladderCursor);
  }
  function stageIndex(L) { const st = C.stages; let i = 0; for (let k = 0; k < st.length; k++) { if (L >= st[k].L - 0.45) i = k; } return i; }

  /* ---------- dock ---------- */
  function bindDock() {
    document.querySelectorAll('#dock [data-act]').forEach((b) => { b.addEventListener('click', () => { UI.interacted(); UI.action(b.dataset.act); }); });
  }
  UI.action = function (a) {
    const S = C.state;
    switch (a) {
      case 'zoomin': C.zoomBy(-0.5); break;
      case 'zoomout': C.zoomBy(0.5); break;
      case 'reset': S.auto = false; setOn('rotate', false); C.flyTo(C.byId.earth, { L: 7.42, pitch: 0.25, yaw: (() => { const e = C.byId.earth.pos; return Math.atan2(-e[0], -e[2]) + 0.95; })() }); UI.toast('View reset · Earth'); break;
      case '2d': C.setView2D(true); break;
      case '3d': C.setView2D(false); break;
      case 'rotate': S.auto = !S.auto; setOn('rotate', S.auto); UI.toast(S.auto ? 'Auto-rotation engaged' : 'Auto-rotation off'); break;
      case 'pause': S.paused = !S.paused; const pb = document.querySelector('[data-act="pause"]'); pb.classList.toggle('paused', S.paused); pb.querySelector('span').textContent = S.paused ? 'Resume' : 'Pause'; UI.toast(S.paused ? 'Simulation paused' : 'Simulation running · ' + C.WARPS[S.warpIdx][1]); break;
      case 'slower': S.warpIdx = Math.max(0, S.warpIdx - 1); UI.updateWarp(); break;
      case 'faster': S.warpIdx = Math.min(C.WARPS.length - 1, S.warpIdx + 1); UI.updateWarp(); break;
      case 'now': S.simMs = Date.now(); S.warpIdx = 0; UI.updateWarp(); UI.toast('Synchronised to present time · real-time rate'); break;
      case 'labels': document.body.classList.toggle('no-labels'); setOn('labels', !document.body.classList.contains('no-labels')); break;
      case 'orbits': C.uiOrbits = !C.uiOrbits; setOn('orbits', C.uiOrbits); break;
      case 'fullscreen': if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen && document.exitFullscreen(); break;
    }
  };
  const setOn = (act, on) => { const b = document.querySelector(`#dock [data-act="${act}"]`); if (b) b.classList.toggle('on', on); };
  document.addEventListener('fullscreenchange', () => setOn('fullscreen', !!document.fullscreenElement));
  UI.updateWarp = () => { $('warpLabel').textContent = C.WARPS[C.state.warpIdx][1]; };
  UI.onViewMode = function () {
    const two = C.map2d.active || C.state.chart;
    document.querySelector('[data-act="2d"]').classList.toggle('on', two);
    document.querySelector('[data-act="3d"]').classList.toggle('on', !two);
  };

  /* ---------- nav ---------- */
  function bindNav() {
    document.querySelectorAll('#mainnav button').forEach((b) => b.addEventListener('click', () => {
      UI.interacted();
      const n = b.dataset.nav;
      if (n === 'explore') C.home();
      else if (n === 'solar') C.flyTo(C.byId.sun, { L: 12.95 });
      else if (n === 'galaxies') C.flyTo(C.byId.milkyway, { L: 21.25 });
      else if (n === 'universe') C.flyTo(C.byId.universe);
      else if (n === 'discoveries') openOverlay('discover');
    }));
  }
  function navActive(L) {
    const key = $('discover').classList.contains('open') ? 'discoveries' : L < 10.6 ? 'explore' : L < 15.2 ? 'solar' : L < 24.0 ? 'galaxies' : 'universe';
    document.querySelectorAll('#mainnav button').forEach((b) => b.classList.toggle('active', b.dataset.nav === key));
  }

  /* ---------- overlays ---------- */
  function openOverlay(id) { const o = $(id); o.classList.add('open'); o.setAttribute('aria-hidden', 'false'); }
  function closeOverlay(id) { const o = $(id); o.classList.remove('open'); o.setAttribute('aria-hidden', 'true'); }
  UI.escape = () => { if ($('search').classList.contains('open')) closeOverlay('search'); else if ($('discover').classList.contains('open')) closeOverlay('discover'); else if (C.map2d.active || C.state.chart) C.setView2D(false); else if ($('info').classList.contains('open')) UI.closeInfo(); };

  /* ---------- search ---------- */
  const CHIPS = [['All', null], ['Planets', ['planet', 'dwarf']], ['Moons', ['moon']], ['Stars', ['star']], ['Nebulae', ['nebula']], ['Galaxies', ['galaxy']], ['Black holes', ['blackhole']], ['Clusters', ['cluster', 'gcluster']], ['Structures', ['structure', 'region', 'belt']], ['Places', ['site']]];
  let chip = null, results = [], sel = 0;
  function bindSearch() {
    const chips = $('searchChips');
    CHIPS.forEach(([name, kinds], i) => { const b = document.createElement('button'); b.textContent = name; if (i === 0) b.classList.add('on'); b.onclick = () => { chip = kinds; chips.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); runSearch(); $('searchInput').focus(); }; chips.appendChild(b); });
    $('searchBtn').onclick = () => UI.openSearch();
    $('searchInput').addEventListener('input', runSearch);
    $('searchInput').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { sel = Math.min(results.length - 1, sel + 1); paint(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
      else if (e.key === 'Enter') { if (results[sel]) choose(results[sel]); }
      else if (e.key === 'Escape') closeOverlay('search');
    });
    $('search').addEventListener('pointerdown', (e) => { if (e.target.id === 'search') closeOverlay('search'); });
  }
  UI.openSearch = () => { openOverlay('search'); const i = $('searchInput'); i.value = ''; runSearch(); setTimeout(() => i.focus(), 50); };
  const allObjects = () => C.catalog.filter((o) => o.pos).concat(C.sitesObjs);
  function runSearch() {
    const q = $('searchInput').value.trim().toLowerCase();
    let list = allObjects().filter((o) => !chip || chip.includes(o.kind));
    if (q) {
      list = list.map((o) => {
        const n = o.name.toLowerCase(); let s = 0;
        if (n === q) s = 100; else if (n.startsWith(q)) s = 80; else if (n.split(/[\s(–-]+/).some((w) => w.startsWith(q))) s = 65; else if (n.includes(q)) s = 50;
        else if (o.tags.some((t) => t.includes(q))) s = 40; else if ((KIND[o.kind] || '').toLowerCase().includes(q.replace(/s$/, ''))) s = 35; else if ((o.type || '').toLowerCase().includes(q)) s = 25; else if ((o.system || '').toLowerCase().includes(q)) s = 15;
        return [s, o];
      }).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    }
    results = list.slice(0, 60); sel = 0; paint();
  }
  function paint() {
    const box = $('searchResults'); const ep = C.byId.earth.pos;
    if (!results.length) { box.innerHTML = '<div class="sr-empty">No matching objects in the navigation database.</div>'; return; }
    box.innerHTML = '';
    results.forEach((o, i) => {
      const b = document.createElement('button'); b.className = 'sr' + (i === sel ? ' sel' : '');
      const c = (typeof o.color === 'string' && o.color) || COLOR[o.kind];
      const d = o.kind === 'site' ? o.system : o.id === 'earth' ? 'Home' : C.fmtDist(Math.hypot(o.pos[0] - ep[0], o.pos[1] - ep[1], o.pos[2] - ep[2]));
      b.innerHTML = `<span class="sw" style="--c:${c}"></span><span class="t"><b>${o.name}</b><small>${KIND[o.kind] || ''} · ${o.type || ''}</small></span><span class="d">${d}</span>`;
      b.onclick = () => choose(o); b.onmouseenter = () => { sel = i; box.querySelectorAll('.sr').forEach((x, k) => x.classList.toggle('sel', k === i)); };
      box.appendChild(b);
    });
    const s = box.children[sel]; if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest' });
  }
  function choose(o) { closeOverlay('search'); UI.activate(o); }

  /* ---------- discoveries ---------- */
  function buildDiscoveries() {
    const g = $('discGrid');
    C.discoveries.slice().sort((a, b) => a.year - b.year).forEach((d, i) => {
      const b = document.createElement('button'); b.className = 'disc'; b.style.animationDelay = (i * 0.04) + 's';
      b.innerHTML = `<span class="go">FLY TO →</span><div class="yr">${d.year}</div><b>${d.title}</b><p>${d.text}</p>`;
      b.onclick = () => { closeOverlay('discover'); const o = C.byId[d.target]; if (o) UI.activate(o); };
      g.appendChild(b);
    });
    $('discClose').onclick = () => closeOverlay('discover');
    $('discover').addEventListener('pointerdown', (e) => { if (e.target.id === 'discover') closeOverlay('discover'); });
  }

  /* ---------- info panel ---------- */
  const wikiCache = {};
  function bindInfo() {
    $('infoClose').onclick = () => UI.closeInfo();
    $('infoFly').onclick = () => { if (UI.infoObj) UI.activate(UI.infoObj, true); };
    $('infoMap').onclick = () => { const o = UI.infoObj; if (!o) return; const body = o.kind === 'site' ? o.body : o; if (C.state.focus !== body) { C.flyTo(body); setTimeout(() => C.setView2D(true), 600); } else C.setView2D(true); };
  }
  UI.closeInfo = () => { $('info').classList.remove('open'); UI.infoObj = null; };
  UI.showInfo = function (o) {
    UI.infoObj = o;
    const panel = $('info'); panel.classList.remove('open'); void panel.offsetWidth; panel.classList.add('open');
    $('infoKicker').textContent = (KIND[o.kind] || 'Object') + ' · ' + (o.system || '');
    $('infoName').textContent = o.name; $('infoType').textContent = o.type || '';
    const stats = $('infoStats'); stats.innerHTML = '';
    (o.stats || []).forEach(([k, v], i) => { const d = document.createElement('div'); d.style.animationDelay = (0.05 * i) + 's'; d.innerHTML = `<dt>${k}</dt><dd>${v}</dd>`; stats.appendChild(d); });
    const facts = $('infoFacts'); facts.innerHTML = (o.facts && o.facts.length) ? '<h3>FIELD NOTES</h3>' + o.facts.map((f, i) => `<p style="animation-delay:${0.1 + i * 0.08}s">${f}</p>`).join('') : '';
    const notes = [];
    if (o.kind === 'moon' && o.id !== 'moon') notes.push('Orbit size and period are real, but where the moon sits on its orbit is made up. Its surface is a procedural render.');
    if (o.approx) notes.push('Orbit drawn from approximate elements — position is indicative.');
    if (o.tex && C.tex.procedural[o.tex]) notes.push('Surface texture could not be loaded — showing a procedural render.');
    if (o.kind === 'galaxy' && o.layer !== 'galaxy') notes.push('3D appearance is a procedural render; positions use measured distances and sky coordinates.');
    if (o.kind === 'dwarf' && !o.tex) notes.push('Surface is a procedural render.');
    if (o.kind === 'nebula') notes.push('3D appearance is a procedural render; position uses measured distance and sky coordinates.');
    $('infoNote').textContent = notes.join(' ');
    $('infoMap').hidden = !C.map2d.canShow(o.kind === 'site' ? o.body : o);
    const wiki = $('infoWiki');
    if (o.wiki) { wiki.hidden = false; wiki.href = 'https://en.wikipedia.org/wiki/' + o.wiki; } else wiki.hidden = true;
    loadImage(o);
  };
  function fallbackImage(o, why) {
    const c = C.tex.canvas(640, 400), x = c.getContext('2d');
    x.fillStyle = '#03050c'; x.fillRect(0, 0, 640, 400);
    let src = null, isReal = false;
    const key = o.kind === 'site' ? (o.body.id === 'earth' ? 'earthDay' : 'moon') : (o.id === 'earth' ? 'earthDay' : o.tex);
    if (key && C.tex.images[key]) { src = C.tex.images[key]; isReal = !C.tex.procedural[key]; }
    if (src && (src.width || src.naturalWidth) > 8) {
      x.drawImage(src, 0, 0, 640, 320); const g = x.createLinearGradient(0, 260, 0, 400); g.addColorStop(0, 'rgba(3,5,12,0)'); g.addColorStop(1, '#03050c'); x.fillStyle = g; x.fillRect(0, 260, 640, 140);
      if (o.kind === 'site') { const px = (o.lon + 180) / 360 * 640, py = (90 - o.lat) / 180 * 320; x.strokeStyle = '#9ff0c4'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, 10, 0, 7); x.stroke(); }
    } else {
      x.drawImage(C.tex.galaxy({ type: o.kind === 'galaxy' && !o.elliptical ? 'spiral' : o.elliptical ? 'elliptical' : 'irregular', seed: o.name.length, size: 400 }), 120, 0, 400, 400);
    }
    const img = $('infoImg'); img.src = c.toDataURL('image/jpeg', 0.85); img.classList.add('ok'); img.parentNode.classList.add('loaded');
    $('infoCap').innerHTML = isReal ? `<span class="tag real">TEXTURE MAP</span>Global surface map used for this render${key === 'pluto' ? '' : ' by Solar System Scope (CC BY 4.0)'}. ${why || ''}` : `<span class="tag proc">PROCEDURAL RENDER</span>Not an observation — generated visualisation. ${why || ''}`;
  }
  function loadImage(o) {
    const img = $('infoImg'), wrap = img.parentNode; img.classList.remove('ok'); wrap.classList.remove('loaded'); img.removeAttribute('src'); $('infoCap').textContent = 'Retrieving reference imagery…';
    if (!o.wiki) { fallbackImage(o); return; }
    const title = o.wiki.split('#')[0]; const apiTitle = title.indexOf('%') >= 0 ? title : encodeURIComponent(title);
    const done = (data) => {
      if (UI.infoObj !== o) return;
      if (!data || !data.thumbnail) { fallbackImage(o, '(No reference image available.)'); return; }
      const big = data.thumbnail.source.replace(/\/(\d+)px-/, '/800px-');
      img.onload = () => { img.classList.add('ok'); wrap.classList.add('loaded'); };
      img.onerror = () => { if (img.src !== data.thumbnail.source) img.src = data.thumbnail.source; else fallbackImage(o, '(Image failed to load.)'); };
      img.src = (data.originalimage && data.originalimage.width < 800) ? data.originalimage.source : big;
      const tag = ILLUS[o.id] || (o.id && o.id.indexOf('arm') === 0) ? '<span class="tag proc">ILLUSTRATION / MAP</span>' : '<span class="tag real">REFERENCE IMAGE</span>';
      $('infoCap').innerHTML = `${tag}From the Wikipedia article <b>${data.title}</b> via Wikimedia Commons${data.description ? ' — ' + data.description : ''}. Credit &amp; provenance at source.`;
    };
    if (wikiCache[o.id] !== undefined) { done(wikiCache[o.id]); return; }
    const ctl = window.AbortController ? new AbortController() : null; const to = setTimeout(() => ctl && ctl.abort(), 7000);
    fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + apiTitle, ctl ? { signal: ctl.signal } : undefined)
      .then((r) => (r.ok ? r.json() : null)).then((d) => { clearTimeout(to); wikiCache[o.id] = d; done(d); })
      .catch(() => { clearTimeout(to); if (UI.infoObj === o) fallbackImage(o, '(Offline — live imagery unavailable.)'); });
  }

  /* ---------- activation / flights ---------- */
  UI.activate = function (o, fromPanel) {
    if (o.kind === 'site') {
      const q = C.bodyQuat(o.body); const v = o.local.clone().applyQuaternion(q); const yp = C.yawPitchFor(v);
      if (C.map2d.active) { UI.showInfo(o); return; }
      C.flyTo(o, { L: o.body.id === 'earth' ? 6.98 : Math.log10(o.body.radius * 2.0), yaw: yp.yaw, pitch: yp.pitch });
      UI.showInfo(o); return;
    }
    C.flyTo(o); UI.showInfo(o);
  };
  UI.onFlight = function (o, opts) { if (!opts.intro) hideHint(); };
  UI.onArrive = function (o) {
    if (o.kind === 'site') return;
    if (o.kind !== 'structure' && o.kind !== 'region') UI.caption(KIND[o.kind] ? KIND[o.kind].toUpperCase() + ' · ' + (o.system || '').toUpperCase() : '', o.name.toUpperCase(), o.type || '', 2600, true);
  };

  /* ---------- hints / toasts / captions ---------- */
  let hintT = 0, hinted = false;
  const hideHint = () => { if (!hinted) { hinted = true; $('hint').classList.add('gone'); } };
  UI.interacted = () => { hintT += 1; if (hintT > 6) hideHint(); };
  let toastTimer;
  UI.toast = (t) => { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200); };
  let capTimer, capBusyUntil = 0;
  UI.caption = function (kicker, title, sub, ms, soft) {
    const now = performance.now(); if (soft && now < capBusyUntil) return;
    capBusyUntil = now + (ms || 2600);
    $('capKicker').textContent = kicker; $('capTitle').textContent = title; $('capSub').textContent = sub || '';
    const c = $('caption'); c.classList.toggle('long', title.length > 13); c.classList.add('show'); clearTimeout(capTimer); capTimer = setTimeout(() => c.classList.remove('show'), ms || 2600);
  };

  /* ---------- per-frame ---------- */
  const tmp = { x: 0, y: 0, ok: false, depth: 0 };
  let lastStage = -1, hudT = 0, sparkHist = [], visList = [], ladderFocus = null;
  const qTmp = new THREE.Quaternion();
  UI.frame = function (S, dt) {
    const L = S.L, H = C.H, W = C.W;
    // surface sites follow their rotating body
    const qE = C.bodyQuat(C.byId.earth, new THREE.Quaternion()), qM = C.bodyQuat(C.byId.moon, new THREE.Quaternion());
    C.sitesObjs.forEach((o) => { const q = o.body.id === 'earth' ? qE : qM; const v = o.local.clone().applyQuaternion(q); o.world = v; const r = o.body.radius * 1.002; o.pos = [o.body.pos[0] + v.x * r, o.body.pos[1] + v.y * r, o.body.pos[2] + v.z * r]; });
    // labels
    const cw = C.camWorld();
    const placed = []; visList = [];
    const cands = [];
    if (!C.map2d.active) for (const p of pois) {
      const o = p.o; let ok = L >= p.lmin && L <= p.lmax;
      const isFocus = (o === S.focus || o.ref === S.focus) && !o.home;
      if (isFocus && L >= p.lmin - 0.2 && L <= p.lmax + 1.0) ok = true;
      if (ok && o.layer && o.layer !== 'any' && (S.layerOps[o.layer] || 0) < 0.08 && !isFocus) ok = false;
      if (ok && o.kind === 'site') { ok = S.focus === o.body && !S.flight || (S.flight && S.flight.obj.kind === 'site' && S.flight.obj.body === o.body); if (ok) { const toCam = [cw[0] - o.body.pos[0], cw[1] - o.body.pos[1], cw[2] - o.body.pos[2]]; const n = Math.hypot(...toCam); ok = (o.world.x * toCam[0] + o.world.y * toCam[1] + o.world.z * toCam[2]) / n > 0.12 && L < (o.body.id === 'earth' ? 7.95 : 7.0); } }
      if (ok && o.id === 'milkyway' && L > 23.4) ok = false;
      if (ok) { C.project(o.pos, tmp); ok = tmp.ok && tmp.x > -50 && tmp.x < W + 50 && tmp.y > -30 && tmp.y < H + 30; }
      // close to a body, only show neighbours that are near in space (not everything in the sky)
      if (ok && !isFocus && o.layer === 'solar' && L < 10.8 && o.kind !== 'star' && tmp.depth > S.D * 40) ok = false;
      if (ok && o.kind === 'moon' && o.parent) { // hide moons hidden behind their planet
        const par = C.byId[o.parent]; const pp = {}; C.project(par.pos, pp);
        if (pp.ok && pp.depth < tmp.depth) { const rpx = par.radius / pp.depth * C.pxScaleCSS; if (Math.hypot(pp.x - tmp.x, pp.y - tmp.y) < rpx) ok = false; }
      }
      if (ok) { p.x = tmp.x; p.y = tmp.y; p.depth = tmp.depth; p.rpx = (o.radius || 0) / tmp.depth * C.pxScaleCSS; cands.push(p); p.isFocus = isFocus; }
      else if (p.shown !== 0) { p.el.style.opacity = 0; p.el.style.pointerEvents = 'none'; p.shown = 0; }
    }
    cands.sort((a, b) => (b.isFocus - a.isFocus) * 100 + (b.pri - a.pri));
    for (const p of cands) {
      const big = p.el.classList.contains('big');
      let x = p.x, y = p.y;
      if (p.rpx > 14 && !big) { y = p.y - Math.min(p.rpx, H * 0.4) - 12; }
      const r = big ? { x: x - p.w / 2, y: y - 10, w: p.w, h: 20 } : { x: x - 6, y: y - 8, w: p.w, h: 16 };
      let clash = false; for (const q of placed) { if (r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y) { clash = true; break; } }
      if (clash && !p.isFocus) { if (p.shown !== 0) { p.el.style.opacity = 0; p.el.style.pointerEvents = 'none'; p.shown = 0; } continue; }
      placed.push(r); visList.push(p);
      const tx = big ? x - p.w / 2 : x - 5, ty = y - 5;
      p.el.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
      const fade = Math.min(C.smooth(p.lmin - 0.05, p.lmin + 0.25, L), 1 - C.smooth(p.lmax - 0.3, p.lmax, L));
      const op = p.isFocus ? 1 : Math.max(0.0, fade) * (p.o.layer && p.o.layer !== 'any' ? Math.min(1, (S.layerOps[p.o.layer] || 0) * 1.5) : 1);
      p.el.style.opacity = op.toFixed(2); p.el.style.pointerEvents = op > 0.2 ? 'auto' : 'none'; p.shown = 1;
      p.el.classList.toggle('focus', p.isFocus);
    }
    // HUD (throttled)
    hudT += dt; if (hudT > 0.1) { hudT = 0; updateHud(S); }
    // stage captions
    const si = stageIndex(L);
    // the two closest stages describe whatever body is in focus (not always Earth)
    const fb = S.focus.kind === 'site' ? S.focus.body : S.focus;
    const local = fb.level === 0 && fb.id !== 'earth' && fb.id !== 'moon' && (fb.kind === 'planet' || fb.kind === 'dwarf' || fb.kind === 'moon');
    const stName = (i) => (local && i <= 1) ? (i === 0 ? fb.name : fb.name + ' system') : C.stages[i].name;
    if (fb.id !== ladderFocus) {
      ladderFocus = fb.id;
      ladderBtns[0].innerHTML = `${stName(0)}<em>${local ? 'Close approach' : C.stages[0].sub}</em>`;
      ladderBtns[1].innerHTML = `${stName(1)}<em>${local ? 'Moons & orbit' : C.stages[1].sub}</em>`;
      $('sbRegion').textContent = stName(si);
    }
    if (si !== lastStage) {
      if (lastStage >= 0 && S.booted && (!S.flight || (!S.flight.arc && S.flight.dur > 3 && S.flight.obj !== C.byId.earth))) { const nm = stName(si); UI.caption(si > lastStage ? 'ENTERING' : 'RETURNING TO', nm.toUpperCase(), STAGE_SUB[nm] || (fb.type || ''), 2600, true); }
      lastStage = si; ladderBtns.forEach((b, i) => b.classList.toggle('on', i === si)); $('sbRegion').textContent = stName(si);
    }
    // ladder cursor (interpolated)
    const st = C.stages; let fi = 0;
    if (L <= st[0].L) fi = 0; else if (L >= st[st.length - 1].L) fi = st.length - 1; else { for (let k = 0; k < st.length - 1; k++) { if (L >= st[k].L && L < st[k + 1].L) { fi = k + (L - st[k].L) / (st[k + 1].L - st[k].L); break; } } }
    if (ladderBtns.length) { const b0 = ladderBtns[0], b1 = ladderBtns[1]; const step = b0.offsetTop - b1.offsetTop; const base = $('ladder').offsetHeight - b0.offsetTop - b0.offsetHeight / 2; ladderCursor.style.bottom = (base + fi * step - 3.5) + 'px'; }
  };

  UI.pick = function (x, y) {
    let best = null, bd = Infinity;
    for (const p of visList) {
      if (p.o.tick || parseFloat(p.el.style.opacity) < 0.2) continue;
      const d = Math.hypot(p.x - x, p.y - y), r = Math.max(p.rpx || 0, p.o.kind === 'site' ? 12 : 22);
      if (d < r && p.depth < bd) { best = p; bd = p.depth; }
    }
    return best ? (best.o.ref || best.o) : null;
  };

  /* ---------- telemetry ---------- */
  let lastFocusId = null;
  function updateHud(S) {
    const f = S.flight ? S.flight.obj : S.focus;
    const ep = C.byId.earth.pos;
    if (f.id !== lastFocusId) {
      lastFocusId = f.id;
      $('tlName').textContent = f.name; $('tlType').textContent = f.type || '';
      let h = 0; for (const ch of f.id) h = (h * 31 + ch.charCodeAt(0)) % 9973; $('tlId').textContent = 'TRK-' + String(h).padStart(4, '0');
      $('tlKind').textContent = (KIND[f.kind] || '—'); $('tlSys').textContent = f.system || '—';
      const ds = (f.stats || []).find(([k]) => /diameter|dimensions|size/i.test(k));
      $('tlDiam').textContent = ds ? ds[1].replace(/\s*\(.*\)/, '') : C.fmtDist(f.radius * 2);
      $('tlObj').textContent = f.name.length > 18 ? f.name.slice(0, 17) + '…' : f.name;
    }
    const fp = f.pos, dE = Math.hypot(fp[0] - ep[0], fp[1] - ep[1], fp[2] - ep[2]);
    const isEarth = f.id === 'earth' || (f.kind === 'site' && f.body.id === 'earth');
    const centred = f.id === 'universe' || f.id === 'cosmicweb';
    $('tlDist').textContent = isEarth ? '0 · home world' : centred ? 'Centred on us' : C.fmtDist(dE) + ' from Earth';
    $('tlLy').textContent = isEarth ? '—' : centred ? '46.5 billion ly (radius)' :(dE / C.LY > 0.01 ? C.nf(dE / C.LY, dE / C.LY < 100 ? 2 : 0) + ' ly' : C.fmtLight(dE));
    if (isEarth || (f.kind === 'site')) {
      const body = f.kind === 'site' ? f.body : f;
      const q = C.bodyQuat(body).invert(); const v = S.dir.clone().applyQuaternion(q);
      const lat = Math.asin(C.clamp(v.y, -1, 1)) / C.D2R, lon = Math.atan2(-v.z, v.x) / C.D2R;
      $('tlCoord').textContent = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
    } else if (centred) {
      $('tlCoord').textContent = 'All directions';
    } else {
      const rd = C.threeToRaDec(fp[0] - ep[0], fp[1] - ep[1], fp[2] - ep[2]);
      $('tlCoord').textContent = `RA ${C.fmtRA(rd.ra)} · ${C.fmtDec(rd.dec)}`;
    }
    const solid = { planet: 1, moon: 1, dwarf: 1, star: 1 }[S.focus.kind];
    $('tlCam').textContent = solid ? 'Alt ' + C.fmtDist(Math.max(0, S.D - S.focus.radius)) : 'Range ' + C.fmtDist(S.D);
    // scale bar
    const mpp = (2 * S.D * Math.tan(25 * C.D2R)) / C.H; const ns = C.niceScale(150 * mpp);
    $('sbLine').style.width = Math.max(20, ns.meters / mpp).toFixed(0) + 'px'; $('sbText').textContent = C.nf(ns.value) + ' ' + ns.unit; $('sbExp').textContent = S.L.toFixed(2);
    // clock
    const dt = new Date(S.simMs); const iso = isNaN(dt) ? '—' : dt.toISOString();
    $('simDate').textContent = iso.slice(0, 10); $('simTime').textContent = iso.slice(11, 19);
    navActive(S.L);
    // spark of scale history
    sparkHist.push(S.L); if (sparkHist.length > 120) sparkHist.shift();
    const cv = $('spark'), x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height);
    x.strokeStyle = 'rgba(150,195,255,0.12)'; x.beginPath(); for (let i = 0; i <= 4; i++) { x.moveTo(0, i * 8.5 + 0.5); x.lineTo(cv.width, i * 8.5 + 0.5); } x.stroke();
    x.strokeStyle = '#8ae8ff'; x.lineWidth = 1.2; x.beginPath();
    sparkHist.forEach((v, i) => { const px = (i / 119) * cv.width, py = cv.height - 2 - ((v - 6) / 22) * (cv.height - 4); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
    x.fillStyle = 'rgba(190,210,255,0.5)'; x.font = '9px JetBrains Mono, monospace'; x.fillText('LOG SCALE · 10⁶ → 10²⁸ m', 4, 10);
  }
})(window.COSMOS);
