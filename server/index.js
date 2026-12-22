import { WebSocketServer } from "ws";

const port = Number(process.env.PORT || 8787);
const wss = new WebSocketServer({ port, maxPayload: 1024 });
const sessions = new Map();

function leave(ws) {
  const id = ws.sessionId;
  if (!id) return;
  const peers = sessions.get(id);
  if (!peers) return;
  peers.delete(ws);
  if (peers.size === 0) sessions.delete(id);
  ws.sessionId = null;
}
function send(ws, data) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(data));
}
wss.on("connection", ws => {
  ws.on("message", raw => {
    let message;
    try { message = JSON.parse(raw.toString()); } catch { return; }
    const { type, sessionId } = message || {};
    if (type === "session:join") {
      if (typeof sessionId !== "string" || !/^[A-Z0-9]{4,12}$/.test(sessionId) || !["display", "controller"].includes(message.role)) {
        send(ws, { type: "session:error", message: "Invalid session or role" });
        return;
      }
      leave(ws);
      ws.sessionId = sessionId;
      ws.role = message.role;
      if (!sessions.has(sessionId)) sessions.set(sessionId, new Set());
      sessions.get(sessionId).add(ws);
      send(ws, { type: "session:joined", sessionId, role: message.role });
      for (const peer of sessions.get(sessionId)) if (peer !== ws) send(peer, { type: "session:peer-joined", role: message.role });
      return;
    }
    if (!ws.sessionId || sessionId !== ws.sessionId) return;
    if (type === "pointer:move" && ws.role === "controller") {
      const x = Number(message.x), y = Number(message.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const payload = { type, x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
      for (const peer of sessions.get(ws.sessionId) || []) if (peer !== ws && peer.role === "display") send(peer, payload);
    } else if (type === "player:state" && ws.role === "display") {
      const payload = { type, playing: Boolean(message.playing) };
      for (const peer of sessions.get(ws.sessionId) || []) if (peer !== ws && peer.role === "controller") send(peer, payload);
    }
  });
  ws.on("close", () => leave(ws));
  ws.on("error", () => leave(ws));
});
console.log(`Work From Mouse relay listening on port ${port}`);
