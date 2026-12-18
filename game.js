// Fantasy – Stufe 1. Reines JS + Canvas, kein Build.
'use strict';

const VERSION = 'v0.51';

// DawnBringer 16 (freie Palette). Index -> Farbe.
const PAL = ['#140c1c', '#442434', '#30346d', '#4e4a4e', '#854c30', '#346524', '#d04648', '#757161',
             '#597dce', '#d27d2c', '#8595a1', '#6daa2c', '#d2aa99', '#6dc2ca', '#dad45e', '#deeed6'];

const cv = document.getElementById('c');
const g = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
let R3 = null;            // 3D-Renderer (gl.js), null = 2D-Ansicht

// Canvas in echten Gerätepixeln, damit Pixel-Art scharf bleibt.
function resize() {
  DPR = window.devicePixelRatio || 1;
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  g.imageSmoothingEnabled = false;
  if (R3) R3.resize();
}
window.addEventListener('resize', resize);
resize();

// Browser-Gesten (Scrollen, Zoom, Kontextmenü) abschalten.
for (const e of ['touchmove', 'gesturestart', 'contextmenu'])
  document.addEventListener(e, ev => ev.preventDefault(), { passive: false });

// ---------- Zufall mit Seed (gleiche Zahl -> gleiche Karte) ----------
const SEED = 1337;
function hash2(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = t => t * t * (3 - 2 * t);
function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, s) { return noise(x, y, s) * 0.6 + noise(x * 2, y * 2, s + 1) * 0.3 + noise(x * 4, y * 4, s + 2) * 0.1; }

// ---------- Karte ----------
const T = 16;                 // Kachelgröße in Welt-Pixeln
// Haken für spätere Dateien (Werte, Wirtschaft, Armeen): jede Datei trägt ihre Funktionen ein.
// update(dt) · mesh(m) · ui() Anzeige · top() Fenster ganz oben · down(sx, sy) Tipp auf Knöpfe/Fenster → true = verbraucht
// cmd(wx, wy, sx, sy) Befehl auf die Welt → true = verbraucht · left(wx, wy) PC-Linksklick → true = verbraucht
const HOOKS = { update: [], mesh: [], ui: [], top: [], down: [], cmd: [], left: [], box: [] };   // box(x0, y0, x1, y1) = PC-Auswahlrahmen (Bildschirm)
const runHooks = (k, ...a) => { for (const f of HOOKS[k]) if (f(...a)) return true; return false; };
const MW = 96, MH = 48;       // Weltgröße in Kacheln (WE1): Westen Wald, Osten Sumpf
const FW = 48;                // Breite des Waldes (Kapitel 1); dahinter Fluss und Sumpf
const GRASS = 0, FOREST = 1, WATER = 2, ROCK = 3, SWAMP = 4, DEAD = 5, FORD = 6, BUILD = 7;   // DEAD = tote Bäume, FORD = Furt, BUILD = Gebäude
const TOP = [11, 5, 2, 7, 5, 3, 8, 4];   // Grundfarbe je Kachelart (Minikarte, 3D-Boden)
const map = new Uint8Array(MW * MH);

function genMap() {
  for (let y = 0; y < MH; y++) for (let x = 0; x < FW; x++) {
    // Rand etwas absenken, damit die Karte von Wasser umgeben ist.
    const ex = Math.min(x, MW - 1 - x) / 6, ey = Math.min(y, MH - 1 - y) / 6;
    const edge = Math.min(1, ex, ey);
    const h = fbm(x / 9, y / 9, SEED) * (0.55 + 0.45 * edge);
    const m = fbm(x / 6, y / 6, SEED + 99);
    let t = GRASS;
    if (h < 0.32) t = WATER;
    else if (h > 0.62) t = ROCK;
    else if (m > 0.55) t = FOREST;
    map[y * MW + x] = t;
  }
  // Sumpf (WE3): eigene Höhenkarte; der Rand zum Wald ist Wasser → Fluss zwischen den Gebieten.
  for (let y = 0; y < MH; y++) for (let x = FW; x < MW; x++) {
    const ex = Math.min(x - FW, MW - 1 - x) / 6, ey = Math.min(y, MH - 1 - y) / 6;
    const h = fbm(x / 8, y / 8, SEED + 500) * (0.55 + 0.45 * Math.min(1, ex, ey)), m = fbm(x / 5, y / 5, SEED + 599);
    map[y * MW + x] = h < 0.34 ? WATER : h > 0.66 ? ROCK : m > 0.6 ? DEAD : SWAMP;
  }
  for (let y = 0; y < MH; y++) for (const x of [FW - 1, FW, FW + 1]) map[y * MW + x] = WATER;   // Fluss: durchgehend 3 Kacheln breit
  // Furt (WE2): die Zeile nahe der Mitte mit dem kürzesten Wasserweg, 2 Kacheln breit.
  let best = null;
  for (let y = 14; y < MH - 14; y++) {
    let a = FW - 1; while (a > 0 && map[y * MW + a] === WATER) a--;
    let b = FW; while (b < MW - 1 && map[y * MW + b] === WATER) b++;
    if (map[y * MW + a] !== WATER && map[(y + 1) * MW + a] !== WATER && map[y * MW + b] !== WATER && map[(y + 1) * MW + b] !== WATER && (!best || b - a < best[2] - best[1])) best = [y, a, b];
  }
  const [fy, fa, fb] = best;
  for (const y of [fy, fy + 1]) for (let x = fa; x <= fb; x++) {
    const i = y * MW + x;
    if (map[i] === WATER) map[i] = FORD; else if (map[i] === ROCK) map[i] = x < FW ? GRASS : SWAMP;
  }
  FORD_AT = [(fa + fb) / 2 * T + 8, (fy + 1) * T];
}
let FORD_AT = null;           // Mitte der Furt (Welt-px)

// Kachelbilder per Code: 4 Typen x 3 Varianten, je 16x16, einmal beim Start gemalt.
const VAR = 3;
function makeTile(type, v) {
  const c = document.createElement('canvas'); c.width = c.height = T;
  const q = c.getContext('2d');
  const px = (x, y, i) => { q.fillStyle = PAL[i]; q.fillRect(x, y, 1, 1); };
  const r = (x, y, k = 0) => hash2(x + v * 31, y + type * 17, SEED + k);
  const base = [11, 5, 2, 3, 5, 5, 8, 4][type];
  q.fillStyle = PAL[base]; q.fillRect(0, 0, T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const n = r(x, y);
    if (type === GRASS) { if (n < 0.08) px(x, y, 5); else if (n > 0.97) px(x, y, 14); }
    if (type === WATER) { if ((x + y * 3 + v * 5) % 11 === 0 && n < 0.5) { px(x, y, 8); px((x + 1) % T, y, 8); } }
    if (type === ROCK) { if (n < 0.2) px(x, y, 7); }
    if (type === FOREST) { if (n < 0.1) px(x, y, 0); }
    if (type === SWAMP || type === DEAD) { if (n < 0.12) px(x, y, 4); else if (n > 0.95) px(x, y, 1); }
    if (type === FORD) { if (n < 0.15) px(x, y, 13); }
  }
  // Runde Form mit Umriss und Licht von links oben: Baumkrone oder Felsbrocken.
  const blob = (cx, cy, rr, lit, mid, dark) => {
    for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
      const d = x * x + y * y;
      if (d > rr * rr + rr) continue;
      const rim = d > (rr - 1) * (rr - 1) + rr - 1 && x + y > -1;
      px(cx + x, cy + y, rim ? 0 : x + y < -rr / 2 ? lit : x + y > rr / 2 ? dark : mid);
    }
  };
  if (type === FOREST) {        // zwei Bäume pro Kachel
    for (const [cx, cy] of [[4 + v, 5], [11 - v, 10]]) {
      px(cx, cy + 4, 4); px(cx, cy + 5, 4);                 // Stamm
      blob(cx, cy, 4, 11, 5, 0);
    }
  }
  if (type === ROCK) blob(8, 8, 6, 10, 7, 3);   // ein großer Felsbrocken
  if (type === DEAD) {          // toter Baum: Stamm und zwei kahle Äste
    for (let y = 3; y < 14; y++) px(7 + v % 2, y, 4);
    for (let i = 0; i < 4; i++) { px(6 - i, 7 - i, 4); px(9 + i, 5 - i, 4); }
  }
  return c;
}
const tiles = [];
let mapImg = null;            // ganze Karte einmal vorgerendert
function buildMap() {
  genMap();
  for (let t = 0; t < TOP.length; t++) { tiles[t] = []; for (let v = 0; v < VAR; v++) tiles[t][v] = makeTile(t, v); }
  mapImg = document.createElement('canvas'); mapImg.width = MW * T; mapImg.height = MH * T;
  const q = mapImg.getContext('2d');
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
    q.drawImage(tiles[map[y * MW + x]][(hash2(x, y, SEED + 7) * VAR) | 0], x * T, y * T);
}
buildMap();
// 3D-Ansicht (gl.js). Ohne WebGL bleibt es bei der 2D-Ansicht.
R3 = window.initGL ? initGL(document.getElementById('g')) : null;
if (R3) { R3.resize(); R3.setWorld(buildWorld()); }

// ---------- Sprites als Code-Daten ----------
// Ein Zeichen = ein Pixel. Hex-Ziffer = Palettenindex, '.' = durchsichtig,
// 'X'/'Y' = Teamfarbe hell/dunkel (Farbtausch: ein Sprite, mehrere Figuren).
const SPR_HERO = [
  '......0000......',
  '.....0aaaa0.....',
  '....0afaaaa0....',
  '....0a0000a0....',
  '....0cc0c0c0....',
  '....0cccccc0....',
  '.....0cccc0..f..',
  '...00XXXXXX00f..',
  '..0cXXXYYXXXc0f.',
  '..0c0XXYYXX0c9f.',
  '..00.XXYYXX.090.',
  '....0XXXXXX0.0..',
  '....04444440....',
  '....0Y0..0Y0....',
  '....0Y0..0Y0....',
  '....000..000....',
];
// Laufbild 2: nur die Beine sind anders (Schritt).
const SPR_HERO_STEP = SPR_HERO.slice(0, 13).concat([
  '...0Y0....0Y0...',
  '..0Y0......0Y0..',
  '..000......000..',
]);
function makeSprite(rows, X, Y) {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const q = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    q.fillStyle = PAL[ch === 'X' ? X : ch === 'Y' ? Y : parseInt(ch, 16)];
    q.fillRect(x, y, 1, 1);
  }));
  return c;
}
// Weiße Silhouette eines Sprites (für den Treffer-Blitz).
function whiteOf(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const q = c.getContext('2d');
  q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in';
  q.fillStyle = PAL[15]; q.fillRect(0, 0, c.width, c.height);
  return c;
}

// ---------- Werte-Tabelle (alle Spielwerte an einer Stelle, später offen fürs Balancing) ----------
const STATS = {
  // hp = Leben, speed = Welt-Pixel/s, dmg = Schaden pro Schlag, range = Reichweite (Welt-Pixel), cd = Sekunden zwischen Schlägen
  // xp = Erfahrung beim Besiegen, gold = Beute
  hero:   { hp: 100, speed: 48, dmg: 10, range: 16, cd: 1.0 },
  wolf:   { hp: 60,  speed: 58, dmg: 6,  range: 14, cd: 0.8, xp: 15, gold: 2 },    // schnell, schwach
  goblin: { hp: 50,  speed: 40, dmg: 8,  range: 64, cd: 1.4, xp: 20, gold: 4 },    // Schütze: Pfeile aus Entfernung
  orc:    { hp: 150, speed: 40, dmg: 12, range: 16, cd: 1.0, xp: 40, gold: 8 },    // allein auf Level 1 kaum zu schaffen
  troll:  { hp: 320, speed: 32, dmg: 20, range: 18, cd: 1.6, xp: 90, gold: 15 },   // stark, langsam
  // Sumpf (WE3), Level 5–10
  spider: { hp: 140, speed: 62, dmg: 10, range: 14, cd: 0.9, xp: 45, gold: 6, poison: 4 },   // schnell, Gift: 4 Schaden/s für 4 s
  ghoul:  { hp: 380, speed: 34, dmg: 22, range: 16, cd: 1.3, xp: 70, gold: 10 },   // Moorleiche: zäh
  golem:  { hp: 900, speed: 28, dmg: 38, range: 20, cd: 1.8, xp: 180, gold: 30 },  // Sumpfgolem: Elite
};
const AGGRO = 48;          // Gegner greift an, wenn ein Held so nah kommt (Welt-Pixel)
const LEASH = 128;         // so weit verfolgt er, dann kehrt er heim und heilt sich
const RESPAWN = 30;        // Sekunden bis besiegte Gegner wieder auftauchen
const HERO_RESPAWN = 5;    // Sekunden bis ein gefallener Held im Lager aufsteht
const CAMP_R = 40;         // Radius des Lagers (schnelles Heilen)

// ---------- Held ----------
const walkable = t => t !== WATER && t !== ROCK && t !== BUILD;
const tileAt = (wx, wy) => {
  const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
  return tx < 0 || ty < 0 || tx >= MW || ty >= MH ? WATER : map[ty * MW + tx];
};
// Nächste Kachel eines Typs zu einer Wunschposition (spiralförmig suchen).
function findTile(type, tx, ty) {
  for (let r = 0; r < MW; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const x = tx + dx, y = ty + dy;
    if (x >= 0 && y >= 0 && x < MW && y < MH && map[y * MW + x] === type) return [x * T + T / 2, y * T + T / 2];
  }
  return [tx * T, ty * T];
}
function makeHero(type, tx, ty, X, Y) {
  const [x, y] = findTile(type, tx, ty);
  const st = STATS.hero;
  return { x, y, home: [x, y], tx: null, ty: null, speed: st.speed, hp: st.hp, maxHp: st.hp, st, target: null, cool: 0, swing: 0,
           face: 1, anim: 0, tc: [X, Y], img: [makeSprite(SPR_HERO, X, Y), makeSprite(SPR_HERO_STEP, X, Y)] };   // x/y = Fußpunkt, tx/ty = Laufziel
}
const hero = makeHero(GRASS, FW >> 1, MH >> 1, 6, 1);   // Rot, Mitte des Waldes
const hero2 = makeHero(FOREST, 8, 10, 8, 2);            // Blau, im Wald oben links
const heroes = [hero, hero2];

// ---------- Gegner: Ork ----------
const SPR_ORC = [
  '................',
  '.....000000.....',
  '....0XXXXXX0....',
  '...0X6XXXX6X0...',
  '...0XXXXXXXX0...',
  '...0XfXXXXfX0...',
  '....0XXXXXX0....',
  '..004444444400..',
  '.0XX44YY44XX0.7.',
  '.0XX04YY40XX07a.',
  '.000.4444.000a..',
  '....04444440....',
  '....01111110....',
  '....0X0..0X0....',
  '...0XX0..0XX0...',
  '...0000..0000...',
];
const SPR_COL = { wolf: [7, 3], goblin: [11, 5], orc: [11, 1], troll: [13, 8], spider: [1, 0], ghoul: [10, 3], golem: [7, 3] };   // 2D-Ansicht: Farbtausch des Ork-Bildes
const spriteCache = {};
function makeEnemy(kind, x, y) {
  const st = STATS[kind], img = spriteCache[kind] || (spriteCache[kind] = makeSprite(SPR_ORC, ...SPR_COL[kind]));
  return { kind, x, y, home: [x, y], tx: null, ty: null, speed: st.speed, hp: st.hp, maxHp: st.hp, st, target: null, cool: 0, swing: 0, face: -1, anim: 0, img: [img, img], enemy: true };
}
// Lager (Start): Lagerfeuer beim roten Held. Hier steht man nach dem Tod wieder auf.
const CAMP = [hero.x + 12, hero.y - 6];
// Zweites Lager am Sumpfrand, gleich hinter der Furt (WE3).
const CAMP2 = (() => { const [x, y] = findTile(SWAMP, Math.round(FORD_AT[0] / T) + 5, Math.round(FORD_AT[1] / T) - 1); return [x, y]; })();
const CAMPS = [CAMP, CAMP2];
const nearCamp = u => CAMPS.reduce((a, c) => Math.hypot(u.x - c[0], u.y - c[1]) < Math.hypot(u.x - a[0], u.y - a[1]) ? c : a);
// Fester Ork: ein paar Kacheln rechts unterhalb vom Lager (bekannt aus Stufe 1).
const orc = makeEnemy('orc', ...findTile(GRASS, (FW >> 1) + 6, (MH >> 1) + 4));
const enemies = [orc];
const allies = [];         // eigene Einheiten (Arbeiter, Soldaten) – econ.js / army.js
const structures = [];     // eigene Gebäude (Ziel für Gegner) – econ.js
const foeStructs = [];     // Gebäude der Orks (Ziel für Helden und Soldaten) – army.js
// Gegner-Lager per Seed: je weiter vom Lager, desto stärker (wie Gebiete nach Level in WoW).
(function placeCamps() {
  const camps = [[orc.x, orc.y]], far = (x, y, d) => camps.every(([a, b]) => Math.hypot(a - x, b - y) > d * T);
  for (let k = 0; k < 400 && camps.length < 10; k++) {
    const tx = (hash2(k, 1, SEED + 40) * FW) | 0, ty = (hash2(k, 2, SEED + 40) * MH) | 0;
    if (map[ty * MW + tx] !== GRASS) continue;
    const x = tx * T + 8, y = ty * T + 8, d = Math.hypot(x - CAMP[0], y - CAMP[1]) / T;
    if (d < 7 || !far(x, y, 6)) continue;
    camps.push([x, y]);
    const r = hash2(k, 3, SEED + 40);
    const group = d < 12 ? ['wolf', 'wolf', 'wolf'].slice(0, 2 + (r > 0.5))
                : d < 18 ? (r > 0.5 ? ['goblin', 'goblin'] : ['wolf', 'goblin'])
                : d < 24 ? ['orc', 'goblin'].slice(0, 1 + (r > 0.4)) : ['troll'];
    group.forEach((kind, i) => {
      const [ex, ey] = findTile(GRASS, tx + [0, 1, -1][i], ty + [0, 1, 1][i]);
      enemies.push(makeEnemy(kind, ex, ey));
    });
  }
  // Sumpf (WE3): je weiter von der Furt, desto stärker.
  const sc = [CAMP2];
  for (let k = 0; k < 600 && sc.length < 12; k++) {
    const tx = FW + 3 + ((hash2(k, 1, SEED + 41) * (MW - FW - 4)) | 0), ty = (hash2(k, 2, SEED + 41) * MH) | 0;
    if (map[ty * MW + tx] !== SWAMP) continue;
    const x = tx * T + 8, y = ty * T + 8, d = Math.hypot(x - CAMP2[0], y - CAMP2[1]) / T;
    if (d < 6 || !sc.every(([a, b]) => Math.hypot(a - x, b - y) > 6 * T)) continue;
    sc.push([x, y]);
    const r = hash2(k, 3, SEED + 41);
    const group = d < 16 ? ['spider', 'spider'].slice(0, 1 + (r > 0.4)) : d < 30 || r < 0.5 ? (r > 0.5 ? ['ghoul', 'spider'] : ['ghoul']) : ['golem'];
    group.forEach((kind, i) => enemies.push(makeEnemy(kind, ...findTile(SWAMP, tx + [0, 1, -1][i], ty + [0, 1, 1][i]))));
  }
})();

function drawUnit(u) {
  // Schatten, dann Figur mit Füßen auf (x, y).
  g.fillStyle = 'rgba(20,12,28,.45)';
  g.beginPath(); g.ellipse(u.x, u.y - 1, 6, 2, 0, 0, 7); g.fill();
  // 2-Bild-Animation nur beim Laufen; Blickrichtung per Spiegeln (face = 1 rechts, -1 links).
  const fr = u.moving ? Math.floor(u.anim * 6) % 2 : 0;
  const img = u.flash > 0 ? (u.white || (u.white = u.img.map(whiteOf)))[fr] : u.img[fr];   // Treffer: kurz weiß
  g.save(); g.translate(Math.round(u.x + (u.swing > 0 ? 2 * u.face : 0)), 0); g.scale(u.face, 1);   // kurzer Ausfallschritt beim Schlag
  g.drawImage(img, -8, Math.round(u.y - 16));
  g.restore();
  drawHpBar(u);
}
// Lebensbalken über der Figur: dunkler Rahmen, rot = fehlend, grün = vorhanden.
function drawHpBar(u) {
  const w = 14, x = Math.round(u.x - w / 2), y = Math.round(u.y - 20);
  const f = Math.max(0, u.hp / u.maxHp);
  g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, w + 2, 4);
  // Eigene: grün (heller Streifen oben, hebt sich vom Gras ab). Gegner: rot, wie in LoL.
  const [lo, hi, miss] = u.enemy ? [6, 9, 1] : [11, 14, 6];
  g.fillStyle = PAL[miss]; g.fillRect(x, y, w, 2);
  g.fillStyle = PAL[lo]; g.fillRect(x, y, Math.round(w * f), 2);
  g.fillStyle = PAL[hi]; g.fillRect(x, y, Math.round(w * f), 1);
}

// ---------- Kamera ----------
// Zoom = CSS-Pixel pro Welt-Pixel. Hineingezoomt folgt die Kamera dem gewählten Held,
// herausgezoomt (Strategie-Ansicht) steht sie frei und lässt sich verschieben.
const VIEW_TILES = 10;   // Standard-Zoom: so viele Kacheln auf der kurzen Bildschirmseite
let sel = hero;          // gewählter Held
const cam = { x: hero.x, y: hero.y, zoom: 1, fly: 0 };   // fly > 0: Kamera fliegt gerade zum Held
const zDef = () => Math.min(W, H) / (VIEW_TILES * T);
const zMin = () => Math.min(W / (MW * T), H / (MH * T)) * (R3 ? 0.88 : 1);   // ganze Karte passt auf den Schirm (3D: vorderer Rand ist breiter)
const zMax = () => zDef() * 2;
const following = () => cam.zoom >= (zMin() + zDef()) / 2;
cam.zoom = zDef();
let lastDef = zDef();
window.addEventListener('resize', () => { cam.zoom *= zDef() / lastDef; lastDef = zDef(); clampCam(); });

// Zoomen um einen Bildschirmpunkt: der Weltpunkt darunter bleibt, wo er ist.
function zoomAt(z, sx, sy) {
  const [wx, wy] = toWorld(sx, sy);
  cam.zoom = Math.max(zMin(), Math.min(zMax(), z));
  if (!following()) { const [ax, ay] = toWorld(sx, sy); cam.x += wx - ax; cam.y += wy - ay; }   // Punkt unter den Fingern bleibt
  clampCam();
}
function clampCam() {
  const hw = W / 2 / cam.zoom, hh = H / 2 / cam.zoom;
  cam.x = MW * T <= hw * 2 ? MW * T / 2 : Math.max(hw, Math.min(MW * T - hw, cam.x));
  cam.y = MH * T <= hh * 2 ? MH * T / 2 : Math.max(hh, Math.min(MH * T - hh, cam.y));
}
// Kamera folgt dem Held weich und bleibt in der Karte (kein schwarzer Rand).
function updateCam(dt) {
  if (cam.fly > 0) {            // Flug: weich auf Standard-Zoom und zum Held
    const k = 1 - Math.exp(-6 * dt);
    cam.zoom += (zDef() - cam.zoom) * k;
    cam.x += (sel.x - cam.x) * k; cam.y += (sel.y - 8 + camLift - cam.y) * k;
    cam.fly -= dt;
  } else if (following()) {
    const k = 1 - Math.exp(-8 * dt);
    cam.x += (sel.x - cam.x) * k; cam.y += (sel.y - 8 + camLift - cam.y) * k;
  }
  clampCam();
}

function draw() {
  if (R3) return draw3d();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = PAL[0];
  g.fillRect(0, 0, W, H);
  // Welt-Transformation: auf ganze Gerätepixel runden, sonst flimmern die Kachelkanten.
  const s = cam.zoom * DPR;
  const ox = Math.round(W * DPR / 2 - cam.x * s), oy = Math.round(H * DPR / 2 - cam.y * s);
  g.setTransform(s, 0, 0, s, ox, oy);
  g.imageSmoothingEnabled = false;
  g.drawImage(mapImg, 0, 0);
  drawMarker();
  drawSelection();
  for (const u of alive().sort((a, b) => a.y - b.y)) drawUnit(u);   // Besiegte verschwinden
  drawUI();
}
const alive = () => [...heroes, ...allies, ...enemies].filter(u => u.hp > 0);
function drawUI() {
  drawBar();
  drawRpg();
  drawQuest();
  drawChar();
  runHooks('ui');
  drawMute();
  drawGear();
  drawFloats();
  drawJoy();
  drawVersion();
  if (shopOpen) drawShop();                   // Laden-Fenster (rpg.js) liegt über allem
  drawDialog();                               // Quest-Fenster (quest.js)
  drawEditor();                               // Charakter-Editor (char.js)
  runHooks('top');
}
// 3D: Welt per WebGL, darüber diese Leinwand durchsichtig für Figuren (vorerst 2D-Bilder), Balken, Knöpfe.
function draw3d() {
  const m = new Mesh();
  for (const u of alive()) unitMesh(m, u, u.tc || [9, 1]);   // Besiegte verschwinden
  for (const c of CAMPS) campMesh(m, c[0], c[1], performance.now() / 1000);
  for (const a of shots) arrowMesh(m, a);
  rpgMesh(m);
  runHooks('mesh', m);
  R3.draw(m);
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.clearRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  drawGroundRing(marker && marker.t > 0 ? marker : null);
  drawGroundRing({ x: sel.x, y: sel.y, sel: true });
  for (const u of alive()) drawHpBar3d(u);
  drawUI();
}
// Ring flach auf dem Boden (Auswahl gelb, Tipp-Markierung gelb/rot und wachsend).
function drawGroundRing(m) {
  if (!m) return;
  let r = 7, a = 1, c = 14;
  if (!m.sel) { const k = m.t / 0.6; r = 4 + 6 * (1 - k); a = k; c = m.foe ? 6 : 14; }
  g.globalAlpha = a; g.strokeStyle = PAL[c]; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i <= 16; i++) { const w = i / 16 * Math.PI * 2, [sx, sy] = toScreen(m.x + Math.cos(w) * r, m.y + Math.sin(w) * r * 0.8); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }
  g.stroke(); g.globalAlpha = 1;
}
function drawHpBar3d(u) {
  const [sx, sy, k] = toScreen(u.x, u.y, MODEL[u.kind || 'hero'].hp), w = Math.round(14 * k), h = Math.max(2, Math.round(2 * k));
  const x = Math.round(sx - w / 2), y = Math.round(sy), f = Math.max(0, u.hp / u.maxHp);
  const [lo, hi, miss] = u.enemy ? [6, 9, 1] : [11, 14, 6];
  g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle = PAL[miss]; g.fillRect(x, y, w, h);
  g.fillStyle = PAL[lo]; g.fillRect(x, y, Math.round(w * f), h);
  g.fillStyle = PAL[hi]; g.fillRect(x, y, Math.round(w * f), Math.max(1, h >> 1));
}

function drawVersion() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.font = '12px monospace';
  g.fillStyle = PAL[10];
  g.textAlign = 'center'; g.textBaseline = 'bottom';
  g.fillText(VERSION, W / 2, H - 4);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
function update(dt) {
  updateMusic();
  updateFx(dt);
  updateJoy();
  for (const h of heroes) life(h, dt);
  for (const h of heroes) if (h.hp > 0) fight(h, dt);
  for (const e of enemies) guard(e, dt);
  for (const u of [...heroes, ...allies, ...enemies]) if (u.hp > 0) moveUnit(u, dt);
  updateShots(dt);
  updateRpg(dt);
  runHooks('update', dt);
  updateCam(dt);
  if (marker) marker.t -= dt;
}

// ---------- Kampf ----------
// Ziel zu weit weg: hinlaufen. In Reichweite: stehen bleiben und im Takt zuschlagen.
function fight(u, dt) {
  u.cool -= dt; u.swing -= dt;
  // Auto-Angriff: Held steht still (kein Laufziel, kein Joystick) und ein Gegner ist in Reichweite.
  if (!u.target && u.tx === null && !u.jx && !u.jy)
    u.target = enemies.find(e => e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) <= (u.range || u.st.range)) || null;
  const t = u.target;
  if (!t) return;
  if (t.hp <= 0 || u.jx || u.jy) { u.target = null; return; }   // tot oder Spieler steuert per Joystick
  const d = Math.hypot(t.x - u.x, t.y - u.y) - (t.r || 0);         // Gebäude: Abstand zum Rand
  if (d > (u.range || u.st.range)) { u.tx = t.x; u.ty = t.r ? t.y + t.r + 6 : t.y; return; }
  u.tx = u.ty = null;
  u.face = t.x < u.x ? -1 : 1;
  if (u.cool <= 0) { heroAttack(u, t); u.cool = u.acd || u.st.cd; u.swing = 0.12; }   // Klasse: Nah- oder Fernkampf (rpg.js)
}

// Gegner: greift an, wer nahe kommt (oder ihn schlägt), verfolgt bis LEASH und kehrt dann heim (heilt sich dabei).
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function guard(e, dt) {
  e.cool -= dt; e.swing -= dt;
  if (e.hp <= 0) { if ((e.respawn -= dt) <= 0) respawnEnemy(e); return; }
  if (e.frozen > 0) { e.frozen -= dt; e.tx = e.ty = null; return; }   // eingefroren (Frostnova)
  if (e.ai) return e.ai(e, dt);              // eigenes Verhalten (Ork-Angriffswellen, army.js)
  const hd = Math.hypot(e.x - e.home[0], e.y - e.home[1]);
  if (e.back) {
    e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.5 * dt);
    if (hd < 4) { e.back = false; e.tx = e.ty = null; } else { e.tx = e.home[0]; e.ty = e.home[1]; }
    return;
  }
  if (hd > LEASH) { e.back = true; e.target = null; return; }
  let t = e.target && e.target.hp > 0 ? e.target : null, bd = AGGRO;
  if (!t) for (const h of [...heroes, ...allies, ...structures]) { const d = dist(h, e) - (h.r || 0); if (h.hp > 0 && d <= bd) { t = h; bd = d; } }
  e.target = t;
  if (!t) { if (hd > 4) e.back = true; return; }
  if (dist(t, e) - (t.r || 0) > e.st.range) { e.tx = t.x; e.ty = t.y + (t.r ? t.r + 4 : 0); return; }
  e.tx = e.ty = null;
  e.face = t.x < e.x ? -1 : 1;
  if (e.cool <= 0) {
    e.cool = e.st.cd; e.swing = 0.12;
    if (e.st.range > 30) shots.push({ x: e.x, y: e.y, h: 10, t, dmg: e.st.dmg, src: e });   // Schütze: Pfeil
    else hit(t, e.st.dmg, e);
  }
}
function respawnEnemy(e) {
  [e.x, e.y] = e.home; e.hp = e.maxHp; e.back = false; e.target = null; e.tx = e.ty = null; e.pathKey = null; e.flash = 0;
}
// Pfeile fliegen zum Ziel und treffen dort.
const shots = [];
function updateShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const a = shots[i], d = dist(a, a.t), st = 150 * dt;
    if (a.t.hp <= 0) { shots.splice(i, 1); continue; }
    if (d <= st) { hit(a.t, a.dmg, a.src, a.crit); shots.splice(i, 1); continue; }
    a.x += (a.t.x - a.x) / d * st; a.y += (a.t.y - a.y) / d * st;
  }
}
// Held: gefallen -> nach HERO_RESPAWN s im Lager. Im Lager schnell heilen.
function life(h, dt) {
  if (h.hp <= 0) {
    if ((h.dead -= dt) <= 0) {
      const c = nearCamp(h);                       // näheres Lager (WE3)
      [h.x, h.y] = [c[0] - 10 + 20 * heroes.indexOf(h), c[1] + 12]; h.hp = h.maxHp; h.pathKey = null; h.flash = 0; h.poison = 0;
      if (h === sel) cam.fly = 1.2;
    }
    return;
  }
  const c = nearCamp(h);
  if (Math.hypot(h.x - c[0], h.y - c[1]) < CAMP_R) { h.hp = Math.min(h.maxHp, h.hp + 15 * dt); h.poison = 0; }
  if (h.poison > 0) {                              // Gift der Moorspinne: 1 Treffer pro Sekunde
    h.poison -= dt; h.pt = (h.pt || 0) + dt;
    if (h.pt >= 1) { h.pt -= 1; hit(h, h.poisonDmg, null); }
  }
}
// ---------- Ton (ZzFX, MIT, siehe CREDITS.md) ----------
// Handys erlauben Ton erst nach einer Berührung: beim ersten Tipp den Audio-Kontext wecken.
const SFX = {
  swing: [.6, 0, 260, 0, .01, .06, 4, 1, -8],        // Schlag des Helden (kurzes Rauschen)
  hurt:  [.8, 0, 140, 0, .02, .12, 2, 1, -4, 0, 0, 0, 0, 1], // Held wird getroffen (tiefes Knurren)
  win:   [.8, 0, 523, .01, .25, .3, 1, 1, 0, 0, 262, .1],    // Sieg: Ton springt nach oben
  lose:  [.8, 0, 220, .01, .3, .5, 2, 1, -2],         // Niederlage: Ton fällt
};
let muted = false;         // Stumm-Knopf (wird nicht gespeichert)
function sfx(n) { if (!muted && zzfxX.state === 'running') zzfx(...SFX[n]); }
function unlockAudio() { if (zzfxX.state !== 'running') zzfxX.resume(); }
// Musik: 8 Takte × 8 Achtel, A-Moll-Pentatonik, Melodie + Bass (Tracker-Stil).
// Buchstabe = Ton (a c d e g A = Halbtöne 0 3 5 7 10 12 über A4), '.' = Pause.
const MEL = 'e.e.d.c.d.c.a...c.d.e.g.e.d.c...A.g.e.g.e.d.c.d.e.c.d.a.a.......';
const NOTE = { a: 0, c: 3, d: 5, e: 7, g: 10, A: 12 };
const BASS = [0, 0, -4, -2, 0, 0, -4, -5];  // Grundton je Takt (Am Am F G Am Am F E)
const STEP = 0.25;                          // Achtel bei 120 BPM -> Loop 16 s
let mStep = 0, mNext = 0;
function updateMusic() {
  if (muted || zzfxX.state !== 'running') { mNext = zzfxX.currentTime; return; }
  while (zzfxX.currentTime >= mNext) {
    const i = mStep % 64, n = MEL[i];
    if (n !== '.') zzfx(.35, 0, 440 * 2 ** (NOTE[n] / 12), .01, .08, .1, 2, .6);
    if (i % 2 === 0) zzfx(.5, 0, 110 * 2 ** ((BASS[i >> 3] + (i % 4 ? 12 : 0)) / 12), .01, .1, .1, 1);
    mStep++; mNext += STEP;
    if (zzfxX.currentTime - mNext > 1) mNext = zzfxX.currentTime;  // nach Pause nicht nachholen
  }
}
// ---------- Treffer-Effekte ----------
const floats = [];        // aufsteigende Schadenszahlen {x, y, t, txt, c}
function hit(t, dmg, src, crit) {
  if (t.hp <= 0) return;
  if (!t.enemy && t.armor) dmg = Math.max(1, Math.round(dmg * (1 - t.armor / 100)));   // Rüstungs-Talente
  if (t.enemy && src && src.leech) src.hp = Math.min(src.maxHp, src.hp + dmg * src.leech / 100);   // Lebensraub
  if (!t.enemy && src && src.st && src.st.poison) { t.poison = 4; t.poisonDmg = src.st.poison; }   // Gift (WE3)
  if (t.enemy && src && src.dlog) src.dlog.push([performance.now(), Math.min(dmg, t.hp)]);   // Kampf-Statistik (BA2)
  t.hp = Math.max(0, t.hp - dmg);
  t.flash = 0.1;
  sfx(t.enemy ? 'swing' : 'hurt');
  if (t.enemy && src && !t.back) t.target = t.target || src;      // Gegner wehrt sich gegen den Angreifer
  if (t.hp === 0) {
    t.tx = t.ty = null; t.target = null; t.jx = t.jy = 0;
    if (t.enemy) { t.respawn = RESPAWN; onKill(t, src); }
    else if (t.onDeath) t.onDeath();          // Einheit/Gebäude (econ.js, army.js)
    else { t.dead = HERO_RESPAWN; sfx('lose'); }
  }
  floats.push({ x: t.x, y: t.y, h: 20, t: 0.8, txt: '-' + dmg + (crit ? '!' : ''), c: crit ? 14 : t.enemy ? 15 : 6 });   // Gegner: weiß, Held: rot, kritisch: gelb
}
function updateFx(dt) {
  for (const u of [...heroes, ...enemies]) u.flash = (u.flash || 0) - dt;
  for (const f of floats) { f.t -= dt; f.h += 14 * dt; }
  for (let i = floats.length - 1; i >= 0; i--) if (floats[i].t <= 0) floats.splice(i, 1);
}
function drawFloats() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.font = 'bold 14px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const f of floats) {
    const [sx, sy] = toScreen(f.x, f.y, f.h);
    g.globalAlpha = Math.min(1, f.t / 0.4);   // verblasst in der zweiten Hälfte
    g.fillStyle = PAL[0]; g.fillText(f.txt, sx + 1, sy + 1);
    g.fillStyle = PAL[f.c]; g.fillText(f.txt, sx, sy);
  }
  g.globalAlpha = 1;
}

// ---------- Laufen ----------
function moveUnit(u, dt) {
  u.moving = false;
  if (u.jx || u.jy) return moveJoy(u, dt);
  if (u.tx === null) return;
  u.moving = true;
  const step = u.speed * dt;
  u.anim += dt;
  // Wegsuche: Wegpunkte zum Ziel (neu berechnen, wenn das Ziel auf eine andere Kachel wandert).
  const key = tileKey(u.tx, u.ty);
  if (u.pathKey !== key) { u.path = findPath(u.x, u.y, u.tx, u.ty); u.pathKey = key; }
  const last = u.path.length ? u.path[u.path.length - 1] : null;
  if (last && last.goal) { last[0] = u.tx; last[1] = u.ty; }     // Ziel bewegt sich innerhalb der Kachel (z. B. Gegner)
  const wp = u.path[0];
  if (!wp) { u.tx = u.ty = null; u.pathKey = null; return; }
  const ex = wp[0] - u.x, ey = wp[1] - u.y, d = Math.hypot(ex, ey);
  if (Math.abs(ex) > 0.2 * d) u.face = ex < 0 ? -1 : 1;
  if (d <= step) { u.x = wp[0]; u.y = wp[1]; u.path.shift(); if (!u.path.length) { u.tx = u.ty = null; u.pathKey = null; } return; }
  const nx = u.x + ex / d * step, ny = u.y + ey / d * step;
  // Wasser/Fels: stehen bleiben statt zittern (Ziel verwerfen). Füße links und rechts prüfen.
  if (!free(nx, ny)) { u.tx = u.ty = null; u.pathKey = null; return; }
  u.x = nx; u.y = ny;
}
// ---------- Wegsuche (A* auf den Kacheln, 8 Richtungen, keine Ecken schneiden) ----------
const free = (x, y) => walkable(tileAt(x - 4, y)) && walkable(tileAt(x + 4, y));   // Füße links und rechts
const tileKey = (x, y) => Math.floor(x / T) + Math.floor(y / T) * MW;
const walkT = (tx, ty) => tx >= 0 && ty >= 0 && tx < MW && ty < MH && walkable(map[ty * MW + tx]);
// Gerade Linie frei? (für Abkürzungen zwischen Wegpunkten)
function lineFree(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 3);
  for (let i = 1; i <= n; i++) if (!free(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
}
function findPath(sx, sy, gx, gy) {
  if (lineFree(sx, sy, gx, gy)) return [Object.assign([gx, gy], { goal: true })];
  const s = tileKey(sx, sy), gtx = Math.floor(gx / T), gty = Math.floor(gy / T);
  const h = i => { const dx = Math.abs(i % MW - gtx), dy = Math.abs((i / MW | 0) - gty); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  const gs = new Float32Array(MW * MH).fill(1e9), from = new Int32Array(MW * MH).fill(-1), done = new Uint8Array(MW * MH);
  const open = [s]; gs[s] = 0;
  let best = s;
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (gs[open[i]] + h(open[i]) < gs[open[bi]] + h(open[bi])) bi = i;
    const c = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    if (done[c]) continue; done[c] = 1;
    if (h(c) < h(best)) best = c;
    if (h(c) === 0) break;
    const cx = c % MW, cy = c / MW | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy;
      if (!walkT(nx, ny) || (dx && dy && (!walkT(cx + dx, cy) || !walkT(cx, cy + dy)))) continue;
      const n = ny * MW + nx, g2 = gs[c] + (dx && dy ? 1.41 : 1);
      if (g2 < gs[n]) { gs[n] = g2; from[n] = c; open.push(n); }
    }
  }
  // Kacheln zurückverfolgen -> Mittelpunkte; Ziel nur übernehmen, wenn erreichbar, sonst nächster Punkt.
  const pts = [];
  for (let c = best; c !== s && c >= 0; c = from[c]) pts.unshift([(c % MW) * T + T / 2, (c / MW | 0) * T + T / 2]);
  if (best === gty * MW + gtx && free(gx, gy)) pts.push(Object.assign([gx, gy], { goal: true }));
  // Abkürzen: Wegpunkte überspringen, solange die gerade Linie frei ist.
  const out = []; let px = sx, py = sy, i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !lineFree(px, py, pts[j][0], pts[j][1])) j--;
    out.push(pts[j]); [px, py] = pts[j]; i = j + 1;
  }
  return out;
}
// Joystick: jx/jy = Richtung * Stärke (0..1). Hindernis: stehen bleiben.
function moveJoy(u, dt) {
  u.tx = u.ty = null;
  const nx = u.x + u.jx * u.speed * dt, ny = u.y + u.jy * u.speed * dt;
  if (Math.abs(u.jx) > 0.2 * Math.hypot(u.jx, u.jy)) u.face = u.jx < 0 ? -1 : 1;
  if (!free(nx, ny)) return;
  u.anim += dt * Math.hypot(u.jx, u.jy); u.moving = true;
  u.x = nx; u.y = ny;
}

// ---------- Eingabe (Pointer Events: Touch und Maus in einem Pfad) ----------
// Handy: Tippen = laufen. PC: Rechtsklick = laufen (Linksklick bleibt fürs Auswählen frei).
let marker = null;   // Tipp-Markierung {x, y, t}
const toWorld = (sx, sy) => R3 ? R3.toWorld(sx, sy) : [cam.x + (sx - W / 2) / cam.zoom, cam.y + (sy - H / 2) / cam.zoom];
// Weltpunkt (Höhe h) -> Bildschirm [sx, sy, Pixel pro Welt-Pixel].
const toScreen = (wx, wy, h = 0) => R3 ? R3.project(wx, wy, h) : [W / 2 + (wx - cam.x) * cam.zoom, H / 2 + (wy - h - cam.y) * cam.zoom, cam.zoom];
function command(sx, sy) {
  if (sel.hp <= 0) return;                    // gefallener Held wartet aufs Wiederbeleben
  const [wx, wy] = toWorld(sx, sy);
  if (runHooks('cmd', wx, wy, sx, sy)) return;  // Gebäude, Arbeiter, Armee
  if (rpgCommand(wx, wy)) return;             // Händler (rpg.js)
  const foe = enemyAt(wx, wy);
  if (foe) { sel.target = foe; marker = { x: foe.x, y: foe.y, t: 0.6, foe: true }; return; }   // Gegner: angreifen
  sel.target = null;
  sel.tx = wx; sel.ty = wy;
  marker = { x: wx, y: wy, t: 0.6 };
}
// Gegner unter einem Weltpunkt (großzügig, damit der Finger trifft).
const enemyAt = (wx, wy) => enemies.find(u => u.hp > 0 && Math.abs(wx - u.x) < 10 && wy > u.y - Math.max(18, MODEL[u.kind].hp - 6) && wy < u.y + 4)
  || foeStructs.find(b => b.hp > 0 && Math.abs(wx - b.x) < b.r + 2 && wy > b.y - b.r - 20 && wy < b.y + b.r + 3);
// Steuerung auf dem Handy: 'tap' = zum Punkt laufen, 'joy' = Daumen-Joystick (gespeichert).
let ctrl = localStorage.getItem('ctrl') || 'tap';
// Joystick: Kreis an der Berührungsstelle; Abstand Daumen–Mitte bestimmt das Tempo.
const JOY_R = 50;         // CSS-Pixel bis volles Tempo
let joy = null;           // {id, ox, oy, x, y}
function updateJoy() {
  for (const h of heroes) if (h !== sel) h.jx = h.jy = 0;
  if (!joy) { sel.jx = sel.jy = 0; return; }
  const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy);
  const f = d < 4 ? 0 : Math.min(1, d / JOY_R);
  sel.jx = d ? dx / d * f : 0; sel.jy = d ? dy / d * f : 0;
}
function drawJoy() {
  if (!joy) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy), k = d > JOY_R ? JOY_R / d : 1;
  g.globalAlpha = 0.5;
  g.strokeStyle = PAL[15]; g.lineWidth = 2;
  g.beginPath(); g.arc(joy.ox, joy.oy, JOY_R, 0, 7); g.stroke();
  g.fillStyle = PAL[15];
  g.beginPath(); g.arc(joy.ox + dx * k, joy.oy + dy * k, 16, 0, 7); g.fill();
  g.globalAlpha = 1;
}
// Finger/Maus verfolgen: Tippen, Wischen (Karte schieben) und Zwei-Finger-Zoom unterscheiden.
const ptrs = new Map();   // pointerId -> {x, y, sx, sy, time, moved}
let dragBox = null;       // PC-Auswahlrahmen [x0, y0, x1, y1] (Bildschirm)
let pinch = null;         // {d, zoom} beim Start des Zwei-Finger-Zooms
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId);
  unlockAudio();
  if (!menuOpen && runHooks('down', e.clientX, e.clientY)) return;   // Fenster/Knöpfe späterer Dateien
  if (rpgDown(e.clientX, e.clientY)) return;     // Fähigkeits-Knöpfe, Inventar, Laden (rpg.js)
  if (e.pointerType === 'mouse' && e.button === 2) { if (!inUI(e.clientX, e.clientY)) command(e.clientX, e.clientY); return; }
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, time: performance.now(), moved: false,
    box: e.pointerType === 'mouse' && e.button === 0 && !inUI(e.clientX, e.clientY) });   // PC: linke Taste ziehen = Auswahlrahmen
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: cam.zoom };
    for (const p of ptrs.values()) p.moved = true;    // kein Tippen mehr aus diesen Fingern
    joy = null;                                       // zweiter Finger: Zoom statt Joystick
  } else if (ptrs.size === 1 && e.pointerType !== 'mouse' && ctrl === 'joy' && following() && !inUI(e.clientX, e.clientY)) {
    joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  }
});
cv.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  p.x = e.clientX; p.y = e.clientY;
  if (Math.hypot(p.x - p.sx, p.y - p.sy) > 12) p.moved = true;
  if (joy && joy.id === e.pointerId) { joy.x = p.x; joy.y = p.y; }
  else if (pinch && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    zoomAt(pinch.zoom * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    for (const q of ptrs.values()) { q.lx = q.x; q.ly = q.y; }
  } else if (p.box) {
    if (p.moved) dragBox = [p.sx, p.sy, p.x, p.y];
  } else if (ptrs.size === 1 && p.moved && !following()) {
    const [ax, ay] = toWorld(p.lx ?? p.sx, p.ly ?? p.sy), [bx, by] = toWorld(p.x, p.y);
    cam.x += ax - bx; cam.y += ay - by; clampCam();                  // Karte schieben: Boden klebt am Finger (ab Berührungspunkt)
    p.lx = p.x; p.ly = p.y;
  }
});
function endPtr(e) {
  const p = ptrs.get(e.pointerId); if (!p) return;
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = null;
  if (joy && joy.id === e.pointerId) { joy = null; if (p.moved) return; }   // ohne Ziehen war es ein Tipp (z. B. auf den Ork)
  if (dragBox) { const b = dragBox; dragBox = null; runHooks('box', Math.min(b[0], b[2]), Math.min(b[1], b[3]), Math.max(b[0], b[2]), Math.max(b[1], b[3])); return; }
  if (e.type !== 'pointerup' || p.moved || performance.now() - p.time > 500) return;
  if (uiHit(e.clientX, e.clientY)) return;                          // Zahnrad / Menü
  if (barHit(e.clientX, e.clientY)) return;                         // Heldenleiste
  if (e.pointerType === 'mouse') leftClick(e.clientX, e.clientY);   // Linksklick: auswählen
  else if (ctrl === 'tap' || !following() || enemyAt(...toWorld(e.clientX, e.clientY))) command(e.clientX, e.clientY);   // Tippen: laufen / Gegner angreifen
}
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(cam.zoom * Math.pow(1.15, -e.deltaY / 100), e.clientX, e.clientY); }, { passive: false });
// PC-Linksklick auf einen Helden wählt ihn aus.
function leftClick(sx, sy) {
  const [wx, wy] = toWorld(sx, sy);
  if (runHooks('left', wx, wy)) return;
  if (rpgCommand(wx, wy)) return;
  const h = heroes.find(h => Math.abs(wx - h.x) < 8 && wy > h.y - 16 && wy < h.y + 1);
  if (h) select(h);
}

function drawMarker() {
  if (!marker || marker.t <= 0) return;
  const k = marker.t / 0.6;
  g.strokeStyle = PAL[marker.foe ? 6 : 14]; g.globalAlpha = k; g.lineWidth = 1;
  g.beginPath(); g.ellipse(marker.x, marker.y, 3 + 5 * (1 - k), 1.5 + 2.5 * (1 - k), 0, 0, 7); g.stroke();
  g.globalAlpha = 1;
}

// ---------- Heldenleiste (Porträts links oben) ----------
const BAR = { x: 8, y: 8, size: 44, gap: 8 };
const slot = i => [BAR.x, BAR.y + i * (BAR.size + BAR.gap)];
const barIndex = (sx, sy) => heroes.findIndex((h, i) => { const [x, y] = slot(i); return sx >= x && sx < x + BAR.size && sy >= y && sy < y + BAR.size; });
const inBar = (sx, sy) => barIndex(sx, sy) >= 0;
const inUI = (sx, sy) => inBar(sx, sy) || inGear(sx, sy) || inMute(sx, sy) || menuOpen;

// ---------- Einstellungen (Zahnrad oben rechts) ----------
let menuOpen = false;
const GEAR = 44;
const gearPos = () => [W - GEAR - 8, 8];
const mutePos = () => [W - GEAR - 8, 16 + GEAR];          // Ton-Knopf unter dem Zahnrad
const inMute = (sx, sy) => { const [x, y] = mutePos(); return sx >= x && sx < x + GEAR && sy >= y && sy < y + GEAR; };
const inGear = (sx, sy) => { const [x, y] = gearPos(); return sx >= x && sx < x + GEAR && sy >= y && sy < y + GEAR; };
const MENU = { w: 220, get h() { return 44 + (3 + MENU_EXTRA.length) * 40 + 16; } };
const MENU_EXTRA = [];     // weitere Menüpunkte [Text, Funktion] aus späteren Dateien
const menuBox = () => [(W - MENU.w) / 2, (H - MENU.h) / 2];
const OPTS = [['tap', 'Tippen'], ['joy', 'Joystick']];
const optBox = i => { const [x, y] = menuBox(); return [x + 16, y + 44 + i * 40, MENU.w - 32, 32]; };
let delAsk = false;        // „Spielstand löschen“ braucht zwei Tipps
// Gibt true zurück, wenn der Tipp vom Menü verbraucht wurde.
function uiHit(sx, sy) {
  if (!menuOpen) delAsk = false;
  if (!menuOpen && inMute(sx, sy)) { muted = !muted; return true; }
  if (inGear(sx, sy)) { menuOpen = !menuOpen; return true; }
  if (!menuOpen) return false;
  OPTS.forEach(([id], i) => {
    const [x, y, w, h] = optBox(i);
    if (sx >= x && sx < x + w && sy >= y && sy < y + h) { ctrl = id; localStorage.setItem('ctrl', id); }
  });
  MENU_EXTRA.forEach(([, fn], i) => { const [x, y, w, h] = optBox(2 + i); if (sx >= x && sx < x + w && sy >= y && sy < y + h) { menuOpen = false; fn(); } });
  const [x, y, w, h] = optBox(2 + MENU_EXTRA.length);
  if (sx >= x && sx < x + w && sy >= y + 8 && sy < y + h + 8) { if (delAsk) resetSave(); delAsk = true; } else delAsk = false;
  return true;                               // offenes Menü schluckt alle Tipps
}
function drawMute() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [x, y] = mutePos();
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, GEAR + 4, GEAR + 4);
  g.fillStyle = PAL[3]; g.fillRect(x - 1, y - 1, GEAR + 2, GEAR + 2);
  g.fillStyle = PAL[2]; g.fillRect(x, y, GEAR, GEAR);
  g.fillStyle = PAL[10];                     // Lautsprecher
  g.fillRect(x + 9, y + 17, 7, 10);
  g.beginPath(); g.moveTo(x + 15, y + 17); g.lineTo(x + 23, y + 10); g.lineTo(x + 23, y + 34); g.lineTo(x + 15, y + 27); g.fill();
  g.lineWidth = 3;
  if (muted) {                               // rotes Kreuz = stumm
    g.strokeStyle = PAL[6];
    g.beginPath(); g.moveTo(x + 27, y + 16); g.lineTo(x + 37, y + 28); g.moveTo(x + 37, y + 16); g.lineTo(x + 27, y + 28); g.stroke();
  } else {                                   // Schallwellen = Ton an
    g.strokeStyle = PAL[10];
    for (const r of [6, 12]) { g.beginPath(); g.arc(x + 23, y + 22, r, -0.8, 0.8); g.stroke(); }
  }
}
function drawGear() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [x, y] = gearPos(), c = [x + GEAR / 2, y + GEAR / 2];
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, GEAR + 4, GEAR + 4);
  g.fillStyle = menuOpen ? PAL[14] : PAL[3]; g.fillRect(x - 1, y - 1, GEAR + 2, GEAR + 2);
  g.fillStyle = PAL[2]; g.fillRect(x, y, GEAR, GEAR);
  g.fillStyle = PAL[10];
  for (let i = 0; i < 8; i++) {              // 8 Zähne
    const a = i * Math.PI / 4;
    g.fillRect(Math.round(c[0] + Math.cos(a) * 12) - 3, Math.round(c[1] + Math.sin(a) * 12) - 3, 6, 6);
  }
  g.beginPath(); g.arc(c[0], c[1], 11, 0, 7); g.fill();
  g.fillStyle = PAL[2]; g.beginPath(); g.arc(c[0], c[1], 4, 0, 7); g.fill();
  if (!menuOpen) return;
  const [mx, my] = menuBox();
  g.fillStyle = PAL[0]; g.fillRect(mx - 2, my - 2, MENU.w + 4, MENU.h + 4);
  g.fillStyle = PAL[2]; g.fillRect(mx, my, MENU.w, MENU.h);
  g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = PAL[15]; g.fillText('Steuerung', mx + MENU.w / 2, my + 22);
  OPTS.forEach(([id, label], i) => {
    const [x, y, w, h] = optBox(i), on = ctrl === id;
    g.fillStyle = on ? PAL[14] : PAL[3]; g.fillRect(x, y, w, h);
    g.fillStyle = on ? PAL[0] : PAL[15]; g.font = '15px monospace';
    g.fillText((on ? '● ' : '○ ') + label, x + w / 2, y + h / 2 + 1);
  });
  MENU_EXTRA.forEach(([label], i) => {
    const [x, y, w, h] = optBox(2 + i);
    g.fillStyle = PAL[3]; g.fillRect(x, y, w, h); g.fillStyle = PAL[15]; g.font = '15px monospace'; g.fillText(label, x + w / 2, y + h / 2 + 1);
  });
  const [bx, by, bw, bh] = optBox(2 + MENU_EXTRA.length);
  g.fillStyle = delAsk ? PAL[6] : PAL[1]; g.fillRect(bx, by + 8, bw, bh);
  g.fillStyle = PAL[15]; g.font = '14px monospace';
  g.fillText(delAsk ? 'Wirklich löschen?' : 'Spielstand löschen', bx + bw / 2, by + 8 + bh / 2 + 1);
}
function barHit(sx, sy) {
  const i = barIndex(sx, sy);
  if (i < 0) return false;
  select(heroes[i]); cam.fly = 1.2;          // hinfliegen und hineinzoomen
  return true;
}
function select(h) { sel = h; }
function drawBar() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.imageSmoothingEnabled = false;
  heroes.forEach((h, i) => {
    const [x, y] = slot(i), sz = BAR.size;
    g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, sz + 4, sz + 4);
    g.fillStyle = h === sel ? PAL[14] : PAL[3]; g.fillRect(x - 1, y - 1, sz + 2, sz + 2);   // gelber Rahmen = gewählt
    g.fillStyle = PAL[2]; g.fillRect(x, y, sz, sz);
    g.drawImage(h.img[0], 2, 0, 12, 12, x + 2, y + 2, sz - 4, sz - 4);                      // Kopf und Schultern
    const f = Math.max(0, h.hp / h.maxHp);                                                 // Mini-Lebensbalken
    g.fillStyle = PAL[6]; g.fillRect(x, y + sz - 4, sz, 4);
    g.fillStyle = PAL[11]; g.fillRect(x, y + sz - 4, Math.round(sz * f), 4);
    if (h.hp <= 0) {                                                                         // gefallen: Sekunden bis Wiederbelebung
      g.fillStyle = 'rgba(20,12,28,.7)'; g.fillRect(x, y, sz, sz);
      g.fillStyle = PAL[15]; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(Math.ceil(h.dead), x + sz / 2, y + sz / 2);
    }
  });
}
// Gelber Ring unter dem gewählten Held.
function drawSelection() {
  g.strokeStyle = PAL[14]; g.lineWidth = 1;
  g.beginPath(); g.ellipse(sel.x, sel.y - 1, 7, 3, 0, 0, 7); g.stroke();
}
// Start erst, wenn alle Dateien (gl.js, rpg.js) geladen sind.
window.addEventListener('load', () => requestAnimationFrame(frame));
