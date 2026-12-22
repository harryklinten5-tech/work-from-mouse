# Work From Mouse

A two-screen visual mouse-movement simulator. Move a finger on your phone and watch a simulated cursor and black-and-white geometric pattern move inside the connected PC browser. It does not move the operating system cursor or control a physical mouse.

## Run locally

Terminal 1 — frontend:

```bash
npm install
npm run dev
```

Terminal 2 — WebSocket relay:

```bash
npm run relay
```

The Vite app defaults to `ws://localhost:8787`. Set `VITE_WS_URL` to override it.

## How to use

1. Open the app on your computer and choose a pattern.
2. Open the PC player. It displays a session code in the URL.
3. Open the matching `/control/SESSION_CODE` URL on your phone (copy the controller link from the dashboard).
4. Press **Play pattern** on the PC screen.
5. Touch and move on the phone's controller pad. The PC page moves its simulated cursor and shifts the geometric pattern.
6. Pause on the PC to stop the simulation.

The Controls dropdown on the dashboard contains pattern selection, vibration feedback and movement smoothing.

## Deployment

The Vite frontend can be deployed to Vercel Hobby. Configure the build command as `npm run build` and output directory as `dist`. The SPA rewrite in `vercel.json` supports direct React Router URLs.

The WebSocket relay is a persistent Node.js process and must be hosted separately on a service that supports WebSockets (for example, a small Node host). Deploy the `server` folder entrypoint `server/index.js` with `npm run relay`, then set `VITE_WS_URL` in Vercel to its public `wss://` endpoint and redeploy the frontend. Vercel's static frontend deployment alone does not host this persistent relay.

## Relay protocol

Clients join with `{ "type": "session:join", "sessionId": "ABC123", "role": "display" | "controller" }`. The relay forwards controller `pointer:move` coordinates only to the display peer in the same session, and forwards the display `player:state` to the controller. Session IDs are short pairing identifiers, not authentication credentials; do not use this relay for sensitive data.
