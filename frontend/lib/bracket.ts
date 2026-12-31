// Standard single-elimination bracket order (1v16, 8v9, 5v12, ... for n=16),
// generated recursively so any power of two "just works" without hardcoded tables.
export function seedOrder(n: number): number[] {
  if (n === 1) return [1];
  return seedOrder(n / 2).flatMap((s) => [s, n + 1 - s]);
}

export function pairEntrants<T extends { seed: number }>(entrants: T[]): [T, T][] {
  const bySeed = new Map(entrants.map((e) => [e.seed, e]));
  const order = seedOrder(entrants.length);
  const pairs: [T, T][] = [];
  for (let i = 0; i < order.length; i += 2) {
    const a = bySeed.get(order[i]);
    const b = bySeed.get(order[i + 1]);
    if (!a || !b) throw new Error("pairEntrants: seed list doesn't match entrant count");
    pairs.push([a, b]);
  }
  return pairs;
}

export function roundLabel(matchesInRound: number): string {
  switch (matchesInRound) {
    case 1:
      return "Final";
    case 2:
      return "Semifinals";
    case 4:
      return "Quarterfinals";
    case 8:
      return "Round of 16";
    case 16:
      return "Round of 32";
    default:
      return `Round of ${matchesInRound * 2}`;
  }
}

// Could these two meet in this round? `artists` is in seed order. In a round
// with m matches each match draws from a block of size/m neighboring slots, one
// artist from each half of the block.
export function isPossibleMatch(
  artists: string[],
  matchesInRound: unknown,
  winnerId: unknown,
  loserId: unknown,
): boolean {
  if (typeof matchesInRound !== "number") return false;
  const block = artists.length / matchesInRound;
  if (!Number.isInteger(matchesInRound) || block < 2 || !Number.isInteger(Math.log2(block))) {
    return false;
  }
  const slots = seedOrder(artists.length).map((seed) => artists[seed - 1]);
  const a = slots.findIndex((id) => id === winnerId);
  const b = slots.findIndex((id) => id === loserId);
  if (a === -1 || b === -1) return false;
  return (
    Math.floor(a / block) === Math.floor(b / block) &&
    Math.floor(a / (block / 2)) !== Math.floor(b / (block / 2))
  );
}
