// Falling-letter rain: spawning waves and moving letters down the sky.
// Pure logic (no DOM) so the playtest harness can drive it in Node.
import { pickWaveWord } from './words.js';
import { shuffled } from './random.js';

export const COLUMNS = 7;
export const SKY_HEIGHT = 380;
export const LETTER_SIZE = 62;
export const TRAY_MAX = 7;

/** A falling letter: {id, letter, col, y, speed, golden}. */
export function spawnWave(state, rng) {
  const word = pickWaveWord(rng);
  const letters = shuffled(word.split(''), rng);
  // 2 decoy letters that are NOT in the wave word, so the sky is never trivial.
  const decoys = [];
  while (decoys.length < 2) {
    const c = String.fromCharCode(65 + Math.floor(rng() * 26));
    if (!word.includes(c) && !decoys.includes(c)) decoys.push(c);
  }
  const all = shuffled(letters.concat(decoys), rng);
  const cols = shuffled([0, 1, 2, 3, 4, 5, 6], rng);
  all.forEach((letter, i) => {
    const col = cols[i % COLUMNS];
    state.falling.push({
      id: state.nextId, letter, col,
      y: -LETTER_SIZE - i * 46,
      speed: 42 + rng() * 26 + state.elapsed / 1000,
      golden: rng() < 0.08,
    });
    state.nextId += 1;
  });
  return word;
}

/** Advance all falling letters by dt seconds; drop ones that hit the ground. */
export function advanceRain(state, dt) {
  for (const f of state.falling) f.y += f.speed * dt;
  state.falling = state.falling.filter((f) => f.y < SKY_HEIGHT + 10);
}

/** The lowest falling letter in a column (the one keys 1-7 catch). */
export function lowestInColumn(state, col) {
  let best = null;
  for (const f of state.falling) {
    if (f.col === col && f.y > -10 && (best === null || f.y > best.y)) best = f;
  }
  return best;
}
