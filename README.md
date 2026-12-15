# Smart ID Card Designer

A privacy-first, static, browser-only application for designing and exporting single-sided student ID cards. There is no backend, no account system, no database, no analytics, and no request that carries student data. All processing happens in the browser.

## What is included

- **Home** — quick status and entry points.
- **Students** — add, edit, delete, search, filter, select, export CSV, and import CSV/XLSX with row-level error previews.
- **Card Designer** — one live canvas preview shared by PNG/PDF export; six built-in templates; portrait/landscape; custom millimetre dimensions; optional QR; bleed/crop marks; single and batch exports.
- **Templates** — preview, use, duplicate, locally edit, and delete custom templates. Built-in templates cannot be deleted.
- **Organization Settings** — organization names, officials, contact details, brand colors, logo/signature/stamp images, language settings, local persistence toggle, and clear-all confirmation.
- **Help** — quick-start guidance and links to the English and Arabic manuals.

## Privacy model

- The app starts with an explicit privacy notice.
- Nothing about students or the organization is saved unless **Remember on this device** is enabled.
- When enabled, data is stored only in this browser under `smart-id-card-designer:v1`; onboarding flags use `smart-id-card-designer:onboarding:v1`.
- **Clear all local data** removes both keys and resets the current session after confirmation.
- Demo students are isolated in `src/data/sampleStudents.ts` and are only added when the user clicks **Load removable sample students**.
- No organization name, logo, brand color, or contact detail is hardcoded. Default colors are neutral placeholders shown before the organization is configured.

## Technology

- Vite 5 + React 18 + TypeScript
- SheetJS (`xlsx`) for Excel import/export, PapaParse for CSV
- jsPDF for PDF, JSZip for batch PNG, `qrcode` for QR generation
- Locally bundled Cairo (Arabic) and Inter (Latin) fonts via Fontsource
- Single canvas renderer: `src/lib/cardRenderer.ts`
- Hash-based routing so static hosts work without server rewrites

## Requirements

- Node.js 20 or newer (Node 20 LTS recommended)
- npm 10 or newer

## Local development

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

## Quality checks

```bash
npm run typecheck
npm test
npm run build
```

- `npm test` runs the Vitest suite (22 tests).
- `npm run build` type-checks and writes the static site to `dist/`.
- `npm run preview` serves the production build locally.

## Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for Vercel, Netlify, and generic static-host instructions. No environment variables are required.

## Documentation

- [Deployment guide](docs/DEPLOYMENT.md)
- [Testing report](docs/TESTING_REPORT.md)
- [English user manual](public/manuals/USER_MANUAL_EN.md)
- [Arabic user manual](public/manuals/USER_MANUAL_AR.md)

## Known limitations and not-implemented features

See the explicit list in [`docs/TESTING_REPORT.md`](docs/TESTING_REPORT.md#not-implemented-or-deliberately-excluded). In short: this is a single-device, single-sided, browser-local designer. It does not provide accounts, sync, cloud storage, server-side validation, student photo uploads, barcode formats other than QR, or a built-in print dialog.
