import { isPossibleMatch } from "@/lib/bracket";
import { recordBracketVote } from "@/lib/data";
import { limitVotes } from "@/lib/rateLimit";
import { readVoteToken } from "@/lib/voteToken";

export async function POST(request: Request) {
  const limited = limitVotes(request);
  if (limited) return limited;

  try {
    const body = await request.json().catch(() => null);
    const bracket = readVoteToken(body?.token, "bracket");
    const matchesInRound = body?.matches_in_round;
    const winnerId = body?.winner_id;
    const loserId = body?.loser_id;

    if (!bracket || !isPossibleMatch(bracket.artists, matchesInRound, winnerId, loserId)) {
      return Response.json({ error: "Invalid or expired bracket match" }, { status: 400 });
    }

    const isFirstRound = matchesInRound === bracket.artists.length / 2;
    const accepted = await recordBracketVote(
      bracket.id,
      matchesInRound,
      winnerId,
      loserId,
      isFirstRound,
    );
    if (!accepted) {
      return Response.json({ error: "Both artists must win the previous round" }, { status: 409 });
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("POST /api/bracket/vote failed:", err);
    return Response.json({ error: "Failed to record bracket vote" }, { status: 500 });
  }
}
