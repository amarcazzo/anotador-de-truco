// Every scoring rule lives here. Functions are pure: they return a new state,
// or the same object when nothing changes.

export const TARGETS = [15, 30];
export const DEFAULT_NAMES = ['Nosotros', 'Ellos'];
export const MALAS = 15;
export const MAX_NAME = 12;
const MAX_HISTORY = 100;

const cleanName = (name, side) =>
  (typeof name === 'string' ? name.trim().slice(0, MAX_NAME).trim() : '') || DEFAULT_NAMES[side];

export function createGame({ target = 30, names = DEFAULT_NAMES } = {}) {
  return { target, names: [...names], points: [0, 0], history: [] };
}

export function winner({ points, target }) {
  const side = points.findIndex((p) => p >= target);
  return side === -1 ? null : side;
}

function withPoints(state, points) {
  const history = [...state.history, state.points].slice(-MAX_HISTORY);
  return { ...state, points, history };
}

const change = (points, side, by) => points.map((p, i) => (i === side ? p + by : p));

export function addPoint(state, side) {
  if (winner(state) !== null) return state;
  return withPoints(state, change(state.points, side, 1));
}

export function removePoint(state, side) {
  if (state.points[side] === 0) return state;
  return withPoints(state, change(state.points, side, -1));
}

export function movePoint(state, from, to) {
  if (from === to || state.points[from] === 0 || winner(state) !== null) return state;
  return withPoints(state, change(change(state.points, from, -1), to, 1));
}

export function undo(state) {
  if (state.history.length === 0) return state;
  return { ...state, points: state.history.at(-1), history: state.history.slice(0, -1) };
}

export function rename(state, side, name) {
  return { ...state, names: state.names.map((n, i) => (i === side ? cleanName(name, side) : n)) };
}

export function label(points, target) {
  const say = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  if (target !== 30) return say(points, 'punto', 'puntos');
  return points > MALAS
    ? say(points - MALAS, 'buena', 'buenas')
    : say(points, 'mala', 'malas');
}

export function winMessage({ names }, side) {
  if (names[side] !== DEFAULT_NAMES[side]) return `¡Ganó ${names[side]}!`;
  return side === 0 ? '¡Ganamos!' : '¡Ganaron ellos!';
}

export function restore(raw) {
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return createGame();
  }
  if (!saved || !TARGETS.includes(saved.target)) return createGame();

  const valid = (pair) =>
    Array.isArray(pair) && pair.length === 2
    && pair.every((p) => Number.isInteger(p) && p >= 0 && p <= saved.target)
    && !pair.every((p) => p === saved.target);
  if (!valid(saved.points)) return createGame();

  return {
    target: saved.target,
    names: DEFAULT_NAMES.map((_, side) => cleanName(saved.names?.[side], side)),
    points: saved.points,
    history: Array.isArray(saved.history) ? saved.history.filter(valid).slice(-MAX_HISTORY) : [],
  };
}
