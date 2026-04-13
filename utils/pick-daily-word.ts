// Mulberry32 seeded PRNG — returns a function that produces floats in [0, 1)
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Converts a local calendar date into a stable integer seed.
// Uses local year/month/day so the word changes at local midnight.
function getLocalDaySeed(date: Date = new Date()): number {
  const y = date.getFullYear();
  const m = date.getMonth() + 1; // 1–12
  const d = date.getDate();       // 1–31
  // Pack into a single integer: e.g. 2026_04_09 → 20260409
  return y * 10000 + m * 100 + d;
}

export function pickDailyWord(words: string[], date: Date = new Date()): string {
  const seed = getLocalDaySeed(date);
  const rand = mulberry32(seed);
  return words[Math.floor(rand() * words.length)];
}
