import { LEVELS, createRun, advance, press, release, step, starsFor } from '../logic/hopper.js';

export default {
  id: 'hopper', name: 'Spring Hopper', icon: '🦘', levels: LEVELS,
  about: 'Hold to load the spring, let go to leap the traffic',
  describe: (l) => `${l.goal} vehicles`,
  mount(s) {
    const { THREE, paint, mesh } = s;
    const scene = s.scene();
    const camera = s.camera(48);
    const box = (...a) => s.box(...a);
    box(80, 0.3, 30, paint.sand, scene, 0, -0.45, 4);
    box(80, 0.4, 8, paint.road, scene, 0, -0.25, 0);
    box(80, 0.3, 3, paint.stone, scene, 0, -0.2, -5.5);
    const dashes = Array.from({ length: 16 }, (_, i) => box(1.6, 0.02, 0.15, paint.white, scene, -32 + i * 4, -0.03, 1.8));
    const towers = Array.from({ length: 18 }, (_, i) => {
      const h = 3 + ((i * 7) % 6);
      return box(2.8, h, 2, [paint.weedA, paint.weedB, paint.fin][i % 3], scene, -30 + i * 3.6, h / 2, -9);
    });
    const rider = new THREE.Group();
    box(0.12, 1, 0.12, paint.dark, rider, 0, 0.55, 0);
    box(0.6, 0.1, 0.2, paint.dark, rider, 0, 0.3, 0);
    box(0.5, 0.65, 0.35, paint.fish, rider, 0, 1.3, 0);
    mesh(new THREE.SphereGeometry(0.25, 12, 10), '#f1c7a5', rider, 0, 1.85, 0);
    mesh(new THREE.SphereGeometry(0.27, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), paint.fin, rider, 0, 1.92, 0);
    scene.add(rider);
    const views = new Map();
    const coats = [paint.jelly, paint.fin, paint.weedB, paint.ring];
    let run;

    const car = (c) => {
      const g = new THREE.Group();
      box(c.w, c.h * 0.55, 1.8, coats[c.id % coats.length], g, 0, c.h * 0.42, 0);
      box(c.w * (c.kind === 'compact' ? 0.55 : 0.92), c.h * 0.33, 1.6, paint.white, g, 0, c.h * 0.84, 0);
      for (const x of [-c.w * 0.32, c.w * 0.32]) for (const z of [-0.9, 0.9]) mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.2, 12), paint.dark, g, x, 0.22, z).rotation.x = Math.PI / 2;
      scene.add(g);
      return g;
    };
    const clear = () => { for (const view of views.values()) scene.remove(view); views.clear(); };
    const start = (level) => { clear(); run = createRun(level); };
    const down = () => press(run);
    const up = () => release(run);

    return {
      scene,
      camera,
      resize(aspect) {
        const x = aspect < 1 ? 3.2 : 3;
        camera.position.set(x, 4, 14 * Math.max(1, 1.25 / aspect));
        camera.lookAt(x, 2, 0);
      },
      preview() { start(LEVELS[0]); },
      start,
      advance(level) { clear(); run = advance(run, level); },
      update(dt) {
        const events = [];
        const move = run.level.speed * dt;
        for (const d of dashes) { d.position.x -= move; if (d.position.x < -32) d.position.x += 64; }
        for (const t of towers) { t.position.x -= move * 0.25; if (t.position.x < -32) t.position.x += 64.8; }
        for (let i = 0; i < 4 && !run.result; i++) events.push(...step(run, dt / 4));
        return events;
      },
      key(code) { if (code === 'Space' || code === 'ArrowUp') down(); },
      keyUp(code) { if (code === 'Space' || code === 'ArrowUp') up(); },
      pointer(type) { if (type === 'down') down(); else if (type !== 'move') up(); },
      draw() {
        rider.position.y = run.y;
        rider.scale.y = run.charge === null ? 1 : 1 - Math.min(run.charge, 0.5) * 0.7;
        rider.rotation.z = run.jumps === 2 ? -0.25 : 0;
        rider.visible = !run.safe || Math.floor(run.safe * 10) % 2 === 0;
        const live = new Set(run.cars.map((c) => c.id));
        for (const [id, view] of views) if (!live.has(id)) { scene.remove(view); views.delete(id); }
        for (const c of run.cars) {
          if (!views.has(c.id)) views.set(c.id, car(c));
          views.get(c.id).position.x = c.x;
        }
      },
      hud: () => ({ goal: `🚗 ${run.cleared}/${run.level.goal}`, extra: '♥'.repeat(run.lives) || '—', progress: run.cleared / run.level.goal, hint: run.level.number === 1 && run.cleared === 0 ? 'Hold, then release to jump' : '' }),
      stars: () => starsFor(run),
      score: () => run.score,
      info: () => {
        const next = run.cars.find((c) => c.x + c.w / 2 > 0);
        return { grounded: run.y === 0 && run.charge === null, gap: next ? next.x - next.w / 2 : null, speed: run.level.speed };
      },
    };
  },
};
