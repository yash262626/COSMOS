<div align="center">

# 🌌 COSMOS — The Universe Explorer

### One continuous zoom from Earth's surface to the edge of the observable universe

**10⁶ m → 10²⁷ m · 21 orders of magnitude · one camera · zero page loads**

![Three.js](https://img.shields.io/badge/Three.js-r149-000000?style=for-the-badge&logo=three.js&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-GLSL_shaders-990000?style=for-the-badge&logo=webgl&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-no_build_step-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-Proprietary_·_All_Rights_Reserved-red?style=for-the-badge)

<img src="screenshots/earth.jpg" alt="COSMOS — Earth with live day/night terminator, city lights and clickable surface sites" width="100%">

*The day/night line starts at the real UTC time. The clouds are a fixed picture.*

</div>

---

<div align="center">

**[What is this?](#-what-is-this)** · **[Gallery](#️-gallery)** · **[Features](#-features)** · **[Controls](#️-controls)** · **[Run it](#️-run-it)** · **[How it works](#-how-it-works)** · **[Structure](#-project-structure)** · **[License](#-license)**

</div>

---

## ✨ What is this?

COSMOS is an interactive space-exploration website that feels like operating a navigation system from the year 2150.
It opens on a photorealistic Earth. Scroll out, and you travel smoothly, without any page change, through:

> **Earth → Moon → Inner planets → Solar System → Kuiper Belt → Oort Cloud → Nearest stars → Milky Way → Local Group → Virgo Supercluster → Laniakea → Cosmic Web → Observable Universe**

Planets, Earth's Moon, stars, nebulae and galaxies are placed using their **real directions and distances**. Every labelled object is **clickable** and opens a data panel.

> **Not exact:** the other 13 moons have real orbit sizes, but their place on the orbit is made up. Ceres, Eris, Haumea, Makemake and the Voyagers are only roughly placed. Figures are rounded and were not individually checked.

---

## 🖼️ Gallery

<table>
<tr>
<td width="50%"><img src="screenshots/saturn.jpg" alt="Saturn"><br><b>Saturn</b>: real texture, Cassini Division, the planet's shadow on the rings, plus a live Wikipedia reference image</td>
<td width="50%"><img src="screenshots/moon.jpg" alt="Moon"><br><b>The Moon</b>: surface map, tidally locked to Earth, with clickable Apollo sites and craters</td>
</tr>
<tr>
<td><img src="screenshots/solar-system.jpg" alt="Solar System"><br><b>Solar System</b>: today's planet positions from JPL orbital elements, plus the asteroid belt and Kuiper Belt</td>
<td><img src="screenshots/map-2d.jpg" alt="2D map"><br><b>2D planetary map</b>: the live day/night line, city lights at night, and the point directly under the Sun</td>
</tr>
<tr>
<td><img src="screenshots/milky-way.jpg" alt="Milky Way"><br><b>Milky Way</b>: 150,000-particle barred spiral, named arms, and <i>“You are here”</i></td>
<td><img src="screenshots/andromeda.jpg" alt="Andromeda"><br><b>Andromeda (M31)</b>: 3D particle galaxy at its real tilt, 2.54 million ly away</td>
</tr>
<tr>
<td><img src="screenshots/orion-nebula.jpg" alt="Orion Nebula"><br><b>Orion Nebula</b>: stellar nursery 1,344 ly away, placed at its real sky position</td>
<td><img src="screenshots/observable-universe.jpg" alt="Observable Universe"><br><b>Observable Universe</b>: cosmic web inside a 93-billion-ly shell (stylised CMB)</td>
</tr>
<tr>
<td><img src="screenshots/search.jpg" alt="Search"><br><b>Search</b>: planets, moons, stars, nebulae, galaxies, black holes and places on Earth</td>
<td><img src="screenshots/discoveries.jpg" alt="Discoveries"><br><b>Discoveries</b>: 16 milestones from Galileo (1610) to JWST (2024); click one to fly there</td>
</tr>
</table>

---

## 🚀 Features

| | |
|---|---|
| 🌍 **Earth** | day map and night-side city lights · cloud layer · light scattering in the atmosphere · ocean sun-glint · day/night that starts at the real time · 19 clickable places (Everest, Chicxulub, Kennedy Space Center…) |
| 🪐 **Solar System** | Sun · 8 planets · 5 dwarf planets · 14 moons · asteroid belt (with the gaps Jupiter clears) · Jupiter's Trojan asteroids · Kuiper Belt · edge of the Sun's bubble · both Voyager probes |
| ⭐ **Interstellar** | 17 real nearby stars (Proxima, Sirius, TRAPPIST-1, Betelgeuse…) · Oort Cloud · distance rings in light-years |
| 🌀 **Milky Way** | Procedural barred spiral with Scutum–Centaurus, Perseus, Sagittarius, Norma and Orion arms · Sagittarius A* · nebulae · star clusters · black holes (Cygnus X-1, Gaia BH1) |
| 🌌 **Beyond** | Local Group (M31, M33, Magellanic Clouds…) · Virgo, Coma and Fornax clusters · Laniakea flow lines · Great Attractor · Boötes Void · Sloan Great Wall · JADES-GS-z14-0 · CMB shell |
| 🧭 **HUD** | Target readout: distance, light-travel time, RA/Dec, diameter, type and system · scale bar · journey ladder · scale history graph |
| 🗺️ **2D / 3D** | Flat map for planets and the Moon; top-down chart for everything else |
| 🎬 **Cinematic flights** | Fly-to paths pull out, cross the gap and dive back in · the view tilts from the planets' plane to the galaxy's plane as you zoom out |
| ⏱️ **Time control** | Real time up to 1 year/second · pause · jump back to now |
| 🔗 **Deep links** | `index.html#focus=saturn&info=1` opens straight on any object |

---

## 🕹️ Controls

| Input | Action |
|---|---|
| **Drag** | Rotate |
| **Scroll / pinch** | Travel through scale |
| **Click** a label or object | Fly to it and open its data panel |
| `/` or `Ctrl + K` | Search |
| `+` / `−` | Zoom |
| `Space` | Pause the simulation |
| `M` | Switch 2D / 3D |
| `O` | Auto-rotate |
| `L` | Labels on / off |
| `R` | Reset to Earth |
| `F` | Fullscreen |
| `Esc` | Close the open panel |

---

## ▶️ Run it

No install, no build step. It's plain HTML, CSS and JavaScript.

```bash
# Option 1: just open the file
double-click index.html

# Option 2: serve it locally
python -m http.server 8000
# then open http://localhost:8000
```

> The first load needs internet: Three.js is included, and so are the planet maps (except Pluto, which loads from GitHub), and the reference images from Wikipedia. If a texture fails to load, the app draws a procedural replacement automatically, and the info panel says so.

### Deep links

```
index.html#focus=saturn&info=1          → open on Saturn with its data panel
index.html#focus=andromeda              → fly to the Andromeda Galaxy
index.html#focus=earth&view=2d          → open the 2D Earth map
index.html#focus=milkyway&L=20.95       → Milky Way at a chosen zoom (L = log₁₀ of the distance in metres)
index.html#search=black hole            → open search with a query
```

---

## 🔬 How it works

### One log-scale camera, five stacked worlds

How far out you are is stored as **L = log₁₀(distance in metres)**, from about 6.8 (low orbit) to 27.4 (beyond the observable universe).
No single 3D scene can hold numbers spanning 21 orders of magnitude without precision errors, so the universe is split into five layers. Each layer uses its own unit, and they are drawn on top of each other, largest first:

| Layer | Unit | Visible range |
|---|---|---|
| Solar System | 1,000 km | Planet surface → 0.5 light-years |
| Stellar neighbourhood | 1 light-year | 0.04 → 5,000 ly |
| Milky Way | 1 light-year | 1,000 → 1.6 million ly |
| Local Group | 1,000 ly | 20,000 ly → 60 million ly |
| Cosmic web | 1 million ly | 2 million ly → 200 billion ly |

As you zoom, the layers fade into each other. The point the camera looks at moves smoothly from the object you selected, to the **Sun**, to the **galactic centre**, to the **Local Group**. The camera's "up" direction turns from the plane of the planets to the plane of the galaxy, so the Milky Way band in the sky lines up with the galaxy you fly out of.

### Real astronomy

- **Planets**: positions from JPL's approximate orbital elements for the simulated date.
- **Moon**: position from a low-precision lunar formula.
- **Earth's rotation**: Greenwich sidereal time, so the day/night line is correct for the simulated UTC time.
- **Stars, nebulae and galaxies**: placed from their real sky coordinates (RA/Dec or galactic) and measured distances.
- **Galaxy tilts**: M31, M33, M51 and others use their published inclination and position angles.
- **Very distant objects** use *comoving* distance (where they are now, not how far their light travelled); the info panel says so where this applies.

### Honest imagery

| Source | Used for |
|---|---|
| [Solar System Scope](https://www.solarsystemscope.com/textures/) maps, CC BY 4.0 | Earth, Moon, planets, Saturn's rings |
| `threex.planets` map | Pluto only. Its original source was not checked. |
| Wikipedia / Wikimedia Commons | Reference images in the info panels, tagged **Reference image** or **Illustration** |
| Procedural (generated in code) | Galaxy, nebula and cosmic-web visuals, tagged **Procedural render**. Nothing generated is passed off as a photograph. |

---

## 📁 Project structure

```
index.html     page layout and HUD markup
style.css      the 2150-style glass interface
core.js        constants, coordinate frames, orbit maths, noise, formatting
data.js        catalogue: about 110 objects, 27 surface sites, discoveries, scale stages
textures.js    remote texture loading and procedural fallbacks
shaders.js     GLSL: Earth, atmosphere, Sun, rings, particles, Milky Way sky, CMB
layers.js      the five scale layers and the galaxy and cosmic-web generators
ui.js          labels, telemetry, info panel, search, discoveries, ladder, dock
map2d.js       2D map with live day/night line and city lights
textures/      planet maps by Solar System Scope (CC BY 4.0)
three.min.js   Three.js r149 (MIT, see THREE-LICENSE.txt)
app.js         renderer, log-scale camera, fly-to paths, input, deep links
```

---

## 🧰 Tech at a glance

- **Zero dependencies to install**: Three.js r149 is included, everything else hand-written
- **~240 KB of own source**, plus Three.js, no bundler, no framework
- **Custom GLSL shaders** for atmosphere, Sun, rings, galaxies and the CMB
- **Graceful fallbacks**: every remote texture has a procedural backup

---

## 🙏 Credits

- **3D engine**: [Three.js](https://threejs.org), MIT License (`THREE-LICENSE.txt`)
- **Planet maps**: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (see `textures/CREDITS.txt`)
- **Pluto map**: `threex.planets`
- **Reference images**: Wikipedia REST API / Wikimedia Commons (credit and licence on each image's source page)
- **Orbital elements**: JPL Solar System Dynamics, *Approximate Positions of the Planets*
- **Fonts**: Syncopate, Inter, JetBrains Mono (Google Fonts)

## 📜 License

**© 2026 Yash Dhanraj Ail. All Rights Reserved.**

This is **proprietary software**, not open source. The code is public for viewing only.
You may **not** copy, modify, distribute, host, or use any part of it (commercially or otherwise) without prior **written permission** from the author. See [`LICENSE`](LICENSE) for full terms. Three.js, the planet maps and the Wikipedia images belong to their own owners and keep their own terms.

📩 For permission requests, contact via [GitHub](https://github.com/yash262626) or [LinkedIn](https://linkedin.com/in/yashail137code).

---

<div align="center">

**Built by [Yash Dhanraj Ail](https://github.com/yash262626)**

*“The cosmos is within us. We are made of star-stuff.”* — Carl Sagan

</div>
