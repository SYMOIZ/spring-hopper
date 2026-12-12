export const GRAVITY = -24;
export const CARS = [
  { kind: 'compact', w: 1.6, h: 0.9 }, { kind: 'van', w: 2.2, h: 1.5 }, { kind: 'bus', w: 3.4, h: 1.7 },
];
export const speedFor = (cleared) => Math.min(6 + cleared * 0.15, 10);
export const jumpFor = (charge) => 8 + Math.min(charge, 0.5) * 10;

export function createRun(random = Math.random) {
  return { y: 0, vy: 0, jumps: 0, charge: null, score: 0, cleared: 0, combo: 0, alive: true, cars: [{ x: 14, ...CARS[0], passed: false, id: 0 }], next: 1, random };
}

export function press(run) {
  if (!run.alive) return;
  if (run.y === 0) run.charge = 0;
  else if (run.jumps === 1) { run.vy = 9; run.jumps = 2; }
}

export function release(run) {
  if (run.charge === null || !run.alive) return false;
  run.vy = jumpFor(run.charge);
  run.charge = null;
  run.jumps = 1;
  return true;
}

export function step(run, dt) {
  const events = [];
  if (!run.alive) return events;
  if (run.charge !== null) run.charge += dt;
  if (run.y > 0 || run.vy > 0) {
    run.vy += GRAVITY * dt;
    run.y += run.vy * dt;
    if (run.y <= 0) {
      run.y = 0;
      run.vy = 0;
      run.jumps = 0;
      events.push('land');
    }
  }
  const speed = speedFor(run.cleared);
  for (const car of run.cars) {
    car.x -= speed * dt;
    if (Math.abs(car.x) < car.w / 2 + 0.25 && run.y < car.h) {
      run.alive = false;
      events.push('crash');
      return events;
    }
    if (!car.passed && car.x + car.w / 2 < -0.25) {
      car.passed = true;
      run.cleared += 1;
      run.combo += 1;
      run.score += 10 * Math.min(run.combo, 5);
      events.push('clear');
    }
  }
  const last = run.cars.at(-1);
  if (last.x < 10) {
    const type = CARS[Math.floor(run.random() * Math.min(CARS.length, 1 + run.cleared / 4))];
    run.cars.push({ ...type, x: last.x + 8 + run.random() * 5, passed: false, id: run.next++ });
  }
  if (run.cars[0].x < -14) run.cars.shift();
  return events;
}
