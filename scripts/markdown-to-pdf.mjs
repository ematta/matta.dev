import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  Document,
  Font,
  Link,
  Page,
  renderToFile,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import React from "react";

Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.35,
    color: "#000000",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    lineHeight: 1.2,
    marginBottom: 12,
  },
  heading2: {
    fontSize: 11,
    fontWeight: "bold",
    lineHeight: 1.25,
    marginTop: 8,
    marginBottom: 5,
  },
  heading3: {
    fontSize: 10,
    fontWeight: "bold",
    marginTop: 6,
    marginBottom: 3,
  },
  headingOther: {
    fontSize: 10,
    fontWeight: "bold",
    marginTop: 4,
    marginBottom: 3,
  },
  paragraph: {
    marginBottom: 7,
  },
  list: {
    marginBottom: 7,
  },
  listItem: {
    marginLeft: 12,
    textIndent: -8,
    marginBottom: 2,
  },
  strong: {
    fontFamily: "Helvetica-Bold",
  },
  emphasis: {
    fontFamily: "Helvetica-Oblique",
  },
  code: {
    fontFamily: "Courier",
  },
  link: {
    color: "#1e3a5f",
    textDecoration: "underline",
  },
});

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;

function parseInline(text) {
  const children = [];
  let previousIndex = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > previousIndex) {
      children.push({ type: "text", text: text.slice(previousIndex, index) });
    }

    const token = match[0];
    if (token.startsWith("**")) {
      children.push({ type: "strong", text: token.slice(2, -2) });
    } else if (token.startsWith("*")) {
      children.push({ type: "emphasis", text: token.slice(1, -1) });
    } else if (token.startsWith("`")) {
      children.push({ type: "code", text: token.slice(1, -1) });
    } else {
      const link = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      children.push({ type: "link", text: link[1], url: link[2] });
    }
    previousIndex = index + token.length;
  }

  if (previousIndex < text.length) {
    children.push({ type: "text", text: text.slice(previousIndex) });
  }

  if (children.length === 0) return text;
  if (children.length === 1 && children[0].type === "text") {
    return children[0].text;
  }
  return children;
}

export function parseMarkdown(markdown) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2].trim(),
      });
      index += 1;
      continue;
    }

    const listMarker = line.match(/^(?:[-*+]\s+|\d+[.)]\s+)/);
    if (listMarker) {
      const ordered = /^\d/.test(listMarker[0]);
      const items = [];
      while (index < lines.length) {
        const itemLine = lines[index].trim();
        const item = itemLine.match(/^(?:[-*+]\s+|\d+[.)]\s+)(.+)$/);
        if (!item || /^\d/.test(item[0]) !== ordered) break;
        items.push(item[1].trim());
        index += 1;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (index < lines.length && lines[index].trim()) {
      const next = lines[index].trim();
      if (/^#{1,6}\s+/.test(next) || /^(?:[-*+]\s+|\d+[.)]\s+)/.test(next)) {
        break;
      }
      paragraphLines.push(next);
      index += 1;
    }
    const inline = parseInline(paragraphLines.join(" "));
    blocks.push(
      typeof inline === "string"
        ? { type: "paragraph", text: inline }
        : { type: "paragraph", children: inline },
    );
  }

  return blocks;
}

export function getOutputPath(inputPath, outputPath) {
  return (
    outputPath ||
    path.join(
      path.dirname(inputPath),
      `${path.basename(inputPath, path.extname(inputPath))}.pdf`,
    )
  );
}

function renderInline(children) {
  if (typeof children === "string") return children;
  return children.map((child, index) => {
    if (child.type === "link") {
      return React.createElement(
        Link,
        { key: index, src: child.url, style: styles.link },
        child.text,
      );
    }
    const style = {
      strong: styles.strong,
      emphasis: styles.emphasis,
      code: styles.code,
    }[child.type];
    return style
      ? React.createElement(Text, { key: index, style }, child.text)
      : child.text;
  });
}

function MarkdownDocument({ blocks }) {
  return React.createElement(
    Document,
    { title: "Markdown document", language: "en-US" },
    React.createElement(
      Page,
      { size: "LETTER", style: styles.page },
      ...blocks.map((block, index) => {
        if (block.type === "heading") {
          const style =
            block.level === 1
              ? styles.title
              : block.level === 2
                ? styles.heading2
                : block.level === 3
                  ? styles.heading3
                  : styles.headingOther;
          return React.createElement(Text, { key: index, style }, block.text);
        }
        if (block.type === "paragraph") {
          return React.createElement(
            Text,
            { key: index, style: styles.paragraph },
            renderInline(block.children ?? block.text),
          );
        }
        return React.createElement(
          View,
          { key: index, style: styles.list },
          ...block.items.map((item, itemIndex) =>
            React.createElement(
              Text,
              { key: itemIndex, style: styles.listItem },
              `${block.ordered ? `${itemIndex + 1}.` : "•"} ${item}`,
            ),
          ),
        );
      }),
    ),
  );
}

export async function convertMarkdownToPdf(inputPath, outputPath) {
  const markdown = await readFile(inputPath, "utf8");
  const destination = getOutputPath(inputPath, outputPath);
  await renderToFile(
    React.createElement(MarkdownDocument, { blocks: parseMarkdown(markdown) }),
    destination,
  );
  return destination;
}

async function main(args) {
  if (args.length < 1 || args.length > 2) {
    throw new Error(
      "Usage: npm run markdown-to-pdf -- <input.md> [output.pdf]",
    );
  }

  const [inputPath, outputPath] = args;
  if (path.extname(inputPath).toLowerCase() !== ".md") {
    throw new Error(`Input must be a Markdown file (.md): ${inputPath}`);
  }
  if (outputPath && path.extname(outputPath).toLowerCase() !== ".pdf") {
    throw new Error(`Output must be a PDF file (.pdf): ${outputPath}`);
  }

  const destination = await convertMarkdownToPdf(inputPath, outputPath);
  process.stdout.write(`Created ${destination}\n`);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
) {
  main(process.argv.slice(2)).catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
