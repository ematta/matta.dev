import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { _clearStore, config, proxy } from "@/proxy";

const downloads = [
	"/cv/api/resume",
	"/cv/api/resume/text",
	"/cv/api/resume/docx",
	"/papers/TheCollectiveServant.pdf",
	"/files/example.txt",
];

function request(path: string, ip = "203.0.113.10") {
	return new NextRequest(`https://example.com${path}`, {
		headers: { "x-forwarded-for": ip },
	});
}

describe("download rate limiting", () => {
	beforeEach(() => {
		_clearStore();
		vi.spyOn(Date, "now").mockReturnValue(1_000_000);
	});

	afterEach(() => vi.restoreAllMocks());

	it.each(downloads)("applies the limiter to %s", (url) => {
		expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
	});

	it.each([
		"/",
		"/cv",
		"/talk",
		"/mindmap",
		"/images/me.jpeg",
		"/fonts/geist.woff2",
	])("does not limit ordinary requests to %s", (url) => {
		expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
	});

	it("shares ten requests between different download formats and returns a retry time", async () => {
		for (let i = 0; i < 10; i++) {
			expect(proxy(request(downloads[i % downloads.length])).status).not.toBe(
				429,
			);
		}
		const response = proxy(request(downloads[2]));
		expect(response.status).toBe(429);
		expect(response.headers.get("Retry-After")).toBe("60");
		expect(await response.text()).toMatch(/too many|try again|wait/i);
	});

	it("counts DOCX downloads against the same limit as PDF and text", () => {
		for (let i = 0; i < 5; i++) proxy(request("/cv/api/resume"));
		for (let i = 0; i < 5; i++) proxy(request("/cv/api/resume/text"));
		expect(
			unstable_doesMiddlewareMatch({ config, url: "/cv/api/resume/docx" }),
		).toBe(true);
		const response = proxy(request("/cv/api/resume/docx"));
		expect(response.status).toBe(429);
		expect(response.headers.get("Retry-After")).toBe("60");
	});

	it("allows another visitor while the first visitor is limited", () => {
		for (let i = 0; i < 10; i++) proxy(request(downloads[0]));
		expect(proxy(request(downloads[1], "203.0.113.11")).status).not.toBe(429);
	});

	it("allows downloads after the minute has elapsed", () => {
		for (let i = 0; i < 10; i++) proxy(request(downloads[0]));
		vi.mocked(Date.now).mockReturnValue(1_059_000);
		expect(proxy(request(downloads[1])).headers.get("Retry-After")).toBe("1");
		vi.mocked(Date.now).mockReturnValue(1_060_000);
		expect(proxy(request(downloads[1])).status).not.toBe(429);
	});

	it("allows a visitor to download several minutes after being blocked", () => {
		for (let i = 0; i < 10; i++) proxy(request(downloads[0]));
		expect(proxy(request(downloads[1])).status).toBe(429);
		vi.mocked(Date.now).mockReturnValue(1_300_000);
		expect(proxy(request(downloads[2])).status).not.toBe(429);
	});
});
