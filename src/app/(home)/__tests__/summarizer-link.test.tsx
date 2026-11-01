import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Home from "../page";

afterEach(cleanup);

it("links to the summarizer from the Apps section", () => {
	render(<Home />);
	const apps = screen.getByRole("navigation", { name: "Apps" });
	const link = Array.from(apps.querySelectorAll("a")).find((item) =>
		item.textContent?.includes("Summarizer"),
	);
	expect(link?.getAttribute("href")).toBe("/summarizer");
});
