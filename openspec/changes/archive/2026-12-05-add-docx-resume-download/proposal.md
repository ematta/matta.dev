# Proposal

## Why

Recruiters need an editable résumé download that uses familiar formatting and carries its source version in document metadata.

## What Changes

- Add a DOCX download alongside the existing PDF and text downloads, generated from the same résumé data.
- Use Times New Roman, conventional headings, and 10-point bullet text, with the résumé version in document metadata.
- Check standard DOCX structure and features against a Word, LibreOffice Writer, and Google Docs compatibility baseline without requiring those applications' rendering engines.

## Capabilities

### New Capabilities

- `resume`: Covers the DOCX résumé download and its document requirements. A separate in-flight change documents current résumé behavior; coordinate the two changes when syncing specs.

### Modified Capabilities

None. No durable specifications are currently present.

## Impact

The CV download controls, résumé export generation, download endpoint, and associated unit tests will change. A DOCX generation dependency may be needed and should be chosen deliberately. Existing PDF and text downloads remain available.
