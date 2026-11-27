// A tiny seeded random generator (mulberry32). Seeding a run makes the
// obstacle layout reproducible, which the screenshot demo modes rely on:
// the same seed always grows the same farmyard.

export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomBetween(rng, low, high) {
  return low + rng() * (high - low);
}

export function randomInt(rng, low, high) {
  return Math.floor(randomBetween(rng, low, high + 1));
}

export function pickOne(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}
