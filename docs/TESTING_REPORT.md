# Testing report

**Project:** Smart ID Card Designer
**Date:** 2026-12-15
**Build:** `npm run build` succeeded (Vite 5.4.21, 513 modules transformed)
**Tests:** `npm test` — 8 files, 22 tests, 22 passed
**Type check:** `npm run typecheck` — no errors

## Environment

- Windows, Node.js v20.18.1 (portable), npm 10.x
- Browser verification: in-app Chromium against `npm run dev` on `http://localhost:5173`
- Production output inspected in `dist/`

## Results by acceptance criterion

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | Static-only app; no backend/API/auth/database/cloud/analytics/student-data requests | Pass | Source scan test rejects network APIs and runtime third-party URLs. Browser capture showed 133 requests, all to `localhost:5173` (dev-only Vite WebSocket included); zero external origins, zero non-GET requests, zero request bodies with student data. |
| 2 | No hardcoded organization name, logo, colors, or contact details; demo data removable | Pass | `createEmptyOrganization()` uses empty strings and neutral placeholder colors only. Sample rows live only in `src/data/sampleStudents.ts` and are inserted by an explicit button. |
| 3 | Vite + React + TypeScript | Pass | `package.json`, `vite.config.ts`, `tsconfig.json`; build and type-check pass. |
| 4 | Responsive CSS, RTL/LTR, locally bundled Arabic-capable and Latin fonts | Pass | CSS uses logical properties and RTL selectors. Header language toggle changed `document.documentElement.dir` from `ltr` to `rtl` and back. `document.fonts.check()` returned true for Cairo and Inter. A 375 px iframe check reported no horizontal overflow (`documentElement.scrollWidth === clientWidth === 360`, single-column grid, canvas fits). |
| 5 | SheetJS xlsx + PapaParse import; jsPDF, QR library, JSZip export | Pass | Dependencies installed and exercised in browser/unit tests. XLSX test creates an Arabic-header workbook and parses it correctly. |
| 6 | Organization setup with image validation, brand colors, languages, "Remember on this device", clear-data confirmation | Pass | Setup flow completed in browser with fictional data. PNG/JPG/SVG accepted with 2 MB limit; SVG is sanitized through tag/attribute/reference whitelist. Brand preview updates live. Remember toggle wrote `smart-id-card-designer:v1`; clear-data modal reset state and removed both storage keys. |
| 7 | Student CRUD, search, filter, duplicate-ID validation, CSV export | Pass | Browser added sample students and imported a valid row; edit/delete controls, search/status/department filters, selection, and export CSV are present. Unit tests cover case-insensitive duplicate detection and exclusion of the edited row. |
| 8 | CSV/Excel import with row-level error preview | Pass | Uploaded a CSV containing five rows. Preview showed row 2 as importable and flagged row 3 "At least one name...", row 4 "Duplicate student ID already used on row 2.", row 5 "Invalid date 2026-13-01", row 6 "Invalid status unknown". Only the valid row was imported. |
| 9 | Six code-drawn templates; portrait/landscape; custom dimensions; local duplicate/adjust/delete | Pass | All six templates were selected in sequence; canvas aria-label and sampled pixel colors changed for each. Orientation and mm inputs are wired to the canvas. Template page duplicates built-ins into custom templates, opens the editor, and deletes only custom templates. |
| 10 | One canvas engine for preview and export | Pass | `src/lib/cardRenderer.ts` is imported by `CardPreview` and by export paths; PDF embeds the rendered canvas, and ZIP/PNG use the same render callback. |
| 11 | Correct Arabic shaping/bidi, auto font fitting | Pass (with note) | Cairo is bundled and loaded; renderer sets per-text `direction` and uses canvas shaping. Rendering checks "Long name", "Mixed Arabic + English", and "Diacritics" each changed canvas output with no console errors. Text fitting uses measured shrinking/truncation helpers covered by unit tests. No OCR was run; manual visual sign-off of the exported preview is still recommended before production printing. |
| 12 | Optional QR containing only student ID and organization name | Pass | Renderer builds `studentId|orgName`; no URL is stored. QR checkbox is off by default and is included in the live preview/export path. |
| 13 | PNG at 300 DPI, exact-size PDF, optional 3 mm bleed/crop marks, single and batch export | Pass | Exported PNG contained a `pHYs` chunk of 11811 ppm = 300 DPI at 1011 × 638 px. Single PDF had 1 page with MediaBox 242.6457 × 153.0709 pt = 85.6 × 54 mm; batch PDF had 3 pages at the same size. Batch ZIP contained 3 correctly named PNGs. Bleed 0/3 mm and crop-mark checkbox are wired; crop marks require bleed. |
| 14 | Pages: Home, Students, Card Designer, Templates, Organization Settings, Help | Pass | All routes render and are reachable from the navigation. Help links point to `/manuals/USER_MANUAL_EN.md` and `/manuals/USER_MANUAL_AR.md`, which are present in `public/manuals/`. |
| 15 | CSP/security headers and deployment guides for Vercel/Netlify; no env vars | Pass | `netlify.toml` and `vercel.json` include CSP plus Referrer-Policy, X-Frame-Options, nosniff, Permissions-Policy, CORP, and HSTS. `docs/DEPLOYMENT.md` documents both platforms and a generic static host. No environment variable is read by the app. |
| 16 | Bilingual manuals, testing report, explicit unimplemented-feature list | Pass | Manuals and this report are committed under `public/manuals/` and `docs/`. |
| 17 | No major features left as mockups | Pass | CRUD, import, templates, canvas rendering, QR, export, persistence, privacy controls, and help content are implemented, not placeholder UI. |

## Automated test inventory

- `src/test/validation.test.ts` — duplicate IDs, missing fields, dates, status aliases.
- `src/test/import.test.ts` — exact CSV row numbers, row-level issues, Arabic Excel headers and serial dates.
- `src/test/export.test.ts` — exact PDF page size with/without bleed, 300 DPI `pHYs` insertion, safe Arabic file names.
- `src/test/cardRenderer.test.ts` — bidi setup, text fitting, and renderer helpers.
- `src/test/templates.test.ts` — six built-ins, custom/duplicate metadata, geometry validity.
- `src/test/storage.test.ts` — persistence versioning, defaults, and clear-all.
- `src/test/privacy.test.ts` — production source contains no network APIs or runtime third-party URLs (test files are excluded from the scan because they intentionally mention forbidden strings).
- `src/test/App.test.tsx` — privacy notice → setup → application flow.

## Browser verification notes

- Console errors after setup, all template switches, rendering checks, RTL/LTR toggling, import, exports, and clear-all: **0**.
- Network requests containing student data: **0**. All observed requests were same-origin app assets; the only WebSocket was Vite's local HMR socket, which is not present in production builds.
- The exported PNG was opened as a Review-pane preview and its binary chunks were inspected. The PDF page size was read from the PDF MediaBox, and ZIP contents were listed programmatically.
- Deployment was not executed; no live Vercel/Netlify URL was created or tested.

## Not implemented or deliberately excluded

The following are explicit limitations, not hidden gaps:

1. **Backend, API routes, authentication, database, cloud storage, analytics, tracking, and server-side sync** — intentionally excluded by the static/privacy requirement.
2. **Accounts, roles, permissions, sharing links, multi-device sync, and automatic backups** — no user identity model exists.
3. **Server-side validation or authoritative duplicate checks** — all validation is client-side; two different browsers will not know about each other's students.
4. **Student portrait photo upload or face-image field** — the student data model has no photo field; organization logo, signature, and stamp images are supported instead.
5. **Double-sided cards, magnetic stripes, smart-chip encoding, and physical access-control credentials** — output is a single-sided visual card only.
6. **Barcodes other than QR** — no Code128, PDF417, DataMatrix, or similar symbology.
7. **Built-in OS print dialog or print queue management** — export to PNG/PDF is provided; printing is handled by the user's viewer.
8. **Template JSON import/export, template marketplace, or cloud template sync** — templates are local and can be duplicated/edited in the app.
9. **Visual editing of image-box geometry, QR position, decorative pattern type, or canvas drag-and-drop** — the template editor exposes field geometry, field styling, visibility, labels, and colors; deeper changes require editing source/template definitions.
10. **N-up sheets / multiple cards per PDF page** — each PDF page contains one card; batch PDF uses one page per selected student.
11. **Languages beyond English and Arabic** — interface and card language modes are limited to those two.
12. **Automated WCAG/Lighthouse audit and physical-device browser matrix** — not run. A 375 px layout check was performed in Chromium; manual accessibility/device testing is still recommended.
13. **OCR-based verification of Arabic glyph shaping** — not run. Font loading, bidi direction, rendering-check interactions, and exported artifacts were verified; visual sign-off remains a manual step.
14. **Live deployment** — not performed. Configuration and post-deployment checks are documented in `docs/DEPLOYMENT.md`.
