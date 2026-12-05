# Tasks

## 1. Test-first preparation

- [x] 1.1 Read the relevant installed Next.js guides and inspect current download and rate-limit behavior; verify the intended integration points against the existing code.
- [x] 1.2 Write unit tests first for the DOCX control and response, populated and missing résumé sections, version metadata, fonts, headings, 10-point bullets, and package structure; run them and confirm they fail for the missing behavior.
- [x] 1.3 Write unit tests first for the DOCX download's shared rate limit and preservation of PDF and text controls; run them and confirm the new behavior is covered.
- [x] 1.4 Ask the quality engineer whether the unit tests are comprehensive enough and incorporate their feedback before implementation; verify the agreed coverage is represented in the tests.

## 2. DOCX generation and download

- [x] 2.1 Evaluate a minimal DOCX generation approach and add a dependency only if justified; verify the selected approach supports standard editable content and custom properties.
- [x] 2.2 Generate the résumé DOCX with semantic headings and bullets, Times New Roman, 10-point bullets, populated content, and `ResumeVersion` metadata; pass the document and package inspection tests without using Office rendering engines.
- [x] 2.3 Add the DOCX endpoint, accessible download control, and shared rate-limit coverage; pass the response, controls, and rate-limit tests while preserving existing downloads.

## 3. Integration verification

- [x] 3.1 Run the relevant unit tests, résumé validation, and appropriate lint and build checks; resolve failures and record any limits of the structural compatibility checks.
- [x] 3.2 Run `pnpm test:run 'src/app/(resume)/cv/__tests__/page.test.tsx'` and verify that the displayed version matches `meta.version`.
