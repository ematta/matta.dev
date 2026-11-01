import { once } from "node:events";
import { readFile } from "node:fs/promises";
import type { Server } from "node:http";
import { expect, test } from "@playwright/test";
import { createOpenRouterProxy } from "../e2e-support/openrouter-proxy.mjs";

let proxy: Server;
let proxyOrigin: string;

test.beforeAll(async () => {
	proxy = createOpenRouterProxy();
	proxy.listen(0, "127.0.0.1");
	await once(proxy, "listening");
	const address = proxy.address();
	if (!address || typeof address === "string")
		throw new Error("Mock proxy did not start");
	proxyOrigin = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
	await new Promise<void>((resolve, reject) =>
		proxy.close((error) => (error ? reject(error) : resolve())),
	);
});

test.beforeEach(async ({ page, request }) => {
	await page.route("https://openrouter.ai/**", async (route) => {
		const original = route.request();
		const url = new URL(original.url());
		const headers = original.headers();
		const response = await request.fetch(
			`${proxyOrigin}${url.pathname}${url.search}`,
			{
				method: original.method(),
				headers: {
					...(headers.authorization
						? { authorization: headers.authorization }
						: {}),
					...(headers["content-type"]
						? { "content-type": headers["content-type"] }
						: {}),
				},
				data: original.postData() ?? undefined,
			},
		);
		await route.fulfill({ response });
	});
});

test("summarizes notes and downloads Markdown, text, and HTML", async ({
	page,
}) => {
	await page.goto("/summarizer");
	await expect(
		page.getByRole("option", { name: "Test Notes Model" }),
	).toBeAttached();
	await page.getByLabel("OpenRouter API key").fill("test-openrouter-key");
	await page.getByLabel("Raw notes").fill("Alex will follow up Friday");
	await page
		.getByLabel("Model", { exact: true })
		.selectOption("test/notes-model");
	const sent = page.waitForRequest(
		(request) =>
			request.url() === "https://openrouter.ai/api/v1/chat/completions" &&
			request.method() === "POST",
	);
	await page.getByRole("button", { name: "Summarize notes" }).click();
	const body = (await sent).postDataJSON();
	expect(body.model).toBe("test/notes-model");
	expect(body.messages).toContainEqual({
		role: "user",
		content: "Alex will follow up Friday",
	});
	await expect(
		page.getByRole("heading", { name: "Meeting notes" }),
	).toBeVisible();
	await expect(page.getByText("Alex will follow up on Friday.")).toBeVisible();
	await expect(page.getByText(/reported cost.*0\.0002/i)).toBeVisible();

	for (const [format, filename] of [
		["Markdown", "summarized-notes.md"],
		["text", "summarized-notes.txt"],
		["HTML", "summarized-notes.html"],
	] as const) {
		const pending = page.waitForEvent("download");
		await page.getByRole("button", { name: `Download ${format}` }).click();
		const download = await pending;
		expect(download.suggestedFilename()).toBe(filename);
		const content = await readFile(await download.path(), "utf8");
		expect(content).toContain("Alex will follow up on Friday.");
		expect(content).not.toContain("test-openrouter-key");
		if (format === "Markdown") expect(content).toContain("# Meeting notes");
		if (format === "text") expect(content).not.toContain("# Meeting notes");
		if (format === "HTML") expect(content).toContain("<h1>Meeting notes</h1>");
	}
});

test("shows an invalid-key error without losing raw notes", async ({
	page,
}) => {
	await page.goto("/summarizer");
	await expect(
		page.getByRole("option", { name: "Test Notes Model" }),
	).toBeAttached();
	await page.getByLabel("OpenRouter API key").fill("invalid");
	await page.getByLabel("Raw notes").fill("Remember this note");
	await page
		.getByLabel("Model", { exact: true })
		.selectOption("test/notes-model");
	await page.getByRole("button", { name: "Summarize notes" }).click();
	await expect(
		page.getByRole("alert").filter({ hasText: "Invalid test key" }),
	).toBeVisible();
	await expect(page.getByLabel("Raw notes")).toHaveValue("Remember this note");
	await expect(
		page.getByRole("button", { name: "Summarize notes" }),
	).toBeEnabled();
});

test("saves the key only when requested and discards notes on reload", async ({
	page,
}) => {
	await page.goto("/summarizer");
	await page.getByLabel("OpenRouter API key").fill("test-openrouter-key");
	await page.getByLabel("Save key in this browser").check();
	await page.getByLabel("Raw notes").fill("Temporary notes");
	page.once("dialog", (dialog) => dialog.accept());
	await page.reload();
	await expect(page.getByLabel("OpenRouter API key")).toHaveValue(
		"test-openrouter-key",
	);
	await expect(page.getByLabel("Raw notes")).toBeEmpty();
	await page.getByRole("button", { name: "Remove key" }).click();
	await page.reload();
	await expect(page.getByLabel("OpenRouter API key")).toBeEmpty();
});
