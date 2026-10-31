import { defineConfig, devices } from "@playwright/test";

const externalUrl = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
	testDir: "./tests/e2e",
	timeout: 45_000,
	expect: { timeout: 10_000 },
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	workers: process.env.CI ? 2 : undefined,
	reporter: "list",
	use: {
		...devices["Desktop Chrome"],
		baseURL: externalUrl || "http://127.0.0.1:3102",
		trace: "retain-on-failure",
		launchOptions: {
			args: [
				"--use-fake-device-for-media-stream",
				"--use-fake-ui-for-media-stream",
			],
		},
		permissions: ["camera", "microphone"],
	},
	webServer: externalUrl
		? []
		: [
				{
					command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
					url: "http://127.0.0.1:3100",
					timeout: 120_000,
					reuseExistingServer: false,
				},
				{
					command: "node signaling/server.mjs",
					port: 3001,
					reuseExistingServer: false,
				},
				{
					command: "node tests/e2e-support/start-proxy.mjs",
					url: "http://127.0.0.1:3102",
					timeout: 120_000,
					reuseExistingServer: false,
				},
			],
});
