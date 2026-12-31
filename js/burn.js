// A closed group of five matches catches fire and stays burnt.
// Fires are kept by group, not by element: scoring redraws the board, and the flames must go on.
// Everything is drawn with SVG attributes, frame by frame, for the same reason as in board.js.

const WAIT_MS = 260; // the fifth match lands first
const CATCH_MS = [330, 110, 220, 440, 0]; // when each match lights: the diagonal passes it around
const BURN_MS = 1100;
const FADE_MS = 350;
const TOTAL_MS = WAIT_MS + Math.max(...CATCH_MS) + BURN_MS + FADE_MS;
const TOP = -36; // where the stick starts, under the head
const CHARRED = 56; // of its 78 units; the end stays wood

const fires = new Map(); // "side-group" -> when it was lit
let frame = 0;

const clamp = (n) => Math.min(Math.max(n, 0), 1);

export const burntMatch = (place, cls) => `<g transform="${place}" data-place="${place}" class="quemado ${cls}"><use href="#fosforo"/>
  <rect class="carbon" x="-3" y="${TOP}" width="6" height="${CHARRED}" rx=".8" fill="url(#carbon)" stroke="#8b7b71" stroke-width=".6"/>
  <rect class="brasa" x="-3" y="${TOP + CHARRED - 2}" width="6" height="4" fill="#8a3d12"/>
  <path class="cabeza" d="M-.500-41.500c3-.500 4.500 2.500 4 6.500-.3 3.500-1.500 6-4 6s-4.200-2.500-4-6c.2-3.500 1.500-6.200 4-6.500z" fill="#17110f" stroke="#75675f" stroke-width=".8"/></g>`;

// Flames always point up, wherever the match lies.
function flame(x, y, size, time, seed) {
  if (size <= 0.02) return '';
  const sway = Math.sin(time / 70 + seed * 2.1) * 3.5;
  const tall = size * (1 + 0.16 * Math.sin(time / 43 + seed * 1.7));
  const shape = (w, h, color) =>
    `<path d="M0 4C${-w} 4 ${-w} ${-h * 0.35} ${sway * 0.4} ${-h * 0.6}Q${sway * 0.5} ${-h * 0.8} ${sway} ${-h}Q${w * 0.5} ${-h * 0.6} ${w * 0.85} ${-h * 0.3}C${w * 1.1} 1 ${w * 0.6} 4 0 4Z" fill="${color}"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(2)} ${tall.toFixed(2)})">${
    shape(9, 30, '#f0641e')}${shape(6, 21, '#ffb02e')}${shape(3, 12, '#fff3c4')}</g>`;
}

function paint(svg, elapsed) {
  let flames = '';
  svg.querySelectorAll('.quemado').forEach((match, i) => {
    const age = elapsed - WAIT_MS - CATCH_MS[i];
    const burnt = clamp(age / BURN_MS);
    const [, x, y, turn] = match.getAttribute('data-place').match(/translate\((\S+) (\S+)\) rotate\((\S+)\)/).map(Number);
    const front = TOP + burnt * CHARRED;
    match.querySelector('.carbon').setAttribute('height', burnt * CHARRED);
    match.querySelector('.cabeza').setAttribute('opacity', clamp(burnt * 5));
    const ember = match.querySelector('.brasa');
    ember.setAttribute('y', front - 2);
    ember.setAttribute('opacity', age > 0 ? 1 : 0);
    ember.setAttribute('fill', burnt < 1 ? '#ff8a1f' : '#8a3d12');
    if (age <= 0) return;
    const size = clamp(age / 120) * (1 - clamp((age - BURN_MS) / FADE_MS));
    const angle = (turn * Math.PI) / 180;
    // The head flares first; then one flame follows the front and smaller ones trail it.
    for (const [behind, scale] of [[34, 0.45], [17, 0.65], [0, 0.85]]) {
      const at = Math.max(front - behind, TOP - 2);
      const flare = burnt < 0.25 ? 1.25 : 1;
      flames += flame(x - Math.sin(angle) * at, y + Math.cos(angle) * at, size * scale * flare, elapsed, i * 3 + behind);
    }
  });
  svg.querySelector('.llamas').innerHTML = flames;
}

// Draws every fire as it is right now, and keeps going while any is lit.
export function paintFires() {
  cancelAnimationFrame(frame);
  const now = performance.now();
  for (const [key, lit] of fires) {
    const elapsed = now - lit;
    const svg = document.querySelector(`[data-grupo="${key}"]`);
    if (svg) paint(svg, Math.min(elapsed, TOTAL_MS));
    if (!svg || elapsed >= TOTAL_MS) fires.delete(key);
  }
  if (fires.size) frame = requestAnimationFrame(paintFires);
}

export function ignite(key) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  fires.set(key, performance.now());
}
