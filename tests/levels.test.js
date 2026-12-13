// Every one of the 20 levels of every game must be winnable and harder than the first.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as hopper from '../src/logic/hopper.js';

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const each = (levels, play) => {
  assert.equal(levels.length, 20);
  for (const level of levels) assert.equal(play(level), 'won', `level ${level.number} could not be won`);
};

test('hopper: timed hops win every level', () => {
  each(hopper.LEVELS, (level) => {
    const run = hopper.createRun(level, seeded(level.number + 11));
    let held = 0;
    for (let i = 0; i < 240 * 300 && !run.result; i++) {
      const car = run.cars.find((c) => c.x + c.w / 2 > 0);
      if (car && run.y === 0 && run.charge === null && car.x - car.w / 2 - 0.25 < level.speed * 0.56 && car.x - car.w / 2 > 0) hopper.press(run);
      if (run.charge !== null && (held += 1) > 84) { hopper.release(run); held = 0; }
      hopper.step(run, 1 / 240);
    }
    return run.result;
  });
});
