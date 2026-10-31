import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Home from "../page";
import Papers from "../papers/page";

afterEach(cleanup);

describe("home and papers", () => {
	it("links to the papers page and shows the portrait", () => {
		render(<Home />);
		expect(
			screen.getByRole("link", { name: "Papers" }).getAttribute("href"),
		).toBe("/papers");
		expect(
			screen
				.getByRole("img", { name: "Portrait of Enrique Matta" })
				.getAttribute("src"),
		).toBe("/images/me.jpeg");
	});

	it("shows the five papers with accessible document viewers and a home link", () => {
		render(<Papers />);
		expect(
			screen.getByRole("heading", { name: "Selected Papers" }),
		).toBeTruthy();
		expect(screen.getAllByTitle(/PDF$/)).toHaveLength(5);
		expect(
			screen.getByRole("link", { name: /Back to home/ }).getAttribute("href"),
		).toBe("/");
	});
});
