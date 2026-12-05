# Proposal

## Why

The application has several working capabilities but no durable OpenSpec specifications. A baseline of observable behavior gives future changes a shared reference and makes intended changes easier to identify.

## What Changes

- Record the current behavior of the site, CV, Talk, Mindmap, and Summarizer as capability specifications.
- Capture the existing behavior as a baseline; this change does not request implementation changes.

## Capabilities

### New Capabilities

- `site-navigation`: Home page, papers, and legacy navigation.
- `resume`: CV views and downloadable résumé formats.
- `talk`: One-to-one browser calls and signaling.
- `mindmap`: Locally stored boards and snapshot sharing.
- `notes-summarizer`: Browser-based summarization and document export.

### Modified Capabilities

None; there are no existing durable specifications.

## Impact

Adds OpenSpec artifacts describing existing routes, browser storage, external services, and download behavior. No application code, dependencies, or runtime behavior change.
