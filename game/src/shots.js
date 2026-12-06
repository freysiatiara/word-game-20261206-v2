// Deterministic screenshot scenes behind ?shot=start|play|end (with &seed=N).
// Each scene drives the REAL game state to a fixed moment — no mock screens —
// so a screenshot is exactly what a player sees at that point of a real game.
import { spawnWave, advanceRain } from './letters.js';
import { bankWord, catchLetter, endGame, startGame } from './state.js';
import { makeRng } from './random.js';

/** Catch the letters of `word` from the sky, in order. Returns how many caught. */
function catchWord(game, word) {
  let caught = 0;
  const pool = game.falling.slice();
  for (const ch of word) {
    const f = pool.find((x) => x.letter === ch);
    if (!f) break;
    pool.splice(pool.indexOf(f), 1);
    catchLetter(game, { ...f });
    caught += 1;
  }
  return caught;
}

/** Catch the same letter twice from the sky to charge the wildcard. */
function chargeWildcard(game) {
  const counts = {};
  for (const f of game.falling) counts[f.letter] = (counts[f.letter] || 0) + 1;
  const letter = Object.keys(counts).find((c) => counts[c] >= 2);
  if (!letter) return false;
  const pair = game.falling.filter((f) => f.letter === letter).slice(0, 2);
  for (const f of pair) catchLetter(game, { ...f });
  return true;
}

/** Spread falling letters through the sky (fast-forward the rain clock),
 * staggered inside each column so no two tiles in a column overlap. */
function spreadRain(game) {
  const byCol = new Map();
  for (const f of game.falling) {
    if (!byCol.has(f.col)) byCol.set(f.col, []);
    byCol.get(f.col).push(f);
  }
  for (const [col, letters] of byCol) {
    const off = (col * 29) % 36;
    letters.forEach((f, k) => { f.y = 12 + off + k * 64; });
  }
}

/** Set the game to the named scene and return the screen to paint. */
export function stageShot(name, game, seed) {
  const rng = makeRng(seed);
  const now = 1000;
  if (name === 'play') {
    startGame(game, now);
    // Bank one real word first (score + feedback on screen), then catch the
    // first letters of a second word so the tray is visibly mid-word, then
    // charge the wildcard — the frame shows rain, tray, feedback AND the twist.
    const word = spawnWave(game, rng);
    spawnWave(game, rng);
    advanceRain(game, 2.2);
    catchWord(game, word);
    bankWord(game);
    const word2 = spawnWave(game, rng);
    advanceRain(game, 1.0);
    catchWord(game, word2.slice(0, 3));
    for (let tries = 0; tries < 4 && !game.wildReady; tries += 1) {
      if (chargeWildcard(game)) break;
      spawnWave(game, rng);
      advanceRain(game, 0.5);
    }
    spreadRain(game);
    game.timeLeftMs = 61000;
    game.elapsed = 29000;
    return 'play';
  }
  if (name === 'end') {
    startGame(game, now);
    // Play a real mini-game: bank two real words, then end on the clock.
    for (let round = 0; round < 2; round += 1) {
      const word = spawnWave(game, rng);
      advanceRain(game, 1.2);
      catchWord(game, word);
      bankWord(game);
      if (game.screen !== 'play') break;
    }
    endGame(game, 'Time!');
    return 'end';
  }
  game.screen = 'start';
  return 'start';
}
