# Work From Mouse

**Work From Mouse is a visual mouse jiggler and mouse movement simulator for your browser.** It creates continuous, clearly visible movement inside the Work From Mouse PC player using repeating geometric patterns and an on-screen simulated pointer.

Pair your computer with your phone: the PC browser displays the moving pattern, and your phone acts as a remote controller. Move your finger on the phone to guide the visible pattern and simulated pointer on the PC page. You can also record custom movement paths and replay them later.

> **Important:** Work From Mouse is a visual-only simulation. It does not move your operating system cursor, send physical mouse or keyboard input, or keep your computer awake. Movement is visible inside the Work From Mouse browser page only.

## What you can do

- **Display a moving pattern:** Open the immersive PC player to show a full-screen geometric pattern.
- **Control it from your phone:** Pair both screens with a session link and use the mobile touch pad to guide the pattern and simulated pointer.
- **Choose a movement path:** Select square, circle, or random movement.
- **Tune the experience:** Enable or disable smooth movement and vibration feedback.
- **Record custom movement:** Open the recorder, scroll or drag to capture a path, then stop and save it.
- **Replay saved paths:** Choose a saved recording in the PC player to replay its movement.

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

1. Open Work From Mouse on your computer.
2. Choose a geometric pattern and open the **PC player**.
3. Copy the phone controller link from the dashboard and open it on your phone.
4. Press **Play** on the PC display.
5. Touch and move on the phone controller pad. The geometric pattern and simulated pointer move visibly inside the PC browser.
6. To create a custom path, open **Record a pattern**, scroll or drag to record, press **Stop**, and save the movement.
7. Select a saved movement from the **Saved recordings** dropdown in the PC player to replay it.

Both devices need an internet connection and must use the same session.

## Deployment

The Vite frontend can be deployed to Vercel Hobby. Configure the build command as `npm run build` and output directory as `dist`. The SPA rewrite in `vercel.json` supports direct React Router URLs.

The WebSocket relay is a persistent Node.js process and must be hosted separately on a service that supports WebSockets. Deploy the `server` folder entrypoint `server/index.js` with `npm run relay`, then set `VITE_WS_URL` in Vercel to its public `wss://` endpoint and redeploy the frontend. Vercel's static frontend deployment alone does not host this persistent relay.

## Relay protocol

Clients join with `{ "type": "session:join", "sessionId": "ABC123", "role": "display" | "controller" }`. The relay forwards controller `pointer:move` coordinates only to the display peer in the same session, and forwards the display `player:state` to the controller. Session IDs are short pairing identifiers, not authentication credentials; do not use this relay for sensitive data.
