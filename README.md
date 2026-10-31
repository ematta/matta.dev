# matta.dev

The start page, CV, talk, React mindmap, and MGT6705 study guide run together at `/`, `/cv`, `/talk`, `/mindmap`, and `/mgt6705`.

## Docker

Copy `.env.example` to `.env` and set the interview credentials. Run `docker compose up --build`. The HTTP entry point listens on port 8080 by default; change `PORT` in `.env` if needed. Put an HTTPS reverse proxy in front of this port for production, forward the original host and protocol headers, and enable WebSocket upgrades for `/talk/ws`. Talk requires HTTPS (or localhost) for browser camera and microphone access. Mindmap boards are stored in the browser; export a board to back it up or share a snapshot.

## Development and tests

Use Node.js 26 or later. Run `npm ci`, `npm run dev`, and `npm run test:unit`. Talk signaling runs separately: `node signaling/server.mjs`; forward `/talk/ws` to port 3001 with a WebSocket-capable reverse proxy, or use Docker Compose. Existing CV component tests run with `npm run test:run`.
