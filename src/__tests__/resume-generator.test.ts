// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import {
	cpSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { GET as getWebPdf } from "@/app/(resume)/cv/api/resume/route";
import { resume } from "@/data/resume";
import { generateTextResume } from "@/lib/textExport";

const root = process.cwd();
const workspaces: string[] = [];
const filename = "Enrique-Matta-Rodriguez-Resume";
afterEach(() => {
	for (const workspace of workspaces.splice(0))
		rmSync(workspace, { recursive: true, force: true });
});
function makeWorkspace(): string {
	const workspace = mkdtempSync(path.join(tmpdir(), "resume-generator-"));
	workspaces.push(workspace);
	for (const entry of ["package.json", "tsconfig.json", "src", "scripts"])
		cpSync(path.join(root, entry), path.join(workspace, entry), {
			recursive: true,
		});
	symlinkSync(
		path.join(root, "node_modules"),
		path.join(workspace, "node_modules"),
		"dir",
	);
	return workspace;
}
function run(workspace: string) {
	return spawnSync("npm", ["run", "resume:generate"], {
		cwd: workspace,
		encoding: "utf8",
		timeout: 60_000,
	});
}
describe("resume generator command", () => {
	it("generates the app's resume as text and a PDF with at most three Letter pages", async () => {
		const workspace = makeWorkspace();
		const result = run(workspace);
		expect(result.status, result.stderr || result.stdout).toBe(0);
		const pdf = readFileSync(path.join(workspace, "output", `${filename}.pdf`));
		expect(
			readFileSync(path.join(workspace, "output", `${filename}.txt`), "utf8"),
		).toBe(generateTextResume(resume));
		const source = pdf.toString("latin1");
		expect(source.startsWith("%PDF-")).toBe(true);
		expect(source).toMatch(/\/MediaBox\s*\[\s*0\s+0\s+612\s+792\s*\]/);
		const pages = (source.match(/\/Type\s*\/Page\b/g) ?? []).length;
		expect(pages).toBeGreaterThan(0);
		expect(pages).toBeLessThanOrEqual(3);
		const webPdf = Buffer.from(await (await getWebPdf()).arrayBuffer());
		const extract = (input: Buffer) =>
			execFileSync("pdftotext", ["-layout", "-", "-"], {
				input,
				encoding: "utf8",
			});
		expect(extract(pdf)).toBe(extract(webPdf));
	}, 70_000);
	it("replaces existing generated files", () => {
		const workspace = makeWorkspace();
		const output = path.join(workspace, "output");
		mkdirSync(output);
		writeFileSync(path.join(output, `${filename}.pdf`), "old pdf");
		writeFileSync(path.join(output, `${filename}.txt`), "old text");
		const result = run(workspace);
		expect(result.status, result.stderr || result.stdout).toBe(0);
		expect(
			readFileSync(path.join(output, `${filename}.pdf`))
				.subarray(0, 5)
				.toString(),
		).toBe("%PDF-");
		expect(readFileSync(path.join(output, `${filename}.txt`), "utf8")).toBe(
			generateTextResume(resume),
		);
	}, 70_000);
	it.each([
		["malformed JSON", "{ invalid"],
		["schema-invalid data", JSON.stringify({ basics: { name: 42 } })],
	])(
		"fails before generating files for %s",
		(_description, source) => {
			const workspace = makeWorkspace();
			writeFileSync(path.join(workspace, "src/data/resume.json"), source);
			const result = run(workspace);
			expect(result.status).not.toBe(0);
			expect(result.stderr || result.stdout).not.toContain("Missing script");
			expect(result.stderr || result.stdout).toMatch(
				/invalid|error|validation|failed/i,
			);
			expect(() =>
				readFileSync(path.join(workspace, "output", `${filename}.pdf`)),
			).toThrow();
			expect(() =>
				readFileSync(path.join(workspace, "output", `${filename}.txt`)),
			).toThrow();
		},
		70_000,
	);
	it("reports failure when the output directory cannot be created", () => {
		const workspace = makeWorkspace();
		writeFileSync(path.join(workspace, "output"), "not a directory");
		const result = run(workspace);
		expect(result.status).not.toBe(0);
		expect(result.stderr || result.stdout).toMatch(/error|directory|exist/i);
	}, 70_000);
	it("reports a PDF renderer failure", () => {
		const workspace = makeWorkspace();
		writeFileSync(
			path.join(workspace, "src/components/resume-pdf/ResumeDocument.tsx"),
			'export default function ResumeDocument() { throw new Error("PDF renderer failed"); }\n',
		);
		const result = run(workspace);
		expect(result.status).not.toBe(0);
		expect(result.stderr || result.stdout).toContain("PDF renderer failed");
	}, 70_000);
});
