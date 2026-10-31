"use client";
import { roomUrl } from "@/lib/talk-urls.mjs";
import { useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createSignaling, type Signaling } from "@/lib/signaling";
import { createPeer, type Peer } from "@/lib/webrtc";


type Status =
  | "idle"
  | "initializing"
  | "waiting for guest"
  | "calling"
  | "connected"
  | "disconnected"
  | "error";

function generateId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}

export default function Home() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selfId, setSelfId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("initializing");
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const peerRef = useRef<Peer | null>(null);
  const signalingRef = useRef<Signaling | null>(null);
  const remotePeerRef = useRef<string | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  // Generate a stable peer id on the client only (avoid SSR hydration mismatch).
  useEffect(() => {
    setSelfId(generateId());
  }, []);

  // If there's no ?room=, become the host: use our peer id as the room id.
  const roomFromUrl = searchParams.get("room");
  useEffect(() => {
    if (selfId && !roomFromUrl) {
      router.replace(`/talk?room=${encodeURIComponent(selfId)}`);
    }
  }, [selfId, roomFromUrl, router]);

  // Wire streams to <video> elements.
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const roomId = roomFromUrl ?? selfId ?? "";
  const isHost = !!selfId && roomId === selfId;

  async function start() {
    if (!selfId) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      setLocalStream(stream);

      const sig = createSignaling(selfId, {
        onReady: async () => {
          // Joiner initiates the call to the host (room id == host peer id).
          if (!isHost && remotePeerRef.current && peerRef.current) {
            const offer = await peerRef.current.createOffer();
            sig.sendTo({
              type: "offer",
              to: remotePeerRef.current,
              sdp: offer,
            });
          }
        },
        onMessage: async (msg) => {
          const peer = peerRef.current;
          if (!peer) return;
          if (msg.type === "offer") {
            remotePeerRef.current = msg.from;
            await peer.acceptOffer(msg.sdp);
            const answer = await peer.createAnswer();
            sig.sendTo({ type: "answer", to: msg.from, sdp: answer });
          } else if (msg.type === "answer") {
            await peer.acceptAnswer(msg.sdp);
          } else if (msg.type === "ice-candidate") {
            await peer.addIce(msg.candidate);
          }
        },
        onClose: () => setStatus("disconnected"),
      });

      const peer = createPeer({
        onIceCandidate: (candidate) => {
          if (remotePeerRef.current) {
            sig.sendTo({
              type: "ice-candidate",
              to: remotePeerRef.current,
              candidate,
            });
          }
        },
        onRemoteStream: (s) => {
          setRemoteStream(s);
          setStatus("connected");
        },
      });
      peer.addLocalTracks(stream);

      signalingRef.current = sig;
      peerRef.current = peer;
      remotePeerRef.current = isHost ? null : roomId;

      setStatus(isHost ? "waiting for guest" : "calling");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  function leave() {
    if (localStreamRef.current) {
      for (const t of localStreamRef.current.getTracks()) t.stop();
      localStreamRef.current = null;
    }
    peerRef.current?.close();
    signalingRef.current?.close();
    peerRef.current = null;
    signalingRef.current = null;
    remotePeerRef.current = null;
    setLocalStream(null);
    setRemoteStream(null);
    setStatus("idle");
  }

  useEffect(() => {
    return () => {
      if (localStreamRef.current) {
        for (const t of localStreamRef.current.getTracks()) t.stop();
      }
      peerRef.current?.close();
      signalingRef.current?.close();
    };
  }, []);

  const inCall = status === "connected" || status === "calling" || status === "waiting for guest";
  const shareUrl =
    typeof window !== "undefined" && selfId
      ? roomUrl(window.location.origin, roomId)
      : "";

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Talk - Video Call</h1>
        <span className="app__status">
          {selfId ? `you: ${selfId}` : "…"} · status: {status}
        </span>
      </header>

      <section className="stage">
        <div className="tile">
          <video ref={localVideoRef} autoPlay muted playsInline />
          {!localStream && <span className="tile__placeholder">No camera</span>}
          <span className="tile__label">you</span>
        </div>
        <div className="tile">
          <video ref={remoteVideoRef} autoPlay playsInline />
          {!remoteStream && (
            <span className="tile__placeholder">Waiting for peer</span>
          )}
          <span className="tile__label">peer</span>
        </div>
      </section>

      <section className="controls">
        <div className="link">
          <label className="app__status">Share link</label>
          <code>{shareUrl || "generating…"}</code>
        </div>
        <div className="controls__row">
          {!inCall ? (
            <button
              className="btn btn--primary"
              onClick={start}
              disabled={!selfId}
            >
              {isHost ? "Start / wait for guest" : "Join call"}
            </button>
          ) : (
            <button className="btn btn--danger" onClick={leave}>
              Leave
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
