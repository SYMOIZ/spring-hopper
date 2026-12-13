export const GRAVITY = -24;
export const CARS = [{ kind: 'compact', w: 1.6, h: 0.9 }, { kind: 'van', w: 2.2, h: 1.5 }, { kind: 'bus', w: 3.4, h: 1.7 }];
export const jumpFor = (charge) => 8 + Math.min(charge, 0.5) * 10;

export const LEVELS = Array.from({ length: 20 }, (_, i) => ({
  number: i + 1,
  goal: 4 + Math.floor(i / 2),
  speed: 6 + i * 0.25,
  types: i < 3 ? 1 : i < 8 ? 2 : 3,
}));

export function createRun(level, random = Math.random) {
  return { level, y: 0, vy: 0, jumps: 0, charge: null, lives: 3, safe: 0, cleared: 0, score: 0, result: null, cars: [{ x: 14, ...CARS[0], passed: false, id: 0 }], next: 1, random };
}

export function advance(run, level) {
  const next = createRun(level, run.random);
  return { ...next, y: run.y, vy: run.vy, jumps: run.jumps, next: run.next + 1, cars: [{ ...next.cars[0], id: run.next }] };
}

export function press(run) {
  if (run.result) return;
  if (run.y === 0) run.charge = 0;
  else if (run.jumps === 1) { run.vy = 9; run.jumps = 2; }
}

export function release(run) {
  if (run.charge === null || run.result) return false;
  run.vy = jumpFor(run.charge);
  run.charge = null;
  run.jumps = 1;
  return true;
}

export function step(run, dt) {
  const events = [];
  if (run.result) return events;
  if (run.charge !== null) run.charge += dt;
  run.safe = Math.max(0, run.safe - dt);
  if (run.y > 0 || run.vy > 0) {
    run.vy += GRAVITY * dt;
    run.y += run.vy * dt;
    if (run.y <= 0) Object.assign(run, { y: 0, vy: 0, jumps: 0 });
  }
  const { speed } = run.level;
  for (const car of run.cars) {
    car.x -= speed * dt;
    if (!car.passed && !run.safe && Math.abs(car.x) < car.w / 2 + 0.25 && run.y < car.h) {
      run.lives -= 1;
      run.safe = 1.2;
      car.passed = true;
      events.push('bad');
      if (run.lives === 0) {
        run.result = 'lost';
        events.push('lost');
        return events;
      }
    }
    if (!car.passed && car.x + car.w / 2 < -0.25) {
      car.passed = true;
      run.cleared += 1;
      run.score += 10;
      events.push('good');
    }
  }
  const last = run.cars.at(-1);
  if (last.x < 10) {
    const type = CARS[Math.floor(run.random() * run.level.types)];
    run.cars.push({ ...type, x: last.x + speed * 1.5 + run.random() * 5, passed: false, id: run.next++ });
  }
  if (run.cars[0].x < -14) run.cars.shift();
  if (run.cleared >= run.level.goal) {
    run.result = 'won';
    events.push('won');
  }
  return events;
}

export const starsFor = (run) => (run.result === 'won' ? run.lives : 0);
