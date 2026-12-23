// Fantasy – Stufe 1. Reines JS + Canvas, kein Build.
'use strict';

const VERSION = 'v0.110';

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
  // CSS-Größe = gemessene Größe, sonst streckt 100vh/100dvh das Bild und Tipps landen daneben (Handy-Adressleiste)
  for (const c of document.querySelectorAll('canvas')) { c.style.width = W + 'px'; c.style.height = H + 'px'; }
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  g.imageSmoothingEnabled = false;
  if (R3) R3.resize();
}
window.addEventListener('resize', resize);
if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (window.innerWidth !== W || window.innerHeight !== H) resize(); });
resize();

// Browser-Gesten (Scrollen, Zoom, Kontextmenü) abschalten.
for (const e of ['touchmove', 'gesturestart', 'contextmenu'])
  document.addEventListener(e, ev => ev.preventDefault(), { passive: false });

// ---------- Zufall mit Seed (gleiche Zahl -> gleiche Karte) ----------
const SEED = 1337;
// UI1: Schilder in der Welt (Namen, „Glut“, Vorkommen) nicht über die Bedienflächen malen: Porträts, obere Leiste, Knöpfe rechts, Minikarte, untere Leisten.
function hudFree(sx, sy) {
  if (sy < 46) return false;
  if (sx < 70 && sy < 14 + 52 * (typeof heroes !== 'undefined' ? heroes.length : 2)) return false;
  if (sx > W - 64 && sy < 112) return false;
  if (typeof mmPos === 'function' && typeof MM !== 'undefined') { const [mx, my] = mmPos(); if (sx > mx - 30 && sx < mx + MM + 30 && sy > my - 10 && sy < my + MMH + 10) return false; }
  if (typeof stratOn === 'function' && stratOn() && sy > H - 68) return false;
  if (typeof panelOn === 'function' && panelOn() && sy > H - PANEL_H - 8) return false;
  return true;
}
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
const MW = 304, MH = 152;     // Weltgröße in Kacheln (KA1: 10× Fläche von 96×48)
// Gebiete (KA1): Gebirge im Norden, Wald (Kap. 1) unten links, Sumpf (Kap. 2) unten Mitte, Ödland im Osten.
const RIDGE = 50, FW = 100, EW = 200;   // Grenzen: Bergkamm (Zeile), Fluss Wald|Sumpf (Spalte), Fluss zum Ödland (Spalte)
const zoneT = (tx, ty) => (tx >= EW ? 3 : ty < RIDGE ? 2 : tx < FW ? 0 : 1);   // 0 Wald, 1 Sumpf, 2 Gebirge, 3 Ödland
const GRASS = 0, FOREST = 1, WATER = 2, ROCK = 3, SWAMP = 4, DEAD = 5, FORD = 6, BUILD = 7, MOUNT = 8, WASTE = 9;   // DEAD = tote Bäume, FORD = Furt, BUILD = Gebäude, MOUNT = Bergboden, WASTE = Ödland
const TOP = [11, 5, 2, 7, 5, 3, 8, 4, 10, 12];   // Grundfarbe je Kachelart (Minikarte, 3D-Boden)
const FLOOR = [GRASS, SWAMP, MOUNT, WASTE];      // Boden je Gebiet
const map = new Uint8Array(MW * MH);
// ---------- GT3: Wald gibt die Struktur vor (Prinzipien wie in Warcraft 3) ----------
// Wege verbinden Lager, Lichtungen, Furten und Pässe; daneben dichte Waldwände; Gegnerlager in Lichtungen abseits der Wege.
const PAVE = new Uint8Array(MW * MH);         // SP1: Stadtpflaster (nur Bodenbild): 1 = eigener Platz, 2 = Ork-Platz
const ROAD = new Uint8Array(MW * MH);         // Weg (Bodenbild + Minikarte); die Kachel bleibt Boden
const DEEP = new Uint8Array(MW * MH);         // tiefer Wald: Baum mit 8 Baum-Nachbarn = nicht begehbar (Holz gibt es am Waldrand)
const CLEARINGS = [];                         // Lichtungen {x, y, r, z} in Kacheln – Plätze für Gegnerlager
const WALL = [FOREST, DEAD, FOREST, ROCK];    // Wandart je Gebiet
const MAPV = 3;                               // Kartenversion (GT3): alter Spielstand → Basis wird erstattet und neu gesetzt
const isTreeT = t => t === FOREST || t === DEAD;
function calcDeep(x0 = 0, y0 = 0, x1 = MW - 1, y1 = MH - 1) {
  for (let y = Math.max(1, y0); y <= Math.min(MH - 2, y1); y++) for (let x = Math.max(1, x0); x <= Math.min(MW - 2, x1); x++) {
    const i = y * MW + x; let d = isTreeT(map[i]) ? 1 : 0;
    for (let k = 0; d && k < 8; k++) { const [dx, dy] = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]][k]; if (!isTreeT(map[i + dy * MW + dx])) d = 0; }
    DEEP[i] = d;
  }
}
const riverT = (x, y) => (y >= RIDGE && x >= FW - 1 && x <= FW + 1) || (x >= EW - 1 && x <= EW + 1) || (x < EW - 1 && y >= RIDGE - 2 && y <= RIDGE);
function structureMap(gates) {
  const H = (a, b, c) => hash2(a, b, SEED + c), dd = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const N = [[], [], [], []];                 // Knoten je Gebiet: Hauptlager, Übergänge, Lichtungen
  [[50, 100], [150, 100], [100, 24], [250, 75]].forEach(([x, y], z) => N[z].push({ x, y, r: 12, main: 1 }));   // GT3b: größerer Platz ums Lager
  for (const [x, y, z] of gates) N[z].push({ x, y, r: 3, main: 1 });
  for (let k = 0; k < 5000; k++) {           // Lichtungen per Seed, mindestens 17 Kacheln auseinander, nicht an Flüssen/Kamm
    const x = 5 + (H(k, 1, 300) * (MW - 10) | 0), y = 5 + (H(k, 2, 300) * (MH - 10) | 0), z = zoneT(x, y);
    if ((y >= RIDGE - 4 && Math.abs(x - FW) < 6) || Math.abs(x - EW) < 6 || (x < EW && Math.abs(y - RIDGE + 1) < 6)) continue;
    if (N[z].some(n => Math.hypot(n.x - x, n.y - y) < 26)) continue;   // GT3b: weniger Lichtungen = weniger Wege
    const c = { x, y, r: 5 + (H(k, 3, 300) * 4 | 0) }; N[z].push(c); CLEARINGS.push({ ...c, z });
  }
  // Wege: Spannbaum je Gebiet (alles verbunden) plus ein paar Zusatzwege für Rundwege.
  const edges = [];
  N.forEach((L, z) => {
    const inT = [0], out = L.map((_, i) => i).slice(1);
    while (out.length) {
      let best = null;
      for (const a of inT) for (const b of out) { const d = dd(L[a], L[b]); if (!best || d < best[2]) best = [a, b, d]; }
      edges.push([L[best[0]], L[best[1]], z, L[best[0]].main && L[best[1]].main]); inT.push(best[1]); out.splice(out.indexOf(best[1]), 1);
    }
    L.forEach((a, i) => {
      const nb = L.filter(b => b !== a).sort((p, q) => dd(p, a) - dd(q, a))[1];
      if (nb && L[i].main && H(i, z, 310) < 0.5 &&   // GT3b: Rundwege nur an Hauptorten
         !edges.some(e => (e[0] === a && e[1] === nb) || (e[1] === a && e[0] === nb))) edges.push([a, nb, z, 0]);
    });
  });
  const road = (x, y, z, w) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const X = x + dx, Y = y + dy;
      if (X < 2 || Y < 2 || X >= MW - 2 || Y >= MH - 2 || zoneT(X, Y) !== z || riverT(X, Y)) continue;
      const d = Math.hypot(dx, dy), i = Y * MW + X, t = map[i];
      if (d <= w) { if (t !== FORD) map[i] = FLOOR[z]; ROAD[i] = 1; }
      else if (d <= w + 2.5 && (t === ROCK || isTreeT(t))) map[i] = FLOOR[z];       // Saum: Boden neben dem Weg
    }
  };
  for (const [a, b, z, main] of edges) {      // Weg leicht geschwungen (Mittelpunkt-Verschiebung)
    let P = [[a.x, a.y], [b.x, b.y]];
    for (let lv = 0; lv < 3; lv++) {
      const Q = [P[0]];
      for (let i = 1; i < P.length; i++) {
        const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, o = (H(a.x * 7 + b.y * 13, lv * 100 + i, 320) - 0.5) * L * 0.35;
        Q.push([(x0 + x1) / 2 - (y1 - y0) / L * o, (y0 + y1) / 2 + (x1 - x0) / L * o], P[i]);
      }
      P = Q;
    }
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1], [x1, y1] = P[i], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
      for (let k = 0; k <= n; k++) road(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), z, main ? 1.6 : 1.1);
    }
  }
  // Lichtungen und Hauptlager freiräumen (ausgefranster Rand).
  const prot = new Uint8Array(MW * MH);
  N.forEach((L, z) => L.forEach(c => {
    for (let dy = -c.r - 3; dy <= c.r + 3; dy++) for (let dx = -c.r - 3; dx <= c.r + 3; dx++) {
      const X = c.x + dx, Y = c.y + dy;
      if (X < 2 || Y < 2 || X >= MW - 2 || Y >= MH - 2 || zoneT(X, Y) !== z || riverT(X, Y)) continue;
      const i = Y * MW + X, d = Math.hypot(dx, dy) + (fbm(X / 3, Y / 3, SEED + 340) - 0.5) * 3;
      if (d <= c.r) { const t = map[i]; if (t === ROCK || isTreeT(t) || (t === WATER && c.main)) map[i] = FLOOR[z]; }
      if (d <= c.r + 1) prot[i] = 1;
    }
  }));
  // Abstand zum Weg (Breitensuche); bis 2 Kacheln am Weg bleibt alles frei.
  const dist = new Uint8Array(MW * MH).fill(255), q = new Int32Array(MW * MH); let qa = 0, qb = 0;
  for (let i = 0; i < MW * MH; i++) if (ROAD[i]) { dist[i] = 0; q[qb++] = i; }
  while (qa < qb) { const c = q[qa++], cx = c % MW; if (dist[c] >= 12) continue;
    for (const n of [c - MW, c + MW, cx > 0 ? c - 1 : -1, cx < MW - 1 ? c + 1 : -1]) if (n >= 0 && n < MW * MH && dist[n] === 255) { dist[n] = dist[c] + 1; q[qb++] = n; } }
  const free = i => !prot[i] && dist[i] > 2 && !riverT(i % MW, i / MW | 0) && map[i] !== WATER && map[i] !== FORD;
  // Wände: abseits der Wege viel Wald (Gebirge: Wald und Fels, Ödland: Fels), offene Wiesen bleiben.
  for (let i = 0; i < MW * MH; i++) if (free(i)) {
    const x = i % MW, y = i / MW | 0, z = zoneT(x, y), m = fbm(x / 7, y / 7, SEED + 330);
    if (m > (dist[i] > 6 ? 0.36 : 0.44)) map[i] = z === 2 && fbm(x / 5, y / 5, SEED + 350) > 0.58 ? ROCK : z === 3 && m < 0.5 ? DEAD : WALL[z];
    else if (isTreeT(map[i]) || (map[i] === ROCK && z !== 2)) map[i] = FLOOR[z];
  }
  // Zellautomat: aus Flecken werden zusammenhängende Wände und Wiesen (keine Einzelbäume, keine Löcher).
  const wallish = t => t === ROCK || isTreeT(t);
  for (let it = 0; it < 3; it++) {
    const nx = map.slice();
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
      const i = y * MW + x; if (!free(i)) continue;
      let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && wallish(map[i + dy * MW + dx])) c++;
      const z = zoneT(x, y);
      if (c >= 5 && !wallish(map[i])) nx[i] = WALL[z]; else if (c <= 2 && wallish(map[i])) nx[i] = FLOOR[z];
    }
    map.set(nx);
  }
}

function genMap() {
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const z = zoneT(x, y);
    // Rand der Welt etwas absenken, damit sie von Wasser umgeben ist.
    const edge = Math.min(1, x / 6, (MW - 1 - x) / 6, y / 6, (MH - 1 - y) / 6), k = 0.55 + 0.45 * edge;
    let t;
    if (z === 0) {                      // Wald (wie Stufe 1)
      const h = fbm(x / 9, y / 9, SEED) * k, m = fbm(x / 6, y / 6, SEED + 99);
      t = h < 0.24 ? WATER : h > 0.62 ? ROCK : m > 0.55 ? FOREST : GRASS;   // GT3b: weniger Teiche
    } else if (z === 1) {               // Sumpf (WE3)
      const h = fbm(x / 8, y / 8, SEED + 500) * k, m = fbm(x / 5, y / 5, SEED + 599);
      t = h < 0.28 ? WATER : h > 0.66 ? ROCK : m > 0.6 ? DEAD : SWAMP;
    } else if (z === 2) {               // Gebirge: viel Fels, Bergseen, Nadelwald
      const h = fbm(x / 7, y / 7, SEED + 700) * k, m = fbm(x / 5, y / 5, SEED + 799);
      t = h < 0.22 ? WATER : h > 0.56 ? ROCK : m > 0.62 ? FOREST : MOUNT;
    } else {                            // Ödland: trockener Sand, Felsen, tote Bäume, kaum Wasser
      const h = fbm(x / 10, y / 10, SEED + 900) * k, m = fbm(x / 4, y / 4, SEED + 999);
      t = h < 0.25 ? WATER : h > 0.64 ? ROCK : m > 0.7 ? DEAD : WASTE;
    }
    map[y * MW + x] = t;
  }
  const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < MW && y < MH) map[y * MW + x] = t; };
  for (let y = RIDGE; y < MH; y++) for (const x of [FW - 1, FW, FW + 1]) set(x, y, WATER);   // Fluss Wald|Sumpf
  for (let y = 0; y < MH; y++) for (const x of [EW - 1, EW, EW + 1]) set(x, y, WATER);       // Fluss zum Ödland
  for (let x = 0; x < EW - 1; x++) for (const y of [RIDGE - 2, RIDGE - 1, RIDGE]) set(x, y, ROCK);   // Bergkamm
  // Durchgänge freiräumen: Furten über die Flüsse (2 breit), Pässe durch den Kamm (3 breit).
  const carve = (x0, y0, x1, y1, w, ford) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / n), cy = Math.round(y0 + (y1 - y0) * i / n);
      for (let d = 0; d < w; d++) {
        const x = cx + (y0 === y1 ? 0 : d), y = cy + (y0 === y1 ? d : 0), t = map[y * MW + x];
        ROAD[y * MW + x] = 1;                          // GT3: Furten und Pässe gehören zum Wegenetz
        if (t === WATER || t === ROCK) set(x, y, ford && t === WATER && (x >= FW - 1 && x <= FW + 1 && y >= RIDGE || x >= EW - 1 && x <= EW + 1) ? FORD : FLOOR[zoneT(x, y)]);
      }
    }
  };
  const FY = 100;                                      // Furt Wald → Sumpf
  carve(FW - 9, FY, FW + 9, FY, 2, true);
  carve(EW - 9, 112, EW + 9, 112, 2, true);            // Furt Sumpf → Ödland
  carve(EW - 9, 24, EW + 9, 24, 2, true);              // Furt Gebirge → Ödland
  carve(60, RIDGE - 9, 60, RIDGE + 9, 3, false);       // Pass Wald → Gebirge
  carve(150, RIDGE - 9, 150, RIDGE + 9, 3, false);     // Pass Sumpf → Gebirge
  FORD_AT = [FW * T + 8, (FY + 1) * T];
  PASSES = [[EW * T + 8, 25 * T], [EW * T + 8, 113 * T], [61 * T + 8, RIDGE * T], [151 * T + 8, RIDGE * T]];
  // GT3: Wege, Lichtungen, Waldwände. Übergänge = Enden der Furten/Pässe im jeweiligen Gebiet.
  structureMap([[FW - 8, FY], [FW + 8, FY], [EW - 8, 112], [EW + 8, 112], [EW - 8, 24], [EW + 8, 24], [61, RIDGE + 8], [61, RIDGE - 9], [151, RIDGE + 8], [151, RIDGE - 9]].map(([x, y]) => [x, y, zoneT(x, y)]));
  calcDeep();
  // Abgeschnittene Inseln (vom Start nicht erreichbar) werden zu Fels: kein Gegner und kein Bauplatz an unerreichbaren Stellen.
  const seen = new Uint8Array(MW * MH), wk = i => map[i] !== WATER && map[i] !== ROCK && !DEEP[i];
  let s = (FY) * MW + (FW >> 1); while (!wk(s)) s++;
  const q = new Int32Array(MW * MH); let qa = 0, qb = 0; q[qb++] = s; seen[s] = 1;
  while (qa < qb) {
    const c = q[qa++], cx = c % MW;
    for (const n of [c - MW, c + MW, cx > 0 ? c - 1 : -1, cx < MW - 1 ? c + 1 : -1]) if (n >= 0 && n < MW * MH && !seen[n] && wk(n)) { seen[n] = 1; q[qb++] = n; }
  }
  for (let i = 0; i < MW * MH; i++) if (wk(i) && !seen[i]) map[i] = isTreeT(map[i]) ? map[i] : WALL[zoneT(i % MW, i / MW | 0)];   // GT3: Wald statt Fels
  calcDeep();
}
// Kachel hat sich geändert (Baum gefällt): 3D-Kartenstück, 2D-Bild und Minikarte nachziehen.
function retile(tx, ty, mesh = true) {
  if (R3 && mesh) { const cx = Math.floor(tx / CH) * CH, cy = Math.floor(ty / CH) * CH, xb = Math.min(MW, cx + CH), yb = Math.min(MH, cy + CH);
    R3.setChunk((cy / CH) * Math.ceil(MW / CH) + cx / CH, { hi: chunkMesh(cx, cy, xb, yb, true), lo: chunkMesh(cx, cy, xb, yb, false) }); }
  else if (mapImg) mapImg.getContext('2d').drawImage(tiles[map[ty * MW + tx]][0], tx * T, ty * T);
  if (typeof mmImg !== 'undefined') { const q = mmImg.getContext('2d'); q.fillStyle = PAL[TOP[map[ty * MW + tx]]]; q.fillRect(tx, ty, 1, 1); }
}
let PASSES = [];              // Mitte der Furten/Pässe zu Gebirge und Ödland (Welt-px): [Gebirge→Ödland, Sumpf→Ödland, Wald→Gebirge, Sumpf→Gebirge]
let FORD_AT = null;           // Mitte der Furt (Welt-px)

// Kachelbilder per Code: 4 Typen x 3 Varianten, je 16x16, einmal beim Start gemalt.
const VAR = 3;
function makeTile(type, v) {
  const c = document.createElement('canvas'); c.width = c.height = T;
  const q = c.getContext('2d');
  const px = (x, y, i) => { q.fillStyle = PAL[i]; q.fillRect(x, y, 1, 1); };
  const r = (x, y, k = 0) => hash2(x + v * 31, y + type * 17, SEED + k);
  const base = [11, 5, 2, 3, 5, 5, 8, 4, 10, 12][type];
  q.fillStyle = PAL[base]; q.fillRect(0, 0, T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const n = r(x, y);
    if (type === GRASS) { if (n < 0.08) px(x, y, 5); else if (n > 0.97) px(x, y, 14); }
    if (type === WATER) { if ((x + y * 3 + v * 5) % 11 === 0 && n < 0.5) { px(x, y, 8); px((x + 1) % T, y, 8); } }
    if (type === ROCK) { if (n < 0.2) px(x, y, 7); }
    if (type === FOREST) { if (n < 0.1) px(x, y, 0); }
    if (type === SWAMP || type === DEAD) { if (n < 0.12) px(x, y, 4); else if (n > 0.95) px(x, y, 1); }
    if (type === FORD) { if (n < 0.15) px(x, y, 13); }
    if (type === MOUNT) { if (n < 0.1) px(x, y, 7); else if (n > 0.97) px(x, y, 15); }
    if (type === WASTE) { if (n < 0.1) px(x, y, 9); else if (n > 0.96) px(x, y, 4); }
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
let mapImg = null;            // ganze Karte einmal vorgerendert (nur 2D-Ansicht ohne WebGL)
function buildMap() {
  for (let t = 0; t < TOP.length; t++) { tiles[t] = []; for (let v = 0; v < VAR; v++) tiles[t][v] = makeTile(t, v); }
  mapImg = document.createElement('canvas'); mapImg.width = MW * T; mapImg.height = MH * T;
  const q = mapImg.getContext('2d');
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
    q.drawImage(tiles[map[y * MW + x]][(hash2(x, y, SEED + 7) * VAR) | 0], x * T, y * T);
}
genMap();
// 3D-Ansicht (gl.js). Ohne WebGL bleibt es bei der 2D-Ansicht.
R3 = (window.initGL3 && initGL3(document.getElementById('g'))) || (window.initGL ? initGL(document.getElementById('g')) : null);   // NG1: three.js, sonst eigener WebGL-Renderer
if (R3) { R3.resize(); R3.setWorld(buildWorld()); } else buildMap();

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
  // Gebirge und Ödland (KA1), Level 10–15: bekannte Gegner, stärker gemacht
  frostwolf:   { hp: 320,  speed: 62, dmg: 18, range: 14, cd: 0.8, xp: 90,  gold: 10 },
  bergtroll:   { hp: 900,  speed: 32, dmg: 40, range: 18, cd: 1.6, xp: 200, gold: 30 },
  steingolem:  { hp: 1600, speed: 26, dmg: 55, range: 20, cd: 1.8, xp: 350, gold: 50 },   // Elite
  warg:        { hp: 380,  speed: 64, dmg: 20, range: 14, cd: 0.8, xp: 100, gold: 12 },
  orkkrieger:  { hp: 700,  speed: 40, dmg: 34, range: 16, cd: 1.0, xp: 160, gold: 25 },
  orkschuetze: { hp: 380,  speed: 40, dmg: 26, range: 70, cd: 1.4, xp: 140, gold: 20 },   // Schütze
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
const WC = [FW >> 1, (RIDGE + MH) >> 1];                 // Mitte des Waldes (Kacheln)
const hero = makeHero(GRASS, WC[0], WC[1], 6, 1);       // Rot, Mitte des Waldes
const hero2 = makeHero(FOREST, WC[0] - 8, WC[1] - 6, 8, 2);   // Blau, im Wald nebenan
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
const SPR_COL = { wolf: [7, 3], goblin: [11, 5], orc: [11, 1], troll: [13, 8], spider: [1, 0], ghoul: [10, 3], golem: [7, 3],
  frostwolf: [15, 10], bergtroll: [10, 3], steingolem: [10, 7], warg: [1, 0], orkkrieger: [11, 0], orkschuetze: [11, 3] };   // 2D-Ansicht: Farbtausch des Ork-Bildes
const spriteCache = {};
function makeEnemy(kind, x, y) {
  const st = STATS[kind], img = spriteCache[kind] || (spriteCache[kind] = makeSprite(SPR_ORC, ...SPR_COL[kind]));
  return { kind, x, y, home: [x, y], tx: null, ty: null, speed: st.speed, hp: st.hp, maxHp: st.hp, st, target: null, cool: 0, swing: 0, face: -1, anim: 0, img: [img, img], enemy: true };
}
// Lager (Start): Lagerfeuer beim roten Held. Hier steht man nach dem Tod wieder auf.
const CAMP = [hero.x + 12, hero.y - 6];
// Zweites Lager am Sumpfrand, gleich hinter der Furt (WE3).
const CAMP2 = (() => { const [x, y] = findTile(SWAMP, Math.round(FORD_AT[0] / T) + 5, Math.round(FORD_AT[1] / T) - 1); return [x, y]; })();
// Lager im Gebirge (hinter dem Pass aus dem Wald) und im Ödland (hinter der Furt aus dem Sumpf) (KA1).
const CAMP3 = findTile(MOUNT, Math.round(PASSES[2][0] / T), Math.round(PASSES[2][1] / T) - 6);
const CAMP4 = findTile(WASTE, Math.round(PASSES[1][0] / T) + 6, Math.round(PASSES[1][1] / T));
const CAMPS = [CAMP, CAMP2, CAMP3, CAMP4];
const nearCamp = u => CAMPS.reduce((a, c) => Math.hypot(u.x - c[0], u.y - c[1]) < Math.hypot(u.x - a[0], u.y - a[1]) ? c : a);
// FX4: Der Wald ist das ruhige Startgebiet – kein fester Ork mehr neben dem Lager.
const enemies = [];
const allies = [];         // eigene Einheiten (Arbeiter, Soldaten) – econ.js / army.js
const structures = [];     // eigene Gebäude (Ziel für Gegner) – econ.js
const foeStructs = [];     // Gebäude der Orks (Ziel für Helden und Soldaten) – army.js
// Gegner-Lager per Seed: je weiter vom Lager des Gebiets, desto stärker (wie Gebiete nach Level in WoW).
// groups(d, r) = Gruppe nach Abstand d (Kacheln) und Zufall r.
// FX4: Wald = ruhiges Startgebiet. 24 Kacheln ums Lager frei, dann nur wilde Tiere (Wölfe); ganz weit draußen Goblins
// (Kapitel 1 braucht ihre Bögen). Keine Orks, keine Trolle im Wald.
const SAFE_R = 24;
const ENEMY_ZONES = [
  { camp: CAMP, n: 30, groups: (d, r) => d < 40 ? ['wolf', 'wolf', 'wolf'].slice(0, 2 + (r > 0.5)) : r > 0.5 ? ['goblin', 'goblin'] : ['wolf', 'goblin'] },
  { camp: CAMP2, n: 36, groups: (d, r) => d < 30 ? ['spider', 'spider'].slice(0, 1 + (r > 0.4)) : d < 60 || r < 0.5 ? (r > 0.5 ? ['ghoul', 'spider'] : ['ghoul']) : ['golem'] },
  { camp: CAMP3, n: 34, groups: (d, r) => d < 25 ? ['frostwolf', 'frostwolf', 'frostwolf'].slice(0, 2 + (r > 0.6)) : d < 60 || r < 0.6 ? (r > 0.5 ? ['bergtroll', 'frostwolf'] : ['bergtroll']) : ['steingolem'] },
  { camp: CAMP4, n: 34, groups: (d, r) => d < 25 ? ['warg', 'warg'].slice(0, 1 + (r > 0.4)) : r < 0.5 ? ['orkkrieger', 'orkschuetze'] : ['orkschuetze', 'orkschuetze', 'warg'] },
];
(function placeCamps() {
  ENEMY_ZONES.forEach((Z, z) => {
    const camps = [Z.camp], fl = FLOOR[z];
    const CL = CLEARINGS.filter(c => c.z === z);   // GT3: zuerst die Lichtungen (Lager abseits der Wege), dann verstreut
    for (let k = 0; k < Z.n * 40 + CL.length && camps.length < Z.n; k++) {
      const tx = k < CL.length ? CL[k].x : (hash2(k, 1, SEED + 40 + z) * MW) | 0, ty = k < CL.length ? CL[k].y : (hash2(k, 2, SEED + 40 + z) * MH) | 0;
      if (map[ty * MW + tx] !== fl || zoneT(tx, ty) !== z) continue;
      const x = tx * T + 8, y = ty * T + 8, d = Math.hypot(x - Z.camp[0], y - Z.camp[1]) / T;
      if (d < (z ? 7 : SAFE_R) || !camps.every(([a, b]) => Math.hypot(a - x, b - y) > 6 * T)) continue;
      camps.push([x, y]);
      Z.groups(d, hash2(k, 3, SEED + 40 + z)).forEach((kind, i) => { const e = makeEnemy(kind, ...findTile(fl, tx + [0, 1, -1][i], ty + [0, 1, 1][i])); e.wild = z; e.camp = [x, y]; enemies.push(e); });
    }
  });
})();

function drawUnit(u) {
  // Schatten, dann Figur mit Füßen auf (x, y).
  g.fillStyle = 'rgba(20,12,28,.45)';
  g.beginPath(); g.ellipse(u.x, u.y - 1, 6, 2, 0, 0, 7); g.fill();
  if (!u.img) { g.fillStyle = PAL[u.enemy ? 6 : 9]; g.fillRect(Math.round(u.x - 3), Math.round(u.y - 12), 6, 12); drawHpBar(u); return; }   // Truppen ohne Bild (2D-Ansicht ohne WebGL): einfacher Block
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
let USC = 1;           // PR1: Größe der Figuren (LoL-Proportionen 0,7)
let VIEW_TILES = 10;   // Standard-Zoom: so viele Kacheln auf der kurzen Bildschirmseite
let sel = hero;          // gewählter Held
const cam = { x: hero.x, y: hero.y, zoom: 1, fly: 0 };   // fly > 0: Kamera fliegt gerade zum Held
const zDef = () => Math.min(W, H) / (VIEW_TILES * T);
const VIEW_MAX = 110;     // ganz herausgezoomt: so viele Kacheln auf der langen Bildschirmseite (große Karte: Rest per Schieben und Minikarte)
const zMin = () => Math.max(Math.min(W / (MW * T), H / (MH * T)), Math.max(W, H) / (VIEW_MAX * T)) * (R3 ? 0.88 : 1);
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
  viewRect();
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
const UPG = { weapons: 0, armor: 0 };   // Schmiede-Stufen (WK4), gelten für alle eigenen Truppen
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
// Sichtbarer Bodenbereich (KA2): nur Kartenstücke und Figuren darin werden gezeichnet.
let VR = [0, 0, 0, 0];
const inView = (x, y, pad = 0) => x > VR[0] - pad && x < VR[2] + pad && y > VR[1] - pad && y < VR[3] + pad;
function viewRect() {
  const c = [[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => toWorld(a, b)), M = 40;   // Rand: hohe Bäume und Figuren ragen ins Bild
  VR = [Math.min(...c.map(p => p[0])) - M, Math.min(...c.map(p => p[1])) - M, Math.max(...c.map(p => p[0])) + M, Math.max(...c.map(p => p[1])) + M * 2];
}
const LOD_ZOOM = 0.5;      // unter halbem Standard-Zoom: grobe Karte (ein Baum je Kachel, keine Sprenkel)
// NG3: Modell-Figur (fig3.js), sonst Code-Figur (gl.js). Herausgezoomt immer Code-Figur.
const figLift = u => typeof FIG !== 'undefined' ? FIG.lift(u) : 0;   // Balken über Hut/Helm der Modell-Figur
function figOrMesh(m, u, tc) { if (!(typeof FIG !== 'undefined' && !UNIT_LO && FIG.draw(u, tc))) unitMesh(m, u, tc); }
function draw3d() {
  viewRect();
  UNIT_LO = cam.zoom < zDef() * LOD_ZOOM;
  const m = new Mesh();
  for (const u of alive()) if (inView(u.x, u.y)) figOrMesh(m, u, u.tc || [9, 1]);   // Besiegte verschwinden
  for (const c of CAMPS) if (inView(c[0], c[1])) campMesh(m, c[0], c[1], performance.now() / 1000);
  for (const a of shots) arrowMesh(m, a);
  rpgMesh(m);
  runHooks('mesh', m);
  if (typeof FIG !== 'undefined') { if (UNIT_LO) FIG.hideAll(); else FIG.end(); }   // NG3: Modell-Figuren weiterlaufen lassen / Sterbe-Animation
  R3.draw(m, VR, cam.zoom < zDef() * LOD_ZOOM);
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.clearRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  drawGroundRing(marker && marker.t > 0 ? marker : null);
  drawGroundRing({ x: sel.x, y: sel.y, sel: true });
  for (const u of alive()) if (inView(u.x, u.y)) drawHpBar3d(u);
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
  const [sx, sy, k] = toScreen(u.x, u.y, MODEL[u.kind || 'hero'].hp + figLift(u)), w = Math.round(14 * k), h = Math.max(2, Math.round(2 * k));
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

// KA2: Gegner denken nur in der Nähe von Helden, Einheiten und Gebäuden (alle 0,5 s neu bestimmt).
const ACT_R = 400;
let actT = 0;
function markActive() {
  const near = [...heroes, ...allies, ...structures];
  for (const e of enemies) e.act = near.some(u => Math.abs(u.x - e.x) < ACT_R && Math.abs(u.y - e.y) < ACT_R);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
let peaceDone = false;
function update(dt) {
  if (!peaceDone) {                            // FX11: nach dem Laden stehen Gruppen sonst wieder neben deinen Gebäuden
    peaceDone = true;
    for (const e of enemies) if (e.wild !== undefined && e.hp > 0 && nearOwn(e.home[0], e.home[1], PEACE_R) && moveCamp(e)) { [e.x, e.y] = e.home; e.tx = e.ty = null; e.target = null; e.pathKey = null; }
  }
  updateMusic();
  updateFx(dt);
  updateJoy();
  for (const h of heroes) life(h, dt);
  for (const h of heroes) if (h.hp > 0) fight(h, dt);
  if ((actT -= dt) <= 0) { actT = 0.5; markActive(); }
  for (const e of enemies) if (e.act || e.hp <= 0 || e.target || e.back || e.ai) guard(e, dt);   // KA2: ferne Gegner ruhen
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
  if (u.amove && window.amoveTick) amoveTick(u);   // FX9: A-Klick (amove.js)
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
  if (!t) for (const h of [...heroes, ...allies, ...structures]) { const d = dist(h, e) - (h.r || 0); if (h.hp > 0 && !h.hidden && !(h.warpath && !e.minion && !e.ohero && !e.raider && !e.raid) && d <= bd) { t = h; bd = d; } }   // hidden = Waldtarnung (RA3); warpath = Held kämpft selbst im Krieg, Wildtiere lassen ihn ziehen (HK1)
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
// FX11: Wilde Monster kommen nicht neben deinen Gebäuden (auch Baustellen) wieder: ihre Gruppe zieht weg an einen freien Platz im selben Gebiet.
const PEACE_R = 12 * T;
const nearOwn = (x, y, r) => structures.some(b => b.hp > 0 && Math.hypot(b.x - x, b.y - y) < r);
const moved = new Map();                       // altes Lager -> neues Lager (die ganze Gruppe zieht zusammen um)
function moveCamp(e) {
  const key = e.camp.join(',');
  let to = moved.get(key);
  if (!to || nearOwn(to[0], to[1], PEACE_R + 4 * T)) {
    to = null;
    const fl = FLOOR[e.wild], Z = ENEMY_ZONES[e.wild];
    for (let k = 0; k < 400 && !to; k++) {
      const tx = (Math.random() * MW) | 0, ty = (Math.random() * MH) | 0;
      if (map[ty * MW + tx] !== fl || zoneT(tx, ty) !== e.wild) continue;
      const x = tx * T + 8, y = ty * T + 8;
      if (nearOwn(x, y, PEACE_R + 4 * T) || Math.hypot(x - Z.camp[0], y - Z.camp[1]) < (e.wild ? 7 : SAFE_R) * T) continue;
      to = [x, y];
    }
    if (!to) return false;
    moved.set(key, to);
  }
  const i = enemies.filter(o => o.camp && o.camp.join(',') === key).indexOf(e);
  e.home = findTile(FLOOR[e.wild], (to[0] / T | 0) + [0, 1, -1][i % 3], (to[1] / T | 0) + [0, 1, 1][i % 3]);
  return true;
}
function respawnEnemy(e) {
  if (e.wild !== undefined && nearOwn(e.home[0], e.home[1], PEACE_R) && !moveCamp(e)) { e.respawn = 60; return; }   // kein Platz: später nochmal
  [e.x, e.y] = e.home; e.hp = e.maxHp; e.back = false; e.target = null; e.tx = e.ty = null; e.pathKey = null; e.flash = 0;
}
// Pfeile fliegen zum Ziel und treffen dort.
const shots = [];
function updateShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const a = shots[i];
    if (a.line) {                                  // ZF1: gerades Geschoss, trifft den ersten Gegner auf dem Weg
      const st = 220 * dt; a.x += Math.cos(a.line.a) * st; a.y += Math.sin(a.line.a) * st; a.line.left -= st;
      a.t.x = a.x + Math.cos(a.line.a) * 99; a.t.y = a.y + Math.sin(a.line.a) * 99;
      const e = enemies.find(e => e.hp > 0 && Math.hypot(e.x - a.x, e.y - a.y) < LINE_R) || foeStructs.find(b => b.hp > 0 && Math.hypot(b.x - a.x, b.y - a.y) < b.r);
      if (e) { hit(e, a.dmg, a.src, a.crit); if (a.fx) applyFx(e, a.fx, a.src); shots.splice(i, 1); }
      else if (a.line.left <= 0) shots.splice(i, 1);
      continue;
    }
    const d = dist(a, a.t), st = 150 * dt;
    if (a.t.hp <= 0) { shots.splice(i, 1); continue; }
    if (d <= st) { hit(a.t, a.dmg, a.src, a.crit); if (a.fx) applyFx(a.t, a.fx, a.src); if (a.splash) splashHit(a.t, a.dmg, a.src, a.splash); shots.splice(i, 1); continue; }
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
// SB1: Schadensrechnung wie in LoL. Physischer Schaden trifft auf Rüstung, magischer auf Magieresistenz:
// Schaden = Rohschaden × 100 / (100 + Wert). Durchdringung: erst Prozent, dann fest (Durchschlag = Lethality × (0,6 + 0,4 × Level / 18)), nie unter 0.
let dtype = null;                                   // 'm' magisch, 'p' physisch, 't' absolut – überschreibt die Art der Quelle für den nächsten Treffer
function defOf(t) {                                 // [Rüstung, Magieresistenz] für alles ohne eigene Werte
  if (t.ohero) return [40, 30];
  if (t.type === 'otower' || t.r && typeof foeStructs !== 'undefined' && foeStructs.includes(t)) return [40, 40];
  if (t.enemy && t.minion) return [t.ranged ? 0 : 10, 0];
  if (t.enemy && t.maxHp >= 400) return [50, 20];
  return [0, 0];
}
const TEN_MAX = 60;
const ccT = (t, s) => s * (1 - Math.min(TEN_MAX, t.ten ?? (t.ohero ? 30 : 0)) / 100);   // Zähigkeit kürzt Verlangsamen, Betäuben, Festhalten
function mitigate(t, dmg, src) {
  const ty = dtype || (src && src.magic ? 'm' : 'p'); if (ty === 't') return dmg;
  const m = ty === 'm', d = defOf(t); let a = m ? (t.mr ?? d[1]) : (t.armor ?? d[0]);
  if (a > 0 && src) { a *= 1 - ((m ? src.mpenPct : src.apenPct) || 0) / 100; a = Math.max(0, a - (m ? (src.mpen || 0) : (src.leth || 0) * (0.6 + 0.4 * (src.lvl || 1) / 18))); }
  return a ? Math.max(1, Math.round(dmg * 100 / (100 + a))) : dmg;
}
function hit(t, dmg, src, crit) {
  if (t.hp <= 0) return;
  dmg = mitigate(t, dmg, src);
  if (t.ally && t.kind !== 'worker' && UPG.armor) dmg = Math.max(1, Math.round(dmg * (1 - UPG.armor / 10)));   // Schmiede: Rüstung
  if (t.ally && t.wall) dmg = Math.max(1, Math.round(dmg * 0.6));   // Schildwall der Zwerge (RA2)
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
const free = (x, y) => walkable(tileAt(x - 4, y)) && walkable(tileAt(x + 4, y)) && !DEEP[tileKey(x - 4, y)] && !DEEP[tileKey(x + 4, y)];   // Füße links und rechts; GT3: tiefer Wald blockiert
const tileKey = (x, y) => Math.floor(x / T) + Math.floor(y / T) * MW;
const walkT = (tx, ty) => tx >= 0 && ty >= 0 && tx < MW && ty < MH && walkable(map[ty * MW + tx]) && !DEEP[ty * MW + tx];
// Gerade Linie frei? (für Abkürzungen zwischen Wegpunkten)
function lineFree(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 3);
  for (let i = 1; i <= n; i++) if (!free(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
}
// Speicher für die Wegsuche einmal anlegen (große Karte): Stempel statt Leeren, Min-Heap statt Liste.
const PF = { g: new Float32Array(MW * MH), from: new Int32Array(MW * MH), mark: new Uint32Array(MW * MH), stamp: 0, heap: new Int32Array(MW * MH * 8), f: new Float32Array(MW * MH * 8) };
function findPath(sx, sy, gx, gy) {
  if (lineFree(sx, sy, gx, gy)) return [Object.assign([gx, gy], { goal: true })];
  const s = tileKey(sx, sy), gtx = Math.floor(gx / T), gty = Math.floor(gy / T);
  const h = i => { const dx = Math.abs(i % MW - gtx), dy = Math.abs((i / MW | 0) - gty); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  const gs = PF.g, from = PF.from, mark = PF.mark, hp = PF.heap, hf = PF.f, st = ++PF.stamp * 2;   // mark: st = offen, st+1 = fertig
  let n = 0;
  const push = (i, f) => { let k = n++; while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= f) break; hp[k] = hp[p]; hf[k] = hf[p]; k = p; } hp[k] = i; hf[k] = f; };
  const pop = () => { const top = hp[0], li = hp[--n], lf = hf[n]; let k = 0;
    while (true) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && hf[c + 1] < hf[c]) c++; if (hf[c] >= lf) break; hp[k] = hp[c]; hf[k] = hf[c]; k = c; }
    hp[k] = li; hf[k] = lf; return top; };
  gs[s] = 0; from[s] = -1; mark[s] = st; push(s, h(s));
  let best = s, guard = 0;
  while (n && guard++ < 60000 && n < hp.length - 16) {
    const c = pop();
    if (mark[c] === st + 1) continue; mark[c] = st + 1;
    if (h(c) < h(best)) best = c;
    if (h(c) === 0) break;
    const cx = c % MW, cy = c / MW | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy;
      if (!walkT(nx, ny) || (dx && dy && (!walkT(cx + dx, cy) || !walkT(cx, cy + dy)))) continue;
      const ni = ny * MW + nx, g2 = gs[c] + (dx && dy ? 1.41 : 1);
      if (mark[ni] === st + 1) continue;
      if (mark[ni] !== st || g2 < gs[ni]) { gs[ni] = g2; from[ni] = c; mark[ni] = st; push(ni, g2 + h(ni)); }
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
  sel.amove = null;                           // FX9: normaler Befehl beendet den A-Klick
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
  g.fillStyle = PAL[15]; g.fillText('Menü', mx + MENU.w / 2, my + 22);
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
