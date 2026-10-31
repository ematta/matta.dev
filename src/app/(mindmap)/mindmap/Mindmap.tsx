"use client";

import { useEffect, useRef, useState } from "react";
import ThemeSelector from "@/components/ThemeSelector";
import {
	type Board,
	decodeSnapshot,
	encodeSnapshot,
	type Idea,
	parseSnapshot,
} from "./snapshot";

const id = () => Math.random().toString(36).slice(2);
const newBoard = (name: string): Board => ({
	id: id(),
	name,
	ideas: [],
	connections: [],
});
const storageKey = "mindmap-react-boards";
function connectionEnds(a: Idea, b: Idea) {
	const ax = a.x + (a.width ?? 230) / 2,
		ay = a.y + (a.height ?? 170) / 2;
	const bx = b.x + (b.width ?? 230) / 2,
		by = b.y + (b.height ?? 170) / 2;
	const dx = bx - ax,
		dy = by - ay;
	if (!dx && !dy) return { x1: ax, y1: ay, x2: bx, y2: by };
	const aScale = Math.min(
		(a.width ?? 230) / 2 / (Math.abs(dx) || Infinity),
		(a.height ?? 170) / 2 / (Math.abs(dy) || Infinity),
	);
	const bScale = Math.min(
		(b.width ?? 230) / 2 / (Math.abs(dx) || Infinity),
		(b.height ?? 170) / 2 / (Math.abs(dy) || Infinity),
	);
	return {
		x1: ax + dx * aScale,
		y1: ay + dy * aScale,
		x2: bx - dx * bScale,
		y2: by - dy * bScale,
	};
}

export default function Mindmap() {
	const [boards, setBoards] = useState<Board[]>(() => [newBoard("My Board")]);
	const [loaded, setLoaded] = useState(false);
	const [current, setCurrent] = useState(0);
	const [open, setOpen] = useState(false);
	const [connecting, setConnecting] = useState<string | null>(null);
	const [message, setMessage] = useState("");
	const [about, setAbout] = useState(false);
	const file = useRef<HTMLInputElement>(null);
	const drag = useRef<{
		kind: "idea" | "canvas";
		id?: string;
		x: number;
		y: number;
		startX: number;
		startY: number;
	} | null>(null);
	const board = boards[current] ?? boards[0];
	const zoom = board.viewport?.zoom ?? 1;
	const pan = board.viewport?.pan ?? { x: 0, y: 0 };
	function setZoom(value: number | ((previous: number) => number)) {
		setBoards((previous) =>
			previous.map((b, i) =>
				i !== current
					? b
					: {
							...b,
							viewport: {
								pan: b.viewport?.pan ?? { x: 0, y: 0 },
								zoom:
									typeof value === "function"
										? value(b.viewport?.zoom ?? 1)
										: value,
							},
						},
			),
		);
	}
	function setPan(
		value:
			| { x: number; y: number }
			| ((previous: { x: number; y: number }) => { x: number; y: number }),
	) {
		setBoards((previous) =>
			previous.map((b, i) =>
				i !== current
					? b
					: {
							...b,
							viewport: {
								zoom: b.viewport?.zoom ?? 1,
								pan:
									typeof value === "function"
										? value(b.viewport?.pan ?? { x: 0, y: 0 })
										: value,
							},
						},
			),
		);
	}

	useEffect(() => {
		try {
			const saved = localStorage.getItem(storageKey);
			if (saved) {
				const values: unknown = JSON.parse(saved);
				if (Array.isArray(values) && values.length) {
					setBoards(
						values.map((value) => parseSnapshot(JSON.stringify(value))),
					);
					const last = Number(localStorage.getItem("mindmap-react-current"));
					if (Number.isInteger(last) && last >= 0 && last < values.length)
						setCurrent(last);
				}
			}
			const shared = new URLSearchParams(window.location.hash.slice(1)).get(
				"board",
			);
			if (shared) {
				const imported = decodeSnapshot(shared);
				imported.id = id();
				setBoards((previous) => [...previous, imported]);
				setCurrent(saved ? JSON.parse(saved).length : 1);
				window.history.replaceState(null, "", window.location.pathname);
			}
		} catch {
			setMessage("Could not load the saved or shared board.");
		}
		setLoaded(true);
	}, []);
	useEffect(() => {
		if (loaded) {
			try {
				localStorage.setItem(storageKey, JSON.stringify(boards));
			} catch {
				setMessage("Could not save your boards in this browser.");
			}
		}
	}, [boards, loaded]);
	useEffect(() => {
		if (loaded) {
			try {
				localStorage.setItem("mindmap-react-current", String(current));
			} catch {}
		}
	}, [current, loaded]);
	function update(patch: Partial<Board>) {
		setBoards((previous) =>
			previous.map((b, i) => (i === current ? { ...b, ...patch } : b)),
		);
	}
	function editIdea(ideaId: string, patch: Partial<Idea>) {
		update({
			ideas: board.ideas.map((idea) =>
				idea.id === ideaId ? { ...idea, ...patch } : idea,
			),
		});
	}
	function connect(ideaId: string) {
		if (!connecting) setConnecting(ideaId);
		else {
			if (connecting !== ideaId)
				update({
					connections: [
						...board.connections,
						{ id: id(), from: connecting, to: ideaId, label: "" },
					],
				});
			setConnecting(null);
		}
	}
	function addIdea() {
		const count = board.ideas.length;
		update({
			ideas: [
				...board.ideas,
				{
					id: id(),
					title: "",
					body: "",
					x: (160 - pan.x) / zoom + (count % 4) * 45,
					y: (120 - pan.y) / zoom + (count % 4) * 45,
					color: "yellow",
					shape: "rectangle",
					width: 230,
					height: 170,
				},
			],
		});
	}
	function importBoard(value: string) {
		try {
			const imported = parseSnapshot(value);
			imported.id = id();
			setBoards((previous) => [...previous, imported]);
			setCurrent(boards.length);
			setMessage("Board imported.");
		} catch {
			setMessage("That file is not a valid board.");
		}
	}
	function exportBoard() {
		const url = URL.createObjectURL(
			new Blob([JSON.stringify(board, null, 2)], { type: "application/json" }),
		);
		const link = document.createElement("a");
		link.href = url;
		link.download = `${board.name || "mindmap"}.json`;
		link.click();
		URL.revokeObjectURL(url);
	}
	async function shareBoard() {
		const url = `${window.location.origin}${window.location.pathname}#board=${encodeSnapshot(board)}`;
		try {
			await navigator.clipboard.writeText(url);
			setMessage("Share link copied to clipboard.");
		} catch {
			window.prompt("Copy this share link:", url);
		}
	}
	function move(e: React.PointerEvent<HTMLElement>) {
		if (!drag.current) return;
		const d = drag.current;
		if (d.kind === "canvas")
			setPan({ x: d.startX + e.clientX - d.x, y: d.startY + e.clientY - d.y });
		else if (d.id)
			editIdea(d.id, {
				x: d.startX + (e.clientX - d.x) / zoom,
				y: d.startY + (e.clientY - d.y) / zoom,
			});
	}
	function startDrag(
		e: React.PointerEvent<HTMLElement>,
		kind: "idea" | "canvas",
		idea?: Idea,
	) {
		if (e.button !== 0) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		drag.current = {
			kind,
			id: idea?.id,
			x: e.clientX,
			y: e.clientY,
			startX: idea?.x ?? pan.x,
			startY: idea?.y ?? pan.y,
		};
	}
	return (
		<main className="mindmap-app">
			<header className="map-header">
				<div className="map-brand">
					<a href="/" aria-label="Home">
						em<span>.</span>
					</a>
					<div>
						<button
							type="button"
							className="title-button"
							onClick={() => setAbout(true)}
						>
							Mindmap
						</button>
						<p>A space to think out loud</p>
					</div>
				</div>
				<div className="header-actions">
					<ThemeSelector />
					<button
						type="button"
						className="quiet"
						onClick={() => setOpen(!open)}
					>
						Boards
					</button>
					<button
						type="button"
						className="primary"
						aria-label="Add idea"
						onClick={addIdea}
					>
						+ <span>Add idea</span>
					</button>
				</div>
			</header>
			<div className="map-subhead">
				<div>
					<span className="eyebrow">YOUR WORKSPACE</span>
					<h1>{board.name}</h1>
				</div>
				<div className="file-actions">
					<button type="button" onClick={exportBoard}>
						Export
					</button>
					<button type="button" onClick={() => file.current?.click()}>
						Import
					</button>
					<button type="button" onClick={shareBoard}>
						Share ↗
					</button>
					<input
						ref={file}
						type="file"
						accept=".json,application/json"
						hidden
						onChange={async (e) => {
							const selected = e.target.files?.[0];
							if (selected) importBoard(await selected.text());
							e.target.value = "";
						}}
					/>
				</div>
			</div>
			{open && (
				<aside className="board-panel">
					<div className="panel-heading">
						<h2>Your boards</h2>
						<button
							type="button"
							aria-label="Close boards"
							onClick={() => setOpen(false)}
						>
							×
						</button>
					</div>
					<button
						type="button"
						className="new-board"
						onClick={() => {
							setBoards([...boards, newBoard("Untitled board")]);
							setCurrent(boards.length);
							setConnecting(null);
						}}
					>
						New board
					</button>
					<div className="board-list">
						{boards.map((b, i) => (
							<div
								className={`board-row ${i === current ? "active" : ""}`}
								key={b.id}
							>
								<button
									type="button"
									className="board-select"
									onClick={() => {
										setCurrent(i);
										setConnecting(null);
									}}
								>
									{b.name}
								</button>
								<button
									type="button"
									aria-label={`Rename ${b.name}`}
									onClick={() => {
										const name = window.prompt("Board name", b.name)?.trim();
										if (name)
											setBoards((previous) =>
												previous.map((item) =>
													item.id === b.id ? { ...item, name } : item,
												),
											);
									}}
								>
									✎
								</button>
								<button
									type="button"
									aria-label={`Delete ${b.name}`}
									onClick={() => {
										if (
											boards.length > 1 &&
											window.confirm("Delete this board and all its ideas?")
										) {
											setBoards((previous) =>
												previous.filter((item) => item.id !== b.id),
											);
											setCurrent(
												i === current ? 0 : current > i ? current - 1 : current,
											);
										}
									}}
								>
									×
								</button>
							</div>
						))}
					</div>
				</aside>
			)}
			{message && (
				<div className="toast" role="status">
					{message}{" "}
					<button
						type="button"
						aria-label="Dismiss message"
						onClick={() => setMessage("")}
					>
						×
					</button>
				</div>
			)}
			{connecting && (
				<div className="hint" role="status">
					Select “Connect idea” on another idea, or{" "}
					<button type="button" onClick={() => setConnecting(null)}>
						cancel
					</button>
					.
				</div>
			)}
			<section
				className="workspace"
				aria-label="Mind map workspace"
				onDoubleClick={(e) => {
					if (e.target === e.currentTarget) addIdea();
				}}
				onWheel={(e) => {
					if (e.target === e.currentTarget)
						setZoom((value) =>
							Math.min(2, Math.max(0.3, value + (e.deltaY < 0 ? 0.1 : -0.1))),
						);
				}}
				onPointerDown={(e) => {
					if (e.target === e.currentTarget) startDrag(e, "canvas");
				}}
				onPointerMove={move}
				onPointerUp={() => {
					drag.current = null;
				}}
				onPointerCancel={() => {
					drag.current = null;
				}}
			>
				<div
					className="map-content"
					style={{
						transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
					}}
				>
					<svg className="connections" aria-hidden="true">
						<defs>
							<marker
								id="arrow"
								markerWidth="8"
								markerHeight="8"
								refX="7"
								refY="4"
								orient="auto"
							>
								<path d="M0 0 L8 4 L0 8 Z" />
							</marker>
						</defs>
						{board.connections.map((c) => {
							const a = board.ideas.find((i) => i.id === c.from);
							const b = board.ideas.find((i) => i.id === c.to);
							if (!a || !b) return null;
							return (
								<line
									key={c.id}
									{...connectionEnds(a, b)}
									markerEnd="url(#arrow)"
								/>
							);
						})}
					</svg>
					{board.connections.map((c) => {
						const a = board.ideas.find((i) => i.id === c.from);
						const b = board.ideas.find((i) => i.id === c.to);
						if (!a || !b) return null;
						return (
							<div
								className="connection-label"
								key={c.id}
								style={{
									left:
										(a.x + b.x + (a.width ?? 230) / 2 + (b.width ?? 230) / 2) /
										2,
									top:
										(a.y +
											b.y +
											(a.height ?? 170) / 2 +
											(b.height ?? 170) / 2) /
										2,
								}}
							>
								<input
									aria-label="Connection label"
									placeholder="Label"
									value={c.label}
									onChange={(e) =>
										update({
											connections: board.connections.map((item) =>
												item.id === c.id
													? { ...item, label: e.target.value }
													: item,
											),
										})
									}
								/>
								<button
									type="button"
									aria-label="Delete connection"
									onClick={() =>
										update({
											connections: board.connections.filter(
												(item) => item.id !== c.id,
											),
										})
									}
								>
									×
								</button>
							</div>
						);
					})}
					{board.ideas.map((idea) => (
						<article
							className={`idea ${idea.shape} ${idea.color} ${connecting === idea.id ? "selected" : ""}`}
							key={idea.id}
							style={{
								left: idea.x,
								top: idea.y,
								width: idea.width,
								height: idea.height,
							}}
						>
							<div
								className="idea-handle"
								onPointerDown={(e) => {
									e.stopPropagation();
									startDrag(e, "idea", idea);
								}}
								onPointerMove={move}
								onPointerUp={() => {
									drag.current = null;
								}}
							>
								<span>⠿</span>
								<span>IDEA</span>
								<button
									type="button"
									aria-label="Delete idea"
									onPointerDown={(e) => e.stopPropagation()}
									onClick={() =>
										update({
											ideas: board.ideas.filter((i) => i.id !== idea.id),
											connections: board.connections.filter(
												(c) => c.from !== idea.id && c.to !== idea.id,
											),
										})
									}
								>
									×
								</button>
							</div>
							<input
								aria-label="Idea title"
								placeholder="Give this idea a title"
								value={idea.title}
								onChange={(e) => editIdea(idea.id, { title: e.target.value })}
							/>
							<textarea
								aria-label="Idea notes"
								placeholder="Add a little more detail…"
								value={idea.body}
								onChange={(e) => editIdea(idea.id, { body: e.target.value })}
							/>
							<div className="idea-actions">
								<button type="button" onClick={() => connect(idea.id)}>
									Connect idea
								</button>
								<select
									aria-label="Idea color"
									value={idea.color}
									onChange={(e) => editIdea(idea.id, { color: e.target.value })}
								>
									{["yellow", "pink", "green", "blue", "purple", "orange"].map(
										(c) => (
											<option key={c}>{c}</option>
										),
									)}
								</select>
								<select
									aria-label="Idea shape"
									value={idea.shape}
									onChange={(e) => editIdea(idea.id, { shape: e.target.value })}
								>
									{["rectangle", "circle", "pentagon", "star"].map((s) => (
										<option key={s}>{s}</option>
									))}
								</select>
							</div>
							<button
								type="button"
								className="resize-handle"
								aria-label="Resize idea"
								onPointerDown={(e) => {
									e.stopPropagation();
									const startX = e.clientX,
										startY = e.clientY,
										width = idea.width ?? 230,
										height = idea.height ?? 170;
									const target = e.currentTarget;
									target.setPointerCapture(e.pointerId);
									const resize = (event: PointerEvent) =>
										editIdea(idea.id, {
											width: Math.max(
												200,
												width + (event.clientX - startX) / zoom,
											),
											height: Math.max(
												160,
												height + (event.clientY - startY) / zoom,
											),
										});
									const end = () => {
										target.removeEventListener("pointermove", resize);
										target.removeEventListener("pointerup", end);
									};
									target.addEventListener("pointermove", resize);
									target.addEventListener("pointerup", end);
								}}
							>
								◢
							</button>
						</article>
					))}
				</div>
				{board.ideas.length === 0 && (
					<div className="empty">
						<span>✳</span>
						<h2>Every idea starts somewhere.</h2>
						<p>Add your first idea and see where it takes you.</p>
						<button type="button" className="primary" onClick={addIdea}>
							+ Add idea
						</button>
					</div>
				)}
			</section>
			<div className="zoom-bar">
				<button
					type="button"
					aria-label="Pan left"
					onClick={() => setPan((p) => ({ ...p, x: p.x - 100 }))}
				>
					←
				</button>
				<button
					type="button"
					aria-label="Pan up"
					onClick={() => setPan((p) => ({ ...p, y: p.y - 100 }))}
				>
					↑
				</button>
				<button
					type="button"
					aria-label="Pan down"
					onClick={() => setPan((p) => ({ ...p, y: p.y + 100 }))}
				>
					↓
				</button>
				<button
					type="button"
					aria-label="Pan right"
					onClick={() => setPan((p) => ({ ...p, x: p.x + 100 }))}
				>
					→
				</button>
				<button
					type="button"
					aria-label="Zoom out"
					onClick={() => setZoom(Math.max(0.3, zoom - 0.1))}
				>
					−
				</button>
				<button
					type="button"
					aria-label="Reset viewport"
					onClick={() => {
						setZoom(1);
						setPan({ x: 0, y: 0 });
					}}
				>
					{Math.round(zoom * 100)}%
				</button>
				<button
					type="button"
					aria-label="Zoom in"
					onClick={() => setZoom(Math.min(2, zoom + 0.1))}
				>
					+
				</button>
			</div>
			{about && (
				<div className="modal-backdrop">
					<section
						className="about"
						role="dialog"
						aria-modal="true"
						aria-labelledby="about-title"
					>
						<button
							type="button"
							className="close-about"
							aria-label="Close about"
							onClick={() => setAbout(false)}
						>
							×
						</button>
						<span className="eyebrow">A LITTLE ABOUT</span>
						<h2 id="about-title">Mindmap</h2>
						<p>
							A quiet space for your ideas. Create boards, connect your
							thoughts, and follow them wherever they lead.
						</p>
						<p>
							Your boards stay in this browser. Export them for a backup or
							share a snapshot with a link.
						</p>
					</section>
				</div>
			)}
		</main>
	);
}
