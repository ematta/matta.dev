import { createServer } from "node:http";

const model = {
	id: "test/notes-model",
	name: "Test Notes Model",
	context_length: 8192,
	architecture: { input_modalities: ["text"], output_modalities: ["text"] },
	pricing: { prompt: "0.000001", completion: "0.000002", request: "0" },
	top_provider: { max_completion_tokens: 4096 },
};

const responseBody = {
	id: "test-generation",
	choices: [
		{
			message: {
				role: "assistant",
				content: "# Meeting notes\n\n- Alex will follow up on Friday.\n",
			},
			finish_reason: "stop",
		},
	],
	usage: { prompt_tokens: 100, completion_tokens: 50, cost: 0.0002 },
};

export function createOpenRouterProxy() {
	return createServer(async (request, response) => {
		response.setHeader("Access-Control-Allow-Origin", "*");
		response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
		response.setHeader(
			"Access-Control-Allow-Headers",
			"authorization, content-type",
		);
		response.setHeader("Cache-Control", "no-store");
		const send = (status, body) => {
			response.writeHead(status, { "Content-Type": "application/json" });
			response.end(JSON.stringify(body));
		};
		if (request.method === "OPTIONS") {
			response.writeHead(204);
			response.end();
			return;
		}
		const path = new URL(request.url, "http://localhost").pathname;
		if (path === "/api/v1/models" && request.method === "GET") {
			send(200, { data: [model] });
			return;
		}
		if (path !== "/api/v1/chat/completions" || request.method !== "POST") {
			send(404, { error: { message: "Unknown test endpoint" } });
			return;
		}
		if (request.headers.authorization !== "Bearer test-openrouter-key") {
			send(401, { error: { message: "Invalid test key" } });
			return;
		}
		try {
			let raw = "";
			for await (const chunk of request) {
				raw += chunk;
				if (raw.length > 1_000_000) {
					send(413, { error: { message: "Test request too large" } });
					return;
				}
			}
			const body = JSON.parse(raw);
			if (body.model !== model.id || !Array.isArray(body.messages))
				throw new Error("Invalid request");
			send(200, responseBody);
		} catch {
			send(400, { error: { message: "Invalid test request" } });
		}
	});
}
