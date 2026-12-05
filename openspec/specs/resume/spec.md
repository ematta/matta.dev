# resume Specification

## Purpose

Present résumé information and provide portable downloads from the same source data.

## Requirements

### Requirement: DOCX résumé download

The CV SHALL offer a DOCX résumé download alongside the existing PDF and plain-text downloads. The DOCX SHALL be an editable attachment generated from the résumé data.

#### Scenario: Recruiter downloads the DOCX

- **WHEN** a visitor requests the DOCX résumé
- **THEN** the response downloads a DOCX attachment containing the populated résumé information

#### Scenario: Existing formats remain available

- **WHEN** a visitor views the CV download controls
- **THEN** DOCX, PDF, and plain-text downloads are available

### Requirement: Résumé version metadata

The DOCX SHALL include the résumé data's `meta.version` value as a custom document property named `ResumeVersion`.

#### Scenario: Current version is exported

- **WHEN** the résumé has a version and a DOCX is generated
- **THEN** its `ResumeVersion` document property equals that version

### Requirement: Conventional résumé formatting

The DOCX SHALL use Times New Roman throughout, conventional headings, and 10-point text for bullet points.

#### Scenario: Résumé content is formatted

- **WHEN** the generated DOCX is inspected
- **THEN** its text uses Times New Roman, section headings use standard heading styles, and bullet text is 10 points

### Requirement: Portable DOCX structure

The DOCX SHALL use standard, editable document structures suitable for Microsoft Word, LibreOffice Writer, and Google Docs without relying on application-specific features.

#### Scenario: Package is inspected without an Office renderer

- **WHEN** the generated DOCX package is inspected without running an Office suite's rendering engine
- **THEN** its package parts, relationships, metadata, headings, and lists can be verified using standard DOCX structures
