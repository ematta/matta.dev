import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import PrintButton from "@/components/PrintButton";
import TextButton from "@/components/TextButton";
import { _clearStore, proxy } from "@/proxy";

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	_clearStore();
});

describe.each([
	[
		"PDF",
		PrintButton,
		"Download resume PDF",
		"/cv/api/resume",
		"Enrique-Matta-Rodriguez-Resume.pdf",
	],
	[
		"text",
		TextButton,
		"Download resume as text",
		"/cv/api/resume/text",
		"Enrique-Matta-Rodriguez-Resume.txt",
	],
] as const)("%s download", (_format, Button, label, path, filename) => {
	function mockBrowserDownload() {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response("resume", { status: 200 })),
		);
		vi.stubGlobal(
			"URL",
			class extends URL {
				static createObjectURL = vi.fn().mockReturnValue("blob:resume");
				static revokeObjectURL = vi.fn();
			},
		);
		return vi
			.spyOn(HTMLAnchorElement.prototype, "click")
			.mockImplementation(function (this: HTMLAnchorElement) {
				expect(this.download).toBe(filename);
				expect(this.href).toBe("blob:resume");
			});
	}

	it("downloads the requested file on the first attempt", async () => {
		const click = mockBrowserDownload();
		render(<Button />);
		fireEvent.click(screen.getByRole("button", { name: label }));
		await waitFor(() => expect(click).toHaveBeenCalledOnce());
		expect(fetch).toHaveBeenCalledWith(path);
	});

	it("lets a second visitor download after another visitor reaches ten downloads", async () => {
		_clearStore();
		for (let i = 0; i < 10; i++) {
			const result = proxy(
				new NextRequest(`https://example.com${path}`, {
					headers: { "x-forwarded-for": "203.0.113.10" },
				}),
			);
			expect(result.status).not.toBe(429);
		}
		const click = mockBrowserDownload();
		vi.mocked(fetch).mockImplementation(async () => {
			const result = proxy(
				new NextRequest(`https://example.com${path}`, {
					headers: { "x-forwarded-for": "203.0.113.11" },
				}),
			);
			return result.status === 429
				? result
				: new Response("resume", { status: 200 });
		});
		render(<Button />);
		fireEvent.click(screen.getByRole("button", { name: label }));
		await waitFor(() => expect(click).toHaveBeenCalledOnce());
	});

	it("tells the visitor to wait and try again when rate limited", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(
				new Response("Too many requests", {
					status: 429,
					headers: { "Retry-After": "30" },
				}),
			),
		);

		render(<Button />);
		fireEvent.click(screen.getByRole("button", { name: label }));

		expect(await screen.findByText(/(wait|too many)/i)).toBeTruthy();
		expect(screen.getByText(/(try again|retry)/i)).toBeTruthy();
	});
});
