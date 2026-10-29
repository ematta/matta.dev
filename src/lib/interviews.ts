import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const INTERVIEWS_DIR = path.join(process.cwd(), "interviews");

const SLUG_PATTERN = /^[a-z0-9-]+$/i;

/** Return all interview slugs (filenames without the `.html` extension), sorted. */
export async function getInterviewSlugs(): Promise<string[]> {
  const entries = await readdir(INTERVIEWS_DIR);
  return entries
    .filter((entry) => entry.endsWith(".html"))
    .map((entry) => entry.slice(0, -".html".length))
    .sort();
}

/** Read the raw HTML for a given slug. Rejects slugs that could traverse the directory. */
export async function getInterviewHtml(slug: string): Promise<string> {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid interview slug: ${slug}`);
  }
  return readFile(path.join(INTERVIEWS_DIR, `${slug}.html`), "utf-8");
}

const HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

/** Extract and decode the `<title>` from an HTML document. */
export function getTitle(html: string, fallback: string): string {
  const match = html.match(/<title>([^<]*)<\/title>/i);
  if (!match?.[1]) return fallback;
  return match[1].replace(/&[a-z#0-9]+;/gi, (ent) => HTML_ENTITIES[ent] ?? ent);
}
