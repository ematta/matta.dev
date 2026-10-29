import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { JsonResume } from "@/data/resume";
import { formatDate } from "@/lib/utils";

Font.registerHyphenationCallback((word) => [word]);

const PAGE_PADDING = 36;

const styles = StyleSheet.create({
  page: {
    padding: PAGE_PADDING,
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.35,
    color: "#000000",
  },
  header: {
    marginBottom: 16,
  },
  name: {
    fontSize: 20,
    fontWeight: "bold",
    lineHeight: 1.2,
    marginBottom: 2,
    textAlign: "center",
  },
  label: {
    fontSize: 11,
    lineHeight: 1.3,
    marginBottom: 5,
  },
  contactLine: {
    fontSize: 7.5,
    lineHeight: 1.35,
    whiteSpace: "nowrap",
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    lineHeight: 1.25,
    marginBottom: 5,
  },
  paragraph: {
    fontSize: 10,
    lineHeight: 1.35,
  },
  entry: {
    marginBottom: 8,
  },
  entryTitle: {
    fontSize: 10,
    fontWeight: "bold",
    lineHeight: 1.3,
  },
  entryMeta: {
    fontSize: 9.5,
    lineHeight: 1.3,
  },
  entryDescription: {
    fontSize: 9.5,
    lineHeight: 1.35,
    marginTop: 2,
  },
  bullet: {
    fontSize: 9.5,
    lineHeight: 1.35,
    marginLeft: 10,
    textIndent: -8,
    marginTop: 2,
  },
  skillGroup: {
    marginBottom: 5,
  },
});

interface ResumeDocumentProps {
  resume: JsonResume;
}

function formatDateRange(
  start?: string,
  end?: string,
  ongoingLabel = "Present",
): string {
  if (!start && !end) return "";
  if (!start) return formatDate(end);
  if (!end) return `${formatDate(start)} – ${ongoingLabel}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
}

function renderBullets(items?: string[]) {
  if (!items?.length) return null;

  return items.map((item, index) => (
    <Text key={`${index}-${item.slice(0, 60)}`} style={styles.bullet}>
      {`- ${item}`}
    </Text>
  ));
}

function renderLink(url?: string) {
  return url ? <Text style={styles.entryMeta}>{url}</Text> : null;
}

function formatContactUrl(url?: string) {
  return url?.replace(/^https?:\/\//, "");
}

function renderSection(title: string, entries: ReactNode[]) {
  const [firstEntry, ...remainingEntries] = entries;
  if (!firstEntry) return null;

  return (
    <View style={styles.section}>
      <View wrap={false}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {firstEntry}
      </View>
      {remainingEntries}
    </View>
  );
}

export default function ResumeDocument({ resume }: ResumeDocumentProps) {
  const { basics, work, projects, skills, education, certificates } = resume;

  const location = [basics.location?.city, basics.location?.region]
    .filter(Boolean)
    .join(", ");
  const contactLines = [
    location,
    basics.phone,
    basics.email,
    formatContactUrl(basics.url),
    ...(basics.profiles ?? []).map(
      (profile) =>
        formatContactUrl(profile.url) ||
        `${profile.network}: ${profile.username}`,
    ),
  ].filter((value): value is string => Boolean(value));

  return (
    <Document
      title={`${basics.name} Resume`}
      author={basics.name}
      subject="Resume"
      language="en-US"
    >
      <Page size="LETTER" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{basics.name}</Text>
          {basics.label && <Text style={styles.label}>{basics.label}</Text>}
          {contactLines.length > 0 && (
            <Text style={styles.contactLine}>{contactLines.join(" | ")}</Text>
          )}
        </View>

        {basics.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.paragraph}>{basics.summary}</Text>
          </View>
        )}

        {work && work.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {work.map((job, index) => (
              <View
                key={`${job.name}-${job.position}-${index}`}
                style={styles.entry}
                wrap={false}
              >
                <Text style={styles.entryTitle}>
                  {`${job.position} | ${job.name}`}
                </Text>
                <Text style={styles.entryMeta}>
                  {[formatDateRange(job.startDate, job.endDate), job.location]
                    .filter(Boolean)
                    .join(" | ")}
                </Text>
                {renderLink(job.url)}
                {job.summary && (
                  <Text style={styles.entryDescription}>{job.summary}</Text>
                )}
                {renderBullets(job.highlights)}
              </View>
            ))}
          </View>
        )}

        {skills && skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {skills.map((skill) => (
              <View key={skill.name} style={styles.skillGroup}>
                <Text style={styles.entryMeta}>
                  <Text style={styles.entryTitle}>
                    {`${skill.name}${skill.level ? ` (${skill.level})` : ""}${skill.keywords?.length ? ": " : ""}`}
                  </Text>
                  {skill.keywords?.join(", ")}
                </Text>
              </View>
            ))}
          </View>
        )}

        {projects && projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((project, index) => {
              const projectDetails = [
                formatDateRange(project.startDate, project.endDate),
                project.entity,
              ]
                .filter(Boolean)
                .join(" | ");

              return (
                <View
                  key={`${project.name}-${index}`}
                  style={styles.entry}
                  wrap={false}
                >
                  <Text style={styles.entryTitle}>{project.name}</Text>
                  {projectDetails && (
                    <Text style={styles.entryMeta}>{projectDetails}</Text>
                  )}
                  {project.roles?.length ? (
                    <Text style={styles.entryMeta}>
                      Roles: {project.roles.join(", ")}
                    </Text>
                  ) : null}
                  {renderLink(project.url)}
                  {project.description && (
                    <Text style={styles.entryDescription}>
                      {project.description}
                    </Text>
                  )}
                  {renderBullets(project.highlights)}
                  {project.keywords?.length ? (
                    <Text style={styles.entryMeta}>
                      Keywords: {project.keywords.join(", ")}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        {education &&
          education.length > 0 &&
          renderSection(
            "Education",
            education.map((entry, index) => {
              const degree = [entry.studyType, entry.area]
                .filter(Boolean)
                .join(", ");
              const dates = formatDateRange(
                entry.startDate,
                entry.endDate,
                "In Progress",
              );
              const degreeLine = [degree, dates].filter(Boolean).join(" | ");

              return (
                <View
                  key={`${entry.institution}-${index}`}
                  style={styles.entry}
                  wrap={false}
                >
                  {degreeLine && (
                    <Text style={styles.entryTitle}>{degreeLine}</Text>
                  )}
                  <Text style={styles.entryMeta}>{entry.institution}</Text>
                  {entry.score && (
                    <Text style={styles.entryMeta}>Score: {entry.score}</Text>
                  )}
                  {entry.courses?.length ? (
                    <Text style={styles.entryMeta}>
                      Courses: {entry.courses.join(", ")}
                    </Text>
                  ) : null}
                  {renderLink(entry.url)}
                </View>
              );
            }),
          )}

        {certificates && certificates.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            {certificates.map((certificate, index) => {
              const certificationLine = [
                certificate.name,
                certificate.date ? formatDate(certificate.date) : "",
              ]
                .filter(Boolean)
                .join(" | ");

              return (
                <View
                  key={`${certificate.name}-${index}`}
                  style={styles.entry}
                  wrap={false}
                >
                  <Text style={styles.entryTitle}>{certificationLine}</Text>
                  {certificate.issuer && (
                    <Text style={styles.entryMeta}>{certificate.issuer}</Text>
                  )}
                  {renderLink(certificate.url)}
                </View>
              );
            })}
          </View>
        )}
      </Page>
    </Document>
  );
}
