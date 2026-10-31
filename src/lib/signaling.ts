import { signalingUrl } from "./talk-urls.mjs";
// Peer-addressed signaling client. The server is a dumb switchboard: it routes
// each message to the `to` peer id. There are no rooms on the server side.
// The "room" is just a shared peer id (the host's) carried in the URL.

export type Incoming =
	| { type: "offer"; from: string; sdp: RTCSessionDescriptionInit }
	| { type: "answer"; from: string; sdp: RTCSessionDescriptionInit }
	| { type: "ice-candidate"; from: string; candidate: RTCIceCandidateInit };

export type Outgoing =
	| { type: "offer"; to: string; sdp: RTCSessionDescriptionInit }
	| { type: "answer"; to: string; sdp: RTCSessionDescriptionInit }
	| { type: "ice-candidate"; to: string; candidate: RTCIceCandidateInit };

export interface Signaling {
	sendTo: (msg: Outgoing) => void;
	close: () => void;
}

export interface SignalingHandlers {
	onReady?: () => void;
	onMessage: (msg: Incoming) => void;
	onClose?: () => void;
}

export function createSignaling(
	selfId: string,
	handlers: SignalingHandlers,
): Signaling {
	const url = signalingUrl(window.location.origin);
	const ws = new WebSocket(url);
	let intentionallyClosed = false;

	ws.addEventListener("open", () => {
		ws.send(JSON.stringify({ type: "register", peerId: selfId }));
		handlers.onReady?.();
	});

	ws.addEventListener("message", (event) => {
		let msg: Incoming;
		try {
			msg = JSON.parse(event.data as string) as Incoming;
		} catch {
			return;
		}
		handlers.onMessage(msg);
	});

	ws.addEventListener("close", () => {
		if (!intentionallyClosed) handlers.onClose?.();
	});

	return {
		sendTo(msg) {
			if (ws.readyState === WebSocket.OPEN) {
				ws.send(JSON.stringify({ from: selfId, ...msg }));
			}
		},
		close() {
			intentionallyClosed = true;
			ws.close();
		},
	};
}
