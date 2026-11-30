const WALK = 1.5;
const particles = [];
const OUTLINE = "#2b2f36";

function burst(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 1 + Math.random() * 3;
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 24 + Math.random() * 12, size: 3 + Math.random() * 4, color });
  }
}

function makeDummy(x, face, o) {
  const s = o.scale;
  const hy = GROUND - 80 * s;
  const P = {
    hip: point(x, hy),
    neck: point(x, hy - 55 * s),
    head: point(x, hy - 83 * s),
    elbowA: point(x + face * 14 * s, hy - 32 * s),
    handA: point(x + face * 34 * s, hy - 46 * s),
    elbowB: point(x - face * 6 * s, hy - 30 * s),
    handB: point(x - face * 10 * s, hy - 6 * s),
    kneeA: point(x + face * 9 * s, hy + 40 * s),
    footA: point(x + 8 * s, GROUND),
    kneeB: point(x + face * 9 * s, hy + 40 * s),
    footB: point(x - 8 * s, GROUND),
  };
  P.tip = point(P.handA.x + face * o.weapon.len * s, P.handA.y);

  const link = (a, b, len) => stick(P[a], P[b], len * s);
  const S = {
    neckHead: link("neck", "head", 28),
    spine: link("neck", "hip", 55),
    upA: link("neck", "elbowA", 32),
    foreA: link("elbowA", "handA", 32),
    upB: link("neck", "elbowB", 32),
    foreB: link("elbowB", "handB", 32),
    thighA: link("hip", "kneeA", 42),
    shinA: link("kneeA", "footA", 42),
    thighB: link("hip", "kneeB", 42),
    shinB: link("kneeB", "footB", 42),
    headHip: link("head", "hip", 83),
    blade: link("handA", "tip", o.weapon.len),
  };

  const part = (hp, cutKey, segs, r, vital) => ({
    hp: hp * o.hpMul, max: hp * o.hpMul, stick: S[cutKey], segs, r, vital: !!vital, gone: false, cool: 0,
  });
  const parts = {
    head: part(40, "neckHead", [["head", "neck"]], 17, true),
    torso: part(80, "spine", [["neck", "hip"]], 10, true),
    armA: part(45, "upA", [["neck", "elbowA"], ["elbowA", "handA"]], 7),
    armB: part(45, "upB", [["neck", "elbowB"], ["elbowB", "handB"]], 7),
    legA: part(50, "thighA", [["hip", "kneeA"], ["kneeA", "footA"]], 8),
    legB: part(50, "thighB", [["hip", "kneeB"], ["kneeB", "footB"]], 8),
  };

  return {
    P, S, parts, list: Object.values(parts), points: Object.values(P), sticks: Object.values(S),
    s, face, color: o.color, weapon: o.weapon, speed: o.speed, power: o.power,
    phase: 0, jumpCd: 0, down: false, grounded: true, ai: null,
    stiff: 1, move: null, from: 0, vel: 0, push: 0, stay: null, lean: 0, rot: 0, spinTo: 0, lastAngle: null, sinceTurn: 99, acc: 0, flipping: false,
  };
}

function spinBody(d, a) {
  let cx = 0, cy = 0, ox = 0, oy = 0;
  for (const p of d.points) {
    cx += p.x;
    cy += p.y;
    ox += p.px;
    oy += p.py;
  }
  const n = d.points.length;
  cx /= n;
  cy /= n;
  ox /= n;
  oy /= n;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  for (const p of d.points) {
    let rx = p.x - cx;
    let ry = p.y - cy;
    p.x = cx + rx * cos - ry * sin;
    p.y = cy + rx * sin + ry * cos;
    rx = p.px - ox;
    ry = p.py - oy;
    p.px = ox + rx * cos - ry * sin;
    p.py = oy + rx * sin + ry * cos;
  }
}

function updateDummy(d, foe, input, live) {
  const P = d.P;
  const s = d.s;
  const parts = d.parts;
  const w = d.weapon;
  d.face = foe.P.hip.x >= P.hip.x ? 1 : -1;
  const f = d.face;
  for (const part of d.list) if (part.cool > 0) part.cool--;

  const feet = [];
  if (!parts.legA.gone) feet.push(P.footA);
  if (!parts.legB.gone) feet.push(P.footB);
  d.grounded = feet.some(p => p.y >= GROUND - 10);
  // only the body counts, a sword or hand scraping the ground does not
  const low = [P.hip, P.neck];
  if (!parts.head.gone) low.push(P.head);
  if (!parts.legA.gone) low.push(P.kneeA, P.footA);
  if (!parts.legB.gone) low.push(P.kneeB, P.footB);
  const touching = low.some(p => p.y >= GROUND - 8);

  // loose in the air, firm again a moment after landing
  if (d.down) d.stiff = 0;
  else if (touching) d.stiff = Math.min(1, d.stiff + (d.grounded ? 0.12 : 0.05));
  else d.stiff = Math.max(0, d.stiff - 0.25);
  let legs = 1;
  if (parts.legA.gone) legs -= 0.35;
  if (parts.legB.gone) legs -= 0.35;
  const ctl = d.stiff * Math.max(legs, 0.25);
  const armCtl = d.down ? 0 : d.grounded ? 1 : 0.25;

  if (ctl > 0) {
    const crouch = input.y > 0.5 ? 24 * s : 0;
    if (d.grounded && d.jumpCd < 28) {
      const aim = GROUND - 80 * s + crouch;
      const gap = aim - P.hip.y;
      const reach = Math.abs(gap) > 25 ? 9 : 5;
      P.hip.y += Math.max(-reach, Math.min(reach, gap * 0.3)) * Math.max(d.stiff, 0.7);
      if (P.hip.y > GROUND - 60 * s && P.hip.y - P.hip.py > 3) P.hip.py = P.hip.y - 3;
      const vy = P.hip.y - P.hip.py;
      if (vy < -7) P.hip.py = P.hip.y + 7;
      if (P.hip.y < aim && vy < 0) P.hip.py = P.hip.y;
    }
    d.lean += (input.x * d.speed * 3 - d.lean) * 0.15;
    const lean = d.lean * s;
    const up = 0.2 * ctl;
    P.neck.x += (P.hip.x + lean * 0.5 - P.neck.x) * up;
    P.neck.y += (P.hip.y - 55 * s - P.neck.y) * up;
    P.head.x += (P.hip.x + lean - P.head.x) * up;
    P.head.y += (P.hip.y - 83 * s - P.head.y) * up;

    if (d.grounded) {
      // speed eases toward what you ask for, backing up is slower
      const want = input.x * d.speed * WALK * (input.x * f < 0 ? 0.85 : 1);
      d.vel += (want - d.vel) * 0.2;
      P.hip.px = P.hip.x - (d.vel + d.push);
      d.move = d.vel + d.push;
      d.from = P.hip.x;
      d.push *= 0.8;
    }
    const amp = Math.min(1, Math.abs(d.vel) / (WALK * 0.5));
    d.phase += Math.abs(d.vel) * 0.1;
    if (d.grounded && amp < 0.05) {
      for (const k of ["hip", "neck", "head", "kneeA", "kneeB", "footA", "footB"]) P[k].px += (P[k].x - P[k].px) * 0.4;
    }
    const swing = Math.sin(d.phase) * 14 * s * amp;
    [["footA", "legA", 1], ["footB", "legB", -1]].forEach(([fk, pk, sign]) => {
      if (parts[pk].gone) return;
      const foot = P[fk];
      const one = parts.legA.gone !== parts.legB.gone;
      const tx = P.hip.x + (one ? 0 : swing * sign + sign * 6 * s);
      const ty = GROUND - Math.max(0, Math.cos(d.phase) * sign) * 14 * s * amp;
      foot.x += (tx - foot.x) * (amp > 0.05 ? 0.9 : 0.15) * ctl;
      if (ty < GROUND) foot.y += (ty - foot.y) * 0.4 * ctl;
    });
  }

  if (!d.grounded || ctl === 0) d.move = null;
  const still = d.grounded && ctl > 0 && Math.abs(d.vel) < 0.15 && Math.abs(input.x) < 0.05 && Math.abs(d.push) < 0.3;
  d.stay = still ? (d.stay === null ? P.hip.x : d.stay) : null;

  // a full circle on the stick (or W, D, S, A in a row) in the air does one flip
  if (!touching && !d.down) {
    if (!d.flipping) {
      if (Math.hypot(input.x, input.y) > 0.5) {
        const angle = Math.atan2(input.y, input.x);
        if (d.lastAngle !== null && d.sinceTurn < 18) {
          let turn = angle - d.lastAngle;
          if (turn > Math.PI) turn -= Math.PI * 2;
          if (turn < -Math.PI) turn += Math.PI * 2;
          if (Math.abs(turn) > 2.4) d.acc = 0;
          else if (Math.abs(turn) > 0.05) d.acc = d.acc * turn > 0 ? d.acc + turn : turn;
        }
        d.lastAngle = angle;
        d.sinceTurn = 0;
        if (Math.abs(d.acc) > 3 && P.hip.y < GROUND - 110 * s) {
          d.flipping = true;
          d.spinTo = Math.sign(d.acc) * Math.PI * 2;
        }
      } else if (++d.sinceTurn > 18) {
        d.acc = 0;
      }
    }
    const falling = P.hip.y - P.hip.py > 0.5;
    let step = Math.max(-0.55, Math.min(0.55, (d.spinTo - d.rot) * 0.3));
    if (falling && P.hip.y > GROUND - 125 * s) step = (d.spinTo - d.rot) * 0.7;
    if (step !== 0) {
      spinBody(d, step);
      d.rot += step;
    }
  } else {
    d.rot = d.spinTo = d.acc = 0;
    d.flipping = false;
    d.lastAngle = null;
  }

  if (!touching && !d.down && !d.flipping) {
    for (const [fk, pk, sign] of [["footA", "legA", 1], ["footB", "legB", -1]]) {
      if (parts[pk].gone) continue;
      P[fk].x += (P.hip.x + sign * 6 * s - P[fk].x) * 0.15;
    }
  }

  d.jumpCd--;
  if (input.y < -0.5 && d.grounded && d.jumpCd <= 0 && !d.down) {
    for (const p of d.points) {
      p.py = p.y + 15;
      p.px = p.x - (p.x - p.px) * 0.5;
    }
    d.vel *= 0.5;
    d.jumpCd = 40;
    d.lastAngle = -Math.PI / 2;
    d.sinceTurn = 0;
    d.acc = 0;
  }

  const nk = P.neck;
  const gap = Math.abs(foe.P.hip.x - P.hip.x);
  const lunge = live && d.grounded && input.x * f > 0.2 && gap < (w.len + 40) * s * 1.8;
  if (!parts.armA.gone) {
    const k = (lunge ? 0.22 : 0.14) * armCtl;
    const hx = nk.x + f * (lunge ? 56 : 47) * s;
    const hy = nk.y + (lunge ? -18 * s + Math.sin(d.phase * 0.9) * 34 * s : 24 * s);
    P.handA.x += (hx - P.handA.x) * k;
    P.handA.y += (hy - P.handA.y) * k;
    P.elbowA.x += (nk.x + f * 16 * s - P.elbowA.x) * 0.14 * armCtl;
    P.elbowA.y += (nk.y + 26 * s - P.elbowA.y) * 0.14 * armCtl;
    const ax = P.handA.x - P.elbowA.x;
    const ay = P.handA.y - P.elbowA.y;
    const al = Math.hypot(ax, ay) || 1;
    const a = (d.grounded ? 0.5 : 0.3) / w.heft;
    P.tip.x += (P.handA.x + (ax / al) * w.len * s - P.tip.x) * a;
    P.tip.y += (P.handA.y + (ay / al) * w.len * s - P.tip.y) * a;
  }
  if (!parts.armB.gone) {
    P.handB.x += (nk.x - f * 6 * s - P.handB.x) * 0.1 * armCtl;
    P.handB.y += (nk.y + 52 * s - P.handB.y) * 0.1 * armCtl;
  }
}

function stayPut(d) {
  // after the physics step, put the hip exactly where it should be
  let goal = null;
  if (d.stay !== null) goal = d.stay;
  else if (d.move !== null) goal = d.from + d.move;
  if (goal === null) return;
  goal = Math.max(40, Math.min(WIDTH - 40, goal));
  const dx = goal - d.P.hip.x;
  for (const p of d.points) {
    p.x += dx;
    p.px += dx;
  }
}

function segDist(px, py, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (a.x + dx * t), py - (a.y + dy * t));
}

function checkHits(att, vic) {
  if (att.down || vic.down || att.parts.armA.gone) return false;
  const P = att.P;
  const speed = Math.hypot(P.tip.x - P.tip.px, P.tip.y - P.tip.py);
  if (speed < 6) return false;
  let cut = false;
  for (const part of vic.list) {
    if (part.gone || part.cool > 0) continue;
    let hit = null;
    for (const t of [0.4, 0.7, 1]) {
      const sx = P.handA.x + (P.tip.x - P.handA.x) * t;
      const sy = P.handA.y + (P.tip.y - P.handA.y) * t;
      for (const [a, b] of part.segs) {
        if (segDist(sx, sy, vic.P[a], vic.P[b]) < part.r * vic.s + 4) hit = { x: sx, y: sy };
      }
    }
    if (!hit) continue;
    part.hp -= (speed - 3) * att.weapon.power * att.power * 0.28;
    part.cool = 16;
    const dir = Math.sign(vic.P.hip.x - att.P.hip.x) || 1;
    const kb = Math.min(att.weapon.heft + speed * 0.03, 2);
    if (vic.grounded) vic.push += dir * kb;
    else for (const k of ["hip", "neck", "head"]) vic.P[k].px -= dir * kb;
    burst(hit.x, hit.y, 4, "#f4f4f4");
    if (part.hp <= 0) {
      part.gone = true;
      part.stick.on = false;
      if (part.vital) {
        vic.down = true;
        vic.S.headHip.on = false;
      }
      burst(hit.x, hit.y, 14, "#d8dce2");
      cut = true;
    }
  }
  return cut;
}

function drawDummy(c, d) {
  const P = d.P;
  const s = d.s;
  const f = d.face;
  c.fillStyle = "rgba(0, 0, 0, 0.16)";
  c.beginPath();
  c.ellipse(P.hip.x, GROUND + 5, 46 * s, 7 * s, 0, 0, Math.PI * 2);
  c.fill();

  c.lineCap = "round";
  c.lineJoin = "round";
  const order = ["upB", "foreB", "thighB", "shinB", "spine", "thighA", "shinA", "neckHead", "upA", "foreA"];
  const pass = (width, color) => {
    c.lineWidth = width;
    c.strokeStyle = color;
    for (const key of order) {
      const st = d.S[key];
      c.beginPath();
      if (st.on) {
        c.moveTo(st.a.x, st.a.y);
        c.lineTo(st.b.x, st.b.y);
      } else {
        for (const [p, q] of [[st.a, st.b], [st.b, st.a]]) {
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const l = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, (st.len * 0.3) / l);
          c.moveTo(p.x, p.y);
          c.lineTo(p.x + dx * k, p.y + dy * k);
        }
      }
      c.stroke();
    }
  };
  pass(14 * s, OUTLINE);
  pass(8.5 * s, d.color);

  drawWeapon(c, d);

  c.beginPath();
  c.arc(P.head.x, P.head.y, 17 * s, 0, Math.PI * 2);
  c.fillStyle = d.color;
  c.fill();
  c.lineWidth = 4 * s;
  c.strokeStyle = OUTLINE;
  c.stroke();

  c.fillStyle = OUTLINE;
  for (const dx of [3, 11]) {
    const ex = P.head.x + f * dx * s;
    const ey = P.head.y - 3 * s;
    if (d.down) {
      c.lineWidth = 2 * s;
      c.beginPath();
      c.moveTo(ex - 2.5 * s, ey - 2.5 * s);
      c.lineTo(ex + 2.5 * s, ey + 2.5 * s);
      c.moveTo(ex + 2.5 * s, ey - 2.5 * s);
      c.lineTo(ex - 2.5 * s, ey + 2.5 * s);
      c.stroke();
    } else {
      c.beginPath();
      c.arc(ex, ey, 2.6 * s, 0, Math.PI * 2);
      c.fill();
    }
  }
}

const shapes = {};

function drawWeapon(c, d) {
  const a = d.P.handA;
  const b = d.P.tip;
  c.save();
  c.translate(a.x, a.y);
  c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  c.scale(d.s, d.s);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.lineWidth = 2.4;
  for (const [path, fill, line] of d.weapon.art) {
    const shape = shapes[path] || (shapes[path] = new Path2D(path));
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    c.strokeStyle = line === true ? OUTLINE : line;
    if (line) c.stroke(shape);
  }
  c.restore();
}
