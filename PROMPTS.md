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
