# Campus Walk — Gallaudet University

Campus Walk is a 15-stop guided 3D tour for prospective students, families, and first-time visitors. It places campus landmarks on a north-up campus layout with mapped footprints, streets, paths, athletic fields, and lidar terrain. The guided sequence includes the North Residence Halls and Upper Dining Plaza viewpoints. **Jump to a terrain viewpoint** opens either of those numbered stops directly. This is a student project. For campus directions, use [Gallaudet’s official map](https://gallaudet.edu/wp-content/uploads/2022/01/GU_Campus_Map_8.5x11-FINAL.pdf).

[Open the live tour](https://gallaudet-campus-walk.zander-herbold55.chatgpt.site)

![A low-poly model of the Florida Avenue Front Gate from the Campus Walk tour](public/stops/front-gate.jpg)

## Run locally

Use Node.js 22.12 or newer and npm. Download the free [Polyfork University kit](https://polyfork.dev/kit/university-959b66) as described below for its lighting module, then run these commands from the repository root. Replace the ZIP path with your download’s location.

```sh
mkdir -p public/kit/university
unzip -q "/path/to/kit-university-959b66.zip" 'stage.mjs' '_internal/stage.mjs' 'LICENSE.txt' -d public/kit/university
npm install
npm run dev
```

Open the local URL printed by Vite. The setup above enables the 3D scene. You can run the illustrated tour without the kit. Use `npm test` to check the route data, `npm run build` to generate `dist/`, and `npm run preview` to serve the production build locally.

## Polyfork setup

1. Sign in to [Polyfork](https://polyfork.dev/) with a free account. Download the University ZIP from its kit page or request a temporary download link with the Polyfork MCP tool `get_kit` and kit ID `university-959b66`.
2. For Codex asset discovery, connect the MCP server with `codex mcp add polyfork --url https://polyfork.dev/mcp/account` and `codex mcp login polyfork`. Run `who_am_i` to confirm the connection.
3. If you use a key for a local API download, copy `.env.example` to `.env` and fill in `POLYFORK_KEY`. The browser needs neither a key nor a Polyfork account. Keep the raw ZIP and extracted kit source out of Git.

## Housing and schools

The five residence hall stops follow Gallaudet’s 2026–27 housing listing. Benson Hall remains visible on the map and is closed for renovation during that academic year. The school stops use the main exterior footprints for the Model Secondary School for the Deaf (MSSD) and Kendall Demonstration Elementary School (KDES).

[Gallaudet housing listing](https://gallaudet.edu/residence-life-housing/room-rates-for-on-campus-housing/) · [Clerc Center demonstration schools](https://clerccenter.gallaudet.edu/demonstration-schools/)

## Edit the tour

The stops live in [src/waypoints.json](src/waypoints.json). Edit each stop’s order, title, category, description, camera `position`, `lookAt` target, `kitPart`, photo path, source link, and estimated visit time. Camera coordinates are in metres. If you add or reorder a stop, update the mapped landmark checks and the route expectations in [test/tour.test.js](test/tour.test.js). New legs use a generated flyover. To specify turns for a particular leg, update [src/tour.js](src/tour.js). Check the forward and backward camera paths in the production preview.

## Elevation and garage modeling

The ground mesh uses the District’s 2022 bare-earth lidar. The published raster has one-metre source resolution, sampled here at about five metres and stored as decimetres relative to a 20-metre datum in [src/terrain-data.json](src/terrain-data.json). The north residence halls sit on the modeled rise. Hanson Plaza’s upper walkway and its lower garage access are separate geometry, informed by OpenStreetMap’s stacked paths and the Lincoln Circle panorama.

The campus model includes Hanson East and West, Sixth Street, Field House, MSSD, and KDES parking structures. Field House has a parking surface over a recessed garage behind the building. [Gallaudet’s description of the surface lot and underground garage](https://gallaudet.edu/athletics/field-house/) Gallaudet’s parking information and the mapped footprints locate the garages. Garage dimensions, internal layouts, ramps, deck heights, and the building connections are simplified estimates. The model is for orientation and should not be used for parking access, clearance, or accessibility planning.

The KDES upper deck runs along the north side of the school and connects to the hillside stairs. The recessed lower level is a simplified volume. [Google Maps satellite view](https://www.google.com/maps/@38.90935,-76.98955,19z/data=!3m1!1e3) · [Google Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=38.909255,-76.9896359)

## Credits and licensing

- Campus boundaries, building footprints, streets, paths, and pitches in [src/campus-map.json](src/campus-map.json) come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the Open Database License. Coordinates were converted to local metres. The front gate placement and track outline are approximate. [View the OpenStreetMap area](https://www.openstreetmap.org/#map=17/38.9067/-76.9940)
- Terrain elevations are derived from [DC GIS 2022 Hydro Enforced Digital Terrain Model](https://catalog.data.gov/dataset/2022-lidar-hydro-enforced-digital-terrain-model) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source was sampled and locally adjusted for illustrated garage approaches.
- Garage and residence references include [Gallaudet parking zones](https://gallaudet.edu/public-safety/parking-and-traffic-information/zone-parking-locations-and-restrictions/), [Gallaudet residence halls](https://gallaudet.edu/residence-life-housing/university-residence-halls/), [Field House garage notes](https://gallaudetbison.com/news/2023/8/30/general-field-house-entrance-and-parking-garage-renovations.aspx), and [August 2022 Google Street View at Lincoln Circle](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=38.9084471,-76.9924256&heading=30). Street View was used as a visual reference.
- Landmark placement was cross-checked against the [official Gallaudet campus map](https://gallaudet.edu/wp-content/uploads/2022/01/GU_Campus_Map_8.5x11-FINAL.pdf) and [Google Maps](https://www.google.com/maps/@38.9067,-76.9940,17z). The app draws its own map and uses no Google Maps tiles or imagery.
- [Clock Tower](https://polyfork.dev/asset/clock-tower-752081), [Campus Bench](https://polyfork.dev/asset/campus-bench-0d6036), [Campus Map Board](https://polyfork.dev/asset/campus-map-board-90e067), [Campus Railing Run](https://polyfork.dev/asset/campus-railing-run-2ceb3e), [Bleacher Stand Run](https://polyfork.dev/asset/bleacher-stand-run-1627c2), and [Oak Tree](https://polyfork.dev/asset/oak-tree-50ee7c) meshes are by Polyfork under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The meshes are unmodified. The application adjusts their placement, rotation, and scale.
- The University kit's stage module is used under the [Polyfork license](https://polyfork.dev/licensing). The stop images come from the project's 3D scene.

## Testing and limitations

The tour uses elevated exterior views and selected lower-angle parking views. Building heights, façades, roofs, landscaping, and props are illustrative. The overview connects the stops in tour order. For pedestrian directions, use the official map or Google Maps. If WebGL or the kit fails, visitors can still advance through the images and descriptions. Verified the live site while signed out in desktop Chrome on macOS and in an emulated iPhone 14 viewport with touch. Local testing also covered the animated loop, backward navigation, and repeated input during a transition. Physical phone testing is pending.
