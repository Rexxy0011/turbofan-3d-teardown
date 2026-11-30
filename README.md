# TF-90X — Interactive 3D Turbofan Engine Teardown

An interactive, procedural 3D twin-spool high-bypass turbofan jet engine built in vanilla **Three.js** with real-time exploded teardown kinematics, cutaway/X-ray/wireframe modes, clickable 3D part inspection callouts, airflow streamlines, Mach shock-diamond afterburner physics, and a procedural Web Audio jet turbine synth.

## Features
- **9 Procedural 3D Axial Assemblies:** Titanium spiral spinner, 22-blade wide-chord fan, composite nacelle, 3-stage LP compressor, 5-stage HP core compressor, glowing annular combustor with 16 copper fuel injectors, HPT/LPT turbine stages, coaxial twin-spool shafts, and a 16-petal vectoring afterburner nozzle.
- **Interactive Controls:** Exploded teardown slider (`0%–100%`), throttle & afterburner spool control, `SOLID` / `CUTAWAY` / `X-RAY` / `WIREFRAME` render modes, `DARK / LIGHT` studio toggle, `HIDE HUD` recording mode, `AUTO TOUR`, and Web Audio turbine sound synthesis.
- **Clickable 3D Part Inspection:** Click any stage on the 3D engine (or in the stage list) for a live 3D-tracked engineering spec callout.
- **Live Telemetry HUD:** Real-time thrust (`kN`), dual-spool N1/N2 RPM, exhaust gas temperature (`°C`), and nozzle exit area (`%`).

## Keyboard Shortcuts & Controls
| Input | Action |
| :--- | :--- |
| `1` – `4` | Switch render mode (`SOLID`, `CUTAWAY`, `X-RAY`, `WIREFRAME`) |
| `D` | Toggle **Dark Aerospace Lab** / **Light Studio CAD** mode |
| `H` | Hide / Show HUD panels for clean screen recordings |
| `Space` | Toggle cinematic **Auto Tour** orbit + teardown cycle |
| `R` / Double-Click | Smoothly reset camera to ISO framing |
| Click Stage / `Esc` | Open or dismiss floating 3D-tracked part inspection callout |

## Run Locally
Zero build step required — serve the directory with any static HTTP server:

```bash
python3 -m http.server 8787
```

Then open `http://localhost:8787`.

## Deploy to GitHub Pages
Because this project uses native ES modules with zero build step, you can publish a live interactive demo in 10 seconds:
1. Open **Settings → Pages** on this repository.
2. Under **Build and deployment**, select **Deploy from a branch** → `main` / `/ (root)` and click **Save**.

## License
MIT © 2026 Rexxy0011
