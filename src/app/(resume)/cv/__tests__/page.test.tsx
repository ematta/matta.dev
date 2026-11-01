import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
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
      within(downloadControls).getByRole("button", { name: "Download resume PDF" }),
    ).toBeTruthy();
    expect(
      within(downloadControls).getByRole("button", { name: "Download resume as text" }),
    ).toBeTruthy();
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
