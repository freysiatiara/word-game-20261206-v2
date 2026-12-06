// DOM rendering: paints the current game state into the page.
// Every paint is a pure function of state — the same state paints the same screen.
import { COLUMNS, LETTER_SIZE, TRAY_MAX } from './letters.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_START, longestBanked } from './state.js';

const $ = (id) => document.getElementById(id);

function show(screen) {
  $('screen-start').hidden = screen !== SCREEN_START;
  $('screen-play').hidden = screen !== SCREEN_PLAY;
  $('screen-end').hidden = screen !== SCREEN_END;
}

export function render(game) {
  show(game.screen);
  if (game.screen === SCREEN_PLAY) renderPlay(game);
  if (game.screen === SCREEN_END) renderEnd(game);
  if (game.screen === SCREEN_START) {
    document.querySelector('#screen-start .meta').textContent =
      `90 seconds · 3 hearts · best score ${game.bestScore || 0}`;
  }
}

function renderPlay(game) {
  $('hud-score').textContent = String(game.score);
  $('hud-time').textContent = String(Math.ceil(game.timeLeftMs / 1000));
  $('hud-combo').textContent = `×${Math.max(1, game.combo)}`;
  $('hud-hearts').textContent = '♥ '.repeat(Math.max(0, game.hearts)).trim() || '—';
  $('hud-wild').textContent = game.wildHeld ? '★ in tray' : (game.wildReady ? '★ READY — click!' : '—');
  $('hud-wild').parentElement.style.borderColor = game.wildReady ? '#ffd23e' : '';
  const fb = $('feedback');
  fb.textContent = game.feedback;
  fb.className = 'feedback' + (game.feedbackKind ? ' ' + game.feedbackKind : '');
  const sky = $('sky');
  sky.replaceChildren();
  for (const f of game.falling) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'fall' + (f.golden ? ' golden' : '');
    el.dataset.id = String(f.id);
    el.style.left = `${((f.col + 0.5) / COLUMNS) * 100}%`;
    el.style.top = `${f.y}px`;
    el.style.width = `${LETTER_SIZE}px`;
    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = f.letter;
    el.appendChild(letter);
    const key = document.createElement('span');
    key.className = 'key';
    key.textContent = `key ${f.col + 1}`;
    el.appendChild(key);
    sky.appendChild(el);
  }
  const tray = $('tray');
  tray.replaceChildren();
  for (let i = 0; i < TRAY_MAX; i += 1) {
    const tile = document.createElement('span');
    const letter = game.tray[i];
    if (letter === undefined) {
      tile.className = 'tile empty';
      tile.textContent = '·';
    } else {
      tile.className = 'tile' + (letter === '★' ? ' wild' : '');
      tile.textContent = letter;
    }
    tray.appendChild(tile);
  }
  $('banked').textContent = game.bankedWords.length === 0
    ? 'Words banked: —'
    : `Words banked: ${game.bankedWords.join(' · ')}`;
}

function renderEnd(game) {
  $('end-title').textContent = game.hearts <= 0 ? 'Out of Hearts!' : 'Storm Over!';
  $('end-score').textContent = String(game.score);
  $('end-words').textContent = `Words banked: ${game.bankedWords.length}` +
    (game.bankedWords.length ? ` — ${game.bankedWords.join(', ')}` : '');
  $('end-best').textContent = `Best word: ${game.bestWord || '—'}` +
    (game.bestWord ? ` (+${game.bestScore})` : '');
  $('end-longest').textContent = `Longest word: ${longestBanked(game) || '—'}`;
}
