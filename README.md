# Campus Walk — Gallaudet University

Campus Walk is a six-stop guided 3D tour for prospective students, families, and first-time visitors. It introduces real Gallaudet landmarks in a stylized Polyfork model. This is a student project. For campus directions, use [Gallaudet’s official map](https://gallaudet.edu/wp-content/uploads/2022/01/GU_Campus_Map_8.5x11-FINAL.pdf).

[Open the live tour](https://gallaudet-campus-walk.zander-herbold55.chatgpt.site)

![A low-poly model of the Florida Avenue Front Gate from the Campus Walk tour](public/stops/front-gate.jpg)

## Run locally

Use Node.js 22.12 or newer and npm. Download the free [Polyfork University kit](https://polyfork.dev/kit/university-959b66) as described below, then run these commands from the repository root. Replace the ZIP path with your download’s location.

```sh
mkdir -p public/kit/university
unzip -q "/path/to/kit-university-959b66.zip" '*.mjs' LAYOUT.json kit.json LICENSE.txt -d public/kit/university
npm install
npm run dev
```

Open the local URL printed by Vite. The setup above enables the 3D scene. You can run the illustrated tour without the kit. Use `npm test` to check the route data, `npm run build` to generate `dist/`, and `npm run preview` to serve the production build locally.

## Polyfork setup

1. Sign in to [Polyfork](https://polyfork.dev/) with a free account. Download the University ZIP from its kit page or request a temporary download link with the Polyfork MCP tool `get_kit` and kit ID `university-959b66`.
2. For Codex asset discovery, connect the MCP server with `codex mcp add polyfork --url https://polyfork.dev/mcp/account` and `codex mcp login polyfork`. Run `who_am_i` to confirm the connection.
3. If you use a key for a local API download, copy `.env.example` to `.env` and fill in `POLYFORK_KEY`. The browser needs neither a key nor a Polyfork account. Keep the raw ZIP and extracted kit source out of Git.

## Edit the tour

The six stops live in [src/waypoints.json](src/waypoints.json). Edit each stop’s order, title, category, description, camera `position`, `lookAt` target, `kitPart`, photo path, source link, and estimated visit time. Camera coordinates are in metres. If you add or reorder a stop, update the matching legs in [src/scene.js](src/scene.js) and the route expectations in [test/tour.test.js](test/tour.test.js). Check the forward and backward camera paths in the production preview.

## Credits and licensing

- The [University kit](https://polyfork.dev/kit/university-959b66) uses the Polyfork license. The tour uses its layout and lighting with custom landmark views, a compact field, and duplicated bleachers. The license allows commercial project use and restricts redistributing the raw source as standalone assets. [Polyfork licensing](https://polyfork.dev/licensing)
- [Oscilloscope Bench Station](https://polyfork.dev/asset/oscilloscope-bench-station-495b09), [Running Track Tile](https://polyfork.dev/asset/a-running-track-tile-daf991), and [Turf Pitch Tile](https://polyfork.dev/asset/turf-pitch-tile-aca1ef) are by Polyfork under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The meshes are unmodified. The app positions, repeats, and rotates them in the scene.
- Tour facts link to Gallaudet University sources. The stop images were captured from the project’s own 3D scene.

## Testing and limitations

The tour uses elevated camera views for the model’s interior rooms. The scenes are stylized approximations, and the layout should be used for orientation only. If WebGL or the kit fails, visitors can still advance through the images and descriptions. Verified the live site while signed out in desktop Chrome on macOS and in an emulated iPhone 14 viewport with touch. Local testing also covered the animated loop, backward navigation, and repeated input during a transition. Physical phone testing is pending.
