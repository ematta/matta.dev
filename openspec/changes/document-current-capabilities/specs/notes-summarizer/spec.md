# Notes summarizer

## Purpose

Turn raw notes into a readable document using a user-selected model and allow the result to be downloaded.

## ADDED Requirements

### Requirement: Model selection

The Summarizer SHALL retrieve the OpenRouter model catalog and offer models that accept and produce text.

#### Scenario: Catalog loads

- **WHEN** the model catalog loads successfully
- **THEN** the visitor can select a text-input, text-output model

#### Scenario: Catalog cannot be loaded

- **WHEN** the catalog request fails or times out
- **THEN** the app reports the problem and offers a retry

### Requirement: Summarization request

The Summarizer SHALL require raw notes, an OpenRouter key, and a selected model before sending a summarization request directly from the browser to OpenRouter.

#### Scenario: Visitor summarizes notes

- **WHEN** the visitor submits valid notes, key, and model
- **THEN** the app sends the request to OpenRouter and displays a usable returned document

#### Scenario: Request fails

- **WHEN** the provider returns an error, refuses the request, or returns no usable content
- **THEN** the app displays an error instead of treating the response as a document

### Requirement: Key and note storage

The Summarizer SHALL keep the key in the current page unless the visitor opts to save it in browser local storage; it SHALL allow removal of a saved key. It SHALL NOT store raw notes or generated results in browser storage.

#### Scenario: Visitor saves and removes a key

- **WHEN** the visitor opts to save a key and later selects Remove key
- **THEN** the saved key is removed from browser storage

### Requirement: Cost information

The Summarizer SHALL show an estimated cost when sufficient pricing information is available and show the provider-reported cost when supplied.

#### Scenario: Reported cost is unavailable

- **WHEN** a completed request has no usable reported cost
- **THEN** the app says the reported cost is unavailable

### Requirement: Document preview and download

The Summarizer SHALL preview the generated Markdown and offer Markdown, plain-text, and HTML downloads.

#### Scenario: Visitor downloads a result

- **WHEN** a visitor selects a download format after a result is generated
- **THEN** the browser downloads the result in the selected format

### Requirement: Request cancellation

The Summarizer SHALL allow an in-progress request to be canceled and warn that work already performed may still incur charges.

#### Scenario: Visitor cancels a request

- **WHEN** a visitor cancels an in-progress request
- **THEN** the app reports cancellation and the potential charge warning
