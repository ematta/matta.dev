import { resume } from "@/data/resume";
import { generateTextResume } from "@/lib/textExport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const text = generateTextResume(resume);

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="Enrique-Matta-Rodriguez-Resume.txt"',
    },
  });
}
