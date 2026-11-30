const WIDTH = 1280;
const HEIGHT = 720;
const GROUND = 620;
const GRAVITY = 0.8;

function point(x, y) {
  return { x, y, px: x, py: y };
}

function stick(a, b, len) {
  return { a, b, len: len || Math.hypot(a.x - b.x, a.y - b.y), on: true };
}

function simulate(points, sticks) {
  for (const p of points) {
    const vx = (p.x - p.px) * 0.99;
    const vy = (p.y - p.py) * 0.99;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + GRAVITY;
  }
  for (let i = 0; i < 6; i++) {
    for (const s of sticks) {
      if (!s.on) continue;
      const dx = s.b.x - s.a.x;
      const dy = s.b.y - s.a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const k = (d - s.len) / d / 2;
      s.a.x += dx * k;
      s.a.y += dy * k;
      s.b.x -= dx * k;
      s.b.y -= dy * k;
    }
    for (const p of points) {
      if (p.y > GROUND) {
        p.y = GROUND;
        p.py = GROUND;
        p.px += (p.x - p.px) * 0.3;
      }
      p.x = Math.max(40, Math.min(WIDTH - 40, p.x));
    }
  }
}
