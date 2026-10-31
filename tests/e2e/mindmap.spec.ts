import { expect, test } from "@playwright/test";

test("ideas and connections persist and survive export and import", async ({
	page,
	browser,
}) => {
	await page.goto("/mindmap");
	await page
		.getByRole("button", { name: "Add idea", exact: true })
		.first()
		.click();
	const ideas = page.locator("article.idea");
	await ideas.nth(0).getByLabel("Idea title").fill("First idea");
	await ideas.nth(0).getByLabel("Idea notes").fill("Details to remember");
	await page
		.getByRole("button", { name: "Add idea", exact: true })
		.first()
		.click();
	await ideas.nth(1).getByLabel("Idea title").fill("Second idea");
	const handle = ideas.nth(1).locator(".idea-handle");
	const box = await handle.boundingBox();
	if (!box) throw new Error("Idea handle is not visible");
	await page.mouse.move(box.x + 20, box.y + 10);
	await page.mouse.down();
	await page.mouse.move(box.x + 350, box.y + 10, { steps: 8 });
	await page.mouse.up();
	await ideas.nth(0).getByRole("button", { name: "Connect idea" }).click();
	await ideas.nth(1).getByRole("button", { name: "Connect idea" }).click();
	await page.getByLabel("Connection label").fill("leads to");
	await page.reload();
	await expect(page.getByLabel("Idea title").nth(0)).toHaveValue("First idea");
	await expect(page.getByLabel("Idea title").nth(1)).toHaveValue("Second idea");
	await expect(page.getByLabel("Connection label")).toHaveValue("leads to");
	const downloadPromise = page.waitForEvent("download");
	await page.getByRole("button", { name: "Export" }).click();
	const download = await downloadPromise;
	const context = await browser.newContext();
	try {
		const other = await context.newPage();
		await other.goto(new URL("/mindmap", page.url()).toString());
		await other
			.locator("input[type=file]")
			.setInputFiles(await download.path());
		await expect(other.getByRole("status")).toContainText("Board imported");
		await expect(other.getByLabel("Idea title").nth(0)).toHaveValue(
			"First idea",
		);
		await expect(other.getByLabel("Idea notes").nth(0)).toHaveValue(
			"Details to remember",
		);
		await expect(other.getByLabel("Idea title").nth(1)).toHaveValue(
			"Second idea",
		);
		await expect(other.getByLabel("Connection label")).toHaveValue("leads to");
	} finally {
		await context.close();
	}
});
