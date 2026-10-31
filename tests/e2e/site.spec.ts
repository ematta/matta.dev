import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("home navigation reaches the site sections", async ({ page }) => {
	await page.goto("/");
	await expect(page.getByText("Enrique Matta", { exact: true })).toBeVisible();
	for (const [name, path] of [
		["CV", "/cv"],
		["Mindmap", "/mindmap"],
		["Talk", "/talk"],
		["MGT 6705", "/mgt6705"],
	] as const) {
		await page.getByRole("link", { name, exact: name !== "Talk" }).click();
		await expect(page).toHaveURL(new RegExp(`${path}(?:[/?#]|$)`));
		await expect(page.locator("body")).not.toContainText(
			"404: This page could not be found",
		);
		await page.goto("/");
	}
});

test("resume PDF downloads and papers have document viewers", async ({
	page,
}) => {
	await page.goto("/cv");
	const downloadPromise = page.waitForEvent("download");
	await page.getByRole("button", { name: "Download resume PDF" }).click();
	const download = await downloadPromise;
	expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
	const filePath = await download.path();
	expect((await readFile(filePath)).subarray(0, 5).toString()).toBe("%PDF-");

	await page.route("https://pdfstorj.com/**", (route) => route.abort());
	await page.goto("/startpage/pages.html");
	await expect(
		page.getByRole("heading", { name: "Selected Papers" }),
	).toBeVisible();
	await expect(
		page.locator('iframe[src^="https://pdfstorj.com/"]'),
	).toHaveCount(5);
});
