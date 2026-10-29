export function authorizeInterview(header, { username, password }) {
  if (!username || !password || !header?.startsWith('Basic ')) return false;
  try {
    const encoded = header.slice(6);
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return false;
    return atob(encoded) === `${username}:${password}`;
  } catch {
    return false;
  }
}
