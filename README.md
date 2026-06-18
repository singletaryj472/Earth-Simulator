# Planet Earth — Photorealistic 3D Simulation

An interactive, real-time 3D simulation of a spinning Earth, built with [Three.js](https://threejs.org/) and WebGL. No build step, no dependencies to install — it's a static site that runs straight from `index.html`.

![Earth simulation](https://img.shields.io/badge/Three.js-r0.160-blue) ![No build](https://img.shields.io/badge/build-none-brightgreen)

## Features

- **Photorealistic Earth** — day surface, ocean specular highlights, and a terrain normal map for relief.
- **Night side** — a custom GLSL shader fades in glowing city lights only on the hemisphere facing away from the sun.
- **Drifting clouds** — a semi-transparent cloud layer that rotates and slowly evolves.
- **Atmospheric glow** — a Fresnel rim-light shader that brightens along the sunlit limb.
- **Orbiting Moon** — a textured Moon on a tilted orbit.
- **Time-of-day sun slider** — scrub the sun's position and watch the day/night terminator and city lights sweep across the globe.
- **Selectable cities** — eight major cities with labels that fade in as they rotate into view; click a city to fly the camera to it.
- **Bloom post-processing** — an UnrealBloom pass for the lit-up, flashy look.
- **Drag to orbit, scroll to zoom** — full camera control via OrbitControls.

## Controls

| Control | What it does |
| --- | --- |
| Spin | Rotation speed of the Earth (also resumes spin after a city fly-to) |
| Sun | Time of day — moves the sun around the globe |
| Glow | Bloom intensity |
| Clouds / Lights / Moon / Cities | Toggle each layer on or off |
| City chips | Fly the camera to the selected city |

## Run locally

Because the page loads modules and textures over HTTPS, the most reliable way to view it is through a local web server:

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000
```

Or use the **Live Server** extension in VS Code. Opening `index.html` directly (double-click) works in most modern browsers too.

## Publish to GitHub Pages

1. Create a new repository on GitHub (e.g. `earth-simulation`).
2. Push these files to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Photorealistic 3D Earth simulation"
   git branch -M main
   git remote add origin https://github.com/<your-username>/earth-simulation.git
   git push -u origin main
   ```

3. In the repo, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose **`main`** / **`/ (root)`**, and save.
5. After a minute your site will be live at `https://<your-username>.github.io/earth-simulation/`.

## Tech stack

- [Three.js](https://threejs.org/) `0.160.0` (loaded from [esm.sh](https://esm.sh/))
- WebGL with custom GLSL shaders for night lights and atmosphere
- `EffectComposer` + `UnrealBloomPass` for post-processing
- [Tabler Icons](https://tabler.io/icons) webfont for UI icons

## Credits

- Earth and Moon textures from the [Three.js](https://github.com/mrdoob/three.js) example assets (derived from NASA imagery).
- Built with Three.js and the WebGL API.

## License

Released under the [MIT License](LICENSE). Note that the planetary textures are from the Three.js project and carry their own respective licenses.
