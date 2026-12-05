# ARD-001: Application basics and coding standards

## Purpose and scope

matta.dev is a single Next.js application containing a personal site and a set of browser-based tools. This record captures the current architecture, development tools, and working standards. The repository configuration and implementation remain the source of truth for exact behavior and versions.

## Application

- `/` is the home page, and `/papers` lists papers.
- `/cv` presents the résumé, with a themed view at `/cv/themed`. The résumé data lives in `src/data/resume.json`; the displayed CV version must match its `meta.version`.
- `/talk` provides browser audio and video calls using WebRTC and a separate WebSocket signaling service.
- `/mindmap` provides browser-stored boards with snapshot export.
- `/summarizer` turns notes into downloadable documents using the OpenRouter API and a user-provided key.

The app uses the Next.js App Router under `src/app`, with route groups and feature-specific styles. Shared UI lives in `src/components`, shared helpers in `src/lib`, and résumé data in `src/data`. Public assets live in `public`; operational scripts and the signaling service live in `scripts` and `signaling` respectively.

## Tools and technology

- **Runtime and packages:** Node.js 26 or later and npm (`package-lock.json`; `npm ci` for reproducible installs). The repository also includes pnpm configuration and a lockfile.
- **Application:** Next.js 16, React 19, TypeScript, and JavaScript. TypeScript uses strict checking, bundler module resolution, and the `@/*` alias for `src/*`.
- **Styling:** CSS and CSS modules, with local font assets.
- **Documents:** `@react-pdf/renderer` for résumé PDFs, `markdown-it` for Markdown rendering, and `resume-cli` for résumé validation. PDF tooling is also used by scripts and tests.
- **Communication:** browser WebRTC for media and `ws` for signaling. The notes summarizer calls OpenRouter from the browser.
- **Quality:** Biome for linting and formatting; Vitest, jsdom, and React Testing Library for application and component tests; Node's built-in test runner for JavaScript unit tests; Playwright and Chromium for end-to-end tests.
- **Delivery:** Docker Compose runs the Next.js standalone app, signaling service, and Nginx proxy. GitHub Actions runs validation, tests, and the production build.

Consult `package.json` and the lockfile for current dependency versions and scripts. Before changing Next.js code, read the relevant installed guide in `node_modules/next/dist/docs/`, as required by `AGENTS.md`.

## Coding and testing standards

1. Write unit tests first for implementation changes and ask the quality engineer whether coverage is comprehensive enough. Cover observable behavior, important boundaries, and failure cases; keep end-to-end testing a separate concern.
2. Keep the implementation fast and efficient. Prefer the existing platform and project tools, and limit new external libraries; introduce a dependency when it provides a clear benefit.
3. Follow the existing feature and shared-code structure. Use TypeScript's strict checks for TypeScript code, and keep shared behavior in appropriately scoped helpers or components.
4. Use Biome through `npm run lint` and `npm run format` for linting and formatting. Make focused changes consistent with the surrounding code.
5. Keep résumé data valid with `npm run validate`. Before completing any task, run `pnpm test:run 'src/app/(resume)/cv/__tests__/page.test.tsx'` and resolve any CV version mismatch, as required by `AGENTS.md`.
6. Run tests appropriate to the change: `npm run test:unit` for Node tests, `npm run test:run` for Vitest, and `npm run test:e2e` for browser tests. Run `npm run build` to check the production build when appropriate. GitHub Actions runs résumé validation, both unit-test suites, and the build; the Docker-based browser suite runs for pull requests carrying the `e2e` label.

## Local operation

Install with `npm ci` and start the app with `npm run dev`. Talk also needs `node signaling/server.mjs` and a WebSocket-capable proxy forwarding `/talk/ws`, or the Docker Compose stack. Copy `.env.example` to `.env` and configure the interview credentials before starting Compose. Browser camera and microphone access requires HTTPS or localhost. See `README.md` for ports, proxy requirements, and test setup.
