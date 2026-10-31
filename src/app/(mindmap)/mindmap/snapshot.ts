export type Idea = {
	id: string;
	title: string;
	body: string;
	x: number;
	y: number;
	color: string;
	shape: string;
	width?: number;
	height?: number;
};
export type Connection = {
	id: string;
	from: string;
	to: string;
	label: string;
};
export type Board = {
	id: string;
	name: string;
	ideas: Idea[];
	connections: Connection[];
	viewport?: { zoom: number; pan: { x: number; y: number } };
};

export function parseSnapshot(json: string): Board {
	const b: unknown = JSON.parse(json);
	if (!b || typeof b !== "object") throw new Error("Invalid board");
	const board = b as Board;
	if (
		typeof board.id !== "string" ||
		typeof board.name !== "string" ||
		!Array.isArray(board.ideas) ||
		!Array.isArray(board.connections) ||
		(board.viewport !== undefined &&
			(!board.viewport ||
				!Number.isFinite(board.viewport.zoom) ||
				board.viewport.zoom < 0.3 ||
				board.viewport.zoom > 2 ||
				!board.viewport.pan ||
				!Number.isFinite(board.viewport.pan.x) ||
				!Number.isFinite(board.viewport.pan.y))) ||
		!board.ideas.every(
			(i) =>
				i &&
				typeof i.id === "string" &&
				typeof i.title === "string" &&
				typeof i.body === "string" &&
				Number.isFinite(i.x) &&
				Number.isFinite(i.y) &&
				typeof i.color === "string" &&
				typeof i.shape === "string",
		) ||
		!board.connections.every(
			(c) =>
				c &&
				typeof c.id === "string" &&
				typeof c.from === "string" &&
				typeof c.to === "string" &&
				typeof c.label === "string",
		)
	)
		throw new Error("Invalid board");
	return board;
}
export function encodeSnapshot(board: Board): string {
	return btoa(
		Array.from(new TextEncoder().encode(JSON.stringify(board)), (byte) =>
			String.fromCharCode(byte),
		).join(""),
	)
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
}
export function decodeSnapshot(value: string): Board {
	const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
	return parseSnapshot(
		new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))),
	);
}
