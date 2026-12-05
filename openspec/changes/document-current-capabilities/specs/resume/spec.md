# Résumé

## Purpose

Present the résumé in browser views and provide downloadable copies based on the same résumé data.

## ADDED Requirements

### Requirement: CV presentation

The site SHALL present résumé information at `/cv` and a themed view at `/cv/themed`, using the résumé data as their source.

#### Scenario: Visitor views the CV

- **WHEN** a visitor opens `/cv`
- **THEN** the page displays the résumé and the version from the résumé data alongside the download controls

#### Scenario: Projects are absent

- **WHEN** the résumé has no projects
- **THEN** the CV omits the projects section and its navigation control

### Requirement: Résumé downloads

The site SHALL provide PDF and plain-text résumé downloads generated from the résumé data.

#### Scenario: Visitor requests a résumé download

- **WHEN** a visitor requests either résumé format
- **THEN** the site returns an attachment in the requested format

### Requirement: Download rate limit

The site SHALL apply a shared in-memory limit of 10 requests per client IP per minute to résumé downloads and paths ending in `.pdf` or `.txt`.

#### Scenario: Client exceeds the limit

- **WHEN** a client makes an eleventh matched request within the active one-minute window
- **THEN** the site responds with HTTP 429 and a Retry-After header

#### Scenario: Instance restarts

- **WHEN** an application instance restarts
- **THEN** its in-memory download counts reset
