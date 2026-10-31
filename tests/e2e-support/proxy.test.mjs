import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { WebSocket, WebSocketServer } from "ws";
import { createTestProxy } from "./proxy.mjs";

async function listen(server) {
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	return server.address().port;
}

test("forwards HTTP requests and preserves their path", async (t) => {
	const upstream = createServer((request, response) =>
		response.end(request.url),
	);
	const port = await listen(upstream);
	const proxy = createTestProxy({ webPort: port, signalingPort: port });
	const proxyPort = await listen(proxy);
	t.after(() => {
		proxy.close();
		upstream.close();
	});
	const response = await fetch(`http://127.0.0.1:${proxyPort}/cv?test=1`);
	assert.equal(await response.text(), "/cv?test=1");
});

test("forwards talk WebSocket traffic to signaling", async (t) => {
	const upstream = createServer();
	const sockets = new WebSocketServer({ server: upstream });
	sockets.on("connection", (socket) =>
		socket.on("message", (message) => socket.send(message)),
	);
	const port = await listen(upstream);
	const proxy = createTestProxy({ webPort: port, signalingPort: port });
	const proxyPort = await listen(proxy);
	t.after(() => {
		proxy.close();
		sockets.close();
		upstream.close();
	});
	const socket = new WebSocket(`ws://127.0.0.1:${proxyPort}/talk/ws`);
	await once(socket, "open");
	socket.send("hello");
	const [message] = await once(socket, "message");
	assert.equal(message.toString(), "hello");
	socket.close();
	await once(socket, "close");
});

test("forwards other WebSocket upgrades to the web server", async (t) => {
	const upstream = createServer();
	const sockets = new WebSocketServer({ server: upstream });
	sockets.on("connection", (socket, request) => socket.send(request.url));
	const port = await listen(upstream);
	const proxy = createTestProxy({ webPort: port, signalingPort: 1 });
	const proxyPort = await listen(proxy);
	t.after(() => {
		proxy.close();
		sockets.close();
		upstream.close();
	});
	const socket = new WebSocket(`ws://127.0.0.1:${proxyPort}/_next/hmr?id=123`);
	const [message] = await once(socket, "message");
	assert.equal(message.toString(), "/_next/hmr?id=123");
	socket.close();
	await once(socket, "close");
});
