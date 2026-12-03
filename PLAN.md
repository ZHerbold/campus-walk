# Campus Walk — Gallaudet University

Due December 3, 2026.

## Goal and audience

Build a 20-stop guided 3D introduction to Gallaudet University for prospective students, families, and first-time visitors. Help visitors recognize the campus entrance and landmarks connected to its history, academics, student life, and athletics.

## Scope

Use Vite, three.js, and the free Polyfork University kit in a static site. Support desktop and mobile browsers, touch and keyboard navigation, and a text tour if 3D is unavailable. Use mapped geography with illustrative building elevations and low-poly props. Link to Gallaudet’s official map for directions. Visitor accounts, live data, and free roaming are out of scope.

## Milestones

| Target | Milestone | Acceptance check |
| --- | --- | --- |
| Dec 1 | M1 Setup | Free Polyfork MCP account confirmed, kit downloaded, local development server opens |
| Dec 1 | M2 Campus | Mapped campus, selected Polyfork assets, golden lighting, and the field render smoothly |
| Dec 2 | M3 Waypoints | Stops appear in order, paths clear scene geometry, and the last stop returns to the gate |
| Dec 2 | M4 Tour UI | Visitors finish the loop by touch or keyboard with readable progress, images, and descriptions |
| Dec 3 | M5 Ship | Public repository and signed-out live URL work, README reproduces the setup, and desktop and phone checks are recorded |

## Asset list

| Order | Stop | Polyfork assets |
| --- | --- | --- |
| 1–5 | Front Gate, Sixth Street Garage, Chapel Hall, University Library, and Hall Memorial Science Labs | Campus railings, Clock Tower, Campus Bench, and Campus Map Board |
| 6–9 | LLRH6, Ballard West, North Residence Halls overview, and Ballard North | Mapped residence hall exteriors with campus trees and benches |
| 10–13 | MSSD Garage, MSSD, KDES, and KDES Garage | Mapped schools and simplified parking decks |
| 14–17 | Carlin Hall, Upper Dining Plaza, Hanson Plaza, and Clerc Hall | Mapped residence halls, upper dining terrace, and lower garage approach |
| 18–20 | Ely Center, Field House Garage, and Hotchkiss Field and Berg Track | Campus Bench, surface lot over the recessed garage, and Bleacher Stand Run |

Oak Tree meshes dress the mapped grounds. OpenStreetMap supplies the campus boundary, footprints, streets, paths, and fields. The official campus map and Google Maps serve as visual references.

## Risks

- Keep mapped footprints and road geometry. Use inexpensive props where they fit. Record missing assets and request them through Polyfork with approval.
- Lower resolution and shadow cost if the scene runs slowly on phones. Use original models if the free remix allowance runs low.
- Keep credentials and the kit ZIP out of Git and the deploy. Include only assets used by the application in the runtime.
- Verify the library location and link to the university’s hours page instead of copying a schedule.

## Changelog

- Dec 1 · Adapted the generic route to Gallaudet and confirmed free access to the University kit. Chose a stylized model and low-poly extras to fit the deadline.
- Dec 1 · Built the tour using the kit’s published layout, elevated camera views for indoor stops, and locally captured images. Passed desktop Chrome and emulated touch checks.
- Dec 1 · Selected Sites for static hosting because Netlify required an account claim for a durable URL. Physical phone verification is pending.
- Dec 1 · Published the public GitHub repository and Sites deployment. Built from a clean GitHub clone using the README and verified the signed-out live tour in desktop Chrome and an emulated phone browser.
- Dec 2 · Rebuilt the scene from mapped geography, added a north-up overview, and selected six Polyfork props. Reframed all six stops around their actual landmark locations.
- Dec 2 · Added measured terrain from DC GIS, updated all six camera views, and modeled the north residence rise, Hanson Plaza’s upper dining approach and lower deck, and the Sixth Street, Field House, MSSD, and KDES garages. Added optional detail views and refreshed the illustrated fallback.
- Dec 3 · Expanded the guided tour from six to 13 stops. Added the five residence halls listed for 2026–27 housing, MSSD, and KDES. Refreshed building heights, camera paths, progress, and illustrated fallbacks.
- Dec 3 · Included all seven terrain and parking viewpoints in the 20-stop route. Replaced the exposed Field House deck with a low-profile surface lot and an underground level.
