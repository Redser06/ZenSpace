# Changelog

## 2.5.0 — 2026-08-10

### Added
- `package.json` with Vite dev server and Vitest test runner.
- `ZenSpaceState` single-source-of-truth state manager in `js/state.js`.
- Real derived dashboard metrics: ergonomic score, device count, room area, and budget/power/cable totals.
- Missing FloorplanEditor methods: `addItem`, `rotateSelected`, `deleteSelected`, `calculateClearances`.
- Real item rotation rendering and rotated hit detection in the floorplan canvas.
- Touch event support for floorplan canvas (mobile/tablet drag).
- High-DPI (Retina) canvas rendering for crisp floorplan and ergonomics diagrams.
- Monitor size input in ergonomics panel and live eye-distance output.
- Mount placement and cable inputs in the Add Gear modal.
- `aria-label` attributes and `role="tab"` / keyboard handlers for navigation.
- Header action handlers: New Project, Settings, and mobile hamburger drawer toggle.
- `VERSION` file and this `CHANGELOG.md`.

### Fixed
- Runtime crash caused by missing `calculateClearances()` in `js/floorplan.js`.
- Missing `rotateSelected()` / `deleteSelected()` methods.
- Invisible modals: added `.modal-overlay.active` CSS rule.
- Unhandled `fetch('./data/presets.json')` now has try/catch and fallback defaults.
- Saved floorplan items are now restored from LocalStorage on load.
- Ergonomics canvas stretching by matching internal height to parent `clientHeight`.
- Ergonomic constants aligned with UI copy (seated eye height -10cm, dog cable clearance >40cm).
- `resCameraAngle` now reflects the computed tilt derived from viewing distance.
- Clipboard copy now catches failures and falls back to `document.execCommand('copy')`.
- Equipment cost summary now uses locale formatting to avoid raw decimals.
- Exported Supabase SQL no longer exposes public read access; uses authenticated-user policy stubs with a clear production-hardening comment.
- Exported schema now includes `floorplan_items`, `cable_checklist`, and `ergonomics_profiles` tables, with room dimensions mapped to `room_width_m` / `room_depth_m`.
- LocalStorage schema includes a version field for future migrations.

### Removed
- Unused `css/components.css` and `css/floorplan.css` dead stylesheets.
- Orphaned `js/moodboard.js` and unused `data/books.json` (README updated to match).
