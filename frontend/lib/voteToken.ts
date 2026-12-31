import { createHmac, timingSafeEqual } from "node:crypto";

// Server-only. A vote only counts for a matchup or bracket this server really
// handed out: the server signs what it served, the client sends that token back
// with its pick. Stateless, so it works across serverless instances.
export type MatchupClaims = { kind: "matchup"; id: string; artists: [string, string] };
export type BracketClaims = { kind: "bracket"; id: string; artists: string[] }; // in seed order

type Claims = MatchupClaims | BracketClaims;

// Long enough to leave a tab open or play a 64-artist bracket slowly.
const TTL_MS = 24 * 60 * 60 * 1000;

function signingKey(): Buffer {
  // Derived from the database token so there's no extra secret to configure;
  // set VOTE_SECRET to use a dedicated one.
  const secret =
    process.env.VOTE_SECRET ?? process.env.motherduck_token ?? process.env.MOTHERDUCK_TOKEN;
  if (secret) return createHmac("sha256", secret).update("battle-rap:vote-token").digest();
  if (process.env.DUCKDB_PATH) return Buffer.from("local-development-only");
  throw new Error("Set VOTE_SECRET or motherduck_token to sign votes.");
}

function sign(payload: string): Buffer {
  return createHmac("sha256", signingKey()).update(payload).digest();
}

export function createVoteToken(claims: Claims): string {
  const payload = Buffer.from(JSON.stringify({ ...claims, exp: Date.now() + TTL_MS })).toString(
    "base64url",
  );
  return `${payload}.${sign(payload).toString("base64url")}`;
}

export function readVoteToken<K extends Claims["kind"]>(
  token: unknown,
  kind: K,
): Extract<Claims, { kind: K }> | null {
  if (typeof token !== "string" || token.length > 8192) return null;
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length > 0) return null;

  const expected = sign(payload);
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

  const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
  return claims.kind === kind && claims.exp > Date.now() ? claims : null;
}
