# Deployment guide

This application is fully static. The build output is the contents of `dist/`. There are no API routes, server functions, environment variables, secrets, databases, or external data services.

## Build locally

```bash
npm install
npm run build
npm run preview
```

`npm run build` runs `tsc --noEmit` before Vite, so a successful build also means TypeScript is clean. `npm run preview` serves `dist/` locally for a final check.

## Routing

The app uses `HashRouter`. URLs look like `/#/students` and `/#/designer`. This avoids needing server-side rewrites to `index.html`, so any static host works.

## Vercel

The repository includes `vercel.json`:

- `buildCommand`: `npm run build`
- `outputDirectory`: `dist`
- `framework`: `vite`
- Security headers for all routes and long-lived caching for `/assets/*`

Steps:

1. Import the repository into Vercel.
2. Leave the framework preset as Vite or accept the values from `vercel.json`.
3. Do not add environment variables; none are read by the app.
4. Deploy.

No `vercel dev` configuration or serverless functions are needed.

## Netlify

The repository includes `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `dist`
- `NODE_VERSION = "20"`
- Security headers for `/*`
- Immutable caching for `/assets/*`

Steps:

1. Create a new Netlify site from the repository.
2. Accept the detected build settings from `netlify.toml`.
3. Do not add environment variables; none are read by the app.
4. Deploy.

No `_redirects` file is needed because routing uses URL hashes.

## Generic static host

Upload the contents of `dist/` to any static file host or object storage bucket configured for static website hosting.

Requirements:

- Serve `index.html` at `/`.
- Serve files under `/assets/` with correct MIME types.
- Keep the security headers below if the host allows custom headers (strongly recommended).

Because routes are hash-based, deep links such as `/#/designer` do not require rewrite rules.

## Security headers

Both `vercel.json` and `netlify.toml` set these headers:

- `Content-Security-Policy`:
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; worker-src 'self' blob:; manifest-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`
- `X-Frame-Options: DENY`
- `Referrer-Policy: no-referrer`
- `X-Content-Type-Options: nosniff`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
- `Cross-Origin-Resource-Policy: same-origin`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`

`index.html` also includes a CSP meta tag. During Vite development it allows local WebSocket connections for hot reload; deployed configs use `connect-src 'self'`.

Notes:

- `data:` image and font sources are required for uploaded logos/signatures/stamps and locally bundled fonts.
- `blob:` image sources are required for locally generated exports.
- `style-src 'unsafe-inline'` is required by the inline styling used by React and the canvas/color controls. It does not permit remote scripts.
- If your host supports it, prefer the header over the meta tag; do not remove both.

## HTTPS and custom domains

Use HTTPS in production. The HSTS header is included in the provided configs. No browser feature used by the app requires a secure context, but HTTPS protects the app files and is expected by modern browsers.

## Post-deployment checks

1. Open the deployed URL and confirm the privacy notice appears on a fresh browser profile.
2. Open `/#/help` and confirm both manual links open.
3. Add one test student, design a card, and export one PNG and one PDF.
4. In browser developer tools, confirm there are no requests to external origins and no request bodies containing student data.
5. Check that the deployed response includes the security headers listed above.

Deployment to Vercel or Netlify was **not executed** as part of this project build; the configuration is provided for the user to deploy.
