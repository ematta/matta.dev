import { createServer, request as httpRequest } from "node:http";
import { connect } from "node:net";

// Mirrors the production proxy's HTTP and /talk/ws routing for local E2E runs.
export function createTestProxy({ webPort, signalingPort }) {
	const server = createServer((req, res) => {
		const upstream = httpRequest(
			{
				hostname: "127.0.0.1",
				port: webPort,
				method: req.method,
				path: req.url,
				headers: req.headers,
			},
			(response) => {
				res.writeHead(response.statusCode, response.headers);
				response.pipe(res);
			},
		);
		upstream.on("error", () => {
			if (!res.headersSent) res.writeHead(502);
			res.end();
		});
		req.pipe(upstream);
	});
	server.on("upgrade", (req, socket, head) => {
		const port = req.url === "/talk/ws" ? signalingPort : webPort;
		const upstream = connect(port, "127.0.0.1", () => {
			upstream.write(
				`${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${req.rawHeaders.reduce((lines, header, index) => lines + (index % 2 ? `${header}\r\n` : `${header}: `), "")}\r\n`,
			);
			if (head.length) upstream.write(head);
			socket.pipe(upstream).pipe(socket);
		});
		upstream.on("error", () => socket.destroy());
		socket.on("error", () => upstream.destroy());
	});
	return server;
}
