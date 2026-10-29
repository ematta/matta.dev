import { describe, expect, it } from "vitest";
import type { JsonResume } from "@/data/resume";
import { resume } from "@/data/resume";

describe("resume data integrity", () => {
  it("has basics with required fields", () => {
    expect(resume.basics.name).toBeTruthy();
    expect(resume.basics.label).toBeTruthy();
    expect(resume.basics.email).toBeTruthy();
  });

  it("has work experience entries", () => {
    expect(resume.work).toBeDefined();
    expect(resume.work?.length).toBeGreaterThan(0);
    for (const job of resume.work ?? []) {
      expect(job.name).toBeTruthy();
      expect(job.position).toBeTruthy();
      expect(job.startDate).toBeTruthy();
      expect(job.highlights).toBeDefined();
      expect(job.highlights?.length).toBeGreaterThan(0);
    }
  });

  it("has skills in categories", () => {
    expect(resume.skills).toBeDefined();
    expect(resume.skills?.length).toBeGreaterThan(0);
    for (const group of resume.skills ?? []) {
      expect(group.name).toBeTruthy();
      expect(group.keywords).toBeDefined();
      expect(group.keywords?.length).toBeGreaterThan(0);
    }
  });

  it("has education entries with institutions", () => {
    expect(resume.education).toBeDefined();
    expect(resume.education?.length).toBeGreaterThan(0);
    for (const edu of resume.education ?? []) {
      expect(edu.institution).toBeTruthy();
    }
  });

  it("has certificates when present", () => {
    expect(resume.certificates).toBeDefined();
    for (const cert of resume.certificates ?? []) {
      expect(cert.name).toBeTruthy();
      expect(cert.issuer).toBeTruthy();
    }
  });

  it("has a meta section", () => {
    const meta = (resume as JsonResume & { meta?: Record<string, unknown> })
      .meta;
    expect(meta).toBeDefined();
    expect(meta?.version).toMatch(/^v?\d+\.\d+\.\d+$/);
  });
});

describe("merged resume content", () => {
  it("identifies hands-on frontend and backend experience in the relevant roles", () => {
    const manager = resume.work?.find(
      (entry) =>
        entry.name === "Shutterstock" &&
        entry.position === "Manager, Software Development",
    );
    const developer = resume.work?.find(
      (entry) =>
        entry.name === "Rackspace" &&
        entry.position === "Software Developer II",
    );

    expect(manager?.highlights?.join(" ")).toMatch(/React\/Next\.js/);
    expect(manager?.highlights?.join(" ")).toContain("Python backend");
    expect(developer?.highlights?.join(" ")).toContain("ExtJS");
    expect(developer?.highlights?.join(" ")).toContain("Python");
  });

  it("retains the delivery baseline and annual savings in the summary", () => {
    expect(resume.basics.summary).toContain("40% to 85%");
    expect(resume.basics.summary).toContain("$100,000+");
  });

  it.each([
    ["Shutterstock", "Manager, Software Development", "43 critical systems"],
    [
      "Rackspace",
      "Software Development Engineer in Test II",
      "2 hours to 30 minutes",
    ],
    [
      "Westpoint Underwriters",
      "Quality Assurance Engineer",
      "1 week to 1 hour",
    ],
  ])("preserves measurable impact for %s / %s", (name, position, result) => {
    const job = resume.work?.find(
      (entry) => entry.name === name && entry.position === position,
    );
    expect(job?.highlights?.join(" ")).toContain(result);
  });

  it("includes shipped product work in the management role without a separate projects section", () => {
    const manager = resume.work?.find(
      (entry) =>
        entry.name === "Shutterstock" &&
        entry.position === "Manager, Software Development",
    );
    const highlights = manager?.highlights?.join(" ");

    expect(highlights).toContain("Release Form Similarity");
    expect(highlights).toContain("GraphQL");
    expect(highlights).toContain("MCP");
    expect(resume.projects ?? []).toHaveLength(0);
  });

  it("makes employee and contractor management scope explicit", () => {
    const manager = resume.work?.find(
      (entry) =>
        entry.name === "Shutterstock" &&
        entry.position === "Manager, Software Development",
    );

    expect(manager?.highlights?.join(" ")).toMatch(
      /4 (?:employees|FTEs).*6 contractors/,
    );
  });

  it("preserves coaching outcomes alongside delivery and financial results", () => {
    const manager = resume.work?.find(
      (entry) =>
        entry.name === "Shutterstock" &&
        entry.position === "Manager, Software Development",
    );

    expect(manager?.highlights?.join(" ")).toMatch(
      /2 of 3 underperforming engineers/,
    );
  });
});
