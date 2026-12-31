import { recordVote } from "@/lib/data";
import { limitVotes } from "@/lib/rateLimit";
import { readVoteToken } from "@/lib/voteToken";

export async function POST(request: Request) {
  const limited = limitVotes(request);
  if (limited) return limited;

  try {
    const body = await request.json().catch(() => null);
    const matchup = readVoteToken(body?.token, "matchup");
    const winnerId = body?.winner_id;

    if (!matchup || !matchup.artists.includes(winnerId)) {
      return Response.json({ error: "Invalid or expired matchup" }, { status: 400 });
    }

    const loserId = matchup.artists.find((id) => id !== winnerId)!;
    await recordVote(matchup.id, winnerId, loserId);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("POST /api/vote failed:", err);
    return Response.json({ error: "Failed to record vote" }, { status: 500 });
  }
}
