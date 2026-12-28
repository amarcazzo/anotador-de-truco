import { label, winner, MALAS } from './score.js';

// Where each match of a group of five sits, in a 100x100 box: a square, then the diagonal.
const PLACES = [
  'translate(8 50) rotate(1)',
  'translate(50 8) rotate(89)',
  'translate(92 50) rotate(181)',
  'translate(50 92) rotate(-91)',
  'translate(50 50) rotate(45)',
];

const match = (place, cls = '') => `<use href="#fosforo" transform="${place}" class="${cls}"/>`;

function group(count, isNewest) {
  const matches = PLACES.slice(0, count)
    .map((place, i) => match(place, isNewest && i === count - 1 ? 'ultimo' : ''));
  return `<svg class="grupo" viewBox="0 0 100 100" aria-hidden="true">${matches.join('')}</svg>`;
}

function block(points, isLast) {
  let html = '';
  for (let left = points; left > 0; left -= 5) html += group(Math.min(left, 5), isLast && left <= 5);
  return `<div class="tanda">${html}</div>`;
}

export function tally(points, target) {
  if (target !== 30) return block(points, true);
  const malas = Math.min(points, MALAS);
  return `${block(malas, points <= MALAS)}<div class="raya"><span>Buenas</span></div>${block(points - malas, true)}`;
}

export function drawPile(svg) {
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
