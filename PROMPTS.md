# Prompt history

## 2026-12-01 10:05:00 EST · Codex

**Prompt:** Find the latest downloaded pdf (the one about polyfork and university project) and move it here

**MCP calls:** None.

**Result:** Moved the Campus Walk PDF from Downloads into the project folder.

## 2026-12-01 10:06:21 EST · Codex

**Prompt:** I want you to read the PDF and write out a plan following that PDF.

**MCP calls:** Polyfork `get_kit`, `get_terrain`, `who_am_i`, `search_assets`, `find_matching`, `preview_scene`.

**Result:** Wrote the six-stop plan. The user selected Gallaudet University and confirmed the December 3 deadline.

**Kept / changed:** Kept the brief’s six-stop tour and changed the locations to real Gallaudet landmarks.

## 2026-12-01 15:59:38 EST · Codex

**Prompt:** Implement the plan.

**MCP calls:** Polyfork `get_kit` and Sites deployment tools.

**Result:** Built the six-stop tour, captured rendered views, and verified keyboard navigation, emulated touch, and the illustrated fallback.

**Kept / changed:** Kept the free University scene. Added lab and athletics props, elevated camera views, and six stop images. Used Sites for the public deployment because Netlify required an account claim.

**Verification note:** Published the GitHub repository and the live tour. A clean clone built successfully. The signed-out desktop and emulated phone checks passed.

## 2026-12-02 23:26 EST · Codex

**Prompt:** Can you build the campus according to the actual map of Gallaudet? I want you to pull the appropiate parts and you should also use Google maps to see where things lies.

**MCP calls:** Polyfork `get_kit` and `search_assets`. Sites `get_site`, `create_source_repository_write_credential`, `save_site_version`, and `deploy_site_version`.

**Result:** Rebuilt the six-stop tour from open campus map geometry, using Gallaudet’s official map and Google Maps to check the layout. Added a north-up overview and captured a new image for each stop.

**Kept / changed:** Kept the six stop descriptions, controls, illustrated fallback, and Polyfork lighting. Replaced the generic kit layout with mapped footprints and paths. Pulled six appropriate low-poly props and removed the unused lab and field tiles.

## 2026-12-02 23:54 EST · Codex

**Prompt:** Do you have access to elevation information? some of the dorms at the north side sits up on a second level? The cafeteria also is on a "second" level. I also want you to try and model parking garages too. Can you use street view too?

**MCP calls:** Google Street View via Chrome. Sites `get_site`, `create_source_repository_write_credential`, `save_site_version`, and `deploy_site_version`.

**Result:** Used DC GIS lidar to model ground elevations, checked campus landmarks against Gallaudet references and Google Street View, and added separate structures for parking decks and the raised dining approach.

**Kept / changed:** Kept the six-stop guide and updated its scenery and fallback images. Added terrain and parking views for the northern residence halls, Hanson Plaza and its upper dining approach, Sixth Street, Field House, MSSD, and KDES. Exterior garage details and deck dimensions are approximations.

## 2026-12-03 00:11 EST · Codex

**Prompt:** Lets add more stops, lets include the current dorms and MSSD and KDES.

**MCP calls:** Sites `get_site`, `create_source_repository_write_credential`, `save_site_version`, and `deploy_site_version`.

**Result:** Expanded the route to 13 stops using Gallaudet’s 2026–27 housing list and the schools’ official information. Added new camera views and illustrated fallbacks.

**Kept / changed:** Kept the six original landmarks and the return from Hotchkiss Field to the gate. Added LLRH6, Ballard West, Ballard North, Carlin Hall, Clerc Hall, MSSD, and KDES. Benson Hall remains in the scene during its renovation.

## 2026-12-03 00:29  · Codex

**Prompt:** The field house garage looks weird, and I want all  of the new points of interest to be part of the tour

**MCP calls:** Google Street View via Chrome. Sites `get_site`, `create_source_repository_write_credential`, `save_site_version`, and `deploy_site_version`.

**Result:** Used Gallaudet’s parking description, mapped site geometry, and Street View to rebuild Field House Garage as a surface lot above a recessed underground level. Added all seven terrain and parking viewpoints to the guided sequence.

**Kept / changed:** Kept the 13 prior stops and the Hotchkiss Field finale. Changed the terrain and parking selector into a shortcut to the same numbered tour stops and refreshed the Field House garage image.

## 2026-12-03 00:38 EST · Codex

**Prompt:** keep going

**MCP calls:** None.

**Result:** Continued verification of the published 20-stop tour and confirmed that the live Field House image matches the corrected build.

**Kept / changed:** Kept the published route and garage model.

## 2026-12-03 00:42 EST · Codex

**Prompt:** Lets go ahead and remove the garages as stops

**MCP calls:** Sites `get_site`, `create_source_repository_write_credential`, `save_site_version`, and `deploy_site_version`.

**Result:** Reduced the guided route to 15 stops by removing the garage viewpoints from navigation and the jump menu.

**Kept / changed:** Retained the campus garage models, the residence halls, both schools, and the North Residence Halls and Upper Dining Plaza viewpoints.

## 2026-12-03 02:21 EST · Codex

**Prompt:** Looks good. Can you check KDES garage though?

**MCP calls:** Computer Use (Chrome) for Google Maps satellite imagery and Street View. Web search for Gallaudet Public Safety's parking information.

**Result:** Gallaudet lists upper and lower garage levels. The imagery shows a long, narrow upper parking deck running along the north side of KDES, with a low concrete parapet and a stair connection to the hillside. The model uses a compact, freestanding two-deck garage. The imagery did not verify the lower-level layout.

**Kept / changed:** Recorded the review. The garage geometry and 15-stop tour were left as they were.

## 2026-12-03 02:36 EST · Codex

**Prompt:** Can you go ahead and fix that

**MCP calls:** Sites `get_site`, `create_source_repository_write_credential`, `save_site_version`, and `deploy_site_version` for the existing Campus Walk site.

**Result:** Rebuilt the KDES garage from the satellite and Street View references checked in the previous task. Matched the long upper deck, concrete parapets, and hillside stair connection to the school and terrain. The lower level is represented by a recessed volume because its layout was unverified. Checked the updated scene in Chrome, refreshed the illustrated KDES view, and ran the tests and production build.

**Kept / changed:** The tour still has 15 stops, with KDES at stop 10 and the garages outside the guided route. Updated the KDES garage geometry, the illustrated school view, and the source notes.
