const $ = id => document.getElementById(id);
const SAVE_KEY = "dummy-fight";

function loadSave() {
  const base = { coins: 0, stage: 1, weapon: "wood", color: COLORS[0].hex, owned: ["wood", COLORS[0].hex] };
  try {
    return Object.assign(base, JSON.parse(localStorage.getItem(SAVE_KEY)) || {});
  } catch (e) {
    return base;
  }
}

const save = loadSave();

function store() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (e) {}
}

function weaponPic(w) {
  const layers = w.art.map(([path, fill, line]) => {
    const stroke = line === true ? "#2b2f36" : line;
    return `<path d="${path}" fill="${fill || "none"}"${line ? ` stroke="${stroke}" stroke-width="2.4"` : ""} stroke-linejoin="round" stroke-linecap="round"/>`;
  });
  return `<svg viewBox="-18 -30 ${w.len + 40} 60"><g transform="rotate(-14 ${w.len / 2} 0)">${layers.join("")}</g></svg>`;
}

function renderShop() {
  $("coinsShop").textContent = save.coins;
  $("weapons").innerHTML = Object.entries(WEAPONS).map(([id, w]) => {
    const on = save.weapon === id;
    const owned = save.owned.includes(id);
    const label = on ? "Equipped" : owned ? "Equip" : `<i class="coin"></i>${w.price}`;
    return `<div class="card${on ? " on" : ""}">
      <b>${w.name}</b>
      <div class="pic">${weaponPic(w)}</div>
      <div class="row">Reach<div class="stat"><i style="width:${w.len / 1.3}%"></i></div></div>
      <div class="row">Power<div class="stat pow"><i style="width:${(w.power / 2.4) * 100}%"></i></div></div>
      <button data-weapon="${id}"${on ? " disabled" : ""}${!owned ? ' class="buy"' : ""}>${label}</button>
    </div>`;
  }).join("");
  $("colors").innerHTML = COLORS.map(c => {
    const owned = save.owned.includes(c.hex);
    return `<button class="sw${save.color === c.hex ? " on" : ""}" style="background:${c.hex}" data-color="${c.hex}" title="${c.name}">${owned ? "" : c.price}</button>`;
  }).join("");
}

function pick(kind, id, price) {
  if (!save.owned.includes(id)) {
    if (save.coins < price) {
      const chip = $("coinsShop").parentElement;
      chip.classList.remove("no");
      void chip.offsetWidth;
      chip.classList.add("no");
      return;
    }
    save.coins -= price;
    save.owned.push(id);
  }
  save[kind] = id;
  store();
  renderShop();
}

$("shop").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.weapon) pick("weapon", b.dataset.weapon, WEAPONS[b.dataset.weapon].price);
  if (b.dataset.color) pick("color", b.dataset.color, COLORS.find(c => c.hex === b.dataset.color).price);
});
