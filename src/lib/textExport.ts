import type { JsonResume } from "@/data/resume";
import { formatDate } from "./utils";

const W = 78;

function wrap(text: string, indent: number): string {
  const max = W - indent;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (`${cur} ${w}`.trim().length > max) {
      lines.push(cur.trim());
      cur = " ".repeat(indent) + w;
    } else {
      cur += (cur ? " " : "") + w;
    }
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.join("\n");
}

function sectionLine(title: string): string {
  const t = ` ${title} `;
  const side = Math.floor((W - t.length) / 2);
  const rem = W - t.length - side * 2;
  return "\u2501".repeat(side) + t + "\u2501".repeat(side + rem);
}

function boxLine(left: string, right: string, content: string): string {
  return `${left} ${content}${" ".repeat(W - content.length - 2)} ${right}`;
}

export function generateTextResume(r: JsonResume): string {
  const lines: string[] = [];
  const push = (s: string) => lines.push(s);

  const { basics, work, projects, skills, education, certificates } = r;

  const name = basics.name.toUpperCase();
  const label = basics.label;
  const loc = [basics.location?.city, basics.location?.region]
    .filter(Boolean)
    .join(", ");
  const contact = [basics.email, basics.phone, basics.url]
    .filter(Boolean)
    .join("  |  ");
  const profiles = (basics.profiles ?? [])
    .map((p) => p.url || `${p.network}/${p.username}`)
    .join("  |  ");

  push("\u2501".repeat(W));
  push(boxLine("\u2503", "\u2503", name));
  push(boxLine("\u2503", "\u2503", label));
  if (loc) push(boxLine("\u2503", "\u2503", loc));
  push(boxLine("\u2503", "\u2503", contact));
  if (profiles) push(boxLine("\u2503", "\u2503", profiles));
  push("\u2501".repeat(W));
  push("");

  if (basics.summary) {
    push(sectionLine("SUMMARY"));
    push("");
    push(wrap(basics.summary, 0));
    push("");
  }

  if (work && work.length > 0) {
    push(sectionLine("EXPERIENCE"));
    push("");
    for (const job of work) {
      const dates = `${formatDate(job.startDate)} \u2013 ${formatDate(job.endDate)}`;
      const locStr = job.location ? ` | ${job.location}` : "";
      push(`  ${job.name} \u2014 ${job.position}`);
      push(`    ${dates}${locStr}`);
      if (job.summary) {
        push("");
        push(wrap(job.summary, 4));
      }
      if (job.highlights) {
        for (const h of job.highlights) {
          push("");
          push(wrap(`\u2022 ${h}`, 4));
        }
      }
      push("");
    }
  }

  if (projects && projects.length > 0) {
    push(sectionLine("PROJECTS"));
    push("");
    for (const p of projects) {
      push(`  ${p.name}`);
      const meta: string[] = [];
      if (p.entity) meta.push(`Entity: ${p.entity}`);
      if (p.roles && p.roles.length > 0)
        meta.push(`Roles: ${p.roles.join(", ")}`);
      if (p.startDate) {
        meta.push(`${formatDate(p.startDate)} \u2013 ${formatDate(p.endDate)}`);
      }
      if (meta.length > 0) push(`    ${meta.join(" | ")}`);
      if (p.description) {
        push("");
        push(wrap(p.description, 4));
      }
      if (p.highlights) {
        for (const h of p.highlights) {
          push("");
          push(wrap(`\u2022 ${h}`, 4));
        }
      }
      push("");
    }
  }

  if (skills && skills.length > 0) {
    push(sectionLine("SKILLS"));
    push("");
    for (const s of skills) {
      const level = s.level ? ` (${s.level})` : "";
      push(`  ${s.name}${level}`);
      if (s.keywords && s.keywords.length > 0) {
        push(wrap(s.keywords.join(" | "), 4));
      }
      push("");
    }
  }

  if (education && education.length > 0) {
    push(sectionLine("EDUCATION"));
    push("");
    for (const e of education) {
      const degree = [e.studyType, e.area].filter(Boolean).join(", ");
      push(`  ${e.institution} \u2014 ${degree}`);
      const dates = [e.startDate, e.endDate || "In Progress"]
        .filter(Boolean)
        .join(" \u2013 ");
      if (dates) push(`    ${dates}`);
      if (e.score) push(`    GPA: ${e.score}`);
      push("");
    }
  }

  if (certificates && certificates.length > 0) {
    push(sectionLine("CERTIFICATIONS"));
    push("");
    for (const c of certificates) {
      push(`  ${c.name}`);
      const meta = [c.issuer, c.date ? formatDate(c.date) : ""]
        .filter(Boolean)
        .join(" \u2014 ");
      if (meta) push(`    ${meta}`);
      push("");
    }
  }

  return lines.join("\n");
}
