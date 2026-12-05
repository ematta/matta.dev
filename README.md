# matta.dev

The home page, papers, CV, talk, mindmap, and notes summarizer run together at `/`, `/papers`, `/cv`, `/talk`, `/mindmap`, and `/summarizer`. The summarizer uses a user-provided OpenRouter API key.

For the application architecture, tools, and coding and testing standards, see [ARDs](docs/ard).

## Docker

Copy `.env.example` to `.env` and set the interview credentials. Run `docker compose up --build`. The HTTP entry point listens on port 8080 by default; change `PORT` in `.env` if needed. Put an HTTPS reverse proxy in front of this port for production, forward the original host and protocol headers, and enable WebSocket upgrades for `/talk/ws`. Talk requires HTTPS (or localhost) for browser camera and microphone access. Mindmap boards are stored in the browser; export a board to back it up or share a snapshot.

PDF and text downloads share a limit of 10 requests per IP address per minute. The limit is held in memory, so it resets on restart and is independent for each app instance. Configure the HTTPS proxy to discard client-supplied `X-Forwarded-For` headers and set the real client IP before forwarding requests; otherwise visitors may be able to choose their own rate-limit identity. The live HTTPS proxy configuration has not been verified.

## Development and tests

Use Node.js 26 or later. Run `npm ci`, `npm run dev`, and `npm run test:unit`. Talk signaling runs separately: `node signaling/server.mjs`; forward `/talk/ws` to port 3001 with a WebSocket-capable reverse proxy, or use Docker Compose. Existing CV component tests run with `npm run test:run`.

### End-to-end tests

Install Chromium once with `npx playwright install chromium`, then run `npm run test:e2e` with Node.js 26 or later. Playwright starts the Next.js development server, signaling server, and a local test proxy on ports 3100, 3001, and 3102; these ports must be free. The talk test uses Chromium's fake camera and microphone and verifies a local two-person WebRTC call. No real camera, microphone, or external PDF host is needed.

To test an already running deployment instead, set `PLAYWRIGHT_BASE_URL` to its origin, for example `PLAYWRIGHT_BASE_URL=http://localhost:8080 npm run test:e2e`. That deployment must route `/talk/ws` to the signaling server. Browsers need a secure context (HTTPS or localhost) for media access. Failures retain Playwright traces in `test-results/`.

GitHub Actions runs the Node and component tests, validates the résumé, and builds the app on pushes and pull requests. For open pull requests with the `e2e` label, it also builds the Docker Compose stack and runs the Chromium suite against it; failed browser traces are available as workflow artifacts.
