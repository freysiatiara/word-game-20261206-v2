// Seeded RNG (mulberry32) so screenshot scenes are deterministic;
// live play uses a time seed, shots use the ?seed= value.
/** @param {number} seed */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Pick one element of arr with rng. @template T @param {T[]} arr @param {() => number} rng @returns {T} */
export function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
/** Fisher-Yates shuffle, returns a new array. @template T @param {T[]} arr @param {() => number} rng @returns {T[]} */
export function shuffled(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const t = out[i]; out[i] = out[j]; out[j] = t;
  }
  return out;
}
