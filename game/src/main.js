// Letterfall boot: wires input, runs the clock + rain loop, or stages a
// deterministic screenshot scene when ?shot=start|play|end is present.
import { spawnWave, advanceRain } from './letters.js';
import { newGame, startGame, tickClock } from './state.js';
import { render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const game = newGame();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7');

wireInput(game, () => render(game));
document.getElementById('btn-start').addEventListener('click', () => {
  startGame(game, performance.now());
  render(game);
});
document.getElementById('btn-again').addEventListener('click', () => {
  startGame(game, performance.now());
  render(game);
});

if (shot === 'start' || shot === 'play' || shot === 'end') {
  // Screenshot mode: stage the real scene once and freeze it — no animation,
  // so the render is identical every time for the same seed.
  stageShot(shot, game, seed);
  render(game);
} else {
  render(game);
  let last = performance.now();
  let spawnIn = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (game.screen === 'play') {
      tickClock(game, now);
      advanceRain(game, dt);
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawnWave(game, Math.random);
        spawnIn = 1.15;
      }
      render(game);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
