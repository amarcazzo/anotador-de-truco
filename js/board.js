import { label, winner, MALAS } from './score.js';
import { isPaper } from './theme.js';

// Where each match of a group of five sits, in a 100x100 box: a square, then the diagonal.
const PLACES = [
  'translate(8 50) rotate(1)',
  'translate(50 8) rotate(89)',
  'translate(92 50) rotate(181)',
  'translate(50 92) rotate(-91)',
  'translate(50 50) rotate(45)',
];

// The same group drawn by hand, for the paper table.
const STROKES = [
  'M9 9C6 34 12 61 8 92',
  'M5 10C31 13 62 5 95 9',
  'M91 5C95 32 87 64 92 95',
  'M96 90C66 95 35 86 5 92',
  'M11 90C34 64 61 43 91 10',
];
const TILTS = [-1.5, 1, 2, -2.5, 0.5, -1];

const match = (place, cls = '') => `<use href="#fosforo" transform="${place}" class="${cls}"/>`;
const stroke = (path, cls = '') => `<path d="${path}" pathLength="1" class="trazo ${cls}"/>`;

function group(count, isNewest, index) {
  const paper = isPaper();
  const pieces = (paper ? STROKES : PLACES).slice(0, count)
    .map((place, i) => (paper ? stroke : match)(place, isNewest && i === count - 1 ? 'ultimo' : ''));
  const tilt = paper ? ` transform="rotate(${TILTS[index % TILTS.length]} 50 50)"` : '';
  return `<svg class="grupo" viewBox="0 0 100 100" aria-hidden="true"><g${tilt}>${pieces.join('')}</g></svg>`;
}

function block(points, isLast) {
  let html = '';
  for (let left = points; left > 0; left -= 5) html += group(Math.min(left, 5), isLast && left <= 5, (points - left) / 5);
  return `<div class="tanda">${html}</div>`;
}

export function tally(points, target) {
  if (target !== 30) return block(points, true);
  const malas = Math.min(points, MALAS);
  return `${block(malas, points <= MALAS)}<div class="raya"><span>Buenas</span></div>${block(points - malas, true)}`;
}

// What follows the finger: the pen when writing, otherwise the match or stroke being moved.
export function ghost(from) {
  if (!isPaper()) return '<svg viewBox="-10 -46 20 92"><use href="#fosforo"/></svg>';
  if (from === 'pila') return '<svg class="pluma" viewBox="0 0 120 120"><use href="#lapicera" transform="translate(4 116) rotate(42)"/></svg>';
  return `<svg class="tachado" viewBox="0 0 100 100">${stroke(STROKES[4])}</svg>`;
}

export function drawPile(svg) {
  if (isPaper()) {
    svg.innerHTML = '<use href="#lapicera" transform="translate(16 74) rotate(56) scale(.72)"/>';
    return;
  }
  const fan = [-52, -40, -27, -14, 0, 13, 26, 39, 51];
  svg.innerHTML = fan
    .map((x, i) => match(`translate(${60 + x * 0.82} ${56 + (i % 3) * 5}) rotate(${x * 0.2})`))
    .join('');
}

let drawn = [0, 0];

export function render(state) {
  document.querySelector('.meta').textContent = state.target;
  document.body.dataset.meta = state.target;
  document.querySelectorAll('.lado').forEach((el, side) => {
    const points = state.points[side];
    const score = label(points, state.target);
    el.querySelector('.nombre').textContent = state.names[side];
    el.querySelector('.puntaje').textContent = score;
    el.querySelector('.cuenta').innerHTML = tally(points, state.target);
    el.classList.toggle('sumo', points > drawn[side]);
    el.setAttribute('aria-label', `${state.names[side]}, ${score}. Sumar un punto`);
  });
  drawn = state.points;
  document.querySelector('#deshacer').disabled = state.history.length === 0;
  return winner(state);
}
