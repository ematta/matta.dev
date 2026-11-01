import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Summarizer from "../page";

const models = {
	data: [
		{
			id: "example/text",
			name: "Example Text",
			context_length: 8192,
			architecture: { input_modalities: ["text"], output_modalities: ["text"] },
			pricing: { prompt: "0.000001", completion: "0.000002" },
		},
		{
			id: "example/image",
			name: "Example Image",
			context_length: 8192,
			architecture: {
				input_modalities: ["text"],
				output_modalities: ["image"],
			},
			pricing: { prompt: "0", completion: "0" },
		},
	],
};

const completion = (content: string) => ({
	choices: [{ message: { role: "assistant", content }, finish_reason: "stop" }],
	usage: { prompt_tokens: 100, completion_tokens: 50, cost: 0.0002 },
});

let requests: string[];
let generation: ReturnType<
	typeof vi.fn<
		(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
	>
>;

beforeEach(() => {
	requests = [];
	generation = vi
		.fn()
		.mockResolvedValue(
			new Response(
				JSON.stringify(completion("# Meeting\n\n- Alex will follow up.")),
				{ status: 200 },
			),
		);
	vi.stubGlobal(
		"fetch",
		vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
			const url = String(input);
			requests.push(url);
			if (url.includes("models"))
				return new Response(JSON.stringify(models), { status: 200 });
			return generation(input, init);
		}),
	);
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	localStorage.clear();
	sessionStorage.clear();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

async function ready() {
	render(<Summarizer />);
	await screen.findByText("Example Text");
}

async function fillRequest() {
	await ready();
	fireEvent.change(screen.getByLabelText(/openrouter.*key/i), {
		target: { value: "test-key" },
	});
	fireEvent.change(screen.getByLabelText(/raw notes/i), {
		target: { value: "Alex follow up" },
	});
	fireEvent.change(screen.getByLabelText(/model/i), {
		target: { value: "example/text" },
	});
}

function readBlob(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error);
		reader.readAsText(blob);
	});
}

describe("summarizer page", () => {
	it("times out a stalled model catalog and lets the user retry", async () => {
		vi.useFakeTimers();
		let signal: AbortSignal | null | undefined;
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockImplementationOnce(
					(_input: RequestInfo | URL, init?: RequestInit) =>
						new Promise((_resolve, reject) => {
							signal = init?.signal;
							signal?.addEventListener("abort", () =>
								reject(new DOMException("Aborted", "AbortError")),
							);
						}),
				)
				.mockResolvedValueOnce(
					new Response(JSON.stringify(models), { status: 200 }),
				),
		);
		render(<Summarizer />);
		await act(async () => {
			await vi.advanceTimersByTimeAsync(60_000);
		});
		expect(signal?.aborted).toBe(true);
		expect(screen.getByRole("alert").textContent).toMatch(/timed out/i);
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: /try again/i }));
		});
		expect(screen.getByText("Example Text")).toBeTruthy();
	});

	it("times out a stalled summary, retaining notes and the previous result", async () => {
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Meeting" });
		vi.useFakeTimers();
		let signal: AbortSignal | null | undefined;
		generation.mockImplementationOnce(
			(_input, init) =>
				new Promise((_resolve, reject) => {
					signal = init?.signal;
					signal?.addEventListener("abort", () =>
						reject(new DOMException("Aborted", "AbortError")),
					);
				}),
		);
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await act(async () => {
			await vi.advanceTimersByTimeAsync(60_000);
		});
		expect(signal?.aborted).toBe(true);
		expect(screen.getByRole("alert").textContent).toMatch(/timed out/i);
		expect(screen.getByRole("button", { name: /summarize/i })).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Meeting" })).toBeTruthy();
		expect(
			(screen.getByLabelText(/raw notes/i) as HTMLTextAreaElement).value,
		).toBe("Alex follow up");
		expect(generation).toHaveBeenCalledTimes(2);
	});

	it("offers text models without selecting one or making a generation request", async () => {
		await ready();
		expect(screen.queryByText("Example Image")).toBeNull();
		expect(
			(screen.getByLabelText(/model/i) as HTMLSelectElement).value,
		).not.toBe("example/text");
		expect(generation).not.toHaveBeenCalled();
	});

	it("keeps the key in the current session unless saving is requested", async () => {
		await ready();
		fireEvent.change(screen.getByLabelText(/openrouter.*key/i), {
			target: { value: "test-key" },
		});
		expect(JSON.stringify(localStorage)).not.toContain("test-key");
		fireEvent.click(screen.getByLabelText(/save.*key/i));
		await waitFor(() =>
			expect(JSON.stringify(localStorage)).toContain("test-key"),
		);
		fireEvent.click(screen.getByRole("button", { name: /remove.*key/i }));
		expect(JSON.stringify(localStorage)).not.toContain("test-key");
	});

	it("shows a read-only formatted result and offers all three download formats", async () => {
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		expect(
			await screen.findByRole("heading", { name: "Meeting" }),
		).toBeTruthy();
		expect(screen.getByText("Alex will follow up.")).toBeTruthy();
		expect(
			screen.queryByRole("textbox", { name: /summarized notes/i }),
		).toBeNull();
		for (const format of [/markdown/i, /text/i, /html/i]) {
			expect(
				screen.getByRole("button", {
					name: new RegExp(`download.*${format.source}`, "i"),
				}),
			).toBeTruthy();
		}
		expect(JSON.stringify(localStorage)).not.toContain("Alex follow up");
		expect(JSON.stringify(localStorage)).not.toContain("Alex will follow up");
	});

	it("retains the notes and previous result if a later request fails", async () => {
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Meeting" });
		generation.mockResolvedValueOnce(
			new Response(JSON.stringify({ error: { message: "Request failed" } }), {
				status: 500,
			}),
		);
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByText(/request failed/i);
		expect(screen.getByRole("heading", { name: "Meeting" })).toBeTruthy();
		expect(
			(screen.getByLabelText(/raw notes/i) as HTMLTextAreaElement).value,
		).toBe("Alex follow up");
		expect(generation).toHaveBeenCalledTimes(2);
	});

	it("shows estimated and reported costs without treating unavailable cost as zero", async () => {
		await fillRequest();
		expect(screen.getByText(/estimated/i)).toBeTruthy();
		expect(screen.getByText(/1,?024/)).toBeTruthy();
		expect(screen.getByText(/output limit: 4,?096/i)).toBeTruthy();
		generation.mockResolvedValueOnce(
			new Response(
				JSON.stringify({
					choices: [{ message: { content: "# Notes" }, finish_reason: "stop" }],
				}),
				{ status: 200 },
			),
		);
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Notes" });
		expect(
			screen.getByText(/(actual|reported).*cost.*unavailable/i),
		).toBeTruthy();
	});

	it("renders raw HTML as text rather than executing it", async () => {
		generation.mockResolvedValueOnce(
			new Response(
				JSON.stringify(
					completion("# Notes\n\n<script>alert('unsafe')</script>"),
				),
				{ status: 200 },
			),
		);
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Notes" });
		expect(screen.getByText(/<script>alert/)).toBeTruthy();
		expect(document.querySelector("script")).toBeNull();
	});

	it("displays the cost reported by the provider after a successful request", async () => {
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Meeting" });
		expect(screen.getByText(/0\.0002/)).toBeTruthy();
	});

	it("warns when a result is cut short by the output limit", async () => {
		generation.mockResolvedValueOnce(
			new Response(
				JSON.stringify({
					choices: [
						{
							message: { content: "# Partial notes" },
							finish_reason: "length",
						},
					],
				}),
				{ status: 200 },
			),
		);
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Partial notes" });
		expect(screen.getByText(/(incomplete|truncat|cut short)/i)).toBeTruthy();
	});

	it("does not replace a successful result with an empty response", async () => {
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Meeting" });
		generation.mockResolvedValueOnce(
			new Response(JSON.stringify(completion("")), { status: 200 }),
		);
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByText(/(empty|no .*content)/i);
		expect(screen.getByRole("heading", { name: "Meeting" })).toBeTruthy();
		expect(generation).toHaveBeenCalledTimes(2);
	});

	it("downloads only the generated notes in Markdown, plain text, and safe standalone HTML", async () => {
		const markdown =
			"# Meeting\n\n- **Alex**: [project](https://example.com)\n\n<script>alert('unsafe')</script>";
		generation.mockResolvedValueOnce(
			new Response(JSON.stringify(completion(markdown)), { status: 200 }),
		);
		const blobs: Blob[] = [];
		const names: string[] = [];
		const originalCreateObjectURL = URL.createObjectURL;
		const originalRevokeObjectURL = URL.revokeObjectURL;
		URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => {
			blobs.push(blob as Blob);
			return `blob:test-${blobs.length}`;
		});
		URL.revokeObjectURL = vi.fn();
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			names.push(this.download);
		});
		try {
			await fillRequest();
			fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
			await screen.findByRole("heading", { name: "Meeting" });
			for (const format of [/markdown/i, /text/i, /html/i]) {
				fireEvent.click(
					screen.getByRole("button", {
						name: new RegExp(`download.*${format.source}`, "i"),
					}),
				);
			}
			await waitFor(() => expect(blobs).toHaveLength(3));
			expect(names).toEqual([
				"summarized-notes.md",
				"summarized-notes.txt",
				"summarized-notes.html",
			]);
			const [md, text, html] = await Promise.all(blobs.map(readBlob));
			expect(md).toBe(markdown);
			expect(text).toContain("Alex");
			expect(text).toContain("project (https://example.com)");
			expect(text).not.toContain("**Alex**");
			expect(text).not.toContain("[project](");
			const document = new DOMParser().parseFromString(html, "text/html");
			expect(document.querySelector("h1")?.textContent).toBe("Meeting");
			expect(
				document.querySelector("script, iframe, img, link[rel=stylesheet]"),
			).toBeNull();
			expect(document.body.textContent).toContain(
				"<script>alert('unsafe')</script>",
			);
			for (const output of [md, text, html]) {
				expect(output).not.toContain("test-key");
				expect(output).not.toContain("Alex follow up");
				expect(output).not.toContain("example/text");
			}
		} finally {
			URL.createObjectURL = originalCreateObjectURL;
			URL.revokeObjectURL = originalRevokeObjectURL;
		}
	});

	it("cancels the in-flight request and retains the previous result without retrying", async () => {
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Meeting" });
		let requestSignal: AbortSignal | undefined;
		generation.mockImplementationOnce(
			(_input: RequestInfo | URL, init?: RequestInit) =>
				new Promise((_resolve, reject) => {
					requestSignal = init?.signal ?? undefined;
					requestSignal?.addEventListener("abort", () =>
						reject(new DOMException("Aborted", "AbortError")),
					);
				}),
		);
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		fireEvent.click(await screen.findByRole("button", { name: /cancel/i }));
		await waitFor(() => expect(requestSignal?.aborted).toBe(true));
		expect(screen.getByRole("heading", { name: "Meeting" })).toBeTruthy();
		expect(
			(screen.getByLabelText(/raw notes/i) as HTMLTextAreaElement).value,
		).toBe("Alex follow up");
		expect(generation).toHaveBeenCalledTimes(2);
		expect(
			await screen.findByText(/(actual|reported).*cost.*unavailable/i),
		).toBeTruthy();
	});

	it("warns before leaving when notes or a result would be lost", async () => {
		await ready();
		const beforeNotes = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(beforeNotes);
		expect(beforeNotes.defaultPrevented).toBe(false);
		fireEvent.change(screen.getByLabelText(/raw notes/i), {
			target: { value: "Unsaved notes" },
		});
		const withNotes = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(withNotes);
		expect(withNotes.defaultPrevented).toBe(true);
		fireEvent.change(screen.getByLabelText(/openrouter.*key/i), {
			target: { value: "test-key" },
		});
		fireEvent.change(screen.getByLabelText(/model/i), {
			target: { value: "example/text" },
		});
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Meeting" });
		fireEvent.change(screen.getByLabelText(/raw notes/i), {
			target: { value: "" },
		});
		const withResult = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(withResult);
		expect(withResult.defaultPrevented).toBe(true);
	});

	it("does not save or log the key, raw notes, or result during an unsaved session", async () => {
		const logs = ["log", "info", "warn", "error", "debug"].map((method) =>
			vi.spyOn(console, method as "log").mockImplementation(() => {}),
		);
		await fillRequest();
		fireEvent.click(screen.getByRole("button", { name: /summarize/i }));
		await screen.findByRole("heading", { name: "Meeting" });
		const recorded = JSON.stringify({
			local: { ...localStorage },
			session: { ...sessionStorage },
			logs: logs.map((log) => log.mock.calls),
		});
		for (const secret of ["test-key", "Alex follow up", "Alex will follow up"])
			expect(recorded).not.toContain(secret);
	});
});
