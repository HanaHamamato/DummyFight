function botInput(b, foe, info) {
  const ai = b.ai || (b.ai = { mode: "walk", t: 0 });
  const dx = foe.P.hip.x - b.P.hip.x;
  const gap = Math.abs(dx);
  const reach = (b.weapon.len + 34) * b.s;

  ai.t--;
  if (ai.t <= 0) {
    if (gap > reach + 60) {
      ai.mode = "walk";
      ai.t = 8;
    } else {
      const r = Math.random();
      ai.mode = r < info.aggro ? "strike" : r < info.aggro + 0.3 ? "back" : "wait";
      ai.t = info.think + Math.random() * 25;
    }
  }

  let x = 0;
  let y = 0;
  if (ai.mode === "walk" || ai.mode === "strike") x = Math.sign(dx);
  if (ai.mode === "back") x = -Math.sign(dx);
  if (ai.mode === "strike" && gap < reach && b.grounded && Math.random() < 0.012) y = -1;
  return { x, y };
}
