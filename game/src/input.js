// Input: mouse clicks on falling letters / buttons, and keyboard play.
// Keys 1-7 catch the lowest letter in that column; Enter banks the word.
import { lowestInColumn } from './letters.js';
import { bankWord, catchLetter, clearTray, dropLastTile, useWildcard } from './state.js';

export function wireInput(game, render) {
  const sky = document.getElementById('sky');
  sky.addEventListener('click', (ev) => {
    const el = ev.target.closest('.fall');
    if (!el) return;
    const id = Number(el.dataset.id);
    const letter = game.falling.find((f) => f.id === id);
    if (letter && catchLetter(game, letter)) render(game);
  });
  document.getElementById('hud-wild').parentElement.addEventListener('click', () => {
    if (useWildcard(game)) render(game);
  });
  document.getElementById('btn-bank').addEventListener('click', () => {
    bankWord(game); render(game);
  });
  document.getElementById('btn-clear').addEventListener('click', () => {
    clearTray(game); render(game);
  });
  document.addEventListener('keydown', (ev) => {
    if (game.screen !== 'play') {
      if (ev.key === 'Enter' && game.screen === 'start') {
        document.getElementById('btn-start').click();
      }
      return;
    }
    if (ev.key >= '1' && ev.key <= '7') {
      const col = Number(ev.key) - 1;
      const letter = lowestInColumn(game, col);
      if (letter && catchLetter(game, letter)) render(game);
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      bankWord(game); render(game);
    } else if (ev.key === 'Backspace') {
      dropLastTile(game); render(game);
    } else if (ev.key === 'Escape') {
      clearTray(game); render(game);
    } else if (ev.key.toLowerCase() === 'w') {
      if (useWildcard(game)) render(game);
    }
  });
}
