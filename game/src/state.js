// Game state and rules: catching, banking, wildcard charge, scoring, timer.
// Pure logic (no DOM) so the playtest harness can drive it in Node.
import { isWord, wordWithWildcard } from './words.js';
import { TRAY_MAX } from './letters.js';

export const SCREEN_START = 'start';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';
export const GAME_SECONDS = 90;
export const MAX_HEARTS = 3;

export function newGame() {
  return {
    screen: SCREEN_START,
    score: 0, combo: 0, hearts: MAX_HEARTS,
    timeLeftMs: GAME_SECONDS * 1000, elapsed: 0,
    tray: [], falling: [], nextId: 1,
    lastCaught: '', wildReady: false, wildHeld: false,
    bankedWords: [], bestWord: '', bestScore: 0,
    feedback: 'Catch letters, then bank a word!',
    feedbackKind: '', goldenBank: false,
    over: false, startedAt: 0,
  };
}

export function startGame(game, now) {
  const g = newGame();
  Object.assign(game, g);
  game.screen = SCREEN_PLAY;
  game.startedAt = now;
  game.feedback = 'Catch letters, then bank a word!';
}

/** Catch a falling letter into the tray. Returns true when caught. */
export function catchLetter(game, letterObj) {
  if (game.screen !== SCREEN_PLAY || game.tray.length >= TRAY_MAX) return false;
  game.falling = game.falling.filter((f) => f.id !== letterObj.id);
  game.tray.push(letterObj.letter);
  if (letterObj.golden) game.goldenBank = true;
  // THE TWIST: same letter twice in a row charges a wildcard.
  if (letterObj.letter === game.lastCaught && !game.wildHeld) {
    game.wildReady = true;
    game.feedback = `DOUBLE ${letterObj.letter}! Wildcard ★ charged — it stands for ANY letter.`;
    game.feedbackKind = 'good';
  } else if (game.wildReady) {
    game.feedback = `Caught ${letterObj.letter} — wildcard ★ still charged.`;
    game.feedbackKind = '';
  } else {
    game.feedback = `Caught ${letterObj.letter} — ${game.tray.length}/${TRAY_MAX} in the tray.`;
    game.feedbackKind = '';
  }
  game.lastCaught = letterObj.letter;
  return true;
}

/** Spend the charged wildcard: add a ★ tile to the tray. */
export function useWildcard(game) {
  if (!game.wildReady || game.wildHeld || game.tray.length >= TRAY_MAX) return false;
  game.tray.push('★');
  game.wildHeld = true;
  game.wildReady = false;
  game.feedback = 'Wildcard ★ in the tray — it stands for ANY letter when you bank.';
  game.feedbackKind = 'good';
  return true;
}

/** Remove the last tile from the tray. */
export function dropLastTile(game) {
  if (game.tray.length === 0) return false;
  const t = game.tray.pop();
  if (t === '★') { game.wildHeld = false; game.wildReady = true; }
  return true;
}

/** Clear the whole tray (wildcard returns to charged). */
export function clearTray(game) {
  if (game.tray.includes('★')) { game.wildHeld = false; game.wildReady = true; }
  game.tray = [];
}

/**
 * Bank the tray as a word. Returns {ok, word, points} — points 0 when invalid.
 * Score: letters^2 x 10, times combo multiplier (x1..x5), doubled when a
 * golden letter is in the tray. A wildcard stands for any letter.
 */
export function bankWord(game) {
  if (game.screen !== SCREEN_PLAY || game.tray.length === 0) return { ok: false, word: '', points: 0 };
  const raw = game.tray.join('');
  let word = null;
  if (game.tray.includes('★')) word = wordWithWildcard(game.tray);
  else if (isWord(raw)) word = raw;
  if (!word) {
    game.hearts -= 1;
    game.combo = 0;
    game.feedback = `Not a word — ${raw} is nothing. −1 heart.`;
    game.feedbackKind = 'bad';
    game.tray = [];
    game.goldenBank = false;
    if (game.hearts <= 0) endGame(game, 'Out of hearts!');
    return { ok: false, word: raw, points: 0 };
  }
  game.combo = Math.min(game.combo + 1, 5);
  let points = word.length * word.length * 10 * game.combo;
  const golden = game.goldenBank;
  if (golden) points *= 2;
  game.score += points;
  game.bankedWords.push(word);
  if (points > game.bestScore) { game.bestScore = points; game.bestWord = word; }
  game.feedback = `${golden ? 'GOLDEN ' : ''}STORM! ${word} +${points} (combo ×${game.combo})`;
  game.feedbackKind = 'good';
  game.tray = [];
  game.goldenBank = false;
  return { ok: true, word, points };
}

/** Tick the clock; ends the game at zero. Returns true when the game just ended. */
export function tickClock(game, now) {
  if (game.screen !== SCREEN_PLAY) return false;
  game.elapsed = now - game.startedAt;
  game.timeLeftMs = Math.max(0, GAME_SECONDS * 1000 - game.elapsed);
  if (game.timeLeftMs <= 0) { endGame(game, 'Time!'); return true; }
  return false;
}

export function endGame(game, why) {
  game.screen = SCREEN_END;
  game.over = true;
  game.feedback = why;
}

export function longestBanked(game) {
  let best = '';
  for (const w of game.bankedWords) if (w.length > best.length) best = w;
  return best;
}
