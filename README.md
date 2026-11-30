# TF-90X 3D Turbofan Engine Teardown

Interactive 3D twin-spool high-bypass turbofan engine built from scratch in vanilla Three.js. No external 3D models or Blender files, every stage is generated procedurally in code.

## What it does
- 9 axial stages built procedurally: spiral titanium spinner, 22-blade wide-chord fan, composite nacelle, 3-stage LP compressor, 5-stage HP core compressor, annular combustor with 16 copper fuel injectors, HPT/LPT turbine stages, coaxial twin-spool shafts, and a 16-petal afterburner nozzle.
- Exploded teardown slider (0% to 100%) with smooth spring motion so you can pull the whole engine apart along its axis.
- Throttle and afterburner control with N1/N2 dual-spool RPM, dynamic nozzle petals, combustor heat glow, airflow particles, and Mach shock diamonds.
- Clickable 3D part inspection. Click any stage on the engine or in the left sidebar to see its alloy, operating specs, and role.
- Light studio and dark lab modes, cutaway/x-ray/wireframe views, live telemetry (thrust, RPM, EGT, FPS), and a procedural Web Audio turbine synth.

## Controls & Shortcuts
| Input | Action |
| :--- | :--- |
| `1` to `4` | Switch view mode (Solid, Cutaway, X-Ray, Wireframe) |
| `D` | Toggle dark / light mode |
| `H` | Hide / show HUD panels for clean recordings |
| `Space` | Toggle Auto Tour |
| `R` or double-click | Reset camera to ISO view |
| Click stage / `Esc` | Open or close 3D part inspection card |

## Run locally
No build step needed. Serve the folder with any static server:

```bash
python3 -m http.server 8787
```

Open `http://localhost:8787` in your browser.

## Deploy on GitHub Pages
1. Go to Settings > Pages in this repo.
2. Under Build and deployment, pick Deploy from a branch, select `main` and `/ (root)`, then save.

## License
MIT
