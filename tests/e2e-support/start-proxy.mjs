import { createTestProxy } from "./proxy.mjs";

createTestProxy({ webPort: 3100, signalingPort: 3001 }).listen(
	3102,
	"127.0.0.1",
);
