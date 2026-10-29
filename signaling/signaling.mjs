import { WebSocketServer } from "ws";

// Stateless switchboard: the ONLY state is a transient peerId -> socket map.
// No rooms, no fan-out, no message storage, no persistence. Each routed message
// is addressed peer-to-peer (`to` field) and forwarded verbatim, then discarded.
export function attachSignaling(httpServer) {
  const wss = new WebSocketServer({ noServer: true });

  // Handle only our dedicated /ws path so this is safe to share with other
  // upgrade consumers (e.g. vite's HMR socket in dev).
  httpServer.on("upgrade", (req, socket, head) => {
    const { pathname } = new URL(req.url, "http://localhost");
    if (pathname !== "/talk/ws") return;
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
  });

  const peers = new Map(); // peerId -> ws

  wss.on("connection", (ws) => {
    ws.peerId = null;

    ws.on("message", (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return; // ignore malformed JSON
      }

      if (msg.type === "register") {
        ws.peerId = msg.peerId;
        peers.set(msg.peerId, ws);
        return; // registration is not forwarded
      }

      // offer | answer | ice-candidate -> route strictly by destination peer id
      const target = msg.to && peers.get(msg.to);
      if (target && target.readyState === ws.OPEN) {
        target.send(JSON.stringify(msg)); // forwarded verbatim, then discarded
      }
      // unknown / unreachable peer: silently dropped (no buffering)
    });

    ws.on("close", () => {
      if (ws.peerId) peers.delete(ws.peerId);
    });
    ws.on("error", () => {
      if (ws.peerId) peers.delete(ws.peerId);
    });
  });

  return wss;
}
