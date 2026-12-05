import { inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/(resume)/cv/api/resume/docx/route";
import type { JsonResume } from "@/data/resume";
import { resume } from "@/data/resume";
import { generateDocxResume } from "../docxExport";

// Read ZIP central-directory entries without requiring an Office application.
function parts(bytes: Uint8Array): Map<string, string> {
	const data = Buffer.from(bytes);
	const end = data.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
	if (end < 0) throw new Error("Missing ZIP end record");
	const count = data.readUInt16LE(end + 10);
	let offset = data.readUInt32LE(end + 16);
	const result = new Map<string, string>();
	for (let i = 0; i < count; i++) {
		if (data.readUInt32LE(offset) !== 0x02014b50)
			throw new Error("Invalid ZIP directory");
		const method = data.readUInt16LE(offset + 10);
		const size = data.readUInt32LE(offset + 20);
		const nameLength = data.readUInt16LE(offset + 28);
		const extraLength = data.readUInt16LE(offset + 30);
		const commentLength = data.readUInt16LE(offset + 32);
		const local = data.readUInt32LE(offset + 42);
		const name = data
			.subarray(offset + 46, offset + 46 + nameLength)
			.toString();
		const start =
			local +
			30 +
			data.readUInt16LE(local + 26) +
			data.readUInt16LE(local + 28);
		const compressed = data.subarray(start, start + size);
		if (method !== 0 && method !== 8)
			throw new Error(`Unsupported ZIP method ${method}`);
		result.set(
			name,
			(method === 8 ? inflateRawSync(compressed) : compressed).toString(),
		);
		offset += 46 + nameLength + extraLength + commentLength;
	}
	return result;
}

const sample: JsonResume = {
	basics: {
		name: "Jane & Co",
		label: "Engineer",
		email: "jane@example.com",
		summary: "Builds reliable systems",
	},
	meta: { version: "3.2.1-beta" },
	work: [
		{
			name: "Example Corp",
			position: "Lead",
			startDate: "2020",
			highlights: ["Improved quality & speed"],
		},
	],
	projects: [
		{
			name: "Test Project",
			description: "Useful work",
			highlights: ["Shipped feature"],
		},
	],
	skills: [{ name: "Engineering", keywords: ["TypeScript"] }],
	education: [
		{ institution: "Example University", studyType: "BS", area: "Computing" },
	],
	certificates: [{ name: "Example Certificate", issuer: "Example Org" }],
};

function xml(value: string | undefined): Document {
	expect(value).toBeTruthy();
	const doc = new DOMParser().parseFromString(value ?? "", "application/xml");
	expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
	return doc;
}

const word = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const first = (node: Element, name: string) =>
	node.getElementsByTagNameNS(word, name)[0];
const value = (element?: Element) => element?.getAttributeNS(word, "val");

// A paragraph can inherit its font size from its style or the document defaults.
function paragraphSize(
	paragraph: Element,
	styles: Document,
): string | null | undefined {
	const direct = value(first(paragraph, "sz"));
	if (direct) return direct;
	let styleId = value(first(paragraph, "pStyle"));
	const styleNodes = Array.from(styles.getElementsByTagNameNS(word, "style"));
	const seen = new Set<string>();
	while (styleId && !seen.has(styleId)) {
		seen.add(styleId);
		const style = styleNodes.find(
			(item) => item.getAttributeNS(word, "styleId") === styleId,
		);
		if (!style) break;
		const size = value(first(style, "sz"));
		if (size) return size;
		styleId = value(first(style, "basedOn"));
	}
	const defaults = styles.getElementsByTagNameNS(word, "docDefaults")[0];
	return defaults ? value(first(defaults, "sz")) : undefined;
}

describe("DOCX résumé export", () => {
	it("returns a DOCX attachment from the real résumé data", async () => {
		const response = await GET();
		expect(response.status).toBe(200);
		expect(response.headers.get("content-type")).toBe(
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		);
		expect(response.headers.get("content-disposition")).toMatch(
			/attachment;.*\.docx/i,
		);
		const archive = parts(new Uint8Array(await response.arrayBuffer()));
		expect(
			xml(archive.get("word/document.xml")).documentElement.textContent,
		).toContain(resume.basics.name);
		expect(
			xml(archive.get("docProps/custom.xml")).documentElement.textContent,
		).toContain(resume.meta?.version);
	});

	it("creates standard package parts and relationships for document, styles, lists, and metadata", async () => {
		const archive = parts(await generateDocxResume(sample));
		for (const name of [
			"[Content_Types].xml",
			"_rels/.rels",
			"word/document.xml",
			"word/_rels/document.xml.rels",
			"word/styles.xml",
			"word/numbering.xml",
			"docProps/custom.xml",
		]) {
			xml(archive.get(name));
		}
		expect(archive.get("[Content_Types].xml")).toContain(
			"wordprocessingml.document.main+xml",
		);
		expect(archive.get("_rels/.rels")).toContain("custom-properties");
		expect(archive.get("word/_rels/document.xml.rels")).toContain("numbering");
		expect(archive.get("word/_rels/document.xml.rels")).toContain("styles");
		expect(
			[...archive.keys()].some((name) => /vbaProject|\.bin$/i.test(name)),
		).toBe(false);
	});

	it("preserves résumé sections, special characters, and the version custom property", async () => {
		const archive = parts(await generateDocxResume(sample));
		const text =
			xml(archive.get("word/document.xml")).documentElement.textContent ?? "";
		for (const value of [
			"Jane & Co",
			"Builds reliable systems",
			"Example Corp",
			"Lead",
			"Improved quality & speed",
			"Test Project",
			"Shipped feature",
			"TypeScript",
			"Example University",
			"Example Certificate",
		])
			expect(text).toContain(value);
		const custom = xml(archive.get("docProps/custom.xml"));
		const property = Array.from(
			custom.getElementsByTagNameNS("*", "property"),
		).find((item) => item.getAttribute("name") === "ResumeVersion");
		expect(property?.textContent).toBe("3.2.1-beta");
	});

	it("uses Times New Roman, standard headings, and numbered 10-point bullet text", async () => {
		const archive = parts(await generateDocxResume(sample));
		const document = xml(archive.get("word/document.xml"));
		const styles = xml(archive.get("word/styles.xml"));
		const numbering = xml(archive.get("word/numbering.xml"));
		expect(archive.get("word/styles.xml")).toContain("Times New Roman");
		const headingStyles = Array.from(
			styles.getElementsByTagNameNS(word, "style"),
		).filter(
			(style) =>
				/heading/i.test(value(first(style, "name")) ?? "") ||
				first(style, "outlineLvl"),
		);
		expect(headingStyles.length).toBeGreaterThan(0);
		expect(
			Array.from(numbering.getElementsByTagNameNS(word, "numFmt")).some(
				(format) => value(format) === "bullet",
			),
		).toBe(true);
		const paragraphs = Array.from(document.getElementsByTagNameNS("*", "p"));
		const bullet = paragraphs.find((p) =>
			p.textContent?.includes("Improved quality & speed"),
		);
		expect(bullet?.getElementsByTagNameNS("*", "numPr").length).toBeGreaterThan(
			0,
		);
		expect(bullet && paragraphSize(bullet, styles)).toBe("20");
		const headingIds = headingStyles.map((style) =>
			style.getAttributeNS(word, "styleId"),
		);
		expect(
			paragraphs.some(
				(p) =>
					p.textContent?.toLowerCase().includes("experience") &&
					headingIds.includes(value(first(p, "pStyle")) ?? null),
			),
		).toBe(true);
	});

	it("omits empty optional sections and handles missing optional fields", async () => {
		const minimal: JsonResume = {
			basics: { name: "Minimal", label: "Engineer", email: "a@example.com" },
		};
		const archive = parts(await generateDocxResume(minimal));
		const content =
			xml(archive.get("word/document.xml")).documentElement.textContent ?? "";
		expect(content).toContain("Minimal");
		for (const heading of [
			"Experience",
			"Projects",
			"Skills",
			"Education",
			"Certifications",
		])
			expect(content).not.toContain(heading);
		expect(content).not.toMatch(/undefined|null/);
	});
});
