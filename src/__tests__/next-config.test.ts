import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

describe("Next.js configuration", () => {
	it("uses the security policy for agent upgrades", () => {
		expect(nextConfig.experimental?.agentUpgrade).toBe("security");
	});
});
