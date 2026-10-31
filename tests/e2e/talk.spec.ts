import { expect, type Page, test } from "@playwright/test";

async function expectRemoteTracks(page: Page) {
	await expect(page.locator(".app__status").first()).toContainText(
		"status: connected",
	);
	await expect
		.poll(() =>
			page
				.locator("video")
				.nth(1)
				.evaluate((video: HTMLVideoElement) => {
					const stream = video.srcObject as MediaStream | null;
					return ["audio", "video"].every((kind) =>
						stream
							?.getTracks()
							.some(
								(track) => track.kind === kind && track.readyState === "live",
							),
					);
				}),
		)
		.toBe(true);
}

test("two people can connect with audio and video and leave", async ({
	browser,
	baseURL,
}) => {
	const hostContext = await browser.newContext({
		permissions: ["camera", "microphone"],
	});
	const guestContext = await browser.newContext({
		permissions: ["camera", "microphone"],
	});
	try {
		const host = await hostContext.newPage();
		const guest = await guestContext.newPage();
		await host.goto(new URL("/talk", baseURL).toString());
		await expect(host).toHaveURL(/\/talk\?room=[a-f0-9]+/);
		await host.getByRole("button", { name: "Start / wait for guest" }).click();
		await expect(host.locator(".app__status").first()).toContainText(
			"waiting for guest",
		);
		await guest.goto(host.url());
		await guest.getByRole("button", { name: "Join call" }).click();
		await Promise.all([expectRemoteTracks(host), expectRemoteTracks(guest)]);
		await guest.getByRole("button", { name: "Leave" }).click();
		await expect(guest.locator(".app__status").first()).toContainText(
			"status: idle",
		);
		await expect(guest.getByText("No camera")).toBeVisible();
	} finally {
		await hostContext.close();
		await guestContext.close();
	}
});
