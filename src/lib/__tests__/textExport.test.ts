import { describe, expect, it } from "vitest";
import type { JsonResume } from "@/data/resume";
import { generateTextResume } from "../textExport";

const MINIMAL: JsonResume = {
  basics: {
    name: "Test Person",
    label: "Engineer",
    email: "test@example.com",
  },
};

const FULL: JsonResume = {
  basics: {
    name: "Test Person",
    label: "Senior Engineer",
    email: "test@example.com",
    phone: "555-0100",
    url: "https://example.com",
    summary: "A summary of experience.",
    location: { city: "Austin", region: "Texas" },
    profiles: [
      { network: "GitHub", username: "test", url: "https://github.com/test" },
    ],
  },
  work: [
    {
      name: "Acme Corp",
      position: "Engineer",
      startDate: "2020-01",
      endDate: "2023-06",
      highlights: ["Did great work.", "Led a team."],
      location: "Remote",
    },
  ],
  projects: [
    {
      name: "Project X",
      description: "A cool project.",
      highlights: ["Shipped on time."],
      entity: "Acme Corp",
      roles: ["Lead"],
      startDate: "2021-01",
      endDate: "2022-12",
    },
  ],
  skills: [
    {
      name: "Languages",
      level: "Expert",
      keywords: ["TypeScript", "Python", "Go"],
    },
  ],
  education: [
    {
      institution: "State University",
      area: "Computer Science",
      studyType: "Bachelor of Science",
      startDate: "2010",
      endDate: "2014",
    },
  ],
  certificates: [
    {
      name: "AWS Certified",
      issuer: "Amazon",
      date: "2023-01",
    },
  ],
};

describe("generateTextResume", () => {
  it("includes the name in uppercase", () => {
    const result = generateTextResume(MINIMAL);
    expect(result).toContain("TEST PERSON");
  });

  it("includes the label", () => {
    const result = generateTextResume(MINIMAL);
    expect(result).toContain("Engineer");
  });

  it("includes contact info", () => {
    const result = generateTextResume(MINIMAL);
    expect(result).toContain("test@example.com");
  });

  it("renders all sections when data is present", () => {
    const result = generateTextResume(FULL);
    expect(result).toContain("SUMMARY");
    expect(result).toContain("EXPERIENCE");
    expect(result).toContain("PROJECTS");
    expect(result).toContain("SKILLS");
    expect(result).toContain("EDUCATION");
    expect(result).toContain("CERTIFICATIONS");
  });

  it("renders work highlights with bullet", () => {
    const result = generateTextResume(FULL);
    expect(result).toContain("• Did great work.");
    expect(result).toContain("• Led a team.");
  });

  it("renders skills with keywords", () => {
    const result = generateTextResume(FULL);
    expect(result).toContain("Languages");
    expect(result).toContain("TypeScript");
    expect(result).toContain("Python");
  });

  it("renders education with degree and dates", () => {
    const result = generateTextResume(FULL);
    expect(result).toContain("State University");
    expect(result).toContain("Bachelor of Science");
    expect(result).toContain("2010");
    expect(result).toContain("2014");
  });

  it("renders certificates with issuer", () => {
    const result = generateTextResume(FULL);
    expect(result).toContain("AWS Certified");
    expect(result).toContain("Amazon");
  });

  it("uses box-drawing characters in header", () => {
    const result = generateTextResume(MINIMAL);
    expect(result).toContain("━");
    expect(result).toContain("┃");
  });

  it("wraps long text", () => {
    const longSummary = "word ".repeat(100);
    const r: JsonResume = {
      basics: {
        name: "Test",
        label: "Label",
        email: "a@b.com",
        summary: longSummary,
      },
    };
    const result = generateTextResume(r);
    const lines = result.split("\n");
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(80);
    }
  });
});
