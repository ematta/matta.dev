# Mindmap

## Purpose

Let people create and manage visual idea boards in their browser and exchange board snapshots.

## ADDED Requirements

### Requirement: Browser-stored boards

Mindmap SHALL store boards and the current board selection in browser local storage when storage is available.

#### Scenario: Visitor returns to the same browser

- **WHEN** a visitor reopens Mindmap with previously saved boards available
- **THEN** the app restores those boards and the saved selection

### Requirement: Board content

Mindmap SHALL support boards containing positioned ideas and labeled connections between ideas.

#### Scenario: Visitor edits a board

- **WHEN** a visitor adds or edits ideas and connections
- **THEN** the board reflects those changes

### Requirement: Snapshot import and export

Mindmap SHALL let a visitor export the current board as JSON and import a valid board snapshot as a separate board.

#### Scenario: Import invalid snapshot

- **WHEN** a visitor imports a snapshot that fails board validation
- **THEN** the app reports that the import failed

### Requirement: Snapshot share links

Mindmap SHALL create a share link containing an encoded snapshot of the current board, and opening it SHALL import a separate board.

#### Scenario: Visitor opens a share link

- **WHEN** a visitor opens a valid Mindmap share link
- **THEN** the app imports the snapshot as a new board in that browser
