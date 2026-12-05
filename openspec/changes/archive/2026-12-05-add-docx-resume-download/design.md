# Design

## Context

The CV reads `src/data/resume.json`, displays `meta.version`, and exposes server-generated PDF and text downloads. There is no direct DOCX generation dependency. See the proposal and résumé spec for scope and requirements.

## Goals / Non-Goals

**Goals:** Produce an editable, structurally verifiable DOCX from the existing data and keep the download behavior consistent with the other formats.

**Non-Goals:** Running Office rendering engines or guaranteeing identical pagination across suites; replacing existing downloads.

## Decisions

- Add a server-side DOCX export and an accessible download control alongside the existing controls. Reuse the résumé data and include populated sections in a logical reading order. A static checked-in file was considered, but could drift from the source.
- Generate a standard OOXML package with semantic headings and numbered-list definitions for bullets. Apply Times New Roman to document styles and runs as needed, and 10-point sizing to bullets. Avoid columns, floating content, macros, and suite-specific features. A generator library is acceptable if it clearly reduces OOXML complexity and supports custom metadata; evaluate it against the project's preference for few dependencies before selection.
- Store `meta.version` in a custom document property called `ResumeVersion`. A custom property preserves the semantic version string, unlike a revision counter that may be interpreted as an integer. Do not rely on a filename or visible text as metadata.
- Exercise the output without office applications: inspect ZIP parts, content types, relationships, document text, styles, numbering, and custom properties; verify response headers and the control. These checks support the Word, LibreOffice Writer, and Google Docs baseline but do not establish successful rendering or identical layouts in those applications.
- Apply the existing shared download rate limit to the DOCX endpoint and ensure its route is matched; avoid weakening protections for the existing formats.

## Risks / Trade-offs

- [Suite differences in layout or font availability] → Use simple standard structures; structural checks cannot substitute for opening the file in each suite.
- [The résumé data changes or contains optional sections] → Test populated and absent sections and retain a predictable reading order.
- [Separate in-flight résumé specification] → Coordinate archiving or syncing the `resume` capability with `document-current-capabilities` to preserve both sets of requirements.

## Migration Plan

Deploy the additional control and endpoint together. Roll back both if necessary; PDF and text downloads continue to use their current paths.
