import { describe, expect, it } from "vitest";
import {
  getOutputPath,
  parseMarkdown,
} from "../../../scripts/markdown-to-pdf.mjs";

describe("parseMarkdown", () => {
  it("parses headings, paragraphs, and unordered lists in document order", () => {
    expect(
      parseMarkdown(
        "# Cover Letter\n\nI build reliable teams.\n\n## Experience\n\n- Led quality engineering\n- Improved delivery",
      ),
    ).toEqual([
      { type: "heading", level: 1, text: "Cover Letter" },
      { type: "paragraph", text: "I build reliable teams." },
      { type: "heading", level: 2, text: "Experience" },
      {
        type: "list",
        ordered: false,
        items: ["Led quality engineering", "Improved delivery"],
      },
    ]);
  });

  it("supports ordered lists and joins wrapped paragraph lines", () => {
    expect(
      parseMarkdown("First line\ncontinued here.\n\n1. First\n2. Second"),
    ).toEqual([
      { type: "paragraph", text: "First line continued here." },
      { type: "list", ordered: true, items: ["First", "Second"] },
    ]);
  });

  it("parses inline emphasis, strong text, and links without losing their labels", () => {
    expect(
      parseMarkdown(
        "A **strong** and *clear* note with [details](https://example.com).",
      ),
    ).toEqual([
      {
        type: "paragraph",
        children: [
          { type: "text", text: "A " },
          { type: "strong", text: "strong" },
          { type: "text", text: " and " },
          { type: "emphasis", text: "clear" },
          { type: "text", text: " note with " },
          { type: "link", text: "details", url: "https://example.com" },
          { type: "text", text: "." },
        ],
      },
    ]);
  });

  it("returns an empty document for whitespace-only input", () => {
    expect(parseMarkdown(" \n\n ")).toEqual([]);
  });
});

describe("getOutputPath", () => {
  it("uses the input basename with a PDF extension by default", () => {
    expect(getOutputPath("/letters/Acme.md")).toBe("/letters/Acme.pdf");
  });

  it("uses an explicitly provided output path", () => {
    expect(getOutputPath("/letters/Acme.md", "/tmp/letter.pdf")).toBe(
      "/tmp/letter.pdf",
    );
  });
});
