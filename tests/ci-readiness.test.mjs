import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import net from "node:net";
import { test } from "node:test";

test("the readiness check retries a reset connection until the site responds", async (t) => {
	const workflow = await readFile(
		new URL("../.github/workflows/ci.yml", import.meta.url),
		"utf8",
	);
	const command = workflow.match(
		/- name: Wait for site\s*\n\s*run: ([^\n]+)/,
	)?.[1];
	assert.ok(command, "missing readiness command");
	let attempts = 0;
	const server = net.createServer((socket) => {
		attempts++;
		if (attempts === 1) socket.resetAndDestroy();
		else
			socket.once("data", () =>
				socket.end(
					"HTTP/1.1 200 OK\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
				),
			);
	});
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	t.after(() => server.close());
	const address = server.address();
	const actualCommand = command.replace(
		"http://localhost:8080/",
		`http://127.0.0.1:${address.port}/`,
	);
	const child = spawn("sh", ["-c", actualCommand], {
		stdio: ["ignore", "ignore", "pipe"],
	});
	let stderr = "";
	child.stderr.on("data", (data) => {
		stderr += data;
	});
	const [code] = await once(child, "close");
	assert.equal(code, 0, `readiness check failed: ${stderr}`);
	assert.ok(attempts >= 2, "expected the readiness check to retry");
});
