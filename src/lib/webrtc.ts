// Minimal 1:1 WebRTC helper around a single RTCPeerConnection.
// STUN only (LAN / same-NAT). Cross-NAT requires a TURN server (out of scope).

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
];

export interface PeerOptions {
  onIceCandidate: (candidate: RTCIceCandidateInit) => void;
  onRemoteStream: (stream: MediaStream) => void;
}

export interface Peer {
  addLocalTracks: (stream: MediaStream) => void;
  createOffer: () => Promise<RTCSessionDescriptionInit>;
  acceptOffer: (offer: RTCSessionDescriptionInit) => Promise<void>;
  createAnswer: () => Promise<RTCSessionDescriptionInit>;
  acceptAnswer: (answer: RTCSessionDescriptionInit) => Promise<void>;
  addIce: (candidate: RTCIceCandidateInit) => Promise<void>;
  close: () => void;
}

export function createPeer(opts: PeerOptions): Peer {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

  pc.onicecandidate = (event) => {
    if (event.candidate) opts.onIceCandidate(event.candidate.toJSON());
  };
  pc.ontrack = (event) => {
    const [stream] = event.streams;
    if (stream) opts.onRemoteStream(stream);
  };

  return {
    addLocalTracks(stream) {
      for (const track of stream.getTracks()) pc.addTrack(track, stream);
    },
    async createOffer() {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      return offer;
    },
    async acceptOffer(offer) {
      await pc.setRemoteDescription(offer);
    },
    async createAnswer() {
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      return answer;
    },
    async acceptAnswer(answer) {
      await pc.setRemoteDescription(answer);
    },
    async addIce(candidate) {
      try {
        await pc.addIceCandidate(candidate);
      } catch {
        // ignore late/racing candidates
      }
    },
    close() {
      pc.close();
    },
  };
}
