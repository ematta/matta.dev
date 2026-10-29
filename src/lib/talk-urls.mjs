export function roomUrl(origin, room) {
  return `${origin}/talk?room=${encodeURIComponent(room)}`;
}
export function signalingUrl(origin) {
  const url = new URL('/talk/ws', origin);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString();
}
