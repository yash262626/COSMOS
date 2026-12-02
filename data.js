/* COSMOS — scientific catalog. Rounded reference values, not individually checked against a source. */
(function (C) {
  'use strict';
  const LY = C.LY, KM = 1000;
  C.catalog = []; C.byId = {};
  function add(o) { o.tags = o.tags || []; C.catalog.push(o); C.byId[o.id] = o; return o; }
  C.addObject = add;

  /* level: 0 solar · 1 galactic · 2 local group · 3 cosmic.  layer: solar|neigh|galaxy|local|cosmic */
  // Maps: Solar System Scope, CC BY 4.0 (see textures/CREDITS.txt). Pluto is not in that set.
  // A page opened straight from disk may not read local images, so it uses the online copy.
  const T = location.protocol === 'file:' ? 'https://yash262626.github.io/COSMOS/textures/2k_' : 'textures/2k_';
  C.TEX_URLS = {
    earthDay: T + 'earth_daymap.jpg', earthNight: T + 'earth_nightmap.jpg', earthClouds: T + 'earth_clouds.jpg', earthSpec: T + 'earth_specular_map.jpg',
    moon: T + 'moon.jpg', mercury: T + 'mercury.jpg', venus: T + 'venus_atmosphere.jpg', mars: T + 'mars.jpg', jupiter: T + 'jupiter.jpg',
    saturn: T + 'saturn.jpg', saturnRing: T + 'saturn_ring_alpha.png', uranus: T + 'uranus.jpg', neptune: T + 'neptune.jpg',
    pluto: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/plutomap1k.jpg'
  };
  if (window.COSMOS_MAPS) Object.keys(C.TEX_URLS).forEach((k) => { const f = C.TEX_URLS[k].split('/').pop(); if (window.COSMOS_MAPS[f]) C.TEX_URLS[k] = window.COSMOS_MAPS[f]; });
  /* ================= SUN & PLANETS ================= */
  add({ id: 'sun', name: 'Sun', kind: 'star', layer: 'solar', level: 0, radius: 695700 * KM, type: 'G2V yellow dwarf star', system: 'Solar System',
    wiki: 'Sun', tags: ['star', 'sol'], pole: [286.13, 63.87], rot: 25.38,
    stats: [['Diameter', '1,392,700 km (109 × Earth)'], ['Mass', '1.989 × 10³⁰ kg (333,000 × Earth)'], ['Surface gravity', '274 m/s² (28 g)'], ['Surface temp.', '≈ 5,500 °C'], ['Core temp.', '≈ 15 million °C'], ['Age', '≈ 4.6 billion years'], ['Rotation', '25.4 d (equator) – 35 d (poles)'], ['Galactic orbit', '≈ 230 million years'], ['Composition', 'H 73% · He 25% · metals 2%']],
    facts: ['Contains 99.86% of all the mass in the Solar System.', 'Light leaving the surface takes about 8 min 20 s to reach Earth — but energy made in the core takes 10,000–170,000 years to reach the surface.', 'Every second it fuses ~600 million tonnes of hydrogen into helium.'] });

  const P = (o) => add(Object.assign({ kind: 'planet', layer: 'solar', level: 0, system: 'Solar System', parent: 'sun' }, o));
  P({ id: 'mercury', name: 'Mercury', radius: 2439.7 * KM, type: 'Terrestrial planet', wiki: 'Mercury_(planet)', tex: 'mercury', color: '#b7aea4',
    el: { a: 0.38709927, e: 0.20563593, i: 7.00497902, L: 252.2503235, Lr: 149472.67411175, w: 77.45779628, O: 48.33076593 }, pole: [281.01, 61.45], rot: 58.646,
    stats: [['Diameter', '4,879 km'], ['Mass', '3.30 × 10²³ kg (0.055 Earth)'], ['Gravity', '3.7 m/s²'], ['Temperature', '−173 °C to 427 °C'], ['Distance from Sun', '57.9 million km (0.39 AU)'], ['Orbital period', '88 days'], ['Rotation period', '58.6 days'], ['Atmosphere', 'Exosphere: O₂, Na, H₂, He, K'], ['Moons', '0']],
    facts: ['A solar day on Mercury (sunrise to sunrise) lasts 176 Earth days — two of its years.', 'Despite being closest to the Sun, it is not the hottest planet — Venus is.', 'MESSENGER found water ice in permanently shadowed polar craters.'] });
  P({ id: 'venus', name: 'Venus', radius: 6051.8 * KM, type: 'Terrestrial planet', wiki: 'Venus', tex: 'venus', color: '#e8cf9a', atmo: [1.0, 0.85, 0.55], atmoK: 0.9,
    el: { a: 0.72333566, e: 0.00677672, i: 3.39467605, L: 181.9790995, Lr: 58517.81538729, w: 131.60246718, O: 76.67984255 }, pole: [272.76, 67.16], rot: -243.025,
    stats: [['Diameter', '12,104 km'], ['Mass', '4.87 × 10²⁴ kg (0.815 Earth)'], ['Gravity', '8.9 m/s²'], ['Temperature', '464 °C (mean surface)'], ['Distance from Sun', '108.2 million km (0.72 AU)'], ['Orbital period', '224.7 days'], ['Rotation period', '243 days (retrograde)'], ['Atmosphere', 'CO₂ 96.5% · N₂ 3.5% · H₂SO₄ clouds'], ['Moons', '0']],
    facts: ['Surface pressure is 92 times Earth’s — like being 900 m under the ocean.', 'It spins backwards: the Sun rises in the west.', 'Its day is longer than its year.'] });
  P({ id: 'earth', name: 'Earth', radius: 6371 * KM, type: 'Terrestrial planet', wiki: 'Earth', tex: 'earthDay', color: '#6fb6ff', map: true,
    el: { a: 1.00000261, e: 0.01671123, i: -0.00001531, L: 100.46457166, Lr: 35999.37244981, w: 102.93768193, O: 0 }, pole: [0, 90], rot: 0.99727,
    stats: [['Diameter', '12,742 km (mean)'], ['Mass', '5.97 × 10²⁴ kg'], ['Gravity', '9.81 m/s²'], ['Temperature', '15 °C mean (−89 to 57 °C)'], ['Distance from Sun', '149.6 million km (1 AU)'], ['Orbital period', '365.26 days'], ['Rotation period', '23 h 56 m 4 s'], ['Atmosphere', 'N₂ 78% · O₂ 21% · Ar 0.9% · CO₂ 0.04%'], ['Moons', '1']],
    facts: ['The only world known to host life — and liquid water on its surface.', 'About 71% of the surface is ocean.', 'Earth is the densest planet in the Solar System (5.51 g/cm³).', 'Day/night shading here follows the simulation clock, which starts at the real current UTC time.'] });
  P({ id: 'mars', name: 'Mars', radius: 3389.5 * KM, type: 'Terrestrial planet', wiki: 'Mars', tex: 'mars', color: '#ff7a4d', atmo: [1.0, 0.6, 0.4], atmoK: 0.35,
    el: { a: 1.52371034, e: 0.0933941, i: 1.84969142, L: -4.55343205, Lr: 19140.30268499, w: -23.94362959, O: 49.55953891 }, pole: [317.68, 52.89], rot: 1.02596,
    stats: [['Diameter', '6,792 km'], ['Mass', '6.42 × 10²³ kg (0.107 Earth)'], ['Gravity', '3.71 m/s²'], ['Temperature', '−65 °C mean (−153 to 20 °C)'], ['Distance from Sun', '227.9 million km (1.52 AU)'], ['Orbital period', '687 days'], ['Rotation period', '24 h 37 m'], ['Atmosphere', 'CO₂ 95% · N₂ 2.8% · Ar 2%'], ['Moons', '2 (Phobos, Deimos)']],
    facts: ['Home to Olympus Mons, the tallest volcano in the Solar System (~22 km).', 'Valles Marineris would stretch across the continental United States.', 'Its red colour comes from iron oxide — rust — in the dust.'] });
  P({ id: 'jupiter', name: 'Jupiter', radius: 69911 * KM, type: 'Gas giant', wiki: 'Jupiter', tex: 'jupiter', color: '#e0b98a', atmo: [1.0, 0.85, 0.7], atmoK: 0.3,
    el: { a: 5.202887, e: 0.04838624, i: 1.30439695, L: 34.39644051, Lr: 3034.74612775, w: 14.72847983, O: 100.47390909 }, pole: [268.06, 64.5], rot: 0.41354,
    stats: [['Diameter', '142,984 km (equatorial)'], ['Mass', '1.898 × 10²⁷ kg (318 Earth)'], ['Gravity', '24.8 m/s²'], ['Temperature', '−110 °C (cloud tops)'], ['Distance from Sun', '778.5 million km (5.2 AU)'], ['Orbital period', '11.86 years'], ['Rotation period', '9 h 56 m'], ['Atmosphere', 'H₂ 90% · He 10% · CH₄, NH₃'], ['Moons', '95 officially recognised']],
    facts: ['More than twice as massive as all other planets combined.', 'The Great Red Spot is a storm larger than Earth, observed for over 150 years.', 'Galileo’s 1610 discovery of its four large moons overturned the Earth-centred cosmos.'] });
  P({ id: 'saturn', name: 'Saturn', radius: 58232 * KM, type: 'Gas giant', wiki: 'Saturn', tex: 'saturn', color: '#f0d9a0', atmo: [1.0, 0.9, 0.7], atmoK: 0.25,
    el: { a: 9.53667594, e: 0.05386179, i: 2.48599187, L: 49.95424423, Lr: 1222.49362201, w: 92.59887831, O: 113.66242448 }, pole: [40.59, 83.54], rot: 0.44401,
    ring: { inner: 74500 * KM, outer: 140300 * KM },
    stats: [['Diameter', '120,536 km (equatorial)'], ['Mass', '5.68 × 10²⁶ kg (95 Earth)'], ['Gravity', '10.4 m/s²'], ['Temperature', '−140 °C (cloud tops)'], ['Distance from Sun', '1.43 billion km (9.5 AU)'], ['Orbital period', '29.45 years'], ['Rotation period', '10 h 34 m'], ['Atmosphere', 'H₂ 96% · He 3%'], ['Moons', '274 confirmed (2025)']],
    facts: ['Its main rings span ~280,000 km but are typically only ~10 m thick.', 'Saturn is less dense than water.', 'Enceladus sprays water-ice plumes from a subsurface ocean.'] });
  P({ id: 'uranus', name: 'Uranus', radius: 25362 * KM, type: 'Ice giant', wiki: 'Uranus', tex: 'uranus', color: '#a6e4ec', atmo: [0.6, 0.9, 1.0], atmoK: 0.5,
    el: { a: 19.18916464, e: 0.04725744, i: 0.77263783, L: 313.23810451, Lr: 428.48202785, w: 170.9542763, O: 74.01692503 }, pole: [257.31, -15.18], rot: -0.71833,
    ring: { inner: 41800 * KM, outer: 51200 * KM, faint: true },
    stats: [['Diameter', '51,118 km'], ['Mass', '8.68 × 10²⁵ kg (14.5 Earth)'], ['Gravity', '8.87 m/s²'], ['Temperature', '−195 °C'], ['Distance from Sun', '2.87 billion km (19.2 AU)'], ['Orbital period', '84 years'], ['Rotation period', '17 h 14 m (retrograde)'], ['Atmosphere', 'H₂ 83% · He 15% · CH₄ 2.3%'], ['Moons', '28']],
    facts: ['Tilted 98° — it rolls around the Sun on its side.', 'Each pole gets about 42 years of continuous sunlight, then 42 of darkness.', 'Discovered by William Herschel in 1781 — the first planet found with a telescope.'] });
  P({ id: 'neptune', name: 'Neptune', radius: 24622 * KM, type: 'Ice giant', wiki: 'Neptune', tex: 'neptune', color: '#4f7bff', atmo: [0.35, 0.55, 1.0], atmoK: 0.6,
    el: { a: 30.06992276, e: 0.00859048, i: 1.77004347, L: -55.12002969, Lr: 218.45945325, w: 44.96476227, O: 131.78422574 }, pole: [299.36, 43.46], rot: 0.67125,
    stats: [['Diameter', '49,528 km'], ['Mass', '1.02 × 10²⁶ kg (17.1 Earth)'], ['Gravity', '11.15 m/s²'], ['Temperature', '−200 °C'], ['Distance from Sun', '4.5 billion km (30.1 AU)'], ['Orbital period', '164.8 years'], ['Rotation period', '16 h 6 m'], ['Atmosphere', 'H₂ 80% · He 19% · CH₄ 1.5%'], ['Moons', '16']],
    facts: ['Fastest winds in the Solar System — over 2,000 km/h.', 'Found in 1846 by mathematics (Le Verrier) before it was seen.', 'It completed its first full orbit since discovery only in 2011.'] });

  /* dwarf planets */
  P({ id: 'pluto', name: 'Pluto', kind: 'dwarf', radius: 1188.3 * KM, type: 'Dwarf planet (Kuiper Belt)', wiki: 'Pluto', tex: 'pluto', color: '#e3c9a8',
    el: { a: 39.48211675, e: 0.2488273, i: 17.14001206, L: 238.92903833, Lr: 145.20780515, w: 224.06891629, O: 110.30393684 }, pole: [132.99, -6.16], rot: -6.387,
    stats: [['Diameter', '2,377 km'], ['Mass', '1.30 × 10²² kg (0.002 Earth)'], ['Gravity', '0.62 m/s²'], ['Temperature', '≈ −230 °C'], ['Distance from Sun', '5.9 billion km (39.5 AU avg)'], ['Orbital period', '248 years'], ['Rotation period', '6.39 days (retrograde)'], ['Atmosphere', 'Thin N₂, CH₄, CO'], ['Moons', '5 (Charon, Nix, Hydra, Kerberos, Styx)']],
    facts: ['Reclassified as a dwarf planet by the IAU in 2006.', 'New Horizons’ 2015 flyby revealed a heart-shaped nitrogen-ice plain, Sputnik Planitia.', 'Pluto and Charon are tidally locked to each other.'] });
  P({ id: 'ceres', name: 'Ceres', kind: 'dwarf', radius: 469.7 * KM, type: 'Dwarf planet (asteroid belt)', wiki: 'Ceres_(dwarf_planet)', color: '#b9b2a8', approx: true,
    el: { a: 2.7675, e: 0.0785, i: 10.59, L: 153.9, Lr: 7820.0, w: 153.9, O: 80.3 }, pole: [291, 66], rot: 0.378,
    stats: [['Diameter', '939 km'], ['Mass', '9.38 × 10²⁰ kg'], ['Gravity', '0.28 m/s²'], ['Temperature', '≈ −105 °C'], ['Distance from Sun', '2.77 AU'], ['Orbital period', '4.6 years'], ['Rotation period', '9 h 4 m'], ['Moons', '0']],
    facts: ['Largest object in the asteroid belt — about a third of its total mass.', 'Dawn found bright salt deposits in Occator crater.', 'First asteroid discovered (Piazzi, 1801).'] });
  P({ id: 'eris', name: 'Eris', kind: 'dwarf', radius: 1163 * KM, type: 'Dwarf planet (scattered disc)', wiki: 'Eris_(dwarf_planet)', color: '#e8e8ea', approx: true,
    el: { a: 67.86, e: 0.4407, i: 44.04, L: 207.0, Lr: 64.4, w: 187.6, O: 35.95 }, pole: [0, 90], rot: 15.79,
    stats: [['Diameter', '2,326 km'], ['Mass', '1.66 × 10²² kg (27% more than Pluto)'], ['Distance from Sun', '38–98 AU'], ['Orbital period', '559 years'], ['Moons', '1 (Dysnomia)']],
    facts: ['Its 2005 discovery triggered the IAU’s 2006 definition of “planet”.', 'Currently near aphelion — about 96 AU from the Sun.'] });
  P({ id: 'haumea', name: 'Haumea', kind: 'dwarf', radius: 816 * KM, type: 'Dwarf planet (Kuiper Belt)', wiki: 'Haumea', color: '#e6e1dc', approx: true,
    el: { a: 43.1, e: 0.195, i: 28.2, L: 220.0, Lr: 126.8, w: 360.0, O: 122.2 }, pole: [0, 90], rot: 0.163,
    stats: [['Dimensions', '≈ 2,100 × 1,680 × 1,074 km'], ['Distance from Sun', '43 AU (avg)'], ['Orbital period', '284 years'], ['Rotation period', '3.9 hours'], ['Moons', '2 + a ring']],
    facts: ['Spins so fast it is stretched into an elongated egg shape.', 'The first Kuiper Belt object found to have a ring (2017).'] });
  P({ id: 'makemake', name: 'Makemake', kind: 'dwarf', radius: 715 * KM, type: 'Dwarf planet (Kuiper Belt)', wiki: 'Makemake', color: '#e0b8a0', approx: true,
    el: { a: 45.43, e: 0.161, i: 29.0, L: 175.0, Lr: 117.5, w: 18.0, O: 79.4 }, pole: [0, 90], rot: 0.95,
    stats: [['Diameter', '≈ 1,430 km'], ['Distance from Sun', '45.8 AU (avg)'], ['Orbital period', '306 years'], ['Moons', '1 (MK2)']],
    facts: ['Discovered shortly after Easter 2005, named after the Rapa Nui creator god.'] });

  /* ================= MOONS ================= */
  add({ id: 'moon', name: 'Moon', kind: 'moon', layer: 'solar', level: 0, parent: 'earth', radius: 1737.4 * KM, type: 'Natural satellite', system: 'Earth–Moon system', wiki: 'Moon', tex: 'moon', color: '#d8d8d8', map: true,
    stats: [['Diameter', '3,474.8 km'], ['Mass', '7.35 × 10²² kg (1.2% Earth)'], ['Gravity', '1.62 m/s² (0.165 g)'], ['Distance from Earth', '384,400 km (mean)'], ['Orbital period', '27.32 days (sidereal)'], ['Synodic month', '29.53 days'], ['Surface temp.', '−173 °C (night) to 127 °C (day)'], ['Atmosphere', 'Essentially none (exosphere)'], ['Age', '≈ 4.5 billion years']],
    facts: ['Likely formed from debris after a Mars-sized body (Theia) struck the early Earth.', 'Tidally locked — the same hemisphere always faces Earth.', 'It is drifting away from Earth at ~3.8 cm per year (measured by Apollo laser reflectors).', '12 humans walked on it between 1969 and 1972.', 'Craters are preserved for billions of years because there is no weather or plate tectonics.'] });
  const M = (o) => add(Object.assign({ kind: 'moon', layer: 'solar', level: 0, type: 'Natural satellite' }, o));
  M({ id: 'phobos', name: 'Phobos', parent: 'mars', radius: 11.27 * KM, orbitR: 9376 * KM, period: 0.31891, system: 'Mars system', wiki: 'Phobos_(moon)', color: '#9d8c7c', stats: [['Mean diameter', '22.5 km'], ['Orbit radius', '9,376 km'], ['Orbital period', '7 h 39 m']], facts: ['Spirals ~1.8 m closer to Mars each century; it will break up or crash in ~50 million years.'] });
  M({ id: 'deimos', name: 'Deimos', parent: 'mars', radius: 6.2 * KM, orbitR: 23463 * KM, period: 1.263, system: 'Mars system', wiki: 'Deimos_(moon)', color: '#a89886', stats: [['Mean diameter', '12.4 km'], ['Orbit radius', '23,463 km'], ['Orbital period', '30.3 h']], facts: ['Possibly a captured asteroid — or debris from an ancient impact on Mars.'] });
  M({ id: 'io', name: 'Io', parent: 'jupiter', radius: 1821.6 * KM, orbitR: 421700 * KM, period: 1.769, system: 'Jovian system', wiki: 'Io_(moon)', color: '#f1d769', stats: [['Diameter', '3,643 km'], ['Orbit radius', '421,700 km'], ['Orbital period', '1.77 days']], facts: ['The most volcanically active body known — over 400 active volcanoes.'] });
  M({ id: 'europa', name: 'Europa', parent: 'jupiter', radius: 1560.8 * KM, orbitR: 671034 * KM, period: 3.551, system: 'Jovian system', wiki: 'Europa_(moon)', color: '#d9cbb3', stats: [['Diameter', '3,122 km'], ['Orbit radius', '671,034 km'], ['Orbital period', '3.55 days']], facts: ['Its ice shell hides a global salty ocean with more water than all of Earth’s oceans. NASA’s Europa Clipper is en route.'] });
  M({ id: 'ganymede', name: 'Ganymede', parent: 'jupiter', radius: 2634.1 * KM, orbitR: 1070412 * KM, period: 7.155, system: 'Jovian system', wiki: 'Ganymede_(moon)', color: '#a9a094', stats: [['Diameter', '5,268 km'], ['Orbit radius', '1,070,412 km'], ['Orbital period', '7.15 days']], facts: ['Largest moon in the Solar System — bigger than Mercury — and the only moon with its own magnetic field.'] });
  M({ id: 'callisto', name: 'Callisto', parent: 'jupiter', radius: 2410.3 * KM, orbitR: 1882709 * KM, period: 16.689, system: 'Jovian system', wiki: 'Callisto_(moon)', color: '#7d7468', stats: [['Diameter', '4,821 km'], ['Orbit radius', '1,882,709 km'], ['Orbital period', '16.7 days']], facts: ['One of the most heavily cratered surfaces in the Solar System.'] });
  M({ id: 'titan', name: 'Titan', parent: 'saturn', radius: 2574.7 * KM, orbitR: 1221870 * KM, period: 15.945, system: 'Saturnian system', wiki: 'Titan_(moon)', color: '#e3a857', stats: [['Diameter', '5,150 km'], ['Orbit radius', '1,221,870 km'], ['Orbital period', '15.9 days'], ['Atmosphere', 'N₂ 95% · CH₄ 5% (1.45 bar)']], facts: ['The only moon with a thick atmosphere, and lakes of liquid methane. Huygens landed there in 2005; NASA’s Dragonfly launches in 2028.'] });
  M({ id: 'enceladus', name: 'Enceladus', parent: 'saturn', radius: 252.1 * KM, orbitR: 238020 * KM, period: 1.37, system: 'Saturnian system', wiki: 'Enceladus', color: '#f4f8ff', stats: [['Diameter', '504 km'], ['Orbit radius', '238,020 km'], ['Orbital period', '1.37 days']], facts: ['Geysers at its south pole feed Saturn’s E ring.'] });
  M({ id: 'rhea', name: 'Rhea', parent: 'saturn', radius: 763.8 * KM, orbitR: 527108 * KM, period: 4.518, system: 'Saturnian system', wiki: 'Rhea_(moon)', color: '#cfcac4', stats: [['Diameter', '1,528 km'], ['Orbit radius', '527,108 km'], ['Orbital period', '4.52 days']], facts: ['Saturn’s second-largest moon.'] });
  M({ id: 'titania', name: 'Titania', parent: 'uranus', radius: 788.4 * KM, orbitR: 435910 * KM, period: 8.706, system: 'Uranian system', wiki: 'Titania_(moon)', color: '#c4b8ad', stats: [['Diameter', '1,577 km'], ['Orbit radius', '435,910 km'], ['Orbital period', '8.71 days']], facts: ['Largest moon of Uranus, named after the queen of the fairies in A Midsummer Night’s Dream.'] });
  M({ id: 'miranda', name: 'Miranda', parent: 'uranus', radius: 235.8 * KM, orbitR: 129390 * KM, period: 1.413, system: 'Uranian system', wiki: 'Miranda_(moon)', color: '#bdb6b0', stats: [['Diameter', '472 km'], ['Orbit radius', '129,390 km'], ['Orbital period', '1.41 days']], facts: ['Verona Rupes may be the tallest cliff in the Solar System (~20 km).'] });
  M({ id: 'triton', name: 'Triton', parent: 'neptune', radius: 1353.4 * KM, orbitR: 354759 * KM, period: -5.877, system: 'Neptunian system', wiki: 'Triton_(moon)', color: '#d9c8c2', stats: [['Diameter', '2,707 km'], ['Orbit radius', '354,759 km'], ['Orbital period', '5.88 days (retrograde)']], facts: ['Orbits backwards — likely a captured Kuiper Belt object. Voyager 2 saw nitrogen geysers in 1989.'] });
  M({ id: 'charon', name: 'Charon', parent: 'pluto', radius: 606 * KM, orbitR: 19591 * KM, period: 6.387, system: 'Pluto system', wiki: 'Charon_(moon)', color: '#a9a39c', stats: [['Diameter', '1,212 km'], ['Orbit radius', '19,591 km'], ['Orbital period', '6.39 days']], facts: ['Half Pluto’s diameter; the two orbit a point in empty space between them.'] });

  /* belts, heliosphere, spacecraft */
  add({ id: 'asteroids', name: 'Asteroid Belt', kind: 'belt', layer: 'solar', level: 0, radius: 3.3 * C.AU, viewL: 12.05, fixed: [0, 0, 0], type: 'Circumstellar disc of rocky bodies', system: 'Solar System', wiki: 'Asteroid_belt', labelAt: [2.7, 0],
    stats: [['Location', '2.2 – 3.2 AU'], ['Known objects', '> 1.3 million asteroids'], ['Total mass', '≈ 3% of the Moon'], ['Largest member', 'Ceres (939 km)']], facts: ['Despite sci-fi depictions, the average distance between asteroids is ~1 million km.', 'Gaps (Kirkwood gaps) are cleared by orbital resonances with Jupiter.'] });
  add({ id: 'kuiper', name: 'Kuiper Belt', kind: 'belt', layer: 'solar', level: 0, radius: 50 * C.AU, viewL: 13.35, fixed: [0, 0, 0], type: 'Trans-Neptunian icy disc', system: 'Solar System', wiki: 'Kuiper_belt', labelAt: [44, 2],
    stats: [['Location', '30 – 50 AU'], ['Objects > 100 km', '≈ 100,000 (estimated)'], ['Notable members', 'Pluto, Haumea, Makemake, Arrokoth']], facts: ['Source of short-period comets.', 'New Horizons flew past Arrokoth in 2019 — the most distant object ever explored.'] });
  add({ id: 'heliopause', name: 'Heliopause', kind: 'region', layer: 'solar', level: 0, radius: 120 * C.AU, viewL: 13.9, fixed: [0, 0, 0], type: 'Boundary of the heliosphere', system: 'Solar System', wiki: 'Heliosphere', labelAt: [-120, 25],
    stats: [['Distance', '≈ 120 AU (nose)'], ['Crossed by', 'Voyager 1 (2012), Voyager 2 (2018)']], facts: ['Where the solar wind is stopped by the interstellar medium — the edge of the Sun’s bubble.'] });
  add({ id: 'voyager1', name: 'Voyager 1', kind: 'craft', layer: 'solar', level: 0, radius: 2e3, viewL: 12.6, radec: [C.hms(17, 13), 12.0, 171 * C.AU], type: 'Spacecraft (launched 1977)', system: 'Interstellar space', wiki: 'Voyager_1',
    stats: [['Distance (late 2026)', '≈ 171 AU (approx.)'], ['Speed', '≈ 17 km/s relative to the Sun'], ['Launched', '5 Sep 1977']], facts: ['The most distant human-made object.', 'Took the “Pale Blue Dot” photograph of Earth in 1990 from 6 billion km.', 'Entered interstellar space on 25 Aug 2012.'] });
  add({ id: 'voyager2', name: 'Voyager 2', kind: 'craft', layer: 'solar', level: 0, radius: 2e3, viewL: 12.6, radec: [C.hms(20, 10), -59.5, 144 * C.AU], type: 'Spacecraft (launched 1977)', system: 'Interstellar space', wiki: 'Voyager_2',
    stats: [['Distance (late 2026)', '≈ 144 AU (approx.)'], ['Launched', '20 Aug 1977']], facts: ['The only spacecraft to visit Uranus (1986) and Neptune (1989).'] });

  /* ================= EARTH & MOON SURFACE LOCATIONS ================= */
  C.sites = {
    earth: [
      ['everest', 'Mount Everest', 27.988, 86.925, 'Highest point on Earth: 8,849 m above sea level.'],
      ['mariana', 'Challenger Deep', 11.35, 142.2, 'Deepest known point in the ocean: ~10,935 m, in the Mariana Trench.'],
      ['amazon', 'Amazon Rainforest', -3.47, -62.2, 'Largest tropical rainforest — ~5.5 million km², home to ~10% of known species.'],
      ['sahara', 'Sahara Desert', 23.4, 13.0, 'Largest hot desert: ~9.2 million km². It was green as recently as 6,000 years ago.'],
      ['reef', 'Great Barrier Reef', -18.29, 147.7, 'Largest living structure on Earth, visible from orbit; ~2,300 km long.'],
      ['ksc', 'Kennedy Space Center', 28.573, -80.649, 'Launch site of Apollo 11 (1969) and the Space Shuttle program.'],
      ['baikonur', 'Baikonur Cosmodrome', 45.965, 63.305, 'Sputnik 1 (1957) and Yuri Gagarin (1961) launched from here.'],
      ['chicxulub', 'Chicxulub Crater', 21.4, -89.5, '~180 km impact crater from the asteroid that ended the age of non-avian dinosaurs, 66 million years ago.'],
      ['giza', 'Great Pyramid of Giza', 29.979, 31.134, 'Built ~2560 BC; aligned to true north within 1/15th of a degree.'],
      ['atacama', 'Atacama / ALMA', -23.03, -67.75, 'One of the driest places on Earth and home to the ALMA radio observatory.'],
      ['maunakea', 'Mauna Kea Observatories', 19.82, -155.47, 'Summit observatories at 4,207 m — among the best sky conditions on Earth.'],
      ['cern', 'CERN', 46.23, 6.05, 'The 27 km Large Hadron Collider, where the Higgs boson was found in 2012.'],
      ['baikal', 'Lake Baikal', 53.5, 108.0, 'Deepest (1,642 m) and oldest (~25 Myr) lake; holds ~20% of Earth’s unfrozen fresh water.'],
      ['southpole', 'South Pole', -89.99, 0, 'Amundsen–Scott station; the IceCube neutrino observatory is buried in the ice here.'],
      ['tokyo', 'Tokyo', 35.68, 139.69, 'Largest metropolitan area on Earth (~37 million people).'],
      ['newyork', 'New York', 40.71, -74.0, 'One of the brightest clusters of city lights on Earth’s night side.'],
      ['london', 'London', 51.507, -0.128, 'Near the Prime Meridian at Greenwich — longitude 0°.'],
      ['sydney', 'Sydney', -33.87, 151.21, 'Largest city in Australia.'],
      ['grandcanyon', 'Grand Canyon', 36.1, -112.1, 'Up to 1.8 km deep, exposing ~2 billion years of geological history.']
    ],
    moon: [
      ['apollo11', 'Tranquility Base (Apollo 11)', 0.674, 23.473, 'First crewed landing, 20 July 1969 — Neil Armstrong & Buzz Aldrin.'],
      ['apollo17', 'Taurus–Littrow (Apollo 17)', 20.19, 30.77, 'Last crewed landing, December 1972.'],
      ['tycho', 'Tycho Crater', -43.31, -11.36, '85 km wide, ~108 million years young, with rays spanning 1,500 km.'],
      ['copernicus', 'Copernicus Crater', 9.62, -20.08, '93 km wide, ~800 million years old.'],
      ['imbrium', 'Mare Imbrium', 32.8, -15.6, 'A 1,145 km basin flooded by ancient lava — the Man in the Moon’s right eye.'],
      ['serenitatis', 'Mare Serenitatis', 28.0, 17.5, 'Sea of Serenity, ~674 km across.'],
      ['shackleton', 'Shackleton Crater', -89.9, 0, 'At the south pole; permanently shadowed interior may hold water ice. Target region for Artemis.'],
      ['change4', 'Chang’e 4 (far side)', -45.44, 177.6, 'First soft landing on the lunar far side, January 2019.']
    ]
  };

  /* ================= STELLAR NEIGHBOURHOOD (RA/Dec J2000) ================= */
  const S = (o) => add(Object.assign({ kind: 'star', layer: 'neigh', level: 1, system: 'Milky Way · Orion Arm' }, o));
  S({ id: 'proxima', name: 'Proxima Centauri', radec: [C.hms(14, 29, 43), C.dms(-62, 40, 46), 4.2465], radius: 107280 * KM, spec: 'M', type: 'M5.5Ve red dwarf', wiki: 'Proxima_Centauri',
    stats: [['Distance', '4.25 ly'], ['Diameter', '0.154 × Sun'], ['Mass', '0.122 × Sun'], ['Planets', 'Proxima b, d (b in the habitable zone)']], facts: ['The nearest star to the Sun.', 'Its light takes 4.25 years to reach us — at Voyager’s speed, the trip would take ~73,000 years.'] });
  S({ id: 'alphacen', name: 'Alpha Centauri A/B', radec: [C.hms(14, 39, 36.5), C.dms(-60, 50, 2), 4.37], radius: 851000 * KM, spec: 'G', type: 'G2V + K1V binary', wiki: 'Alpha_Centauri',
    stats: [['Distance', '4.37 ly'], ['Components', 'α Cen A (G2V), α Cen B (K1V)'], ['Orbit', '79.9 years']], facts: ['Third-brightest star in the night sky; A is very Sun-like.'] });
  S({ id: 'barnard', name: 'Barnard’s Star', radec: [C.hms(17, 57, 48.5), C.dms(4, 41, 36), 5.96], radius: 136000 * KM, spec: 'M', type: 'M4V red dwarf', wiki: 'Barnard%27s_Star', stats: [['Distance', '5.96 ly']], facts: ['Has the largest proper motion of any star — it crosses a Moon-width of sky every 180 years.'] });
  S({ id: 'wolf359', name: 'Wolf 359', radec: [C.hms(10, 56, 29), C.dms(7, 0, 53), 7.86], radius: 1e8, spec: 'M', type: 'M6V red dwarf', wiki: 'Wolf_359', stats: [['Distance', '7.86 ly']], facts: ['One of the faintest and lowest-mass stars known nearby.'] });
  S({ id: 'lalande', name: 'Lalande 21185', radec: [C.hms(11, 3, 20), C.dms(35, 58, 12), 8.31], radius: 2.7e8, spec: 'M', type: 'M2V red dwarf', wiki: 'Lalande_21185', stats: [['Distance', '8.31 ly']], facts: ['Brightest red dwarf in the northern sky (still invisible to the naked eye).'] });
  S({ id: 'sirius', name: 'Sirius', radec: [C.hms(6, 45, 8.9), C.dms(-16, 42, 58), 8.6], radius: 1.19e9, spec: 'A', type: 'A1V + DA2 white dwarf', wiki: 'Sirius',
    stats: [['Distance', '8.6 ly'], ['Mass', '2.06 × Sun (A)'], ['Luminosity', '25 × Sun']], facts: ['Brightest star in Earth’s night sky.', 'Its companion Sirius B is a white dwarf about the size of Earth.'] });
  S({ id: 'epseri', name: 'Epsilon Eridani', radec: [C.hms(3, 32, 55.8), C.dms(-9, 27, 30), 10.5], radius: 5.1e8, spec: 'K', type: 'K2V', wiki: 'Epsilon_Eridani', stats: [['Distance', '10.5 ly']], facts: ['A young star with debris discs, much like the early Solar System.'] });
  S({ id: '61cyg', name: '61 Cygni', radec: [C.hms(21, 6, 54), C.dms(38, 44, 58), 11.4], radius: 4.6e8, spec: 'K', type: 'K5V + K7V binary', wiki: '61_Cygni', stats: [['Distance', '11.4 ly']], facts: ['First star to have its distance measured by parallax — Friedrich Bessel, 1838.'] });
  S({ id: 'procyon', name: 'Procyon', radec: [C.hms(7, 39, 18), C.dms(5, 13, 30), 11.46], radius: 1.43e9, spec: 'F', type: 'F5IV–V + white dwarf', wiki: 'Procyon', stats: [['Distance', '11.46 ly']], facts: ['Eighth-brightest star in the night sky.'] });
  S({ id: 'tauceti', name: 'Tau Ceti', radec: [C.hms(1, 44, 4), C.dms(-15, 56, 15), 11.9], radius: 5.5e8, spec: 'G', type: 'G8V', wiki: 'Tau_Ceti', stats: [['Distance', '11.9 ly']], facts: ['Nearest single Sun-like star; a classic SETI target (Project Ozma, 1960).'] });
  S({ id: 'altair', name: 'Altair', radec: [C.hms(19, 50, 47), C.dms(8, 52, 6), 16.7], radius: 1.3e9, spec: 'A', type: 'A7V', wiki: 'Altair', stats: [['Distance', '16.7 ly']], facts: ['Spins so fast (~9 h) it is visibly flattened — imaged directly by interferometry.'] });
  S({ id: 'vega', name: 'Vega', radec: [C.hms(18, 36, 56), C.dms(38, 47, 1), 25.0], radius: 1.66e9, spec: 'A', type: 'A0V', wiki: 'Vega', stats: [['Distance', '25 ly']], facts: ['Was the pole star ~12,000 years ago and will be again around 13,700 AD.'] });
  S({ id: 'arcturus', name: 'Arcturus', radec: [C.hms(14, 15, 39.7), C.dms(19, 10, 57), 36.7], radius: 1.8e10, spec: 'K', type: 'K1.5III red giant', wiki: 'Arcturus', stats: [['Distance', '36.7 ly']], facts: ['Brightest star in the northern celestial hemisphere.'] });
  S({ id: 'trappist1', name: 'TRAPPIST-1', radec: [C.hms(23, 6, 29), C.dms(-5, 2, 29), 40.7], radius: 8.4e7, spec: 'M', type: 'M8V ultracool dwarf', wiki: 'TRAPPIST-1', stats: [['Distance', '40.7 ly'], ['Planets', '7 Earth-sized (3–4 in habitable zone)']], facts: ['Its seven rocky planets would all fit inside Mercury’s orbit. JWST is probing their atmospheres.'] });
  S({ id: 'polaris', name: 'Polaris', radec: [C.hms(2, 31, 49), C.dms(89, 15, 51), 433], radius: 2.6e10, spec: 'F', type: 'F7Ib supergiant (Cepheid)', wiki: 'Polaris', stats: [['Distance', '≈ 433 ly']], facts: ['The current North Star, within 0.7° of the celestial pole.'] });
  S({ id: 'betelgeuse', name: 'Betelgeuse', radec: [C.hms(5, 55, 10), C.dms(7, 24, 25), 548], radius: 5.3e11, spec: 'Mred', type: 'M1–2 Ia red supergiant', wiki: 'Betelgeuse', stats: [['Distance', '≈ 550 ly (uncertain)'], ['Radius', '≈ 760 × Sun']], facts: ['If placed at the Sun, it would extend past the orbit of Mars.', 'Will explode as a supernova within ~100,000 years.'] });
  S({ id: 'rigel', name: 'Rigel', radec: [C.hms(5, 14, 32), C.dms(-8, 12, 6), 860], radius: 5.5e10, spec: 'B', type: 'B8 Ia blue supergiant', wiki: 'Rigel', stats: [['Distance', '≈ 860 ly'], ['Luminosity', '≈ 120,000 × Sun']], facts: ['Orion’s brightest star most of the time.'] });
  add({ id: 'oort', name: 'Oort Cloud', kind: 'region', layer: 'neigh', level: 1, radius: 1.6 * LY, viewL: 16.25, fixed: [0, 0, 0], labelAt: [0.9, 30], type: 'Hypothesised icy shell (never directly observed)', system: 'Solar System', wiki: 'Oort_cloud',
    stats: [['Inner edge', '≈ 2,000 – 5,000 AU'], ['Outer edge', '≈ 100,000 AU (1.6 ly)'], ['Objects', 'Possibly trillions of icy bodies']], facts: ['The source of long-period comets.', 'Voyager 1 will not reach its inner edge for ~300 years.'] });

  /* ================= MILKY WAY OBJECTS (galaxy layer) ================= */
  const G = (o) => add(Object.assign({ layer: 'galaxy', level: 1, system: 'Milky Way' }, o));
  G({ id: 'sgra', name: 'Sagittarius A*', kind: 'blackhole', gal: [0, 0, 26670], radius: 1.27e10, viewL: 18.9, type: 'Supermassive black hole', wiki: 'Sagittarius_A*', tags: ['black hole', 'galactic center'],
    stats: [['Distance', '≈ 26,670 ly'], ['Mass', '≈ 4.3 million × Sun'], ['Event horizon', '≈ 25 million km across'], ['Imaged', 'Event Horizon Telescope, 2022']], facts: ['Stars orbiting it (like S2) proved its existence — Nobel Prize in Physics 2020 (Genzel & Ghez).', 'Located in the constellation Sagittarius, hidden behind thick dust in visible light.'] });
  G({ id: 'bulge', name: 'Galactic Center & Bar', kind: 'region', gal: [0, 0, 26670], radius: 1.3e4 * LY, viewL: 20.2, type: 'Central bulge and stellar bar', wiki: 'Galactic_Center', tags: ['galactic center', 'core'],
    stats: [['Distance', '≈ 26,670 ly'], ['Bar length', '≈ 27,000 ly'], ['Stars', 'Tens of billions, mostly old']], facts: ['The Milky Way is a barred spiral; the bar is tilted ~27° to our line of sight.', 'Star density near the centre is millions of times higher than around the Sun.'] });
  G({ id: 'orion_neb', name: 'Orion Nebula (M42)', kind: 'nebula', radec: [C.hms(5, 35, 17), C.dms(-5, 23, 28), 1344], radius: 12 * LY, color: [1.0, 0.45, 0.55], color2: [0.35, 0.65, 1.0], type: 'Emission nebula · stellar nursery', wiki: 'Orion_Nebula', tags: ['nebula', 'stellar nursery'],
    stats: [['Distance', '≈ 1,344 ly'], ['Diameter', '≈ 24 ly'], ['Visible', 'Naked eye, in Orion’s Sword']], facts: ['The nearest region of massive star formation to Earth.', 'Hubble and JWST have found hundreds of protoplanetary discs (“proplyds”) inside it.'] });
  G({ id: 'eagle', name: 'Eagle Nebula (M16)', kind: 'nebula', radec: [C.hms(18, 18, 48), C.dms(-13, 49), 5700], radius: 35 * LY, color: [0.9, 0.55, 0.3], color2: [0.3, 0.8, 0.7], type: 'Emission nebula · star-forming region', wiki: 'Eagle_Nebula', tags: ['nebula', 'pillars of creation', 'stellar nursery'],
    stats: [['Distance', '≈ 5,700 ly'], ['Size', '≈ 70 × 55 ly'], ['Famous for', 'The Pillars of Creation']], facts: ['Hubble’s 1995 “Pillars of Creation” image is one of the most famous astronomy photos; JWST re-imaged it in 2022.'] });
  G({ id: 'carina', name: 'Carina Nebula', kind: 'nebula', radec: [C.hms(10, 45), C.dms(-59, 52), 8500], radius: 115 * LY, color: [1.0, 0.55, 0.35], color2: [0.4, 0.6, 1.0], type: 'Emission nebula', wiki: 'Carina_Nebula', tags: ['nebula', 'stellar nursery'],
    stats: [['Distance', '≈ 8,500 ly'], ['Diameter', '≈ 230 ly'], ['Contains', 'Eta Carinae (100+ × Sun mass)']], facts: ['Its “Cosmic Cliffs” were among JWST’s first images in July 2022.'] });
  G({ id: 'lagoon', name: 'Lagoon Nebula (M8)', kind: 'nebula', radec: [C.hms(18, 3, 37), C.dms(-24, 23), 4100], radius: 50 * LY, color: [1.0, 0.4, 0.5], color2: [0.6, 0.5, 1.0], type: 'Emission nebula', wiki: 'Lagoon_Nebula', tags: ['nebula'],
    stats: [['Distance', '≈ 4,100 ly'], ['Size', '≈ 110 × 50 ly']], facts: ['One of only two star-forming nebulae faintly visible to the naked eye from mid-northern latitudes.'] });
  G({ id: 'crab', name: 'Crab Nebula (M1)', kind: 'nebula', radec: [C.hms(5, 34, 31.9), C.dms(22, 0, 52), 6500], radius: 5.5 * LY, color: [0.5, 0.7, 1.0], color2: [1.0, 0.5, 0.35], type: 'Supernova remnant + pulsar', wiki: 'Crab_Nebula', tags: ['nebula', 'supernova', 'pulsar'],
    stats: [['Distance', '≈ 6,500 ly'], ['Diameter', '≈ 11 ly'], ['Supernova', 'Recorded by Chinese astronomers in 1054 AD'], ['Pulsar spin', '30 times per second']], facts: ['The supernova was visible in daylight for 23 days.', 'Still expanding at ~1,500 km/s.'] });
  G({ id: 'horsehead', name: 'Horsehead Nebula', kind: 'nebula', radec: [C.hms(5, 40, 59), C.dms(-2, 27, 30), 1375], radius: 3.5 * LY, color: [0.95, 0.3, 0.4], color2: [0.2, 0.1, 0.15], type: 'Dark nebula', wiki: 'Horsehead_Nebula', tags: ['nebula', 'dark nebula'],
    stats: [['Distance', '≈ 1,375 ly'], ['Height', '≈ 3.5 ly']], facts: ['A cold, dense dust cloud silhouetted against glowing hydrogen.'] });
  G({ id: 'helix', name: 'Helix Nebula', kind: 'nebula', radec: [C.hms(22, 29, 38.5), C.dms(-20, 50, 13), 655], radius: 1.4 * LY, color: [0.4, 0.8, 1.0], color2: [1.0, 0.4, 0.3], type: 'Planetary nebula', wiki: 'Helix_Nebula', tags: ['nebula', 'planetary nebula'],
    stats: [['Distance', '≈ 655 ly'], ['Diameter', '≈ 2.9 ly']], facts: ['Nicknamed the “Eye of God”; a preview of the Sun’s fate in ~5 billion years.'] });
  G({ id: 'ring', name: 'Ring Nebula (M57)', kind: 'nebula', radec: [C.hms(18, 53, 35), C.dms(33, 1, 45), 2570], radius: 0.65 * LY, color: [0.4, 0.9, 0.9], color2: [1.0, 0.45, 0.3], type: 'Planetary nebula', wiki: 'Ring_Nebula', tags: ['nebula', 'planetary nebula'],
    stats: [['Distance', '≈ 2,570 ly'], ['Diameter', '≈ 1.3 ly']], facts: ['Gas cast off by a dying Sun-like star, lit by its white-dwarf core.'] });
  G({ id: 'pleiades', name: 'Pleiades (M45)', kind: 'cluster', radec: [C.hms(3, 47, 24), C.dms(24, 7), 444], radius: 8 * LY, color: [0.6, 0.75, 1.0], type: 'Open star cluster', wiki: 'Pleiades', tags: ['star cluster', 'open cluster'],
    stats: [['Distance', '≈ 444 ly'], ['Members', '> 1,000 stars'], ['Age', '≈ 100 million years']], facts: ['The “Seven Sisters”; Subaru is the Japanese name — hence the car logo.'] });
  G({ id: 'omegacen', name: 'Omega Centauri', kind: 'cluster', radec: [C.hms(13, 26, 47), C.dms(-47, 28, 46), 17090], radius: 75 * LY, color: [1.0, 0.85, 0.6], type: 'Globular cluster', wiki: 'Omega_Centauri', tags: ['star cluster', 'globular cluster'],
    stats: [['Distance', '≈ 17,090 ly'], ['Stars', '≈ 10 million'], ['Diameter', '≈ 150 ly']], facts: ['Largest globular cluster of the Milky Way — likely the stripped core of a dwarf galaxy.', 'An intermediate-mass black hole was found in its core in 2024.'] });
  G({ id: 'm13', name: 'Hercules Cluster (M13)', kind: 'cluster', radec: [C.hms(16, 41, 41), C.dms(36, 27, 35), 22200], radius: 72 * LY, color: [1.0, 0.85, 0.65], type: 'Globular cluster', wiki: 'Messier_13', tags: ['star cluster', 'globular cluster'],
    stats: [['Distance', '≈ 22,200 ly'], ['Stars', '≈ 300,000']], facts: ['Target of the 1974 Arecibo radio message.'] });
  G({ id: '47tuc', name: '47 Tucanae', kind: 'cluster', radec: [C.hms(0, 24, 5), C.dms(-72, 4, 52), 14700], radius: 60 * LY, color: [1.0, 0.88, 0.7], type: 'Globular cluster', wiki: '47_Tucanae', tags: ['star cluster', 'globular cluster'],
    stats: [['Distance', '≈ 14,700 ly'], ['Stars', 'Millions']], facts: ['Second-brightest globular cluster, next to the Small Magellanic Cloud on the sky.'] });
  G({ id: 'cygx1', name: 'Cygnus X-1', kind: 'blackhole', radec: [C.hms(19, 58, 21.7), C.dms(35, 12, 6), 7200], radius: 6.3e4, viewL: 17.6, type: 'Stellar-mass black hole (X-ray binary)', wiki: 'Cygnus_X-1', tags: ['black hole'],
    stats: [['Distance', '≈ 7,200 ly'], ['Mass', '≈ 21 × Sun'], ['Companion', 'Blue supergiant HDE 226868']], facts: ['The first object widely accepted to be a black hole (1970s) — and the subject of a famous Hawking–Thorne bet.'] });
  G({ id: 'gaiabh1', name: 'Gaia BH1', kind: 'blackhole', radec: [C.hms(17, 28, 41), -(34 / 60 + 52 / 3600), 1560], radius: 2.8e4, viewL: 17.3, type: 'Dormant stellar black hole', wiki: 'Gaia_BH1', tags: ['black hole'],
    stats: [['Distance', '≈ 1,560 ly'], ['Mass', '≈ 9.6 × Sun'], ['Discovered', '2022 (Gaia astrometry)']], facts: ['The nearest known black hole to Earth, found from the wobble of a Sun-like companion star.'] });
  G({ id: 'v404', name: 'V404 Cygni', kind: 'blackhole', radec: [C.hms(20, 24, 3.8), C.dms(33, 52, 2), 7800], radius: 2.7e4, viewL: 17.6, type: 'Stellar black hole (microquasar)', wiki: 'V404_Cygni', tags: ['black hole'],
    stats: [['Distance', '≈ 7,800 ly'], ['Mass', '≈ 9 × Sun']], facts: ['Erupted dramatically in 2015 after 26 quiet years.'] });

  /* ================= LOCAL GROUP ================= */
  const L = (o) => add(Object.assign({ kind: 'galaxy', layer: 'local', level: 2, system: 'Local Group' }, o));
  L({ id: 'milkyway', name: 'Milky Way', level: 1, layer: 'galaxy', gal: [0, 0, 26670], radius: 5.2e4 * LY, viewL: 21.25, type: 'SBbc barred spiral galaxy', wiki: 'Milky_Way', tags: ['galaxy', 'home'],
    stats: [['Diameter', '≈ 87,000 – 105,000 ly (stellar disc)'], ['Stars', '100 – 400 billion'], ['Mass', '≈ 1.5 trillion × Sun (incl. dark matter)'], ['Age', '≈ 13.6 billion years'], ['Sun’s location', '≈ 26,670 ly from centre, in the Orion Arm'], ['Central black hole', 'Sagittarius A* (4.3 million M☉)']],
    facts: ['We see it edge-on from inside as a band of light across the sky.', 'The Sun completes one galactic orbit every ~230 million years — the last time it was here, the first dinosaurs were appearing.', 'Galaxy structure here is a scientific reconstruction; no image of the Milky Way from outside exists.'] });
  L({ id: 'andromeda', name: 'Andromeda Galaxy (M31)', radec: [C.hms(0, 42, 44.3), C.dms(41, 16, 9), 2.537e6], radius: 1.1e5 * LY, incl: 77, pa: 38, type: 'SA(s)b spiral galaxy', wiki: 'Andromeda_Galaxy', tags: ['galaxy', 'spiral'],
    stats: [['Distance', '2.54 million ly'], ['Diameter', '≈ 152,000 ly (D25: ~220,000)'], ['Stars', '≈ 1 trillion'], ['Discovery', 'Recorded by al-Sufi in 964 AD'], ['Approach speed', '≈ 110 km/s towards us']],
    facts: ['The most distant object easily seen with the naked eye.', 'Edwin Hubble measured Cepheids in it in 1923–25, proving other galaxies exist.', 'It will merge with the Milky Way in ~4–5 billion years to form “Milkomeda”.'] });
  L({ id: 'triangulum', name: 'Triangulum Galaxy (M33)', radec: [C.hms(1, 33, 50.9), C.dms(30, 39, 36), 2.73e6], radius: 3.05e4 * LY, incl: 56, pa: 23, type: 'SA(s)cd spiral galaxy', wiki: 'Triangulum_Galaxy', tags: ['galaxy', 'spiral'],
    stats: [['Distance', '2.73 million ly'], ['Diameter', '≈ 61,000 ly'], ['Stars', '≈ 40 billion'], ['Discovery', 'Hodierna (before 1654); Messier 1764']], facts: ['Third-largest member of the Local Group; possibly a satellite of Andromeda.', 'Home to NGC 604, one of the largest known star-forming regions.'] });
  L({ id: 'lmc', name: 'Large Magellanic Cloud', radec: [C.hms(5, 23, 34.5), C.dms(-69, 45, 22), 160000], radius: 1.6e4 * LY, irregular: true, type: 'SB(s)m barred irregular / Magellanic spiral', wiki: 'Large_Magellanic_Cloud', tags: ['galaxy', 'dwarf galaxy', 'satellite'],
    stats: [['Distance', '≈ 160,000 ly'], ['Diameter', '≈ 32,000 ly'], ['Stars', '≈ 30 billion'], ['Discovery', 'Known since antiquity; described by al-Sufi 964']], facts: ['Hosts the Tarantula Nebula, the most active starburst region in the Local Group.', 'Supernova 1987A — the nearest observed supernova in 400 years — exploded here.'] });
  L({ id: 'smc', name: 'Small Magellanic Cloud', radec: [C.hms(0, 52, 44.8), C.dms(-72, 49, 43), 200000], radius: 9.5e3 * LY, irregular: true, type: 'SB(s)m pec dwarf irregular', wiki: 'Small_Magellanic_Cloud', tags: ['galaxy', 'dwarf galaxy', 'satellite'],
    stats: [['Distance', '≈ 200,000 ly'], ['Diameter', '≈ 18,900 ly'], ['Stars', 'Several hundred million']], facts: ['Henrietta Leavitt’s study of Cepheids here (1912) unlocked the cosmic distance ladder.'] });
  L({ id: 'm32', name: 'M32', radec: [C.hms(0, 42, 41.8), C.dms(40, 51, 55), 2.49e6], radius: 3.3e3 * LY, elliptical: true, type: 'cE2 compact elliptical', wiki: 'Messier_32', tags: ['galaxy', 'dwarf galaxy', 'elliptical'], stats: [['Distance', '≈ 2.49 million ly'], ['Diameter', '≈ 6,500 ly']], facts: ['A satellite of Andromeda, possibly the stripped core of a larger galaxy.'] });
  L({ id: 'm110', name: 'M110', radec: [C.hms(0, 40, 22), C.dms(41, 41, 7), 2.69e6], radius: 8.5e3 * LY, elliptical: true, type: 'E5 dwarf elliptical', wiki: 'Messier_110', tags: ['galaxy', 'dwarf galaxy', 'elliptical'], stats: [['Distance', '≈ 2.69 million ly'], ['Diameter', '≈ 17,000 ly']], facts: ['Another satellite of Andromeda.'] });
  L({ id: 'sagdeg', name: 'Sagittarius Dwarf', radec: [C.hms(18, 55, 19.5), C.dms(-30, 32, 43), 70000], radius: 5e3 * LY, elliptical: true, type: 'Dwarf spheroidal galaxy', wiki: 'Sagittarius_Dwarf_Spheroidal_Galaxy', tags: ['galaxy', 'dwarf galaxy', 'satellite'], stats: [['Distance', '≈ 70,000 ly'], ['Discovered', '1994 (Ibata et al.)']], facts: ['Being torn apart by the Milky Way; its stellar stream wraps around our galaxy.'] });
  L({ id: 'ngc6822', name: 'Barnard’s Galaxy (NGC 6822)', radec: [C.hms(19, 44, 56.6), C.dms(-14, 47, 21), 1.6e6], radius: 3.5e3 * LY, irregular: true, type: 'IB(s)m barred irregular', wiki: 'Barnard%27s_Galaxy', tags: ['galaxy', 'dwarf galaxy'], stats: [['Distance', '≈ 1.6 million ly'], ['Diameter', '≈ 7,000 ly']], facts: ['Discovered by E. E. Barnard in 1884.'] });
  L({ id: 'ic1613', name: 'IC 1613', radec: [C.hms(1, 4, 47.8), C.dms(2, 7, 4), 2.38e6], radius: 5e3 * LY, irregular: true, type: 'IB(s)m dwarf irregular', wiki: 'IC_1613', tags: ['galaxy', 'dwarf galaxy'], stats: [['Distance', '≈ 2.4 million ly']], facts: ['Remarkably dust-free, making it ideal for calibrating distances.'] });
  L({ id: 'leoi', name: 'Leo I', radec: [C.hms(10, 8, 28.1), C.dms(12, 18, 23), 820000], radius: 1e3 * LY, elliptical: true, type: 'Dwarf spheroidal galaxy', wiki: 'Leo_I_(dwarf_galaxy)', tags: ['galaxy', 'dwarf galaxy'], stats: [['Distance', '≈ 820,000 ly']], facts: ['Lies just 1/3° from the bright star Regulus, which makes it hard to study.'] });
  L({ id: 'localgroup', name: 'Local Group', kind: 'structure', special: 'lg', radius: 5e6 * LY, viewL: 22.75, type: 'Galaxy group', wiki: 'Local_Group', tags: ['galaxy group'],
    stats: [['Diameter', '≈ 10 million ly'], ['Members', '> 80 galaxies (mostly dwarfs)'], ['Dominant members', 'Andromeda, Milky Way, Triangulum']], facts: ['Gravitationally bound — unlike more distant galaxies, its members are not receding from us due to cosmic expansion.'] });

  /* ================= COSMIC SCALE ================= */
  const X = (o) => add(Object.assign({ kind: 'galaxy', layer: 'cosmic', level: 3, system: 'Local Universe' }, o));
  X({ id: 'm81', name: 'Bode’s Galaxy (M81)', radec: [C.hms(9, 55, 33.2), C.dms(69, 3, 55), 11.8e6], radius: 4.5e4 * LY, incl: 59, pa: 157, type: 'SA(s)ab spiral', wiki: 'Messier_81', tags: ['galaxy', 'spiral'], stats: [['Distance', '≈ 11.8 million ly'], ['Diameter', '≈ 90,000 ly'], ['Stars', '≈ 250 billion']], facts: ['Discovered by Johann Bode in 1774.'] });
  X({ id: 'm82', name: 'Cigar Galaxy (M82)', radec: [C.hms(9, 55, 52.7), C.dms(69, 40, 46), 12e6], radius: 1.85e4 * LY, incl: 82, pa: 65, starburst: true, type: 'Starburst galaxy', wiki: 'Messier_82', tags: ['galaxy', 'starburst'], stats: [['Distance', '≈ 12 million ly'], ['Diameter', '≈ 37,000 ly']], facts: ['Forms stars ~10× faster than the Milky Way, driven by tidal interaction with M81.'] });
  X({ id: 'cena', name: 'Centaurus A', radec: [C.hms(13, 25, 27.6), C.dms(-43, 1, 9), 12e6], radius: 3e4 * LY, elliptical: true, dustlane: true, type: 'Peculiar elliptical / lenticular (radio galaxy)', wiki: 'Centaurus_A', tags: ['galaxy', 'radio galaxy', 'black hole'], stats: [['Distance', '≈ 12 million ly'], ['Central black hole', '≈ 55 million × Sun']], facts: ['Its relativistic jets stretch a million light-years.'] });
  X({ id: 'm51', name: 'Whirlpool Galaxy (M51)', radec: [C.hms(13, 29, 52.7), C.dms(47, 11, 43), 23e6], radius: 3.8e4 * LY, incl: 22, pa: 163, type: 'SA(s)bc grand-design spiral', wiki: 'Whirlpool_Galaxy', tags: ['galaxy', 'spiral'], stats: [['Distance', '≈ 23 million ly'], ['Diameter', '≈ 76,000 ly'], ['Discovery', 'Messier, 1773']], facts: ['The first galaxy recognised as a spiral (Lord Rosse, 1845).'] });
  X({ id: 'm101', name: 'Pinwheel Galaxy (M101)', radec: [C.hms(14, 3, 12.6), C.dms(54, 20, 57), 21e6], radius: 8.5e4 * LY, incl: 18, pa: 39, type: 'SAB(rs)cd spiral', wiki: 'Pinwheel_Galaxy', tags: ['galaxy', 'spiral'], stats: [['Distance', '≈ 21 million ly'], ['Diameter', '≈ 170,000 ly']], facts: ['Hosted SN 2023ixf, one of the closest supernovae of the past decade.'] });
  X({ id: 'm104', name: 'Sombrero Galaxy (M104)', radec: [C.hms(12, 39, 59.4), C.dms(-11, 37, 23), 31e6], radius: 2.5e4 * LY, incl: 84, pa: 90, dustlane: true, type: 'SA(s)a spiral / lenticular', wiki: 'Sombrero_Galaxy', tags: ['galaxy', 'spiral'], stats: [['Distance', '≈ 31 million ly'], ['Diameter', '≈ 50,000 ly']], facts: ['A brilliant bulge and a dark dust lane seen nearly edge-on.'] });
  X({ id: 'm87', name: 'Messier 87 · M87*', radec: [C.hms(12, 30, 49.4), C.dms(12, 23, 28), 53.5e6], radius: 6e4 * LY, elliptical: true, type: 'Supergiant elliptical (E0) galaxy', wiki: 'Messier_87', tags: ['galaxy', 'elliptical', 'black hole'], stats: [['Distance', '≈ 53.5 million ly'], ['Central black hole', '≈ 6.5 billion × Sun'], ['Globular clusters', '≈ 12,000']], facts: ['Its black hole M87* was the first ever imaged — Event Horizon Telescope, April 2019.', 'A 5,000-ly jet shoots out from its core at near light speed.'] });
  X({ id: 'virgo', name: 'Virgo Cluster', kind: 'gcluster', radec: [C.hms(12, 27), C.dms(12, 43), 54e6], radius: 7.5e6 * LY, viewL: 23.4, type: 'Galaxy cluster', wiki: 'Virgo_Cluster', tags: ['galaxy cluster'],
    stats: [['Distance', '≈ 54 million ly'], ['Members', '≈ 1,300 – 2,000 galaxies'], ['Diameter', '≈ 15 million ly'], ['Mass', '≈ 1.2 × 10¹⁵ × Sun']], facts: ['The heart of the Local (Virgo) Supercluster; its gravity is slowing our own recession.'] });
  X({ id: 'fornax', name: 'Fornax Cluster', kind: 'gcluster', radec: [C.hms(3, 38), C.dms(-35, 27), 62e6], radius: 3e6 * LY, viewL: 23.2, type: 'Galaxy cluster', wiki: 'Fornax_Cluster', tags: ['galaxy cluster'], stats: [['Distance', '≈ 62 million ly'], ['Members', '≈ 58 large galaxies']], facts: ['Second-richest cluster within 100 million ly.'] });
  X({ id: 'coma', name: 'Coma Cluster', kind: 'gcluster', radec: [C.hms(12, 59, 48.7), C.dms(27, 58, 50), 321e6], radius: 1e7 * LY, viewL: 23.5, type: 'Rich galaxy cluster', wiki: 'Coma_Cluster', tags: ['galaxy cluster', 'dark matter'],
    stats: [['Distance', '≈ 321 million ly'], ['Members', '> 1,000 galaxies'], ['Diameter', '≈ 20 million ly']], facts: ['Fritz Zwicky’s 1933 study of its galaxies gave the first evidence for dark matter.'] });
  X({ id: 'localsc', name: 'Virgo (Local) Supercluster', kind: 'structure', radec: [C.hms(12, 27), C.dms(12, 43), 30e6], radius: 5.5e7 * LY, viewL: 24.45, type: 'Supercluster', wiki: 'Virgo_Supercluster', tags: ['supercluster'],
    stats: [['Diameter', '≈ 110 million ly'], ['Groups & clusters', '≈ 100'], ['Galaxies', 'Thousands']], facts: ['Our Local Group sits on its outskirts. Now considered a lobe of Laniakea.'] });
  X({ id: 'greatattractor', name: 'Great Attractor', kind: 'structure', gal: [325.3, -7.3, 220e6], radius: 2e7 * LY, viewL: 24.6, type: 'Gravitational anomaly (Norma Cluster region)', wiki: 'Great_Attractor', tags: ['supercluster', 'gravity'],
    stats: [['Distance', '≈ 150 – 250 million ly'], ['Mass', '≈ 10¹⁶ × Sun (estimated)']], facts: ['Hidden behind the Milky Way’s plane (“Zone of Avoidance”); its pull drives the motion of thousands of galaxies, ours included.'] });
  X({ id: 'laniakea', name: 'Laniakea Supercluster', kind: 'structure', gal: [325.3, -7.3, 220e6], radius: 2.6e8 * LY, viewL: 25.2, type: 'Supercluster (our home)', wiki: 'Laniakea_Supercluster', tags: ['supercluster', 'home'],
    stats: [['Diameter', '≈ 520 million ly'], ['Galaxies', '≈ 100,000'], ['Mass', '≈ 10¹⁷ × Sun'], ['Defined', '2014 (Tully, Courtois, Hoffman, Pomarède)']], facts: ['“Laniakea” means “immeasurable heaven” in Hawaiian.', 'Defined by galaxy flow: everything within it streams towards the Great Attractor.', 'The basin shape shown here is a stylised visualisation of the published flow model.'] });
  X({ id: 'shapley', name: 'Shapley Supercluster', kind: 'structure', radec: [C.hms(13, 25), -31, 650e6], radius: 1.2e8 * LY, viewL: 25.1, type: 'Supercluster', wiki: 'Shapley_Supercluster', tags: ['supercluster'], stats: [['Distance', '≈ 650 million ly'], ['Mass', '≈ 10¹⁶ – 10¹⁷ × Sun']], facts: ['The most massive concentration of galaxies in the nearby universe.'] });
  X({ id: 'perseuspisces', name: 'Perseus–Pisces Supercluster', kind: 'structure', radec: [C.hms(3, 0), 40, 250e6], radius: 1.5e8 * LY, viewL: 24.9, type: 'Supercluster / filament', wiki: 'Perseus%E2%80%93Pisces_Supercluster', tags: ['supercluster'], stats: [['Distance', '≈ 250 million ly'], ['Length', '≈ 300 million ly']], facts: ['One of the two dominant concentrations of galaxies in the local universe.'] });
  X({ id: 'bootes', name: 'Boötes Void', kind: 'structure', radec: [C.hms(14, 50), 46, 700e6], radius: 1.65e8 * LY, viewL: 25.3, void: true, type: 'Supervoid', wiki: 'Bo%C3%B6tes_Void', tags: ['void'], stats: [['Distance', '≈ 700 million ly'], ['Diameter', '≈ 330 million ly'], ['Galaxies found', '≈ 60']], facts: ['It is meant to look empty: this is a huge region with almost no galaxies.', 'If the Milky Way were at its centre, we wouldn’t have known other galaxies existed until the 1960s.'] });
  X({ id: 'stephan', name: 'Stephan’s Quintet', kind: 'gcluster', radec: [C.hms(22, 35, 57.5), C.dms(33, 57, 36), 290e6], radius: 3e5 * LY, viewL: 22.0, type: 'Compact galaxy group', wiki: 'Stephan%27s_Quintet', tags: ['galaxy group'], stats: [['Distance', '≈ 290 million ly'], ['Discovered', 'Édouard Stephan, 1877']], facts: ['One of JWST’s first images (July 2022) revealed shock waves from colliding galaxies.'] });
  X({ id: 'cartwheel', name: 'Cartwheel Galaxy', radec: [C.hms(0, 37, 41.1), C.dms(-33, 42, 59), 500e6], radius: 7.5e4 * LY, incl: 40, pa: 0, ringgal: true, type: 'Ring galaxy', wiki: 'Cartwheel_Galaxy', tags: ['galaxy', 'ring galaxy'], stats: [['Distance', '≈ 500 million ly'], ['Diameter', '≈ 150,000 ly']], facts: ['Its ring formed when a smaller galaxy plunged through it ~400 million years ago.'] });
  X({ id: 'sloanwall', name: 'Sloan Great Wall', kind: 'structure', radec: [C.hms(13, 0), 2, 1.0e9], radius: 7e8 * LY, viewL: 25.9, type: 'Galaxy filament', wiki: 'Sloan_Great_Wall', tags: ['filament', 'cosmic web'], stats: [['Distance', '≈ 1 billion ly'], ['Length', '≈ 1.37 billion ly'], ['Discovered', '2003 (SDSS)']], facts: ['One of the largest known structures in the universe.'] });
  X({ id: 'herculeswall', name: 'Hercules–Corona Borealis Great Wall', kind: 'structure', radec: [C.hms(16, 0), 30, 1.7e10], radius: 5e9 * LY, viewL: 26.7, type: 'Galaxy filament (candidate)', wiki: 'Hercules%E2%80%93Corona_Borealis_Great_Wall', tags: ['filament', 'cosmic web'], stats: [['Light-travel distance', '≈ 10 billion ly'], ['Comoving distance (shown)', '≈ 17 billion ly'], ['Size', '≈ 10 billion ly (claimed)']], facts: ['Identified from gamma-ray bursts in 2013; its reality is still debated.'] });
  X({ id: 'hudf', name: 'Hubble Ultra Deep Field', kind: 'structure', radec: [C.hms(3, 32, 39), C.dms(-27, 47, 29), 3.0e10], radius: 2e9 * LY, viewL: 26.6, type: 'Deep-field survey direction', wiki: 'Hubble_Ultra_Deep_Field', tags: ['deep field', 'galaxies'], stats: [['Sky area', '≈ 1/10th of the full Moon'], ['Galaxies', '≈ 10,000'], ['Exposure', '≈ 1 million seconds (2003–04)']], facts: ['A patch of “empty” sky that turned out to contain ~10,000 galaxies.', 'Marker placed at a typical comoving distance of its most distant galaxies.'] });
  X({ id: 'jades', name: 'JADES-GS-z14-0', radec: [C.hms(3, 32, 19.9), C.dms(-27, 51, 20), 3.38e10], radius: 800 * LY, elliptical: true, type: 'Early galaxy (redshift z ≈ 14.3)', wiki: 'JADES-GS-z14-0', tags: ['galaxy', 'early universe', 'jwst'], stats: [['Light-travel time', '≈ 13.5 billion years'], ['Comoving distance (shown)', '≈ 33.8 billion ly'], ['Seen as it was', '≈ 290 million years after the Big Bang'], ['Discovered', 'JWST, announced 2024']], facts: ['Among the most distant galaxies confirmed by spectroscopy.', 'Surprisingly bright and large for such an early epoch.'] });
  X({ id: 'gnz11', name: 'GN-z11', radec: [C.hms(12, 36, 25.46), C.dms(62, 14, 31.4), 3.2e10], radius: 1.2e3 * LY, elliptical: true, type: 'Early galaxy (z ≈ 10.6)', wiki: 'GN-z11', tags: ['galaxy', 'early universe'], stats: [['Light-travel time', '≈ 13.4 billion years'], ['Comoving distance (shown)', '≈ 32 billion ly']], facts: ['Found by Hubble in 2016; JWST later detected signs of an actively feeding black hole in it.'] });
  X({ id: 'universe', name: 'Observable Universe', kind: 'structure', special: 'universe', radius: 4.4e26, viewL: 27.05, type: 'Everything we can see', wiki: 'Observable_universe', tags: ['universe', 'cmb', 'cosmic web'],
    stats: [['Radius (comoving)', '≈ 46.5 billion ly'], ['Diameter', '≈ 93 billion ly'], ['Age', '13.8 billion years'], ['Galaxies', '≈ 200 billion – 2 trillion'], ['Edge', 'Cosmic Microwave Background (z ≈ 1100)']],
    facts: ['It is larger than 13.8 billion ly in radius because space itself has expanded while the light travelled.', 'The outer shell shows a stylised CMB texture — not actual Planck data.', 'We are at the centre of our observable universe — as is every observer, everywhere.'] });
  X({ id: 'cosmicweb', name: 'Cosmic Web', kind: 'structure', radius: 3e9 * LY, viewL: 26.0, special: 'web', type: 'Large-scale structure', wiki: 'Observable_universe#Large-scale_structure', tags: ['cosmic web', 'filament', 'void'],
    stats: [['Filament length', 'Hundreds of millions of ly'], ['Voids', 'Up to hundreds of millions of ly across'], ['Made of', 'Dark matter scaffolding traced by galaxies']], facts: ['Galaxies form along filaments and at the nodes where they intersect.', 'Shown here as a procedural simulation with real structures placed at their measured positions.'] });

  /* stage ladder (log10 metres of camera distance) */
  C.stages = [
    { name: 'Earth', L: 7.42, sub: 'Low orbit view' },
    { name: 'Earth–Moon', L: 9.05, sub: '384,400 km' },
    { name: 'Inner Planets', L: 11.75, sub: '≈ 1.5 AU' },
    { name: 'Solar System', L: 12.95, sub: '30 AU' },
    { name: 'Kuiper Belt', L: 13.55, sub: '50 AU' },
    { name: 'Oort Cloud', L: 16.1, sub: '≈ 1 light-year' },
    { name: 'Interstellar', L: 17.25, sub: 'Nearest stars' },
    { name: 'Milky Way', L: 21.2, sub: '100,000 ly' },
    { name: 'Local Group', L: 23.05, sub: '10 million ly' },
    { name: 'Virgo Supercluster', L: 24.35, sub: '110 million ly' },
    { name: 'Laniakea', L: 25.2, sub: '520 million ly' },
    { name: 'Cosmic Web', L: 26.1, sub: 'Billions of ly' },
    { name: 'Observable Universe', L: 27.05, sub: '93 billion ly' }
  ];

  C.discoveries = [
    { year: '1610', title: 'Galileo’s moons of Jupiter', text: 'Four moons circling another world ended the idea that everything orbits Earth.', target: 'jupiter' },
    { year: '1838', title: 'First stellar distance', text: 'Bessel measured the parallax of 61 Cygni — the stars became places, not lights.', target: '61cyg' },
    { year: '1925', title: 'Andromeda is a galaxy', text: 'Hubble’s Cepheids proved the “nebula” lies far beyond the Milky Way.', target: 'andromeda' },
    { year: '1933', title: 'Dark matter in Coma', text: 'Zwicky found the Coma Cluster moves too fast to be held by visible matter.', target: 'coma' },
    { year: '1969', title: 'Humans on the Moon', text: 'Apollo 11 landed at Tranquility Base on 20 July 1969.', target: 'moon' },
    { year: '1990', title: 'The Pale Blue Dot', text: 'Voyager 1 photographed Earth from 6 billion km away.', target: 'voyager1' },
    { year: '1995', title: 'Pillars of Creation', text: 'Hubble revealed towering columns of star-forming gas in the Eagle Nebula.', target: 'eagle' },
    { year: '2004', title: 'Hubble Ultra Deep Field', text: '~10,000 galaxies in a tiny dark patch of sky.', target: 'hudf' },
    { year: '2014', title: 'Laniakea — our supercluster', text: 'Mapping galaxy flows defined the 520-million-ly basin we live in.', target: 'laniakea' },
    { year: '2015', title: 'Pluto’s heart', text: 'New Horizons revealed a geologically active dwarf planet.', target: 'pluto' },
    { year: '2017', title: 'Seven worlds of TRAPPIST-1', text: 'Seven Earth-sized planets around one nearby red dwarf.', target: 'trappist1' },
    { year: '2019', title: 'First image of a black hole', text: 'The EHT imaged the shadow of M87*, 6.5 billion solar masses.', target: 'm87' },
    { year: '2022', title: 'Our own black hole, imaged', text: 'EHT revealed Sagittarius A* at the Milky Way’s heart.', target: 'sgra' },
    { year: '2022', title: 'Gaia BH1 — nearest black hole', text: 'A dormant black hole only ~1,560 light-years away.', target: 'gaiabh1' },
    { year: '2024', title: 'Galaxy at cosmic dawn', text: 'JWST confirmed JADES-GS-z14-0, seen 290 million years after the Big Bang.', target: 'jades' },
    { year: '1965', title: 'Afterglow of the Big Bang', text: 'Penzias & Wilson detected the Cosmic Microwave Background.', target: 'universe' }
  ];
})(window.COSMOS);
