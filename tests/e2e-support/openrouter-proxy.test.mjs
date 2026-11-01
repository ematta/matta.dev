import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { createOpenRouterProxy } from "./openrouter-proxy.mjs";

async function start(t) {
	const server = createOpenRouterProxy();
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	t.after(() => server.close());
	return `http://127.0.0.1:${server.address().port}/api/v1`;
}

test("returns a deterministic text model catalog with pricing", async (t) => {
	const api = await start(t);
	const response = await fetch(`${api}/models`);
	assert.equal(response.status, 200);
	const { data } = await response.json();
	const model = data.find((entry) => entry.id === "test/notes-model");
	assert.ok(model);
	assert.ok(model.architecture.input_modalities.includes("text"));
	assert.ok(model.architecture.output_modalities.includes("text"));
	assert.ok(Number(model.pricing.prompt) >= 0);
	assert.ok(Number(model.pricing.completion) >= 0);
});

test("returns a deterministic Markdown completion and usage for valid requests", async (t) => {
	const api = await start(t);
	const response = await fetch(`${api}/chat/completions`, {
		method: "POST",
		headers: {
			authorization: "Bearer test-openrouter-key",
			"content-type": "application/json",
		},
		body: JSON.stringify({
			model: "test/notes-model",
			messages: [{ role: "user", content: "Some raw notes" }],
		}),
	});
	assert.equal(response.status, 200);
	const body = await response.json();
	assert.match(body.choices[0].message.content, /^# /);
	assert.equal(body.choices[0].finish_reason, "stop");
	assert.ok(body.usage.cost > 0);
});

test("rejects invalid credentials and malformed completion requests", async (t) => {
	const api = await start(t);
	const unauthorized = await fetch(`${api}/chat/completions`, {
		method: "POST",
		headers: { authorization: "Bearer invalid" },
	});
	assert.equal(unauthorized.status, 401);
	assert.ok((await unauthorized.json()).error.message);
	const malformed = await fetch(`${api}/chat/completions`, {
		method: "POST",
		headers: {
			authorization: "Bearer test-openrouter-key",
			"content-type": "application/json",
		},
		body: "{",
	});
	assert.equal(malformed.status, 400);
	assert.ok((await malformed.json()).error.message);
});

test("handles browser preflight and rejects unknown endpoints without forwarding", async (t) => {
	const api = await start(t);
	const preflight = await fetch(`${api}/chat/completions`, {
		method: "OPTIONS",
		headers: {
			origin: "http://localhost:3102",
			"access-control-request-method": "POST",
			"access-control-request-headers": "authorization,content-type",
		},
	});
	assert.equal(preflight.status, 204);
	assert.equal(preflight.headers.get("access-control-allow-origin"), "*");
	const unknown = await fetch(`${api}/not-an-endpoint`);
	assert.equal(unknown.status, 404);
});
