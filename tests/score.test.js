import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame, addPoint, removePoint, movePoint, undo, winner, label, rename, restore, winMessage,
} from '../js/score.js';

const withPoints = (a, b, target = 30) => ({ ...createGame({ target }), points: [a, b] });

test('a new game starts at zero with Spanish names and 30 points', () => {
  const g = createGame();
  assert.deepEqual(g.points, [0, 0]);
  assert.deepEqual(g.names, ['Nosotros', 'Ellos']);
  assert.equal(g.target, 30);
});

test('adding affects one side only and leaves the previous state alone', () => {
  const g = createGame();
  assert.deepEqual(addPoint(g, 1).points, [0, 1]);
  assert.deepEqual(g.points, [0, 0]);
});

test('points never go below zero', () => {
  const g = createGame();
  assert.equal(removePoint(g, 0), g);
  assert.equal(movePoint(g, 0, 1), g);
});

test('a finished game takes no more points on either side', () => {
  const g = withPoints(30, 12);
  assert.equal(winner(g), 0);
  assert.equal(addPoint(g, 0), g);
  assert.equal(addPoint(g, 1), g);
});

test('moving takes a point from one side and gives it to the other', () => {
  assert.deepEqual(movePoint(withPoints(3, 4), 0, 1).points, [2, 5]);
});

test('undo reverts add, remove, move and the winning point', () => {
  const g = withPoints(29, 4);
  for (const next of [addPoint(g, 0), removePoint(g, 1), movePoint(g, 1, 0)]) {
    assert.deepEqual(undo(next).points, [29, 4]);
  }
  assert.equal(winner(undo(addPoint(g, 0))), null);
  assert.equal(undo(g), g);
});

test('labels split malas and buenas at 15 only in a game to 30', () => {
  assert.equal(label(0, 30), '0 malas');
  assert.equal(label(1, 30), '1 mala');
  assert.equal(label(15, 30), '15 malas');
  assert.equal(label(16, 30), '1 buena');
  assert.equal(label(30, 30), '15 buenas');
  assert.equal(label(1, 15), '1 punto');
  assert.equal(label(8, 15), '8 puntos');
});

test('blank names fall back to the default and long ones are cut', () => {
  assert.equal(rename(createGame(), 0, '   ').names[0], 'Nosotros');
  assert.equal(rename(createGame(), 1, 'Los del fondo de la cuadra').names[1].length, 12);
});

test('restore round-trips a saved game including undo', () => {
  const g = addPoint(addPoint(createGame({ target: 15 }), 0), 1);
  assert.deepEqual(restore(JSON.stringify(g)), g);
});

test('restore starts clean from missing or corrupt data', () => {
  const bad = [null, '', '{oops', 'null', '[]', '{"target":30,"points":[99,-1]}',
    '{"target":7,"points":[1,1]}', '{"target":30,"points":["2",1]}'];
  for (const raw of bad) assert.deepEqual(restore(raw), createGame());
});

test('restore drops invalid history but keeps the score', () => {
  const g = restore('{"target":30,"names":["A","B"],"points":[2,1],"history":[[1,1],"x",[90,0]]}');
  assert.deepEqual(g.points, [2, 1]);
  assert.deepEqual(g.history, [[1, 1]]);
});

test('the win message agrees with the default names', () => {
  assert.equal(winMessage(createGame(), 0), '¡Ganamos!');
  assert.equal(winMessage(createGame(), 1), '¡Ganaron ellos!');
  assert.equal(winMessage(rename(createGame(), 1, 'Los Pibes'), 1), '¡Ganó Los Pibes!');
});
