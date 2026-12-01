# COSMOS — The Universe Explorer

An interactive, continuous zoom from Earth's surface to the edge of the observable universe, covering 20 orders of magnitude (10⁶ m to 10²⁷ m) in one camera.

## Run it
- **Easiest:** double-click `index.html` (Chrome or Edge recommended).
- **Or serve it locally:** `python -m http.server 8765`, then open http://localhost:8765

The first load needs internet: Three.js comes from a CDN, the planet textures from GitHub, and the reference images from Wikipedia. If a texture fails to load, a procedural render is used instead and is labelled as one.

## Controls
| Input | Action |
|---|---|
| Drag | Rotate |
| Scroll / pinch | Zoom in or out through the scales |
| Click a label or object | Fly to it and open its data panel |
| `/` or Ctrl+K | Search |
| `+` / `−` | Zoom |
| Space | Pause the simulation |
| `M` | Switch between 2D and 3D |
| `O` | Auto-rotate |
| `L` | Toggle labels |
| `R` | Reset to Earth |
| `F` | Fullscreen |
| Esc | Close the open panel or overlay |

## How it works
- **One log-scale camera.** The distance is stored as log₁₀(metres). Five scene layers are drawn on top of each other, back to front, and each uses its own unit:
  - Solar System: 1,000 km
  - Stellar neighbourhood: 1 ly
  - Milky Way: 1 ly
  - Local Group: 1 kly
  - Cosmic web: 1 Mly

  The layers cross-fade by scale. The camera target moves smoothly from the object you selected, to the Sun, to the Galactic Centre, to the Local Group as you zoom out. The view's "up" direction also turns from the ecliptic plane to the galactic plane on the way out.
- **Real positions:**
  - Planets use JPL approximate Keplerian elements for the simulated date.
  - The Moon's position comes from a low-precision lunar series.
  - Earth's rotation follows Greenwich sidereal time, so day/night is correct for the simulated UTC time.
  - Stars, nebulae and galaxies are placed from their real RA/Dec (or galactic l/b) and measured distances.
- **Imagery:**
  - Planet maps are NASA-derived equirectangular textures: Blue Marble / Black Marble for Earth, LRO-derived for the Moon.
  - Info panels pull each object's lead image from its Wikipedia article (Wikimedia Commons) and label it as a reference image or an illustration.
  - Galaxy, nebula and cosmic-web visuals are procedural and are labelled as such.
- **Scale honesty:** distances are real. Labels mark objects that would be sub-pixel. For the most distant objects, positions use comoving distance, and the info panel says so.

## Files
| File | Contents |
|---|---|
| `core.js` | Constants, coordinate transforms (ecliptic, equatorial, galactic), Kepler solver, noise, formatting |
| `data.js` | Scientific catalogue: about 120 objects, 27 surface sites, the stages and the discoveries |
| `textures.js` | Remote texture loading and procedural fallbacks |
| `shaders.js` | GLSL for the Earth (day/night/specular/city lights), atmosphere, Sun, rings with planet shadow, particles, Milky Way sky, CMB shell |
| `layers.js` | The five scale layers, the Milky Way generator, Andromeda and Triangulum particle galaxies, the cosmic web and Laniakea flows |
| `ui.js` | HUD, labels and picking, telemetry, info panel, search, discoveries, scale ladder |
| `map2d.js` | 2D equirectangular map with a live terminator and city lights |
| `app.js` | Renderer, camera, cinematic flight paths, input handling |
