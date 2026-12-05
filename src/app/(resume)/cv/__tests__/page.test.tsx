import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { resume } from "@/data/resume";
import resumeData from "@/data/resume.json";
import Home from "../page";

const originalProjects = resume.projects;

describe("resume downloads", () => {
	it("shows the resume version alongside the PDF and TXT download buttons", () => {
		render(<Home />);

		const version = screen.getByText(`v${resumeData.meta.version}`);
		const downloadControls = version.parentElement;
		if (!downloadControls) throw new Error("Download controls are missing");
		expect(
			within(downloadControls).getByRole("button", {
				name: "Download resume PDF",
			}),
		).toBeTruthy();
		expect(
			within(downloadControls).getByRole("button", {
				name: "Download resume as text",
			}),
		).toBeTruthy();
	});

	it("offers a DOCX download alongside the existing formats", () => {
		render(<Home />);
		expect(
			screen.getByRole("button", { name: /download resume.*docx/i }),
		).toBeTruthy();
	});

	it("tells visitors to retry when the DOCX download is rate limited", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValue(new Response("Too many requests", { status: 429 })),
		);
		render(<Home />);
		fireEvent.click(
			screen.getByRole("button", { name: /download resume.*docx/i }),
		);
		expect((await screen.findByRole("alert")).textContent).toMatch(
			/wait|try again/i,
		);
	});
});

beforeAll(() => {
	class MockObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	}
	Object.defineProperty(globalThis, "IntersectionObserver", {
		value: MockObserver,
		writable: true,
		configurable: true,
	});
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	resume.projects = originalProjects;
});

describe("Home projects section", () => {
	it.each([
		{ label: "missing", projects: undefined },
		{ label: "empty", projects: [] },
	])(
		"omits the projects heading and navigation when projects are $label",
		({ projects }) => {
			resume.projects = projects;
			render(<Home />);

			expect(screen.queryByRole("heading", { name: "Projects" })).toBeNull();
			expect(screen.queryByRole("button", { name: "Projects" })).toBeNull();
			expect(
				screen.getAllByRole("heading", { name: "Experience" }),
			).toHaveLength(1);
		},
	);

	it("includes the projects heading and navigation when projects exist", () => {
		resume.projects = [{ name: "Example project", startDate: "2026" }];
		render(<Home />);

		expect(screen.getAllByRole("heading", { name: "Projects" })).toHaveLength(
			1,
		);
		expect(screen.getAllByRole("button", { name: "Projects" })).toHaveLength(1);
		expect(screen.getAllByText("Example project")).toHaveLength(1);
	});
});
