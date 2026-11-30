const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const view = { k: 1, ox: 0, oy: 0 };
const input = { x: 0, y: 0 };
const touch = { x: 0, y: 0 };
const keys = {};
const tapped = {};
const idle = { x: 0, y: 0 };
const clouds = [
  { x: 180, y: 110, s: 1.2, v: 0.14 },
  { x: 860, y: 210, s: 0.8, v: 0.08 },
];

let mode = "menu";
let info = stageInfo(save.stage);
let player, bot;
let freeze = 0;
let endTimer = 0;
let fightTime = 0;
let shake = 0;
let demoT = 0;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  view.k = Math.min(canvas.width / WIDTH, canvas.height / HEIGHT);
  view.ox = (canvas.width - WIDTH * view.k) / 2;
  view.oy = (canvas.height - HEIGHT * view.k) / 2;
}

function screens(name) {
  for (const id of ["menu", "hud", "end", "shop"]) $(id).hidden = id !== name;
}

function spawn() {
  particles.length = 0;
  const [px, bx] = mode === "menu" ? [770, 1090] : [460, 820];
  player = makeDummy(px, 1, { scale: 1.15, color: save.color, weapon: WEAPONS[save.weapon], hpMul: 1, speed: 1, power: 1 });
  bot = makeDummy(bx, -1, { scale: info.scale, color: "#565c65", weapon: WEAPONS[info.weapon], hpMul: info.hp, speed: info.speed, power: info.power });
}

function menuScene() {
  mode = "menu";
  info = stageInfo(save.stage);
  spawn();
  demoT = 0;
  $("stageNum").textContent = "Stage " + save.stage;
  $("stageFill").style.width = Math.min(100, ((save.stage - 1) / 50) * 100) + "%";
  $("coinsMenu").textContent = save.coins;
  screens("menu");
}

function startFight() {
  mode = "fight";
  spawn();
  freeze = 50;
  endTimer = 0;
  fightTime = 0;
  $("stageName").textContent = (info.boss ? "Boss stage " : "Stage ") + info.n;
  screens("hud");
}

function finish() {
  const win = bot.down && !player.down;
  mode = "over";
  if (win) {
    const gain = 12 + info.n * 3 + (fightTime < 900 ? 10 : 0);
    save.coins += gain;
    if (info.n === save.stage) save.stage++;
    store();
    $("endText").textContent = "+" + gain + " coins";
  } else {
    $("endText").textContent = "That one got you";
  }
  $("endTitle").textContent = win ? "Stage cleared" : "You lost";
  $("endPanel").className = "panel " + (win ? "win" : "lose");
  $("next").hidden = !win;
  screens("end");
}

function demo(t) {
  const k = t % 300;
  if (k >= 90 && k < 94) return { x: 0, y: -1 };
  if (k >= 98 && k < 102) return { x: 1, y: 0 };
  if (k >= 106 && k < 110) return { x: 0, y: 1 };
  if (k >= 114 && k < 118) return { x: -1, y: 0 };
  return idle;
}

function health(d) {
  return Math.max(0, Math.min(d.parts.head.hp / d.parts.head.max, d.parts.torso.hp / d.parts.torso.max)) * 100;
}

function readInput() {
  const on = c => keys[c] || tapped[c];
  const kx = (on("KeyD") || on("ArrowRight") ? 1 : 0) - (on("KeyA") || on("ArrowLeft") ? 1 : 0);
  const ky = (on("KeyS") || on("ArrowDown") ? 1 : 0) - (on("KeyW") || on("ArrowUp") || on("Space") ? 1 : 0);
  for (const c in tapped) delete tapped[c];
  input.x = Math.abs(touch.x) > 0.2 ? touch.x : kx;
  input.y = Math.abs(touch.y) > 0.3 ? touch.y : ky;
}

function update() {
  for (const c of clouds) {
    c.x += c.v;
    if (c.x > WIDTH + 200) c.x = -260;
  }
  readInput();
  if (freeze > 0) freeze--;
  const fighting = mode === "fight" || mode === "over";
  const live = mode === "fight" && freeze <= 0 && !bot.down && !player.down;
  const pin = live ? input : mode === "menu" ? demo(demoT++) : idle;
  updateDummy(player, bot, pin, live);
  updateDummy(bot, player, live ? botInput(bot, player, info) : idle, live);

  const gap = bot.P.hip.x - player.P.hip.x;
  if (Math.abs(gap) < 50) {
    const push = ((50 - Math.abs(gap)) / 2) * (Math.sign(gap) || 1);
    player.P.hip.x -= push;
    bot.P.hip.x += push;
    if (player.stay !== null) player.stay -= push;
    if (bot.stay !== null) bot.stay += push;
    if (player.move !== null) player.from -= push;
    if (bot.move !== null) bot.from += push;
  }
  simulate(player.points, player.sticks);
  simulate(bot.points, bot.sticks);
  stayPut(player);
  stayPut(bot);

  if (mode === "fight" && freeze <= 0) {
    fightTime++;
    const a = checkHits(player, bot);
    const b = checkHits(bot, player);
    if (a || b) shake = 7;
    $("barYou").style.width = health(player) + "%";
    $("barBot").style.width = health(bot) + "%";
    if (player.down || bot.down) {
      endTimer++;
      if (endTimer > 80) finish();
    }
  }
  if (fighting && mode === "over") $("barYou").style.width = health(player) + "%";

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.life--;
  }
  for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
  shake *= 0.85;
}

function cloud(x, y, s) {
  ctx.beginPath();
  for (const [dx, dy, r] of [[0, 0, 30], [34, -14, 40], [78, -2, 32], [40, 6, 34], [12, 8, 26]]) {
    ctx.moveTo(x + (dx + r) * s, y + dy * s);
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
  }
  ctx.fill();
}

function drawGround() {
  ctx.fillStyle = "#6fb34f";
  ctx.fillRect(-2000, GROUND, WIDTH + 4000, 16);
  ctx.fillStyle = "#5d9d41";
  ctx.fillRect(-2000, GROUND + 12, WIDTH + 4000, 4);
  ctx.fillStyle = "#8d6e4f";
  ctx.fillRect(-2000, GROUND + 16, WIDTH + 4000, HEIGHT + 2000);
  ctx.fillStyle = "#7f6246";
  for (let x = -40; x < WIDTH + 40; x += 53) ctx.fillRect(x, GROUND + 36 + ((x * 7) % 40), 22, 5);
  ctx.strokeStyle = "#5d9d41";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let x = -30; x < WIDTH + 40; x += 37) {
    const h = 6 + ((x * 13) % 7);
    ctx.moveTo(x, GROUND + 2);
    ctx.lineTo(x - 3, GROUND - h);
    ctx.moveTo(x + 4, GROUND + 2);
    ctx.lineTo(x + 6, GROUND - h + 2);
  }
  ctx.stroke();
}

function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, view.oy + GROUND * view.k);
  sky.addColorStop(0, "#4aa6ea");
  sky.addColorStop(1, "#d3f0ff");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const sx = (Math.random() - 0.5) * shake;
  const sy = (Math.random() - 0.5) * shake;
  ctx.setTransform(view.k, 0, 0, view.k, view.ox + sx * view.k, view.oy + sy * view.k);
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  for (const c of clouds) cloud(c.x, c.y, c.s);
  drawGround();
  drawDummy(ctx, bot);
  drawDummy(ctx, player);
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / 36);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

let last = 0;
let acc = 0;
function frame(t) {
  acc += Math.min(t - last, 100);
  last = t;
  while (acc >= 1000 / 60) {
    update();
    acc -= 1000 / 60;
  }
  draw();
  requestAnimationFrame(frame);
}

const pad = $("pad");
const knob = $("knob");
let padId = null;
function steer(e) {
  const r = pad.getBoundingClientRect();
  const max = r.width / 2 - 10;
  let dx = e.clientX - (r.left + r.width / 2);
  let dy = e.clientY - (r.top + r.height / 2);
  const l = Math.hypot(dx, dy);
  if (l > max) {
    dx = (dx / l) * max;
    dy = (dy / l) * max;
  }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  touch.x = dx / max;
  touch.y = dy / max;
}
function release(e) {
  if (e.pointerId !== padId) return;
  padId = null;
  knob.style.transform = "";
  touch.x = 0;
  touch.y = 0;
}
pad.addEventListener("pointerdown", e => {
  padId = e.pointerId;
  pad.setPointerCapture(e.pointerId);
  steer(e);
});
pad.addEventListener("pointermove", e => {
  if (e.pointerId === padId) steer(e);
});
pad.addEventListener("pointerup", release);
pad.addEventListener("pointercancel", release);

addEventListener("keydown", e => {
  keys[e.code] = true;
  tapped[e.code] = true;
  if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
});
addEventListener("keyup", e => {
  keys[e.code] = false;
});
addEventListener("resize", resize);
addEventListener("blur", () => {
  for (const k in keys) keys[k] = false;
  for (const k in tapped) delete tapped[k];
});

$("play").onclick = startFight;
$("retry").onclick = startFight;
$("next").onclick = () => {
  info = stageInfo(info.n + 1);
  startFight();
};
$("toMenu").onclick = menuScene;
$("quit").onclick = menuScene;
$("openShop").onclick = () => {
  mode = "shop";
  renderShop();
  screens("shop");
};
$("closeShop").onclick = menuScene;

resize();
menuScene();
requestAnimationFrame(frame);
