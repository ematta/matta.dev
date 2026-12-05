import { createServer } from "node:http";
import { attachSignaling } from "./signaling.mjs";

const server = createServer((_request, response) => {
	response.writeHead(404).end();
});
attachSignaling(server);
server.listen(3001, "0.0.0.0");
