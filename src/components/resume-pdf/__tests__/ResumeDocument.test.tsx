// @vitest-environment node

import { execFileSync, spawnSync } from "node:child_process";
import { Text as PdfText, renderToBuffer } from "@react-pdf/renderer";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import type { JsonResume } from "@/data/resume";
import { resume as currentResume } from "@/data/resume";
import ResumeDocument from "../ResumeDocument";

const hasPdftotext =
  spawnSync("pdftotext", ["-v"], { stdio: "ignore" }).status === 0;

function getTextInTree(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getTextInTree).join(" ");
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getTextInTree(node.props.children);
  }

  return "";
}

function getPdfTextNodes(
  node: ReactNode,
): ReactElement<{ children?: ReactNode; style?: unknown }>[] {
  if (Array.isArray(node)) return node.flatMap(getPdfTextNodes);
  if (!isValidElement<{ children?: ReactNode; style?: unknown }>(node)) {
    return [];
  }

  const current = node.type === PdfText ? [node] : [];
  return [...current, ...getPdfTextNodes(node.props.children)];
}

function makeResume(): JsonResume {
  return {
    basics: {
      name: "Jordan Example",
      label: "Quality Engineer",
      email: "jordan@example.com",
      phone: "+1 210-570-6667",
      url: "https://matta.dev",
      summary: "Builds reliable systems and teams.",
      location: { city: "San Antonio", region: "Texas" },
      profiles: [
        {
          network: "GitHub",
          username: "ematta",
          url: "https://github.com/ematta",
        },
        {
          network: "LinkedIn",
          username: "enriquematta",
          url: "https://linkedin.com/in/enriquematta",
        },
      ],
    },
    work: [
      {
        name: "Acme Systems",
        position: "Senior Quality Engineer",
        startDate: "2022-01",
        endDate: "2025-01",
        location: "Madison, WI",
        summary: "Led quality strategy for a regulated product.",
        url: "https://acme.example.com",
        highlights: ["Reduced escaped defects by 30 percent."],
      },
    ],
    projects: [
      {
        name: "Release Readiness Program",
        roles: ["Program Lead"],
        keywords: ["release management", "risk analysis"],
        startDate: "2026",
        endDate: "2026",
        entity: "Shutterstock",
        description: "Improved release decision quality.",
      },
    ],
    skills: [
      {
        name: "Testing",
        level: "Advanced",
        keywords: ["automation", "API testing"],
      },
    ],
    education: [
      {
        institution: "Example University",
        studyType: "B.S.",
        area: "Computer Science",
        startDate: "2018",
        endDate: "2022",
        courses: ["Software Testing", "Data Structures"],
      },
    ],
    certificates: [
      {
        name: "Quality Engineering Certificate",
        issuer: "Example Institute",
        date: "2025-12",
      },
    ],
  };
}

describe("ResumeDocument", () => {
  it("puts the contact details on one line and centers the name", async () => {
    const documentTree = ResumeDocument({ resume: makeResume() });
    const textNodes = getPdfTextNodes(documentTree);
    const nameNode = textNodes.find(
      (node) => getTextInTree(node) === "Jordan Example",
    );
    const contactNode = textNodes.find((node) =>
      getTextInTree(node).includes("jordan@example.com"),
    );

    expect(nameNode?.props.style).toMatchObject({ textAlign: "center" });
    expect(getTextInTree(contactNode)).toBe(
      "San Antonio, Texas | +1 210-570-6667 | jordan@example.com | matta.dev | github.com/ematta | linkedin.com/in/enriquematta",
    );

    if (hasPdftotext) {
      const buffer = await renderToBuffer(
        <ResumeDocument resume={makeResume()} />,
      );
      const extractedText = execFileSync("pdftotext", ["-layout", "-", "-"], {
        input: buffer,
        encoding: "utf8",
      });
      const lines = extractedText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      expect(lines).toContain(
        "San Antonio, Texas | +1 210-570-6667 | jordan@example.com | matta.dev | github.com/ematta | linkedin.com/in/enriquematta",
      );
    }
  });

  it.skipIf(!hasPdftotext)(
    "extracts selectable resume text in a predictable reading order",
    async () => {
      const buffer = await renderToBuffer(
        <ResumeDocument resume={makeResume()} />,
      );
      const text = execFileSync("pdftotext", ["-", "-"], {
        input: buffer,
        encoding: "utf8",
      });

      const orderedContent = [
        "Jordan Example",
        "Summary",
        "Experience",
        "Senior Quality Engineer",
        "Acme Systems",
        "Skills",
        "Projects",
        "Release Readiness Program",
        "Education",
        "Certifications",
      ];

      let previousIndex = -1;
      for (const value of orderedContent) {
        const index = text.indexOf(value);
        expect(index, `expected ${value} to be present`).toBeGreaterThan(
          previousIndex,
        );
        previousIndex = index;
      }
    },
  );

  it("includes populated, job-relevant resume fields in the document tree", () => {
    const documentTree = ResumeDocument({ resume: makeResume() });
    const text = getTextInTree(documentTree);

    for (const value of [
      "Madison, WI",
      "Led quality strategy for a regulated product.",
      "acme.example.com",
      "Program Lead",
      "release management",
      "Advanced",
      "Software Testing",
    ]) {
      expect(text).toContain(value);
    }
  });

  it("keeps the job title and employer on one line above the dates and location", () => {
    const documentTree = ResumeDocument({ resume: makeResume() });
    const textNodes = getPdfTextNodes(documentTree).map((node) =>
      getTextInTree(node),
    );
    const titleIndex = textNodes.indexOf(
      "Senior Quality Engineer | Acme Systems",
    );

    expect(titleIndex).toBeGreaterThanOrEqual(0);
    expect(textNodes[titleIndex + 1]).toBe("Jan 2022 – Jan 2025 | Madison, WI");
  });

  it("puts each skill category and its keywords in the same paragraph", () => {
    const textNodes = getPdfTextNodes(
      ResumeDocument({ resume: makeResume() }),
    ).map((node) => getTextInTree(node).replace(/\s+/g, " "));

    expect(textNodes).toContain("Testing (Advanced): automation, API testing");
  });

  it("keeps each education degree and date together above its school", () => {
    const documentTree = ResumeDocument({ resume: makeResume() });
    const textNodes = getPdfTextNodes(documentTree).map((node) =>
      getTextInTree(node),
    );
    const degreeLineIndex = textNodes.indexOf(
      "B.S., Computer Science | 2018 – 2022",
    );

    expect(degreeLineIndex).toBeGreaterThanOrEqual(0);
    expect(textNodes[degreeLineIndex + 1]).toBe("Example University");
  });

  it("keeps each certification name and date together above its issuer", () => {
    const documentTree = ResumeDocument({ resume: makeResume() });
    const textNodes = getPdfTextNodes(documentTree).map((node) =>
      getTextInTree(node),
    );
    const certificationLineIndex = textNodes.indexOf(
      "Quality Engineering Certificate | Dec 2025",
    );

    expect(certificationLineIndex).toBeGreaterThanOrEqual(0);
    expect(textNodes[certificationLineIndex + 1]).toBe("Example Institute");
  });

  it("keeps each project date range and entity on one line", () => {
    const documentTree = ResumeDocument({ resume: makeResume() });
    const textNodes = getPdfTextNodes(documentTree).map((node) =>
      getTextInTree(node),
    );

    expect(textNodes).toContain("2026 – 2026 | Shutterstock");
  });

  it("keeps US Letter pages and grows beyond one page for longer resumes", async () => {
    const resume = makeResume();
    resume.work = Array.from({ length: 30 }, (_, index) => ({
      name: `Company ${index + 1}`,
      position: `Quality Engineer ${index + 1}`,
      startDate: "2020-01",
      highlights: [
        `Improved release quality through a cross-functional program with measurable results ${index + 1}. `.repeat(
          4,
        ),
      ],
    }));

    const buffer = await renderToBuffer(<ResumeDocument resume={resume} />);
    const pdf = buffer.toString("latin1");
    const pageCount = (pdf.match(/\/Type\s*\/Page\b/g) ?? []).length;

    expect(pdf).toMatch(/\/MediaBox\s*\[\s*0\s+0\s+612\s+792\s*\]/);
    expect(pageCount).toBeGreaterThan(1);
  });

  it("fits the complete current engineering manager resume on two Letter pages", async () => {
    const buffer = await renderToBuffer(
      <ResumeDocument resume={currentResume} />,
    );
    const pdf = buffer.toString("latin1");
    const pageCount = (pdf.match(/\/Type\s*\/Page\b/g) ?? []).length;

    expect(pdf).toMatch(/\/MediaBox\s*\[\s*0\s+0\s+612\s+792\s*\]/);
    expect(pageCount).toBe(2);

    if (hasPdftotext) {
      const text = execFileSync("pdftotext", ["-", "-"], {
        input: buffer,
        encoding: "utf8",
      }).replace(/\s+/g, " ");
      const expectedText = getPdfTextNodes(
        ResumeDocument({ resume: currentResume }),
      ).map((node) => getTextInTree(node).replace(/\s+/g, " "));

      for (const value of expectedText) {
        expect(text).toContain(value);
      }
    }
  });
});
