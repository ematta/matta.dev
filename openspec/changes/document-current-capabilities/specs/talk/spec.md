# Talk

## Purpose

Let two people establish a browser-based audio and video call using a shareable link.

## ADDED Requirements

### Requirement: Shareable one-to-one call

Talk SHALL offer a host a shareable room link and allow a guest to join a one-to-one audio and video call through that link.

#### Scenario: Host starts a call

- **WHEN** a visitor opens Talk without a room parameter and starts the call
- **THEN** Talk requests camera and microphone access, displays a share link, and waits for a guest

#### Scenario: Guest joins

- **WHEN** a guest opens the host's link and joins while the host is available
- **THEN** the browsers exchange call setup messages and attempt to connect their media streams

### Requirement: Peer-addressed signaling

Talk SHALL route call setup messages to the addressed connected peer without storing or buffering them.

#### Scenario: Destination is unavailable

- **WHEN** a signaling message is sent to an unconnected peer
- **THEN** the signaling service drops it without buffering

### Requirement: Call cleanup

Talk SHALL release local media and close the peer and signaling connections when a participant leaves.

#### Scenario: Participant leaves

- **WHEN** a participant selects Leave
- **THEN** local media tracks stop and the call returns to its idle state

### Requirement: Connectivity limitations

Talk SHALL use a STUN service for peer discovery; it does not currently provide a TURN relay.

#### Scenario: Direct connectivity is unavailable

- **WHEN** the participants' networks cannot establish a direct media connection
- **THEN** the call cannot fall back to an application-provided TURN relay
