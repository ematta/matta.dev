import type { Metadata } from "next";
import {
  getInterviewHtml,
  getInterviewSlugs,
  getTitle,
} from "@/lib/interviews";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Interview Prep | Enrique Matta-Rodriguez",
  description:
    "Company bios and interview preparation briefs for engineering leadership conversations.",
};

export default async function InterviewsIndexPage() {
  const slugs = await getInterviewSlugs();
  const interviews = await Promise.all(
    slugs.map(async (slug) => {
      const html = await getInterviewHtml(slug);
      return { slug, title: getTitle(html, slug) };
    }),
  );

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Interview Prep</p>
          <h1 className={styles.title}>Company Bios &amp; Interview Briefs</h1>
          <p className={styles.lede}>
            Preparation notes for engineering leadership conversations.
          </p>
        </header>

        <ul className={styles.list}>
          {interviews.map(({ slug, title }) => (
            <li key={slug} className={styles.item}>
              <a className={styles.link} href={`/cv/interviews/${slug}`}>
                <span className={styles.linkTitle}>{title}</span>
                <span className={styles.linkArrow} aria-hidden="true">
                  &rarr;
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className={styles.back}>
          <a href="/cv">&larr; Back to resume</a>
        </p>
      </div>
    </main>
  );
}
