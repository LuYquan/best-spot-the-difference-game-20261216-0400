// SHUTTER campaign table: 120 levels in 12 locations of 10 levels each.
// Differences per level step up every 15 levels: 6,7,8,9,10,11,12,13.
// Total = 15 * (6+7+8+9+10+11+12+13) = 1,140 differences, computed below
// from the table itself so the title declaration can never drift from code.

export const LEVEL_COUNT = 120;
export const LEVELS_PER_LOCATION = 10;
export const LOCATION_COUNT = LEVEL_COUNT / LEVELS_PER_LOCATION; // 12

export function differencesForLevel(level) {
  return 6 + Math.floor((level - 1) / 15);
}

export function locationIndexForLevel(level) {
  return Math.floor((level - 1) / LEVELS_PER_LOCATION);
}

export const CAMPAIGN = Array.from({ length: LEVEL_COUNT }, (_, i) => {
  const level = i + 1;
  return {
    level,
    location: locationIndexForLevel(level),
    differences: differencesForLevel(level),
    seed: 1000 + level * 7919,
  };
});

export const TOTAL_DIFFERENCES = CAMPAIGN.reduce((sum, l) => sum + l.differences, 0);

export const DECLARATION = `${LEVEL_COUNT} levels · ${TOTAL_DIFFERENCES.toLocaleString('en-US')} differences`;

// Deterministic PRNG (mulberry32): every level scene is reproducible from its seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
