const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

const WEAPONS = {
  wood: {
    name: "Wooden sword", len: 66, power: 1, heft: 1, price: 0,
    art: [
      ["M-11 -3.5H12V3.5H-11Z", "#7a4a28", true],
      ["M-4 -3.5V3.5M2 -3.5V3.5M8 -3.5V3.5", null, "#4f2f18"],
      ["M10 -9H16V9H10Z", "#5b3a1e", true],
      ["M16 -5.5H56Q68 0 56 5.5H16Z", "#d9b27a", true],
      ["M22 0H54", null, "#a77b48"],
    ],
  },
  iron: {
    name: "Iron sword", len: 76, power: 1.25, heft: 1.1, price: 120,
    art: [
      ["M-9 -3.5H12V3.5H-9Z", "#3d4a5c", true],
      ["M-3 -3.5V3.5M3 -3.5V3.5", null, "#232b3a"],
      [dot(-11, 0, 4.5), "#d5a93b", true],
      ["M10 -12Q14 -14 18 -12V12Q14 14 10 12Z", "#d5a93b", true],
      ["M18 -6H66L77 0L66 6H18Z", "#d4dae1", true],
      ["M22 0H68", null, "#98a3af"],
      ["M22 -3H62", null, "rgba(255,255,255,0.85)"],
    ],
  },
  katana: {
    name: "Katana", len: 88, power: 1.4, heft: 0.9, price: 260,
    art: [
      ["M-13 -3.5H14V3.5H-13Z", "#2d3748", true],
      ["M-8 -3.5L-4 0L-8 3.5M-1 -3.5L3 0L-1 3.5M6 -3.5L10 0L6 3.5", null, "#8fa0b8"],
      ["M14 -9Q18 -11 18 0Q18 11 14 9Z", "#c99a2e", true],
      ["M18 -4Q52 -10 83 -4L89 0Q54 5 18 4Z", "#eef2f7", true],
      ["M22 1.5Q52 -1 82 -0.5", null, "#a9b4c2"],
    ],
  },
  spear: {
    name: "Spear", len: 118, power: 1.3, heft: 1.2, price: 420,
    art: [
      ["M-14 -3H100V3H-14Z", "#8b5a2b", true],
      ["M8 -3V3M14 -3V3M60 -3V3M66 -3V3", null, "#4f2f18"],
      ["M92 -3Q86 -12 80 -6Q85 -1 90 3Z", "#e5534b", true],
      ["M96 0L106 -9L119 0L106 9Z", "#dfe6ee", true],
      ["M99 0H117", null, "#98a3af"],
    ],
  },
  axe: {
    name: "Axe", len: 70, power: 1.9, heft: 1.7, price: 600,
    art: [
      ["M-12 -3H60V3H-12Z", "#7a4a28", true],
      ["M-2 -3V3M4 -3V3", null, "#4f2f18"],
      ["M40 -4Q46 -28 68 -23Q76 -6 70 11Q48 15 40 4Z", "#c3cad3", true],
      ["M68 -23Q76 -6 70 11", null, "rgba(255,255,255,0.9)"],
      [dot(47, 0, 2), "#59616d", true],
    ],
  },
  hammer: {
    name: "Hammer", len: 64, power: 2.3, heft: 2, price: 850,
    art: [
      ["M-12 -3.5H48V3.5H-12Z", "#7a4a28", true],
      ["M-2 -3.5V3.5M4 -3.5V3.5", null, "#4f2f18"],
      ["M40 -15H66Q69 -15 69 -12V12Q69 15 66 15H40Z", "#8e98a5", true],
      ["M46 -15V15M62 -15V15", null, "#5d6773"],
      ["M50 -15L55 -27L60 -15Z", "#b4bdc8", true],
    ],
  },
};

const COLORS = [
  { name: "Gray",   hex: "#a9aeb7", price: 0 },
  { name: "Slate",  hex: "#7d93b0", price: 40 },
  { name: "Moss",   hex: "#8fa88a", price: 40 },
  { name: "Sand",   hex: "#c4b08c", price: 60 },
  { name: "Brick",  hex: "#b0766b", price: 60 },
  { name: "Plum",   hex: "#9a82a8", price: 80 },
  { name: "Orange", hex: "#e0903f", price: 100 },
  { name: "Black",  hex: "#4a4e55", price: 150 },
];

const BOT_WEAPONS = ["wood", "iron", "katana", "spear", "axe", "hammer"];

function stageInfo(n) {
  const boss = n % 10 === 0;
  return {
    n,
    boss,
    weapon: BOT_WEAPONS[Math.min(5, Math.floor((n - 1) / 9))],
    scale: boss ? 1.35 : 1.15,
    hp: (1 + (n - 1) * 0.012) * (boss ? 1.5 : 1),
    speed: Math.min(1.3, 0.7 + n * 0.012),
    power: 1 + n * 0.004,
    aggro: Math.min(0.75, 0.2 + n * 0.01),
    think: Math.max(12, 46 - n * 0.7),
  };
}
