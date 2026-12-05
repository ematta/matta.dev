import {
	Document,
	HeadingLevel,
	LevelFormat,
	Packer,
	Paragraph,
	TextRun,
} from "docx";
import type { JsonResume } from "@/data/resume";
import { formatDate } from "./utils";

const font = "Times New Roman";

export async function generateDocxResume(
	resume: JsonResume,
): Promise<Uint8Array> {
	const paragraphs: Paragraph[] = [];
	const line = (
		text: string,
		options: { bold?: boolean; bullet?: boolean } = {},
	) => {
		if (!text) return;
		paragraphs.push(
			new Paragraph({
				children: [
					new TextRun({
						text,
						font,
						bold: options.bold,
						...(options.bullet ? { size: 20 } : {}),
					}),
				],
				...(options.bullet
					? { numbering: { reference: "resume-bullets", level: 0 } }
					: {}),
			}),
		);
	};
	const heading = (text: string) =>
		paragraphs.push(
			new Paragraph({
				heading: HeadingLevel.HEADING_1,
				children: [new TextRun({ text, font, bold: true })],
			}),
		);
	const dates = (start?: string, end?: string) =>
		start ? `${formatDate(start)} – ${formatDate(end)}` : "";
	const { basics, work, projects, skills, education, certificates } = resume;

	line(basics.name, { bold: true });
	line(basics.label);
	line(
		[basics.location?.city, basics.location?.region].filter(Boolean).join(", "),
	);
	line([basics.email, basics.phone, basics.url].filter(Boolean).join(" | "));
	line(
		(basics.profiles ?? [])
			.map((profile) => profile.url || `${profile.network}/${profile.username}`)
			.join(" | "),
	);

	if (basics.summary) {
		heading("Summary");
		line(basics.summary);
	}
	if (work?.length) {
		heading("Experience");
		for (const job of work) {
			line(`${job.position} | ${job.name}`, { bold: true });
			line(
				[dates(job.startDate, job.endDate), job.location]
					.filter(Boolean)
					.join(" | "),
			);
			if (job.summary) line(job.summary);
			for (const item of job.highlights ?? []) line(item, { bullet: true });
		}
	}
	if (projects?.length) {
		heading("Projects");
		for (const project of projects) {
			line(project.name, { bold: true });
			line(
				[
					project.entity,
					project.roles?.join(", "),
					dates(project.startDate, project.endDate),
				]
					.filter(Boolean)
					.join(" | "),
			);
			if (project.description) line(project.description);
			for (const item of project.highlights ?? []) line(item, { bullet: true });
			if (project.keywords?.length) line(project.keywords.join(", "));
			if (project.url) line(project.url);
		}
	}
	if (skills?.length) {
		heading("Skills");
		for (const skill of skills)
			line(
				[skill.name, skill.level, skill.keywords?.join(", ")]
					.filter(Boolean)
					.join(" | "),
			);
	}
	if (education?.length) {
		heading("Education");
		for (const item of education) {
			line(
				[item.institution, item.studyType, item.area]
					.filter(Boolean)
					.join(" | "),
				{ bold: true },
			);
			line(
				[
					dates(item.startDate, item.endDate),
					item.score && `GPA: ${item.score}`,
				]
					.filter(Boolean)
					.join(" | "),
			);
			if (item.courses?.length) line(item.courses.join(", "));
		}
	}
	if (certificates?.length) {
		heading("Certifications");
		for (const item of certificates)
			line(
				[item.name, item.issuer, item.date && formatDate(item.date)]
					.filter(Boolean)
					.join(" | "),
			);
	}

	const doc = new Document({
		title: `${basics.name} Resume`,
		creator: basics.name,
		customProperties: resume.meta?.version
			? [{ name: "ResumeVersion", value: resume.meta.version }]
			: [],
		styles: {
			default: {
				document: { run: { font, size: 22 } },
				heading1: { run: { font, bold: true, size: 24 } },
			},
		},
		numbering: {
			config: [
				{
					reference: "resume-bullets",
					levels: [
						{
							level: 0,
							format: LevelFormat.BULLET,
							text: "•",
							style: { run: { font } },
						},
					],
				},
			],
		},
		sections: [{ children: paragraphs }],
	});
	return Packer.toBuffer(doc);
}
