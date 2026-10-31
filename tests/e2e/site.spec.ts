import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("home navigation reaches the site sections", async ({ page }) => {
	await page.goto("/");
	await expect(page.getByText("Enrique Matta", { exact: true })).toBeVisible();
	for (const [name, path] of [
		["CV", "/cv"],
		["Mindmap", "/mindmap"],
		["Talk", "/talk"],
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
	await page.goto("/");
	await page.getByRole("link", { name: "Papers" }).click();
	await expect(page).toHaveURL(/\/papers$/);
	await expect(
		page.getByRole("heading", { name: "Selected Papers" }),
	).toBeVisible();
	await expect(
		page.locator('iframe[src^="https://pdfstorj.com/"]'),
	).toHaveCount(5);
});

test("home theme persists and the former paper URLs remain accessible", async ({
	page,
	request,
}) => {
	await page.goto("/");
	await page.getByLabel("Select theme").selectOption("papyrus");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "papyrus");
	await page.reload();
	await expect(page.getByLabel("Select theme")).toHaveValue("papyrus");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "papyrus");
	await page.route("https://pdfstorj.com/**", (route) => route.abort());
	await page.goto("/startpage/pages.html");
	await expect(page).toHaveURL(/\/papers$/);
	await expect(
		page.getByRole("heading", { name: "Selected Papers" }),
	).toBeVisible();
	const response = await request.get("/startpage/papers/FallOfRackspace.pdf");
	expect(response.ok()).toBeTruthy();
	expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
