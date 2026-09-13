/**
 * A deterministic shuffle keyed by a string seed — used by the "mosaic"
 * picture-reveal style so every client watching the same question
 * reveals its tiles in the same random-looking order, without the server
 * having to compute or broadcast that order itself. Pure, seeded PRNG
 * (mulberry32) rather than Math.random(), since the whole point is that
 * two calls with the same seed produce the same sequence everywhere.
 */
export function seededShuffle(seed: string, length: number): ReadonlyArray<number> {
  const random = mulberry32(hashStringToSeed(seed));
  const indices = Array.from({ length }, (_, index) => index);

  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const swap = indices[i];
    indices[i] = indices[j] as number;
    indices[j] = swap as number;
  }

  return indices;
}

function hashStringToSeed(value: string): number {
  const FNV_PRIME_SHIFT = 5;
  let hash = 0;

  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << FNV_PRIME_SHIFT) - hash + value.charCodeAt(i);
    hash |= 0;
  }

  return hash >>> 0;
}

const MULBERRY32_INCREMENT = 0x6d2b79f5;
const MULBERRY32_SHIFT_A = 15;
const MULBERRY32_SHIFT_B = 7;
const MULBERRY32_SHIFT_C = 14;
const MULBERRY32_MIX_B = 61;
const UINT32_RANGE = 4294967296;

function mulberry32(seed: number): () => number {
  let state = seed;

  return function next(): number {
    state = (state + MULBERRY32_INCREMENT) | 0;
    let t = Math.imul(state ^ (state >>> MULBERRY32_SHIFT_A), 1 | state);
    t = (t + Math.imul(t ^ (t >>> MULBERRY32_SHIFT_B), MULBERRY32_MIX_B | t)) ^ t;
    return ((t ^ (t >>> MULBERRY32_SHIFT_C)) >>> 0) / UINT32_RANGE;
  };
}
