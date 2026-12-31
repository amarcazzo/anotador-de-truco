import { createGame, addPoint, removePoint, movePoint, undo, rename, restore, winMessage } from './score.js';
import { drawPile, ghost, render } from './board.js';
import { enableDrag } from './drag.js';
import { startFireworks, stopFireworks } from './fireworks.js';
import { loadVoice, playVoice } from './sound.js';
import { beans, counter, pen, piece, theme, wood } from './theme.js';

const KEY = 'anotador-de-truco';
const WIN_GUARD_MS = 700;
const $ = (selector) => document.querySelector(selector);

// Storage can be blocked (private browsing); the game still has to work.
const storage = {
  read() { try { return localStorage.getItem(KEY); } catch { return null; } },
  write(state) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* not saved */ } },
};

// Menu options that only change how the game looks, by the name of their inputs.
const looks = {
  mesa: theme, madera: wood, tantos: counter, 'porotos-0': beans[0], 'porotos-1': beans[1], lapicera: pen,
};
Object.values(looks).forEach((look) => look.load());

let state = restore(storage.read());

function update(next) {
  state = next;
  storage.write(state);
  const won = render(state);
  if (won !== null) showWin(won);
}

/* Winning */

function showWin(side) {
  const dialog = $('#victoria');
  if (dialog.open) return;
  $('#victoria-titulo').textContent = winMessage(state, side);
  $('#victoria-resultado').textContent =
    `${state.names[0]} ${state.points[0]} – ${state.points[1]} ${state.names[1]}`;
  // Someone tapping points quickly must not hit "Revancha" by accident.
  const buttons = dialog.querySelectorAll('button');
  buttons.forEach((b) => { b.disabled = true; });
  setTimeout(() => buttons.forEach((b) => { b.disabled = false; }), WIN_GUARD_MS);
  dialog.returnValue = '';
  dialog.showModal();
  startFireworks($('.fuegos'));
}

$('#victoria').addEventListener('cancel', (event) => event.preventDefault());
$('#victoria').addEventListener('close', ({ target }) => {
  stopFireworks();
  // Anything other than "Revancha" goes back, so a finished game is never left stuck.
  update(target.returnValue === 'revancha' ? createGame(state) : undo(state));
});

/* Menu */

const menu = $('#menu');
const nameInputs = [$('#nombre-0'), $('#nombre-1')];
const lookInputs = [...document.querySelectorAll('.aspecto input')];
const targetInputs = [...document.querySelectorAll('input[name="meta"]')];

function fillMenu() {
  nameInputs.forEach((input, side) => { input.value = state.names[side]; });
  targetInputs.forEach((input) => { input.checked = Number(input.value) === state.target; });
  lookInputs.forEach((input) => { input.checked = input.value === looks[input.name].get(); });
}

function confirmRestart(question) {
  if (state.points.every((p) => p === 0)) return Promise.resolve(true);
  const dialog = $('#confirmar');
  $('#confirmar-texto').textContent = question;
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'si'), { once: true });
  });
}

$('#abrir-menu').addEventListener('click', () => { fillMenu(); menu.showModal(); });

nameInputs.forEach((input, side) => {
  input.addEventListener('input', () => update(rename(state, side, input.value)));
});

targetInputs.forEach((input) => {
  input.addEventListener('change', async () => {
    const target = Number(input.value);
    if (await confirmRestart(`¿Empezar una partida a ${target}?`)) update(createGame({ ...state, target }));
    fillMenu();
  });
});

lookInputs.forEach((input) => {
  input.addEventListener('change', () => {
    looks[input.name].set(input.value);
    drawPile($('#pila svg'));
    render(state);
  });
});

$('#nueva').addEventListener('click', async () => {
  if (!await confirmRestart('¿Empezar una partida nueva?')) return;
  update(createGame(state));
  menu.close();
});

/* Board */

const PIECE_NAMES = { fosforos: 'un fósforo', porotos: 'un poroto', fernet: 'un fernet', trazos: 'la lapicera' };

let noticeTimer;
function notice(text) {
  const el = $('#aviso');
  el.textContent = text;
  el.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.classList.remove('visible'), 2500);
}

enableDrag($('#mesa'), {
  ghost,
  onTap: (side) => update(addPoint(state, side)),
  onPileTap: () => notice(`Arrastrá ${PIECE_NAMES[piece()]} a un lado, o tocá el lado para sumar.`),
  onDrop(from, to) {
    if (from === 'pila') {
      if (to !== null) update(addPoint(state, to));
    } else if (to === null) update(removePoint(state, from));
    else if (to !== from) update(movePoint(state, from, to));
  },
});

document.querySelectorAll('.lado').forEach((el, side) => {
  el.addEventListener('keydown', (event) => {
    if (event.target !== el || event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    update(addPoint(state, side));
  });
});

$('#deshacer').addEventListener('click', () => update(undo(state)));

/* The pay-per-view ticket, on the board and in the win window */

loadVoice();
document.addEventListener('click', (event) => {
  if (event.target.closest('.entrada')) playVoice();
});

/* Keep the screen on. Browsers drop the lock when the app is hidden. */

let wakeLock = null;
async function keepAwake() {
  if (document.visibilityState !== 'visible' || (wakeLock && !wakeLock.released)) return;
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* not allowed now */ }
}
document.addEventListener('visibilitychange', keepAwake);
document.addEventListener('pointerup', keepAwake);

drawPile($('#pila svg'));
update(state);
keepAwake();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((error) => console.warn('Sin modo offline:', error));
}
