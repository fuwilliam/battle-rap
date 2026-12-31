// Server-only, best effort: counts live in this instance's memory, so a flood
// spread over several serverless instances gets a higher effective limit.
const WINDOW_MS = 60_000;
const MAX_VOTES = 120; // well above fast clicking, with room for a shared IP

const windows = new Map<string, { count: number; resetAt: number }>();

// Returns a 429 response once the caller is over the limit, otherwise null.
export function limitVotes(request: Request): Response | null {
  // set by Vercel, which overwrites any value the client sends
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const now = Date.now();

  if (windows.size > 10_000) {
    for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
  }

  const current = windows.get(ip);
  if (!current || current.resetAt <= now) {
    windows.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return null;
  }
  current.count += 1;
  if (current.count <= MAX_VOTES) return null;

  return Response.json(
    { error: "Too many votes, slow down" },
    { status: 429, headers: { "Retry-After": String(Math.ceil((current.resetAt - now) / 1000)) } },
  );
}
