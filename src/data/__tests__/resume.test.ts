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
  it("includes PostgreSQL and event-driven architecture experience", () => {
    const skills = (resume.skills ?? []).flatMap((group) => group.keywords ?? []);
    const manager = resume.work?.find(
      (entry) => entry.name === "Shutterstock" && entry.position === "Manager, Software Development",
    );
    const highlights = manager?.highlights?.join(" ") ?? "";

    expect(skills).toContain("PostgreSQL");
    expect(highlights).toMatch(/event.driven/i);
  });

  it("presents Westpoint's team leadership and quality tooling concisely", () => {
    const highlights = resume.work?.find(
      (entry) => entry.name === "Westpoint Underwriters" && entry.position === "Quality Assurance Engineer",
    )?.highlights ?? [];
    const text = highlights.join(" ");

    expect(highlights.length).toBeLessThanOrEqual(5);
    for (const fact of [
      /department/i, /supervised 2/i, /Kanban/i, /1 week to 1 hour/i,
      /manual QA/i, /insurance policies/i, /load test/i,
    ]) {
      expect(text).toMatch(fact);
    }
  });

  it("presents Rackspace test engineering leadership and performance testing concisely", () => {
    const highlights = resume.work?.find(
      (entry) => entry.name === "Rackspace" && entry.position === "Software Development Engineer in Test II",
    )?.highlights ?? [];
    const text = highlights.join(" ");

    expect(highlights.length).toBeLessThanOrEqual(5);
    for (const fact of [
      /mentor/i, /cross-team/i, /automation/i, /sales and contract/i,
      /load test/i, /Gatling/i, /2 hours to 30 minutes/i,
    ]) {
      expect(text).toMatch(fact);
    }
  });

  it("presents Rackspace software development leadership and delivery concisely", () => {
    const highlights = resume.work?.find(
      (entry) => entry.name === "Rackspace" && entry.position === "Software Developer II",
    )?.highlights ?? [];
    const text = highlights.join(" ");

    expect(highlights.length).toBeLessThanOrEqual(5);
    for (const fact of [
      /led/i, /ExtJS/i, /Python/i, /test/i, /static/i, /PCI/i,
      /Flask/i, /SQLAlchemy/i, /cross-functional/i, /agile/i,
    ]) {
      expect(text).toMatch(fact);
    }
  });

  it("presents Carbon Black's mentoring and test framework contributions concisely", () => {
    const highlights = resume.work?.find((entry) => entry.name === "Carbon Black, Inc.")?.highlights ?? [];
    const text = highlights.join(" ");

    expect(highlights.length).toBeLessThanOrEqual(5);
    for (const fact of [
      /mentor/i, /scrum/i, /product owners/i, /developers/i,
      /API/i, /customer portal/i, /Jenkins/i,
    ]) {
      expect(text).toMatch(fact);
    }
  });

  it("presents Elastic's quality leadership and testing contributions concisely", () => {
    const highlights = resume.work?.find((entry) => entry.name === "Elastic")?.highlights ?? [];
    const text = highlights.join(" ");

    expect(highlights.length).toBeLessThanOrEqual(5);
    for (const fact of [
      /quality/i, /cross-functional/i, /pull requests/i, /billing/i,
      /microservices/i, /Jenkins/i, /Recurly/i, /Heroku/i,
    ]) {
      expect(text).toMatch(fact);
    }
  });

  it("presents Knock's quality leadership and measurable impact concisely", () => {
    const highlights = resume.work?.find((entry) => entry.name === "Knock")?.highlights ?? [];
    const text = highlights.join(" ");

    expect(highlights.length).toBeLessThanOrEqual(5);
    for (const fact of [
      /coach/i, /quality/i, /bug bash/i, /two major.*releases/i,
      /on-call/i, /root cause analysis/i, /15%/i, /integration/i, /mobile/i,
    ]) {
      expect(text).toMatch(fact);
    }
  });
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

  it("includes shipped product work in the management role", () => {
    const manager = resume.work?.find(
      (entry) =>
        entry.name === "Shutterstock" &&
        entry.position === "Manager, Software Development",
    );
    const highlights = manager?.highlights?.join(" ");

    expect(highlights).toContain("Release Form Similarity");
    expect(highlights).toContain("GraphQL");
    expect(highlights).toContain("MCP");
  });

  it("includes the selected Shutterstock engineering projects", () => {
    const projects = resume.projects ?? [];
    const reviewQueue = projects.find((project) => /review queue/i.test(project.name));
    const reviewerAssignment = projects.find((project) => /reviewer assignment/i.test(project.name));

    expect(reviewQueue?.description).toMatch(/export/i);
    expect(reviewQueue?.description).toMatch(/filter/i);
    expect(reviewerAssignment?.description).toMatch(/reviewer/i);
    expect(reviewerAssignment?.description).toMatch(/reusab/i);
  });

  it("includes CI improvements and cross-functional upload restriction delivery", () => {
    const manager = resume.work?.find(
      (entry) => entry.name === "Shutterstock" && entry.position === "Manager, Software Development",
    );
    const highlights = manager?.highlights?.join(" ") ?? "";
    expect(highlights).toMatch(/documentation.only/i);
    expect(highlights).toMatch(/upload restriction/i);
  });

  it("states direct management and people-development responsibilities", () => {
    const manager = resume.work?.find(
      (entry) =>
        entry.name === "Shutterstock" &&
        entry.position === "Manager, Software Development",
    );

    const highlights = manager?.highlights?.join(" ") ?? "";
    expect(highlights).toMatch(/directly managed up to 10/i);
    expect(highlights).toMatch(/hir(?:ed|ing)/i);
    expect(highlights).toMatch(/performance reviews/i);
    expect(highlights).toMatch(/promot(?:ed|ions)/i);
    expect(highlights).toMatch(/compensation/i);
  });

  it("describes the verified delivery, savings, and coaching outcomes", () => {
    const manager = resume.work?.find(
      (entry) =>
        entry.name === "Shutterstock" &&
        entry.position === "Manager, Software Development",
    );

    const highlights = manager?.highlights?.join(" ") ?? "";
    expect(highlights).toMatch(/sprint points/i);
    expect(highlights).toContain("40% to 85%");
    expect(highlights).toMatch(/six (?:two-week )?sprints/i);
    expect(highlights).toMatch(/tracing/i);
    expect(highlights).toMatch(/\$100,000\+.*estimated annual/i);
    expect(highlights).toMatch(/manual QA engineer/i);
    expect(highlights).toMatch(/test.framework/i);
    expect(highlights).toMatch(/six months/i);
  });
});
