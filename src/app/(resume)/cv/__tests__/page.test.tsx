import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import Home from "../page";
import { resume } from "@/data/resume";

const originalProjects = resume.projects;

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
