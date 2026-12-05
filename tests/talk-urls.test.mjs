import assert from "node:assert/strict";
import { test } from "node:test";
import { roomUrl, signalingUrl } from "../src/lib/talk-urls.mjs";

test("room invitations use the new talk route and preserve the room ID", () => {
	assert.equal(
		roomUrl("https://matta.dev", "peer 123"),
		"https://matta.dev/talk?room=peer%20123",
	);
});

test("signaling uses the public origin and the matching WebSocket protocol", () => {
	assert.equal(signalingUrl("https://matta.dev"), "wss://matta.dev/talk/ws");
	assert.equal(
		signalingUrl("http://localhost:3000"),
		"ws://localhost:3000/talk/ws",
	);
});
