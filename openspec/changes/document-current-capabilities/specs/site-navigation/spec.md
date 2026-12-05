# Site navigation

## Purpose

Provide a home for personal links, browser tools, and a collection of papers.

## ADDED Requirements

### Requirement: Home page navigation

The home page SHALL provide links to the CV, papers, GitHub, LinkedIn, Talk, Mindmap, and Summarizer.

#### Scenario: Visitor selects an app

- **WHEN** a visitor selects Talk, Mindmap, or Summarizer on the home page
- **THEN** the corresponding app route opens

### Requirement: Papers archive

The papers page SHALL list five manuscripts with embedded PDF viewers and provide a link back to the home page.

#### Scenario: Visitor opens the papers archive

- **WHEN** a visitor opens `/papers`
- **THEN** the page presents five manuscript titles and their embedded PDF viewers

### Requirement: Legacy navigation

The site SHALL permanently redirect the legacy start page and papers paths to their current destinations.

#### Scenario: Visitor opens the old papers page

- **WHEN** a visitor requests `/startpage/pages.html`
- **THEN** the site redirects to `/papers`
