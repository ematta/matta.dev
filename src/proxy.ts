import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { authorizeInterview } from "./lib/interview-auth.mjs";

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;
const CLEANUP_INTERVAL_MS = 120_000;

const store = new Map<string, { count: number; resetTime: number }>();

setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of store) {
    if (now >= entry.resetTime) {
      store.delete(ip);
    }
  }
}, CLEANUP_INTERVAL_MS);



function isAuthorized(request: NextRequest): boolean {
  return authorizeInterview(request.headers.get("authorization"), { username: process.env.INTERVIEWS_USERNAME ?? "", password: process.env.INTERVIEWS_PASSWORD ?? "" });
}

function guardInterviews(request: NextRequest): NextResponse | Response {
  if (isAuthorized(request)) {
    return NextResponse.next();
  }
  return new Response("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Interviews"' },
  });
}

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/cv/interviews")) {
    return guardInterviews(request);
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "anonymous";

  const now = Date.now();
  const entry = store.get(ip);

  if (entry && now < entry.resetTime) {
    if (entry.count >= MAX_REQUESTS) {
      const retryAfter = Math.ceil((entry.resetTime - now) / 1000);
      return new Response("Too many requests", {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      });
    }
    entry.count++;
  } else {
    store.delete(ip);
    store.set(ip, { count: 1, resetTime: now + WINDOW_MS });
  }

  return NextResponse.next();
}

export function _clearStore(): void {
  store.clear();
}

export const config = {
  matcher: ["/cv/api/resume", "/cv/interviews/:path*"],
};
