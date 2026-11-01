import MarkdownIt from "markdown-it";

const markdown = new MarkdownIt({ html: false, linkify: false, breaks: false });
// Keep image descriptions without introducing remote resources into the preview or export.
markdown.renderer.rules.image = (tokens, index) =>
	markdown.utils.escapeHtml(tokens[index].content);

export function renderMarkdown(value) {
	return markdown.render(value);
}

export function asPlainText(html) {
	const document = new DOMParser().parseFromString(html, "text/html");
	function text(node) {
		if (node.nodeType === Node.TEXT_NODE) return node.textContent || "";
		if (node.nodeType !== Node.ELEMENT_NODE) return "";
		const element = node;
		const content = Array.from(element.childNodes, text).join("");
		switch (element.tagName) {
			case "A": {
				const href = element.getAttribute("href");
				return href && href !== content ? `${content} (${href})` : content;
			}
			case "LI":
				return `- ${content.trim()}\n`;
			case "BR":
				return "\n";
			case "TD":
			case "TH":
				return `${content.trim()}\t`;
			case "TR":
				return `${content.trim()}\n`;
			case "P":
			case "H1":
			case "H2":
			case "H3":
			case "H4":
			case "H5":
			case "H6":
			case "PRE":
			case "BLOCKQUOTE":
			case "UL":
			case "OL":
			case "TABLE":
				return `${content.trim()}\n\n`;
			default:
				return content;
		}
	}
	return `${Array.from(document.body.childNodes, text)
		.join("")
		.replace(/\n{3,}/g, "\n\n")
		.trim()}\n`;
}

export function asHtml(html) {
	return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Summarized notes</title><style>body{font:17px/1.65 system-ui,sans-serif;max-width:760px;margin:3rem auto;padding:0 1.5rem;color:#202b39}h1,h2,h3{line-height:1.25}pre{overflow:auto;padding:1rem;background:#f0f3f7}code{font-family:monospace}table{border-collapse:collapse}td,th{border:1px solid #b8c3d0;padding:.4rem .7rem}blockquote{border-left:3px solid #9baec0;margin-left:0;padding-left:1rem}a{color:#215ca6}</style></head><body>\n${html}\n</body></html>`;
}
