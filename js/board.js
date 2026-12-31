import { label, winner, MALAS } from './score.js';
import { beans, piece } from './theme.js';
import { burntMatch, ignite, paintFires } from './burn.js';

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

// Beans sit like the five on a die: corners first, the middle one completes the group.
const BEAN_PLACES = [[25, 25], [75, 25], [75, 75], [25, 75], [50, 50]];
const TURNS = [-14, 17, -8, 11, 4, 20, -17, 6, -4, 13, -21, 9, 15, -11, 2];

// Glasses stand in two rows, three and two.
const GLASS_PLACES = [[17, 25], [50, 25], [83, 25], [33.5, 76], [66.5, 76]];

const use = (id, place, cls = '') => `<use href="#${id}" transform="${place}" class="${cls}"/>`;
const stroke = (path, cls = '') => `<path d="${path}" pathLength="1" class="trazo ${cls}"/>`;
const bean = (side, x, y, turn, scale, cls) =>
  use(`poroto-${beans[side].get()}`, `translate(${x} ${y}) rotate(${turn}) scale(${scale})`, cls);

const glass = (x, y, scale, cls) => use('viajero', `translate(${x} ${y}) scale(${scale})`, cls);

// One counter: number i (0 to 4) of a group.
const DRAW = {
  fosforos: (i, cls) => use('fosforo', PLACES[i], cls),
  trazos: (i, cls) => stroke(STROKES[i], cls),
  fernet: (i, cls) => glass(...GLASS_PLACES[i], 1.08, cls),
  porotos: (i, cls, index, side) =>
    bean(side, ...BEAN_PLACES[i], TURNS[(i * 4 + index + side * 7) % TURNS.length], 1.36, cls),
};

function group(count, isNewest, index, side) {
  const kind = piece();
  const isBurnt = kind === 'fosforos' && count === 5;
  const pieces = Array.from({ length: count }, (_, i) => {
    const cls = isNewest && i === count - 1 ? 'ultimo' : '';
    return isBurnt ? burntMatch(PLACES[i], cls) : DRAW[kind](i, cls, index, side);
  });
  const tilt = kind === 'trazos' ? ` transform="rotate(${TILTS[index % TILTS.length]} 50 50)"` : '';
  const fire = isBurnt ? '<g class="llamas"></g>' : '';
  return `<svg class="grupo" data-grupo="${side}-${index}" viewBox="0 0 100 100" aria-hidden="true"><g${tilt}>${pieces.join('')}</g>${fire}</svg>`;
}

function block(points, isLast, side, first = 0) {
  let html = '';
  for (let left = points; left > 0; left -= 5) html += group(Math.min(left, 5), isLast && left <= 5, first + (points - left) / 5, side);
  return `<div class="tanda">${html}</div>`;
}

// The pay-per-view ticket hangs between both sides: on the Buenas line, or halfway down a game to 15.
// Only the first side draws it.
const ticket = (side) =>
  side === 0 ? '<button type="button" class="entrada" aria-label="Pay-per-view"><svg aria-hidden="true"><use href="#entrada"/></svg></button>' : '';

export function tally(points, target, side) {
  if (target !== 30) return block(points, true, side) + ticket(side);
  const malas = Math.min(points, MALAS);
  return `${block(malas, points <= MALAS, side)}<div class="raya"><span>Buenas</span>${ticket(side)}</div>${block(points - malas, true, side, 3)}`;
}

// What follows the finger. A bean takes the color of the side it is over.
export function ghost(from, over) {
  const fromPile = from === 'pila';
  switch (piece()) {
    case 'trazos':
      return fromPile
        ? '<svg class="pluma" viewBox="0 0 120 120"><use href="#lapicera" transform="translate(4 116) rotate(42)"/></svg>'
        : `<svg class="tachado" viewBox="0 0 100 100">${stroke(STROKES[4])}</svg>`;
    case 'porotos':
      return `<svg class="poroto" viewBox="-18 -14 36 28">${bean(over ?? (fromPile ? 0 : from), 0, 0, -10, 1)}</svg>`;
    case 'fernet':
      return '<svg class="vaso" viewBox="-18 -24 36 48"><use href="#viajero"/></svg>';
    default:
      return '<svg viewBox="-10 -46 20 92"><use href="#fosforo"/></svg>';
  }
}

const HEAP = [
  [42, 27, 40], [60, 24, -10], [78, 27, 30], [51, 15, -25], [69, 15, 12],
  [33, 37, 10], [51, 38, -30], [69, 37, 20], [87, 37, -15],
];

const TRAY = [[33, 28], [60, 25], [87, 28], [20, 45], [47, 46], [74, 46], [101, 45]];

const PILE = {
  trazos: () => '<use href="#lapicera" transform="translate(16 74) rotate(56) scale(.72)"/>',
  porotos: () => HEAP.map(([x, y, turn], i) => bean(i % 2, x, y, turn, 0.86)).join('') + '<use href="#cuenco"/>',
  fernet: () => '<use href="#bandeja"/>' + TRAY.map(([x, y]) => glass(x, y, 0.85)).join(''),
  fosforos: () => [-52, -40, -27, -14, 0, 13, 26, 39, 51]
    .map((x, i) => use('fosforo', `translate(${60 + x * 0.82} ${56 + (i % 3) * 5}) rotate(${x * 0.2})`))
    .join(''),
};

export function drawPile(svg) {
  svg.innerHTML = PILE[piece()]();
}

// Drops the newest point into place, or draws it if it is a stroke. This sets SVG attributes
// frame by frame because a CSS animation here makes iPhones draw the whole group out of place.
const LANDING_MS = 220;

function land(newest) {
  if (!newest || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const isStroke = newest.classList.contains('trazo');
  const place = newest.getAttribute('transform');
  let start;
  const step = (now) => {
    start ??= now;
    const left = Math.max(0, 1 - (now - start) / LANDING_MS) ** 2;
    if (isStroke) newest.setAttribute('stroke-dashoffset', left);
    else newest.setAttribute('transform', left ? `translate(0 ${-16 * left}) ${place}` : place);
    if (left && newest.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

let drawn = null;

export function render(state) {
  document.querySelector('.meta').textContent = state.target;
  document.body.dataset.meta = state.target;
  document.querySelectorAll('.lado').forEach((el, side) => {
    const points = state.points[side];
    const score = label(points, state.target);
    el.querySelector('.nombre').textContent = state.names[side];
    el.querySelector('.puntaje').textContent = score;
    el.querySelector('.cuenta').innerHTML = tally(points, state.target, side);
    if (drawn && points > drawn[side]) {
      land(el.querySelector('.ultimo'));
      if (piece() === 'fosforos' && points % 5 === 0) ignite(`${side}-${points / 5 - 1}`);
    }
    el.setAttribute('aria-label', `${state.names[side]}, ${score}. Sumar un punto`);
  });
  drawn = state.points;
  paintFires(); // at once, so a fire never flashes its last frame
  document.querySelector('#deshacer').disabled = state.history.length === 0;
  return winner(state);
}
