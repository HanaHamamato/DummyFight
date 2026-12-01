const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

const WEAPONS = {
  wood: {
    name: "Wooden sword", len: 66, tall: 11, power: 1, heft: 1, price: 0,
    art: [
      ["M-11 -3.5H12V3.5H-11Z", "#7a4a28", true],
      ["M-4 -3.5V3.5M2 -3.5V3.5M8 -3.5V3.5", null, "#4f2f18"],
      ["M10 -9H16V9H10Z", "#5b3a1e", true],
      ["M16 -5.5H56Q68 0 56 5.5H16Z", "#d9b27a", true],
      ["M18 -4H54Q59 -2 60 0H18Z", "#ecd0a0"],
      ["M22 2H54", null, "#a77b48"],
    ],
  },
  iron: {
    name: "Iron sword", len: 76, tall: 15, power: 1.25, heft: 1.1, price: 120,
    art: [
      ["M-9 -3.5H12V3.5H-9Z", "#3d4a5c", true],
      ["M-3 -3.5V3.5M3 -3.5V3.5", null, "#232b3a"],
      [dot(-11, 0, 4.5), "#d5a93b", true],
      ["M10 -12Q14 -14 18 -12V12Q14 14 10 12Z", "#d5a93b", true],
      ["M18 -6H66L77 0L66 6H18Z", "#d4dae1", true],
      ["M19 0H71L65.5 4.7H19Z", "#b6bfca"],
      ["M22 -3H62", null, "rgba(255,255,255,0.85)"],
    ],
  },
  rapier: {
    name: "Rapier", len: 92, tall: 17, power: 1.1, heft: 0.7, price: 220,
    art: [
      ["M-13 -2.6H9V2.6H-13Z", "#6b2f2f", true],
      ["M-8 -2.6V2.6M-3 -2.6V2.6M2 -2.6V2.6", null, "#3f1b1b"],
      [dot(-15, 0, 4), "#d5a93b", true],
      ["M9 -13Q24 -15 24 0Q24 15 9 13Q16 0 9 -13Z", "#d5a93b", true],
      ["M24 -2.4H88L93 0L88 2.4H24Z", "#dfe5ec", true],
      ["M26 -0.9H86", null, "rgba(255,255,255,0.95)"],
    ],
  },
  katana: {
    name: "Katana", len: 88, tall: 12, power: 1.4, heft: 0.9, price: 320,
    art: [
      ["M-13 -3.5H14V3.5H-13Z", "#2d3748", true],
      ["M-8 -3.5L-4 0L-8 3.5M-1 -3.5L3 0L-1 3.5M6 -3.5L10 0L6 3.5", null, "#8fa0b8"],
      ["M14 -9Q18 -11 18 0Q18 11 14 9Z", "#c99a2e", true],
      ["M18 -4Q52 -10 83 -4L89 0Q54 5 18 4Z", "#eef2f7", true],
      ["M20 0.8Q52 -1.2 85 -0.6Q54 3 20 2.8Z", "#c9d3df"],
      ["M22 -3Q50 -7.5 80 -3.5", null, "rgba(255,255,255,0.9)"],
    ],
  },
  trident: {
    name: "Trident", len: 112, tall: 27, power: 1.5, heft: 1.2, price: 480,
    art: [
      ["M-14 -2.8H92V2.8H-14Z", "#6b4a2e", true],
      ["M8 -2.8V2.8M14 -2.8V2.8M60 -2.8V2.8M66 -2.8V2.8", null, "#3f2a17"],
      ["M88 -6H97V6H88Z", "#d5a93b", true],
      ["M97 -3H110L115 0L110 3H97Z", "#dfe5ec", true],
      ["M92 -6Q90 -22 101 -25Q109 -25 112 -20Q103 -19 100 -6Z", "#dfe5ec", true],
      ["M92 6Q90 22 101 25Q109 25 112 20Q103 19 100 6Z", "#dfe5ec", true],
      ["M99 0H111", null, "rgba(255,255,255,0.9)"],
    ],
  },
  greatsword: {
    name: "Greatsword", len: 98, tall: 22, power: 2, heft: 1.7, price: 720,
    art: [
      ["M-17 -3.5H12V3.5H-17Z", "#2f3e57", true],
      ["M-12 -3.5V3.5M-6 -3.5V3.5M0 -3.5V3.5M6 -3.5V3.5", null, "#17202f"],
      [dot(-19, 0, 5.5), "#d5a93b", true],
      ["M10 -17Q17 -20 23 -17L23 17Q17 20 10 17Z", "#d5a93b", true],
      [dot(16.5, 0, 3.2), "#e5534b", true],
      ["M23 -9.5H86L99 0L86 9.5H23Z", "#cfd6de", true],
      ["M24 0H95L85 8.2H24Z", "#b0bac5"],
      ["M28 -5.5H84", null, "rgba(255,255,255,0.9)"],
      ["M28 0H88", null, "#8f9aa6"],
    ],
  },
  crystal: {
    name: "Crystal blade", len: 106, tall: 21, power: 2.4, heft: 1.1, price: 950,
    art: [
      ["M-12 -3H10V3H-12Z", "#3a2f6b", true],
      ["M-6 -3V3M0 -3V3M6 -3V3", null, "#241c47"],
      ["M-14 0L-19 -6L-24 0L-19 6Z", "#7ee8ff", true],
      ["M8 -4L14 -19L21 -5V5L14 19L8 4Z", "#6c4fe0", true],
      [dot(14.5, 0, 3), "#c3f6ff", true],
      ["M21 -8.5L52 -10L100 -3.5L107 0L100 3.5L52 10L21 8.5Z", "#6fe3f5", true],
      ["M22 0H105L99 2.4L52 8.7L22 7.2Z", "#4cc4dc"],
      ["M52 -10L59 0L52 10", null, "#2f9fb8"],
      ["M30 -5L84 -2.2", null, "rgba(255,255,255,0.95)"],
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

const BOT_WEAPONS = ["wood", "iron", "rapier", "katana", "trident", "greatsword"];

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
