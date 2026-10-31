import { describe, expect, it } from "vitest";
import { decodeSnapshot, encodeSnapshot, parseSnapshot } from "../snapshot";

describe("board snapshots", () => {
	const board = {
		id: "b",
		name: "Ideas",
		ideas: [
			{
				id: "a",
				title: "Hello 🌎",
				body: "Notes",
				x: 10,
				y: 20,
				color: "yellow",
				shape: "rectangle",
			},
		],
		connections: [],
	};
	it("round trips exported JSON and share links, including Unicode", () => {
		expect(parseSnapshot(JSON.stringify(board))).toEqual(board);
		expect(decodeSnapshot(encodeSnapshot(board))).toEqual(board);
	});
	it("rejects malformed snapshots", () => {
		expect(() => parseSnapshot('{"name":"incomplete"}')).toThrow();
		expect(() =>
			parseSnapshot(JSON.stringify({ ...board, viewport: { zoom: "bad" } })),
		).toThrow();
		expect(() => decodeSnapshot("not a valid snapshot")).toThrow();
	});
});
