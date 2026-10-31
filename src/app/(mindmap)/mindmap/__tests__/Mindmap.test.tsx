import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Mindmap from "../Mindmap";

afterEach(() => {
	cleanup();
	localStorage.clear();
});

describe("Mindmap", () => {
	it("creates and switches to a new board", () => {
		render(<Mindmap />);
		fireEvent.click(screen.getByRole("button", { name: "Boards" }));
		fireEvent.click(screen.getByRole("button", { name: "New board" }));
		expect(
			screen.getByRole("heading", { name: "Untitled board" }),
		).toBeTruthy();
	});

	it("adds, edits, connects and deletes ideas", () => {
		render(<Mindmap />);
		fireEvent.click(screen.getByRole("button", { name: "Add idea" }));
		fireEvent.change(screen.getByLabelText("Idea title"), {
			target: { value: "First idea" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Add idea" }));
		fireEvent.change(screen.getAllByLabelText("Idea title")[1], {
			target: { value: "Second idea" },
		});
		fireEvent.click(screen.getAllByRole("button", { name: "Connect idea" })[0]);
		fireEvent.click(screen.getAllByRole("button", { name: "Connect idea" })[1]);
		expect(screen.getByLabelText("Connection label")).toBeTruthy();
		fireEvent.click(screen.getAllByRole("button", { name: "Delete idea" })[0]);
		expect(screen.queryByDisplayValue("First idea")).toBeNull();
		expect(screen.queryByLabelText("Connection label")).toBeNull();
	});
	it("persists boards after reload", () => {
		const view = render(<Mindmap />);
		fireEvent.click(screen.getByRole("button", { name: "Add idea" }));
		fireEvent.change(screen.getByLabelText("Idea title"), {
			target: { value: "Saved thought" },
		});
		view.unmount();
		render(<Mindmap />);
		expect(screen.getByDisplayValue("Saved thought")).toBeTruthy();
	});

	it("renames and deletes boards", () => {
		vi.spyOn(window, "prompt").mockReturnValue("Planning");
		vi.spyOn(window, "confirm").mockReturnValue(true);
		render(<Mindmap />);
		fireEvent.click(screen.getByRole("button", { name: "Boards" }));
		fireEvent.click(screen.getByRole("button", { name: "New board" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Rename Untitled board" }),
		);
		expect(screen.getByRole("heading", { name: "Planning" })).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Delete Planning" }));
		expect(screen.getByRole("heading", { name: "My Board" })).toBeTruthy();
		vi.restoreAllMocks();
	});

	it("provides zoom and pan controls and resets the viewport", () => {
		render(<Mindmap />);
		fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
		expect(
			screen.getByRole("button", { name: "Reset viewport" }).textContent,
		).toBe("110%");
		fireEvent.click(screen.getByRole("button", { name: "Pan left" }));
		fireEvent.click(screen.getByRole("button", { name: "Reset viewport" }));
		expect(
			screen.getByRole("button", { name: "Reset viewport" }).textContent,
		).toBe("100%");
	});

	it("reopens the active board after reload", () => {
		const view = render(<Mindmap />);
		fireEvent.click(screen.getByRole("button", { name: "Boards" }));
		fireEvent.click(screen.getByRole("button", { name: "New board" }));
		view.unmount();
		render(<Mindmap />);
		expect(
			screen.getByRole("heading", { name: "Untitled board" }),
		).toBeTruthy();
	});
	it("remembers each board's viewport after a reload", () => {
		const view = render(<Mindmap />);
		fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
		view.unmount();
		render(<Mindmap />);
		expect(
			screen.getByRole("button", { name: "Reset viewport" }).textContent,
		).toBe("110%");
	});
});
