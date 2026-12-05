import { resume } from "@/data/resume";
import { generateDocxResume } from "@/lib/docxExport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
	const document = await generateDocxResume(resume);
	return new Response(new Uint8Array(document), {
		headers: {
			"Content-Type":
				"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			"Content-Disposition":
				'attachment; filename="Enrique-Matta-Rodriguez-Resume.docx"',
		},
	});
}
