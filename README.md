# Work From Mouse

A cross-device mouse controller with an interactive black-and-white geometric pattern experience.

## Local development

```bash
npm install
npm run dev
```

## Deploy to Vercel Hobby

1. Import `harryklinten5-tech/work-from-mouse` into Vercel.
2. Select the **Hobby** team (`harryklinten5-7301's projects`).
3. Keep the project root at the repository root.
4. Use the Vite build settings (also supplied in `vercel.json`): `npm run build` and output directory `dist`.
5. Deploy the `main` branch for production. Pull requests and feature branches can create preview deployments.

The SPA rewrite in `vercel.json` keeps React Router URLs such as `/pattern/organic-flow` working when opened directly or refreshed.

## Environment variables

Set `VITE_WS_URL` in Vercel Project Settings when the WebSocket relay is available. It must be a publicly reachable `wss://` URL for production. The current default `ws://localhost:8787` is only for local development; the cross-device mouse relay is not part of this frontend deployment.

## Current scope

The frontend includes a dashboard, four CSS-generated patterns, an interactive touch canvas, a Controls menu, vibration and smoothing toggles, and a configurable WebSocket connection. Actual cross-device pointer delivery requires the separate relay service and desktop receiver.
