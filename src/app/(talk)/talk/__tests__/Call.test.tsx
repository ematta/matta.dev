import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Call from "../Call";

vi.mock("next/navigation", () => ({
	useSearchParams: () => new URLSearchParams("room=another-person"),
	useRouter: () => ({ replace: vi.fn() }),
}));

class FakeSocket extends EventTarget {
	static instances: FakeSocket[] = [];
	static OPEN = 1;
	readyState = FakeSocket.OPEN;
	constructor() {
		super();
		FakeSocket.instances.push(this);
	}
	send() {}
	close() {}
	finishClosing() {
		this.dispatchEvent(new Event("close"));
	}
}

class FakePeerConnection {
	onicecandidate = null;
	ontrack = null;
	addTrack() {}
	close() {}
}

beforeEach(() => {
	FakeSocket.instances = [];
	vi.stubGlobal("WebSocket", FakeSocket);
	vi.stubGlobal("RTCPeerConnection", FakePeerConnection);
	vi.stubGlobal("navigator", {
		mediaDevices: {
			getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [] }),
		},
	});
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

async function join() {
	render(<Call />);
	await waitFor(() =>
		expect(
			(screen.getByRole("button", { name: "Join call" }) as HTMLButtonElement)
				.disabled,
		).toBe(false),
	);
	fireEvent.click(screen.getByRole("button", { name: "Join call" }));
	await screen.findByRole("button", { name: "Leave" });
}

describe("call signaling", () => {
	it("uses non-submitting buttons for joining and leaving a call", async () => {
		render(<Call />);
		const joinButton = screen.getByRole("button", { name: "Join call" });
		expect(joinButton.getAttribute("type")).toBe("button");
		await waitFor(() =>
			expect((joinButton as HTMLButtonElement).disabled).toBe(false),
		);
		fireEvent.click(joinButton);
		const leaveButton = await screen.findByRole("button", { name: "Leave" });
		expect(leaveButton.getAttribute("type")).toBe("button");
	});

	it("stays idle when the signaling connection closes after leaving", async () => {
		await join();
		fireEvent.click(screen.getByRole("button", { name: "Leave" }));
		await act(async () => FakeSocket.instances[0].finishClosing());
		expect(screen.getByText(/status: idle/)).toBeTruthy();
	});

	it("reports an unexpected signaling disconnect", async () => {
		await join();
		await act(async () => FakeSocket.instances[0].finishClosing());
		expect(screen.getByText(/status: disconnected/)).toBeTruthy();
	});
});
