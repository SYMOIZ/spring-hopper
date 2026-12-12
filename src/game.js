import { createRun, press, release, step, speedFor } from './logic.js';

const PAINT = ['#ff4f6d', '#2ec4b6', '#ffbf00', '#7b5cff', '#ff8c42'];

export function createGame(ctx) {
  const { THREE, scene, camera, box, mesh } = ctx;
  box(80, 0.3, 30, '#b9a98f', scene, 0, -0.45, 4);
  box(80, 0.4, 8, '#565065', scene, 0, -0.25, 0);
  box(80, 0.3, 3, '#c9c2b4', scene, 0, -0.2, -5.5);
  const dashes = Array.from({ length: 16 }, (_, i) => box(1.6, 0.02, 0.15, '#fff3c4', scene, -32 + i * 4, -0.03, 1.8));
  const towers = [];
  for (let i = 0; i < 18; i++) {
    const h = 3 + ((i * 7) % 6);
    towers.push(box(2.8, h, 2, ['#8e6c88', '#e29578', '#6d8ea0'][i % 3], scene, -30 + i * 3.6, h / 2, -9));
  }
  const rider = new THREE.Group();
  const stick = box(0.12, 1, 0.12, '#2b1b3d', rider, 0, 0.55, 0);
  box(0.6, 0.1, 0.2, '#2b1b3d', rider, 0, 0.3, 0);
  box(0.5, 0.65, 0.35, '#2ec4b6', rider, 0, 1.3, 0);
  mesh(new THREE.SphereGeometry(0.25, 12, 10), '#f1c7a5', rider, 0, 1.85, 0);
  mesh(new THREE.SphereGeometry(0.27, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#ff4f6d', rider, 0, 1.92, 0);
  scene.add(rider);
  const views = new Map();
  let run = createRun();

  function car(c) {
    const g = new THREE.Group();
    const paint = PAINT[c.id % PAINT.length];
    box(c.w, c.h * 0.55, 1.8, paint, g, 0, c.h * 0.42, 0);
    box(c.w * (c.kind === 'compact' ? 0.55 : 0.92), c.h * 0.33, 1.6, '#cfe9f5', g, 0, c.h * 0.84, 0);
    for (const x of [-c.w * 0.32, c.w * 0.32]) for (const z of [-0.9, 0.9]) {
      mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.2, 12), '#1f1b24', g, x, 0.22, z).rotation.x = Math.PI / 2;
    }
    scene.add(g);
    return g;
  }
  function draw() {
    const squash = run.charge === null ? 1 : 1 - Math.min(run.charge, 0.5) * 0.7;
    rider.position.y = run.y;
    rider.scale.y = squash;
    stick.rotation.z = 0;
    rider.rotation.z = run.jumps === 2 ? -0.25 : 0;
    const live = new Set(run.cars.map((c) => c.id));
    for (const [id, view] of views) if (!live.has(id)) { scene.remove(view); views.delete(id); }
    for (const c of run.cars) {
      if (!views.has(c.id)) views.set(c.id, car(c));
      views.get(c.id).position.x = c.x;
    }
    ctx.score(run.score);
    ctx.status(`Cleared ${run.cleared} · combo ${run.combo}`);
  }
  const down = () => press(run);
  const up = () => { if (release(run)) ctx.tone(300, 0.15, 'sine'); };

  return {
    reset() {
      for (const view of views.values()) scene.remove(view);
      views.clear();
      run = createRun();
      draw();
    },
    resize(aspect) {
      const d = Math.max(1, 1.25 / aspect);
      const x = aspect < 1 ? 3.2 : 3;
      camera.position.set(x, 4, 14 * d);
      camera.lookAt(x, 2, 0);
    },
    key(code) { if (code === 'Space' || code === 'ArrowUp') down(); },
    keyUp(code) { if (code === 'Space' || code === 'ArrowUp') up(); },
    pointer(type) { if (type === 'down') down(); else if (type !== 'move') up(); },
    update(dt) {
      const move = speedFor(run.cleared) * dt;
      for (const d of dashes) { d.position.x -= move; if (d.position.x < -32) d.position.x += 64; }
      for (const t of towers) { t.position.x -= move * 0.25; if (t.position.x < -32) t.position.x += 64.8; }
      for (let i = 0; i < 4; i++) {
        for (const event of step(run, dt / 4)) {
          if (event === 'clear') ctx.tone(700 + Math.min(run.combo, 5) * 80);
          if (event === 'crash') { ctx.tone(100, 0.5, 'sawtooth'); draw(); ctx.over('Fender bender', `You cleared ${run.cleared} vehicles.`); return; }
        }
      }
      draw();
    },
    info() {
      const next = run.cars.find((c) => c.x + c.w / 2 > 0);
      return { grounded: run.y === 0 && run.charge === null, gap: next ? next.x - next.w / 2 : null, speed: speedFor(run.cleared) };
    },
  };
}
