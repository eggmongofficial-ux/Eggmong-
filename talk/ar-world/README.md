# EGGMONG · AR World — Interactive 3D Explorer (Private Preview)

Live: `https://eggmong.net/talk/ar-world/` (noindex, nofollow)

## What this is

An **interactive 3D explorer** drawn live on a Canvas 2D surface with a small built-in 3D renderer. Zero external libraries, zero external AI, zero uploads, zero camera access.

Honest badge: `Interactive 3D View · Device AR Preview`

## Four 3D worlds

1. **Ocean** — `Coral Reef & Sea Friends` (coral, clownfish, sea turtle, jellyfish)
2. **Space** — `Solar System Orbit` (Sun, Earth with Moon, Mars, Saturn, plus Mercury and Venus)
3. **Human Body** — `Heartbeat & Lungs` (heart, lungs, trachea, diaphragm) — gentle learning view, **not medical advice or a diagnosis**
4. **Science** — `Plant Growth & Water Cycle` (Sun, cloud, rain, pond, plant)

## Interaction

- **Drag** the scene to rotate (yaw and pitch)
- **Zoom − / +** buttons and **Reset view**
- **Tap a glowing dot** (or a hotspot name below the scene) to inspect it
- **Age-band fact switcher** — `BABY 2–4`, `KIDS 4–6` (default), `JUNIOR 6–8`, `EXPLORER 8–12`
- **Hear it** — browser `speechSynthesis` reads the fact (device voice only)
- **Quick 2-question explorer check** with stars and a celebration dialog

## Real AR vs Interactive 3D

- Calm badge `Interactive 3D View · Device AR Preview` is always shown
- **Check Real AR Support** button runs an honest capability check:
  - `navigator.xr.isSessionSupported('immersive-ar')` (WebXR)
  - iPhone / iPad QuickLook (ARKit, USDZ) explanation
  - Android ARCore / Scene Viewer (GLB) explanation
- Result always explains: `Your browser is using Interactive 3D Mode — real room-scale AR needs WebXR/ARCore/ARKit with GLB/USDZ models.`
- **Never opens the camera and never fakes a camera overlay**

## Files

- `index.html` — layout + inline SVG world icons
- `style.css` — EGGMONG cream / amber / navy theme (`../../fonts/jua-latin.woff`, `../../img/char-*.jpg`)
- `app.js` — Canvas 2D 3D renderer, 4 scenes, hotspots, age-band facts, quiz, AR capability check

## Limitations

- Interactive 3D only — not real room-scale AR; no GLB/USDZ AR models are bundled
- WebXR / ARCore / ARKit results depend on the device and browser
- TTS voice depends on the device/browser; a read-together fallback note is shown if unavailable
- Real AR would need a separate approved design, AR model production, and device testing
