import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, press, release, step, CARS } from '../src/logic.js';

function simulate(run, seconds) {
  const events = [];
  for (let i = 0; i < seconds * 240; i++) events.push(...step(run, 1 / 240));
  return events;
}

test('standing still crashes into the first car', () => {
  const run = createRun();
  assert.ok(simulate(run, 4).includes('crash'));
});

test('a well timed jump clears a car', () => {
  const run = createRun(() => 0);
  run.cars[0].x = 3.2;
  press(run);
  step(run, 0.12);
  release(run);
  assert.ok(simulate(run, 1.2).includes('clear'));
  assert.equal(run.score, 10);
});

test('only one extra jump is allowed in the air', () => {
  const run = createRun();
  press(run);
  release(run);
  step(run, 0.1);
  press(run);
  assert.equal(run.jumps, 2);
  run.vy = 0;
  press(run);
  assert.equal(run.vy, 0);
});

test('every vehicle can be jumped', () => {
  for (const type of CARS) assert.ok((13 * 13) / (2 * 24) > type.h);
});
