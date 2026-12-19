'use strict';
// NT1 Nintendo-Test: kleine 3-Wege-Schlacht nur aus Kugeln und Klötzen, nur Mechanik (BAUPLAN Epic 28).
// Eigene Seite, unabhängig vom Hauptspiel. Eigene schlichte Karte (Genre-Prinzip, kein Nachbau einer echten Karte).
(() => {
const MAP = 200, BASE_R = 26, LANE_W = 7, RIVER_W = 5, FOUNT_R = 5;
const CORE = [[16, 184], [184, 16]];                 // Team 0 Blau unten links, Team 1 Rot oben rechts
const FOUNT = [[8, 192], [192, 8]];               // Heilquelle klein in der Ecke hinter dem Kern (Julian: Aufladefläche zu groß)
const LANES = [[CORE[0], [16, 16], CORE[1]], [CORE[0], CORE[1]], [CORE[0], [184, 184], CORE[1]]];
const LANE_NAME = ['oben', 'Mitte', 'unten'], TEAM = ['Blau', 'Rot'];
const RIVER = [[16, 16], [184, 184]];
const WAVE_EVERY = 30, FIRST_WAVE = 8, ITEM_COST = 300;
const STATS = {
  hero:   { r: 1.3,  hp: 620,  dmg: 55,  range: 9,   acd: .9,  spd: 9.5, ranged: true },
  melee:  { r: .75,  hp: 320,  dmg: 14,  range: 1.2, acd: 1.1, spd: 7,   ranged: false },
  ranged: { r: .65,  hp: 220,  dmg: 22,  range: 8,   acd: 1.4, spd: 7,   ranged: true },
  tower:  { r: 1.8,  hp: 2000, dmg: 110, range: 13,  acd: 1.1, spd: 0,   ranged: true },
  core:   { r: 3.2,  hp: 4500, dmg: 180, range: 14,  acd: 1.0, spd: 0,   ranged: true },
};
const CD = { q: 6, w: 14, e: 10, r: 60 };
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
const isMin = u => u.kind === 'melee' || u.kind === 'ranged';
const isStruct = u => u.kind === 'tower' || u.kind === 'core';

// ---------- Karte ----------
function segD(px, pz, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
  const t = clamp(L ? ((px - a[0]) * dx + (pz - a[1]) * dz) / L : 0, 0, 1);
  return hyp(px - a[0] - t * dx, pz - a[1] - t * dz);
}
function polyD(px, pz, p) { let m = 1e9; for (let i = 1; i < p.length; i++) m = Math.min(m, segD(px, pz, p[i - 1], p[i])); return m; }
const lanePts = (i, team) => team ? LANES[i].slice().reverse() : LANES[i];
function polyLen(p) { let n = 0; for (let i = 1; i < p.length; i++) n += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; }
function pointAt(p, d) {
  d = Math.max(0, d);
  for (let i = 1; i < p.length; i++) {
    const L = hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= L || i === p.length - 1) { const t = clamp(d / L, 0, 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; }
    d -= L;
  }
}
function progOn(p, x, z) {                              // Strecke entlang des Weges bis zum nächsten Punkt
  let best = 1e9, acc = 0, res = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, L = Math.sqrt(L2);
    const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1), d = hyp(x - a[0] - t * dx, z - a[1] - t * dz);
    if (d < best) { best = d; res = acc + t * L; }
    acc += L;
  }
  return res;
}
const walk = new Uint8Array(MAP * MAP);
for (let z = 0; z < MAP; z++) for (let x = 0; x < MAP; x++) {
  const px = x + .5, pz = z + .5;
  if (px < 3 || pz < 3 || px > MAP - 3 || pz > MAP - 3) continue;
  if (LANES.some(l => polyD(px, pz, l) <= LANE_W) || segD(px, pz, RIVER[0], RIVER[1]) <= RIVER_W ||
      CORE.some(c => hyp(px - c[0], pz - c[1]) <= BASE_R)) walk[z * MAP + x] = 1;
}
const walkAt = (x, z) => x >= 0 && z >= 0 && x < MAP && z < MAP && walk[(z | 0) * MAP + (x | 0)] === 1;
function lineClear(ax, az, bx, bz) {
  const n = Math.ceil(hyp(bx - ax, bz - az) / .6);
  for (let i = 1; i <= n; i++) { const t = i / n; if (!walkAt(ax + (bx - ax) * t, az + (bz - az) * t)) return false; }
  return true;
}

// ---------- Wegsuche (A* auf 2er-Raster) ----------
const PN = 100, PG = 2;
const pw = new Uint8Array(PN * PN);
for (let j = 0; j < PN; j++) for (let i = 0; i < PN; i++) pw[j * PN + i] = walkAt(i * PG + 1, j * PG + 1) ? 1 : 0;
const gS = new Float32Array(PN * PN), from = new Int32Array(PN * PN), seen = new Uint32Array(PN * PN), shut = new Uint32Array(PN * PN);
let gen = 0;
const cellOf = (x, z) => clamp(x / PG | 0, 0, PN - 1) + clamp(z / PG | 0, 0, PN - 1) * PN;
function snapCell(c) {
  if (pw[c]) return c;
  const ci = c % PN, cj = c / PN | 0;
  for (let r = 1; r < 14; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const i = ci + di, j = cj + dj;
    if (i >= 0 && j >= 0 && i < PN && j < PN && pw[j * PN + i]) return j * PN + i;
  }
  return -1;
}
function snapPt(x, z) {
  if (walkAt(x, z)) return [x, z];
  const c = snapCell(cellOf(x, z));
  return c < 0 ? null : [(c % PN) * PG + 1, (c / PN | 0) * PG + 1];
}
function findPath(sx, sz, tx, tz) {
  const s = snapCell(cellOf(sx, sz)), t = snapCell(cellOf(tx, tz));
  if (s < 0 || t < 0) return null;
  gen++;
  const hc = [], hv = [], ti = t % PN, tj = t / PN | 0;
  const H = c => { const di = Math.abs(c % PN - ti), dj = Math.abs((c / PN | 0) - tj); return Math.max(di, dj) + .414 * Math.min(di, dj); };
  const push = (c, f) => { let i = hc.length; hc.push(c); hv.push(f); while (i > 0) { const p = (i - 1) >> 1; if (hv[p] <= hv[i]) break; [hc[p], hc[i]] = [hc[i], hc[p]]; [hv[p], hv[i]] = [hv[i], hv[p]]; i = p; } };
  const pop = () => {
    const top = hc[0], lc = hc.pop(), lv = hv.pop();
    if (hc.length) { hc[0] = lc; hv[0] = lv; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hc.length && hv[l] < hv[m]) m = l; if (r < hc.length && hv[r] < hv[m]) m = r; if (m === i) break; [hc[m], hc[i]] = [hc[i], hc[m]]; [hv[m], hv[i]] = [hv[i], hv[m]]; i = m; } }
    return top;
  };
  seen[s] = gen; gS[s] = 0; from[s] = -1; push(s, H(s));
  while (hc.length) {
    const c = pop();
    if (c === t) break;
    if (shut[c] === gen) continue;
    shut[c] = gen;
    const ci = c % PN, cj = c / PN | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const i = ci + di, j = cj + dj;
      if (i < 0 || j < 0 || i >= PN || j >= PN) continue;
      const n = j * PN + i;
      if (!pw[n] || shut[n] === gen) continue;
      if (di && dj && (!pw[cj * PN + i] || !pw[j * PN + ci])) continue;
      const ng = gS[c] + (di && dj ? 1.414 : 1);
      if (seen[n] !== gen || ng < gS[n]) { seen[n] = gen; gS[n] = ng; from[n] = c; push(n, ng + H(n)); }
    }
  }
  if (seen[t] !== gen) return null;
  const pts = [];
  for (let c = t; c !== -1; c = from[c]) pts.push([(c % PN) * PG + 1, (c / PN | 0) * PG + 1]);
  pts.reverse();
  if (walkAt(tx, tz)) pts[pts.length - 1] = [tx, tz];
  const out = [];                                       // glätten: so weit wie möglich geradeaus
  let i = 0, cx = sx, cz = sz;
  while (i < pts.length) {
    let j = Math.min(pts.length - 1, i + 40);
    while (j > i && !lineClear(cx, cz, pts[j][0], pts[j][1])) j--;
    out.push(pts[j]); cx = pts[j][0]; cz = pts[j][1]; i = j + 1;
  }
  return out;
}

// ---------- Darstellung ----------
const glc = document.getElementById('gl'), ov = document.getElementById('ov'), ctx = ov.getContext('2d');
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true });
R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1b2130');
scene.add(new THREE.HemisphereLight('#ffffff', '#4a5060', 2.2));
const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(-60, 120, 80); scene.add(sun);
const camera = new THREE.PerspectiveCamera(42, 1, 1, 1000);
{                                                       // Boden: begehbar flach und hell, sonst erhöhter dunkler Block
  const N = 100, G = MAP / N, pos = [], col = [], idx = [];
  const c = new THREE.Color();
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * G, z = j * G, sx = Math.min(x, MAP - .5), sz = Math.min(z, MAP - .5);
    const w = walkAt(sx, sz) || walkAt(sx - .9, sz) || walkAt(sx, sz - .9) || walkAt(sx - .9, sz - .9);
    pos.push(x, w ? 0 : 3, z);
    if (!w) c.set('#394052');
    else if (CORE.some(k => hyp(x - k[0], z - k[1]) <= BASE_R)) c.set(hyp(x - CORE[0][0], z - CORE[0][1]) < BASE_R + 1 ? '#76839c' : '#9c7f7f');
    else if (LANES.some(l => polyD(x, z, l) <= LANE_W)) c.set('#8d917c');
    else c.set('#6f8796');
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, cc = a + N + 1, d = cc + 1;
    idx.push(a, cc, b, b, cc, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
}
const geoS = new THREE.SphereGeometry(1, 18, 12), geoC = new THREE.CylinderGeometry(1, 1.15, 1, 16);
const geoRing = new THREE.RingGeometry(.92, 1, 48); geoRing.rotateX(-Math.PI / 2);
const geoDisc = new THREE.CircleGeometry(1, 40); geoDisc.rotateX(-Math.PI / 2);
const mats = {};
const mat = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
const flat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
const COL = { hero: ['#3b82f6', '#ef4444'], melee: ['#1d4ed8', '#b91c1c'], ranged: ['#93c5fd', '#fca5a5'], tower: ['#1e3a8a', '#7f1d1d'], core: ['#2563eb', '#dc2626'] };
function makeMesh(u) {
  let m;
  if (isStruct(u)) {
    u.h = u.kind === 'tower' ? 6 : 5;
    m = new THREE.Mesh(geoC, mat(COL[u.kind][u.team])); m.scale.set(u.r, u.h, u.r); m.position.set(u.x, u.h / 2, u.z);
  } else {
    u.h = u.r * 2;
    m = new THREE.Mesh(geoS, mat(u.isPlayer ? '#7dd3fc' : COL[u.kind][u.team])); m.scale.setScalar(u.r);
  }
  scene.add(m);
  return m;
}
const ringMe = new THREE.Mesh(geoRing, flat('#facc15', .9)); scene.add(ringMe);
const ringRange = new THREE.Mesh(geoRing, flat('#ffffff', .18)); scene.add(ringRange);
const marker = new THREE.Mesh(geoRing, flat('#4ade80', 0)); scene.add(marker);
let markerT = -9;
FOUNT.forEach((f, team) => { const m = new THREE.Mesh(geoDisc, flat(team ? '#f87171' : '#60a5fa', .35)); m.scale.setScalar(FOUNT_R); m.position.set(f[0], .08, f[1]); scene.add(m); });

// ---------- Spielzustand ----------
let now = 0, nextWave = FIRST_WAVE, over = null, uid = 0;
const units = [], heroes = [], shots = [], qshots = [], zones = [], floats = [], feed = [];
const kills = [0, 0];
function mk(team, kind, x, z, extra = {}) {
  const S = STATS[kind];
  const u = { id: ++uid, team, kind, x, z, px: x, pz: z, vx: 0, vz: 0, fx: 1, fz: 0, r: S.r, hp: S.hp, maxhp: S.hp, dmg: S.dmg, range: S.range,
    acd: S.acd, spd: S.spd, ranged: S.ranged, cd: 0, dead: false, target: null, ...extra };
  u.mesh = makeMesh(u);
  units.push(u);
  return u;
}
const need = l => 100 + 45 * l;
function heroStats(h) {
  const old = h.maxhp;
  h.maxhp = 620 + 85 * (h.lvl - 1) + 220 * h.items.hp;
  h.dmg = 55 + 4.5 * (h.lvl - 1) + 18 * h.items.dmg;
  h.spd = 9.5 + 1.1 * h.items.spd;
  if (old) h.hp = Math.min(h.maxhp, h.hp + Math.max(0, h.maxhp - old));
}
function mkHero(team, lane, isPlayer) {
  const f = FOUNT[team];
  const h = mk(team, 'hero', f[0], f[1], { lane, isPlayer, bot: !isPlayer, lvl: 1, xp: 0, gold: 500, items: { dmg: 0, hp: 0, spd: 0 }, buys: 0,
    cdQ: 0, cdW: 0, cdE: 0, cdR: 0, shield: 0, shieldT: 0, order: null, recall: 0, dash: null, kills: 0, deaths: 0, maxhp: 0 });
  heroStats(h); h.hp = h.maxhp;
  heroes.push(h);
  return h;
}
for (let l = 0; l < 3; l++) for (let team = 0; team < 2; team++) {
  const p = lanePts(l, team), L = polyLen(p);
  [0, 1].forEach(tier => { const [x, z] = pointAt(p, L * (tier ? .18 : .36)); mk(team, 'tower', x, z, { lane: l, tier }); });
}
const cores = CORE.map((c, team) => mk(team, 'core', c[0], c[1]));
const player = mkHero(0, 1, true);
mkHero(0, 0, false); mkHero(0, 2, false);
mkHero(1, 0, false); mkHero(1, 1, false); mkHero(1, 2, false);

function invuln(t) {
  if (t.kind === 'tower' && t.tier === 1) return units.some(o => o.kind === 'tower' && !o.dead && o.team === t.team && o.lane === t.lane && o.tier === 0);
  if (t.kind === 'core') return [0, 1, 2].every(l => units.some(o => o.kind === 'tower' && !o.dead && o.team === t.team && o.lane === l));
  return false;
}
function spawnWave() {
  for (let l = 0; l < 3; l++) for (let team = 0; team < 2; team++) {
    const p = lanePts(l, team);
    for (let k = 0; k < 5; k++) { const [x, z] = pointAt(p, 26 - k * 1.8); mk(team, k < 3 ? 'melee' : 'ranged', x, z, { lane: l, pts: p, wp: 1 }); }
  }
}
const inFount = h => hyp(h.x - FOUNT[h.team][0], h.z - FOUNT[h.team][1]) < FOUNT_R;

// ---------- Bewegung ----------
function moveBy(u, mx, mz) {
  const nx = u.x + mx, nz = u.z + mz;
  if (walkAt(nx, nz)) { u.x = nx; u.z = nz; } else if (walkAt(nx, u.z)) u.x = nx; else if (walkAt(u.x, nz)) u.z = nz;
}
function steer(u, tx, tz, dt, stop = 0) {
  const d = hyp(tx - u.x, tz - u.z);
  if (d <= stop + .05) { u.path = null; return true; }
  let gx = tx, gz = tz, direct = true;
  if (!lineClear(u.x, u.z, tx, tz)) {
    const stale = !u.path || !u.path.length || hyp(u.pgx - tx, u.pgz - tz) > 3;
    if (stale && now - (u.pT ?? -9) > .4) { u.path = findPath(u.x, u.z, tx, tz); u.pgx = tx; u.pgz = tz; u.pT = now; }
    if (u.path && u.path.length) {
      while (u.path.length > 1 && hyp(u.path[0][0] - u.x, u.path[0][1] - u.z) < .8) u.path.shift();
      gx = u.path[0][0]; gz = u.path[0][1]; direct = false;
    }
  } else u.path = null;
  const gd = hyp(gx - u.x, gz - u.z) || 1;
  let step = u.spd * dt;
  if (direct) step = Math.min(step, d - stop);
  u.fx = (gx - u.x) / gd; u.fz = (gz - u.z) / gd;
  moveBy(u, u.fx * step, u.fz * step);
  return false;
}
function separate() {
  const mv = units.filter(u => !u.dead && u.spd > 0 && !u.dash), st = units.filter(u => !u.dead && isStruct(u));
  for (let i = 0; i < mv.length; i++) {
    const a = mv[i];
    for (let j = i + 1; j < mv.length; j++) {
      const b = mv[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz), o = a.r + b.r - d;
      if (o > 0) { const ux = d ? dx / d : 1, uz = d ? dz / d : 0, k = o * .25; moveBy(a, -ux * k, -uz * k); moveBy(b, ux * k, uz * k); }
    }
    for (const s of st) {
      const dx = a.x - s.x, dz = a.z - s.z, d = hyp(dx, dz), o = a.r + s.r - d;
      if (o > 0) moveBy(a, (d ? dx / d : 1) * o, (d ? dz / d : 0) * o);
    }
  }
}

// ---------- Kampf ----------
function acquire(u, range, prio) {
  let best = null, bs = 1e9;
  for (const o of units) {
    if (o.dead || o.team === u.team || o.inv) continue;
    const d = dist(u, o) - o.r;
    if (d > range) continue;
    const s = d + prio(o);
    if (s < bs) { bs = s; best = o; }
  }
  return best;
}
const minionPrio = o => o.kind === 'hero' ? 5 : isStruct(o) ? 2 : 0;
const heroPrio = o => isStruct(o) ? 1 : 0;
function tryAttack(u, t) {
  if (dist(u, t) > u.range + u.r + t.r) return false;
  const d = dist(u, t) || 1; u.fx = (t.x - u.x) / d; u.fz = (t.z - u.z) / d;
  if (u.cd <= 0) { u.cd = u.acd; if (u.ranged) shoot(u, t, u.dmg); else hurt(t, u.dmg, u); }
  return true;
}
function shoot(u, t, dmg) {
  const big = isStruct(u);
  const m = new THREE.Mesh(geoS, mat(big ? '#fde047' : u.team ? '#fecaca' : '#dbeafe'));
  m.scale.setScalar(big ? .55 : .3); scene.add(m);
  shots.push({ x: u.x, z: u.z, y: big ? u.h - .5 : u.h * .6, t, src: u, dmg, spd: big ? 34 : 45, m });
}
function hurt(t, amt, src) {
  if (t.dead || t.inv) return;
  if (t.shield > 0) { const a = Math.min(t.shield, amt); t.shield -= a; amt -= a; }
  t.hp -= amt; t.hitT = now;
  if (t.kind === 'hero' && t.recall) t.recall = 0;
  if (src && src.kind === 'hero') {
    t.lastHero = src; t.lastHeroT = now;
    if (t.kind === 'hero') {                            // Held greift Held an: Türme und Vasallen des Opfers wenden sich gegen ihn
      src.aggroT = now; src.aggroTeam = t.team;
      for (const m of units) if (!m.dead && isMin(m) && m.team === t.team && dist(m, src) < 10 && (!m.target || m.target.kind !== 'hero')) { m.target = src; m.retarget = now; }
    }
  }
  if (t.hp <= 0) die(t, src);
}
function give(h, g, at) {
  h.gold += g;
  if (h === player && at) floats.push({ x: at.x, z: at.z, txt: '+' + g, t: now, c: '#facc15' });
}
function gainXp(h, xp) {
  h.xp += xp;
  while (h.lvl < 18 && h.xp >= need(h.lvl)) {
    h.xp -= need(h.lvl); h.lvl++; heroStats(h);
    if (h === player) floats.push({ x: h.x, z: h.z, txt: 'Stufe ' + h.lvl, t: now, c: '#a7f3d0' });
  }
  if (h.lvl >= 18) h.xp = 0;
}
const say = txt => feed.push({ txt, t: now });
function die(t, src) {
  t.dead = true; t.hp = 0;
  const killer = src && src.kind === 'hero' ? src : (t.kind === 'hero' && t.lastHero && now - t.lastHeroT < 10 ? t.lastHero : null);
  const xp = t.kind === 'melee' ? 32 : t.kind === 'ranged' ? 24 : t.kind === 'hero' ? 70 + 25 * t.lvl : 0;
  if (xp) for (const h of heroes) if (!h.dead && h.team !== t.team && dist(h, t) < 16) gainXp(h, xp);
  if (isMin(t)) { if (killer) give(killer, t.kind === 'melee' ? 21 : 15, t); }
  else if (t.kind === 'hero') {
    t.deaths++; t.respawnAt = now + 4 + 1.5 * t.lvl; t.mesh.visible = false;
    t.order = null; t.recall = 0; t.dash = null; t.path = null; t.shield = 0;
    kills[1 - t.team]++;
    if (killer) { killer.kills++; give(killer, 300, t); }
    say(t === player ? 'Du wurdest besiegt' : killer === player ? 'Du hast einen Helden besiegt' : `${TEAM[t.team]} verliert einen Helden`);
  } else if (t.kind === 'tower') {
    t.mesh.scale.y = 1; t.mesh.position.y = .5; t.mesh.material = mat('#555b66');
    for (const h of heroes) if (h.team !== t.team) give(h, 150, h === player ? t : null);
    say(`Turm ${TEAM[t.team]} ${LANE_NAME[t.lane]} fällt`);
  } else if (t.kind === 'core') {
    t.mesh.material = mat('#555b66'); t.mesh.scale.y = 1.5; t.mesh.position.y = .75;
    over = { win: t.team !== player.team, t: now };
  }
}
function respawn(h) {
  const f = FOUNT[h.team];
  h.dead = false; h.hp = h.maxhp; h.x = h.px = f[0]; h.z = h.pz = f[1]; h.mesh.visible = true; h.retreat = false; h.path = null;
}
function startRecall(h) {
  if (h.dead || h.recall || inFount(h)) return;
  h.recall = now + 4; h.order = null; h.path = null;
}
function buy(h, k) {
  if (h.gold < ITEM_COST || (k === 'spd' && h.items.spd >= 3)) return false;
  h.gold -= ITEM_COST; h.items[k]++; heroStats(h);
  return true;
}

// ---------- Fähigkeiten ----------
function cast(h, k, x, z) {
  if (h.dead || over || h.dash) return false;
  const dx = x - h.x, dz = z - h.z, d = hyp(dx, dz) || 1, ux = d > .01 ? dx / d : h.fx, uz = d > .01 ? dz / d : h.fz;
  if (k === 'q') {
    if (h.cdQ > 0) return false;
    h.cdQ = CD.q;
    const m = new THREE.Mesh(geoS, mat(h.team ? '#fb923c' : '#22d3ee')); m.scale.setScalar(.6); scene.add(m);
    qshots.push({ x: h.x + ux * 1.4, z: h.z + uz * 1.4, dx: ux, dz: uz, left: 26, spd: 45, w: 1.1, team: h.team, src: h, dmg: 60 + 22 * h.lvl + .6 * (h.dmg - 55), m });
  } else if (k === 'w') {
    if (h.cdW > 0) return false;
    h.cdW = CD.w; h.shield = 80 + 25 * h.lvl; h.shieldT = now + 3;
  } else if (k === 'e') {
    if (h.cdE > 0) return false;
    let L = Math.min(10, d), ex = h.x, ez = h.z;
    for (; L > 0; L -= .5) { ex = h.x + ux * L; ez = h.z + uz * L; if (walkAt(ex, ez)) break; }
    if (L <= 0) return false;
    h.cdE = CD.e; h.dash = { x: ex, z: ez, end: now + .35 }; h.path = null;
  } else if (k === 'r') {
    if (h.lvl < 6 || h.cdR > 0) return false;
    h.cdR = CD.r;
    const L = Math.min(26, d), zx = h.x + ux * L, zz = h.z + uz * L;
    const m = new THREE.Mesh(geoDisc, flat(h.team ? '#ef4444' : '#38bdf8', .25)); m.scale.setScalar(7); m.position.set(zx, .15, zz); scene.add(m);
    zones.push({ x: zx, z: zz, r: 7, t: now + .7, dmg: 150 + 40 * h.lvl, team: h.team, src: h, m });
  } else return false;
  h.recall = 0; h.fx = ux; h.fz = uz;
  return true;
}
function nearestEnemy(h, range, f) {
  let b = null, bd = range;
  for (const o of units) if (!o.dead && o.team !== h.team && f(o)) { const d = dist(h, o); if (d < bd) { bd = d; b = o; } }
  return b;
}
function castAuto(k) {                                  // Knopf (Handy oder Klick): zielt selbst
  const h = player;
  if (h.dead) return;
  if (k === 'w') return cast(h, 'w', h.x, h.z);
  const range = k === 'e' ? 12 : k === 'r' ? 26 : 24;
  const t = nearestEnemy(h, range, o => o.kind === 'hero') || (k === 'q' ? nearestEnemy(h, range, isMin) : null);
  if (t) return cast(h, k, t.x, t.z);
  if (k === 'e' && h.order && h.order.x != null) return cast(h, 'e', h.order.x, h.order.z);
  if (k !== 'r') return cast(h, k, h.x + h.fx * 10, h.z + h.fz * 10);
}

// ---------- KI ----------
function minionAI(m, dt) {
  if (m.target && (m.target.dead || m.target.inv || dist(m, m.target) > 12)) m.target = null;
  if (!m.target || (now - (m.retarget || 0) > 1 && m.target.kind !== 'hero')) { m.target = acquire(m, 9, minionPrio); m.retarget = now; }
  if (m.target) { if (!tryAttack(m, m.target)) steer(m, m.target.x, m.target.z, dt, m.range + m.r + m.target.r - .2); return; }
  const p = m.pts;
  while (m.wp < p.length - 1 && hyp(p[m.wp][0] - m.x, p[m.wp][1] - m.z) < 3) m.wp++;
  steer(m, p[m.wp][0], p[m.wp][1], dt, 0);
}
function towerAI(t) {
  if (t.dead) return;
  const inR = o => !o.dead && o.team !== t.team && dist(t, o) <= t.range + o.r;
  let tg = heroes.find(h => inR(h) && h.aggroT > now - 2 && h.aggroTeam === t.team) || null;
  if (!tg && t.target && inR(t.target)) tg = t.target;
  if (!tg) {
    let bd = 1e9;
    for (const o of units) if (isMin(o) && inR(o)) { const d = dist(t, o); if (d < bd) { bd = d; tg = o; } }
  }
  if (!tg) tg = heroes.find(inR) || null;
  if (tg !== t.target) t.ramp = 0;
  t.target = tg;
  if (tg && t.cd <= 0) { t.cd = t.acd; shoot(t, tg, tg.kind === 'hero' ? t.dmg * (1 + .3 * t.ramp++) : t.dmg); }
}
const coveredBy = (team, o) => units.find(t => !t.dead && isStruct(t) && t.team !== team && dist(t, o) < t.range + o.r + 1);
const tanked = (team, t) => units.some(m => !m.dead && isMin(m) && m.team === team && dist(m, t) < t.range + 1);
function botShop(h) {
  const seq = ['dmg', 'hp', 'dmg', 'hp', 'spd'];
  for (let n = 0; n < 10 && h.gold >= ITEM_COST; n++) { const k = seq[h.buys % seq.length]; h.buys++; buy(h, k); }
}
function botAI(h) {
  if (now < (h.think || 0)) return;
  h.think = now + .25 + Math.random() * .1;
  const f = FOUNT[h.team], inF = inFount(h);
  if (inF) botShop(h);
  if (h.retreat) {
    if (inF && h.hp >= h.maxhp * .95) h.retreat = false;
    else {
      if (!h.recall) {
        const danger = units.some(o => !o.dead && o.team !== h.team && !isStruct(o) && dist(o, h) < 14);
        if (!danger && !inF) { startRecall(h); return; }
        h.order = { type: 'move', x: f[0], z: f[1] };
      }
      return;
    }
  }
  if (h.recall) return;
  if (h.hp < h.maxhp * .28) { h.retreat = true; if (h.cdW <= 0) cast(h, 'w', h.x, h.z); return; }
  const p = lanePts(h.lane, h.team);
  const eh = nearestEnemy(h, 22, o => o.kind === 'hero');
  if (eh) {
    const d = dist(h, eh);
    if (h.cdQ <= 0 && Math.random() < .5) { const lead = d / 45; cast(h, 'q', eh.x + eh.vx * lead, eh.z + eh.vz * lead); }
    if (h.lvl >= 6 && h.cdR <= 0 && eh.hp < eh.maxhp * .55) cast(h, 'r', eh.x + eh.vx * .7, eh.z + eh.vz * .7);
    if (h.cdW <= 0 && h.hp < h.maxhp * .6 && now - (h.hitT ?? -9) < 1) cast(h, 'w', h.x, h.z);
    if (h.cdE <= 0 && eh.hp < eh.maxhp * .3 && d > h.range + 2 && d < 16 && !coveredBy(h.team, eh)) cast(h, 'e', eh.x, eh.z);
  }
  const tw = coveredBy(h.team, h);                      // unter gegnerischem Turm ohne Vasallen davor: zurück
  if (tw && (!tanked(h.team, tw) || tw.target === h)) {
    const back = pointAt(p, progOn(p, h.x, h.z) - 10);
    h.order = { type: 'move', x: back[0], z: back[1] };
    return;
  }
  let tgt = null;
  if (eh && dist(h, eh) < 14 && !coveredBy(h.team, eh) && (eh.hp < h.hp * 1.1 || eh.hp < eh.maxhp * .35)) tgt = eh;
  if (!tgt) {
    let lh = null, nm = null, nd = 1e9;
    for (const m of units) {
      if (m.dead || m.team === h.team || !isMin(m)) continue;
      const d = dist(h, m);
      if (d > 14) continue;
      const c = coveredBy(h.team, m);
      if (c && !tanked(h.team, c)) continue;
      if (m.hp <= h.dmg * 1.05 && (!lh || m.hp < lh.hp)) lh = m;
      if (d < nd) { nd = d; nm = m; }
    }
    tgt = lh || nm;
  }
  if (!tgt) tgt = units.find(s => !s.dead && isStruct(s) && !s.inv && s.team !== h.team && dist(h, s) < 16 && tanked(h.team, s)) || null;
  if (tgt) { h.order = { type: 'attack', t: tgt }; return; }
  let best = -1;
  for (const m of units) if (!m.dead && isMin(m) && m.team === h.team && m.lane === h.lane) best = Math.max(best, progOn(p, m.x, m.z));
  if (best < 0) {
    for (const t of units) if (!t.dead && t.kind === 'tower' && t.team === h.team && t.lane === h.lane) best = Math.max(best, progOn(p, t.x, t.z) + 2);
    if (best < 0) best = 30;
  } else best -= 5;
  const g = pointAt(p, best);
  h.order = hyp(g[0] - h.x, g[1] - h.z) > 2 ? { type: 'move', x: g[0], z: g[1] } : null;
}

// ---------- Helden ----------
function heroUpdate(h, dt) {
  if (h.dead) { if (now >= h.respawnAt) respawn(h); return; }
  h.cdQ = Math.max(0, h.cdQ - dt); h.cdW = Math.max(0, h.cdW - dt); h.cdE = Math.max(0, h.cdE - dt); h.cdR = Math.max(0, h.cdR - dt);
  if (h.shield > 0 && now > h.shieldT) h.shield = 0;
  const f = FOUNT[h.team];
  h.hp = Math.min(h.maxhp, h.hp + (inFount(h) ? h.maxhp * .2 : 1.5) * dt);
  if (h.recall && now >= h.recall) { h.recall = 0; h.x = f[0]; h.z = f[1]; h.order = null; h.path = null; }
  if (h.dash) {
    const d = h.dash, L = hyp(d.x - h.x, d.z - h.z), st = Math.min(45 * dt, L);
    if (L > .01) { h.x += (d.x - h.x) / L * st; h.z += (d.z - h.z) / L * st; }
    if (L - st < .05 || now > d.end) h.dash = null;
    return;
  }
  if (h.bot) botAI(h);
  if (h.recall) return;
  const o = h.order;
  if (o && o.type === 'attack') {
    const t = o.t;
    if (t.dead || t.inv) h.order = null;
    else if (!tryAttack(h, t)) steer(h, t.x, t.z, dt, h.range + h.r + t.r - .3);
  } else if (o && o.type === 'move') {
    if (steer(h, o.x, o.z, dt, 0)) h.order = null;
  } else if (o && o.type === 'amove') {
    const t = acquire(h, 10, heroPrio);
    if (t) { if (!tryAttack(h, t)) steer(h, t.x, t.z, dt, h.range + h.r + t.r - .3); }
    else if (steer(h, o.x, o.z, dt, 0)) h.order = null;
  } else {
    const t = acquire(h, h.range + h.r, heroPrio);
    if (t) tryAttack(h, t);
  }
}

// ---------- Ablauf ----------
function update(dt) {
  if (over) return;
  now += dt;
  if (now >= nextWave) { spawnWave(); nextWave += WAVE_EVERY; }
  for (const u of units) if (isStruct(u)) u.inv = !u.dead && invuln(u);
  for (const u of units) {
    if (u.dead && u.kind !== 'hero') continue;
    u.px = u.x; u.pz = u.z;
    if (u.cd > 0) u.cd -= dt;
    if (u.kind === 'hero') heroUpdate(u, dt); else if (isMin(u)) minionAI(u, dt); else towerAI(u);
    if (over) return;
  }
  separate();
  for (const u of units) if (!u.dead) { u.vx = (u.x - u.px) / dt; u.vz = (u.z - u.pz) / dt; }
  for (let i = shots.length; i--;) {
    const s = shots[i], t = s.t, dx = t.x - s.x, dz = t.z - s.z, d = hyp(dx, dz), st = s.spd * dt;
    if (t.dead) { scene.remove(s.m); shots.splice(i, 1); continue; }
    if (d <= st + t.r * .5) { hurt(t, s.dmg, s.src); scene.remove(s.m); shots.splice(i, 1); if (over) return; continue; }
    s.x += dx / d * st; s.z += dz / d * st;
  }
  for (let i = qshots.length; i--;) {
    const q = qshots[i];
    for (let k = 0; k < 3 && q.left > 0; k++) {
      const st = q.spd * dt / 3;
      q.x += q.dx * st; q.z += q.dz * st; q.left -= st;
      const hit = units.find(o => !o.dead && o.team !== q.team && (o.kind === 'hero' || isMin(o)) && hyp(o.x - q.x, o.z - q.z) < o.r + q.w);
      if (hit) { hurt(hit, q.dmg, q.src); q.left = 0; }
    }
    if (q.left <= 0 || !walkAt(q.x, q.z)) { scene.remove(q.m); qshots.splice(i, 1); }
  }
  for (let i = zones.length; i--;) {
    const z = zones[i];
    if (now < z.t) continue;
    for (const o of units.slice()) if (!o.dead && o.team !== z.team && (o.kind === 'hero' || isMin(o)) && hyp(o.x - z.x, o.z - z.z) < z.r + o.r) hurt(o, z.dmg, z.src);
    scene.remove(z.m); zones.splice(i, 1);
  }
  if (now > 20) for (const h of heroes) h.gold += 1.6 * dt;
  for (let i = units.length; i--;) { const u = units[i]; if (u.dead && isMin(u)) { scene.remove(u.mesh); units.splice(i, 1); } }
  for (let i = floats.length; i--;) if (now - floats[i].t > 1.4) floats.splice(i, 1);
  for (let i = feed.length; i--;) if (now - feed[i].t > 6) feed.splice(i, 1);
}

// ---------- Kamera und Eingabe ----------
const cam = { x: player.x, z: player.z, dist: innerWidth < innerHeight ? 84 : 62, lock: true };
let W = 0, H = 0, dpr = 1, mx = -1, my = -1, aArmed = false, touch = false, spaceHeld = false, help = true;
const keysDown = new Set();
function resize() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  R3.setSize(W, H, false);
  ov.width = W * dpr; ov.height = H * dpr;
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
function camUpdate(dt) {
  if ((cam.lock || spaceHeld) && !player.dead) { const k = Math.min(1, dt * 10); cam.x += (player.x - cam.x) * k; cam.z += (player.z - cam.z) * k; }
  else if (!cam.lock) {
    const v = 80 * dt;
    if (!touch && mx >= 0) {
      if (mx < 12) cam.x -= v; if (mx > W - 12) cam.x += v;
      if (my < 12) cam.z -= v; if (my > H - 12) cam.z += v;
    }
    if (keysDown.has('ArrowLeft')) cam.x -= v; if (keysDown.has('ArrowRight')) cam.x += v;
    if (keysDown.has('ArrowUp')) cam.z -= v; if (keysDown.has('ArrowDown')) cam.z += v;
    cam.x = clamp(cam.x, 0, MAP); cam.z = clamp(cam.z, 0, MAP);
  }
  camera.position.set(cam.x, cam.dist, cam.z + cam.dist * .62);
  camera.lookAt(cam.x, 0, cam.z);
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitV = new THREE.Vector3();
function ground(sx, sy) {
  ndc.set(sx / W * 2 - 1, -(sy / H) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.ray.intersectPlane(plane, hitV) ? [hitV.x, hitV.z] : null;
}
function enemyAt(g, tol) {
  let b = null, bd = 1e9;
  for (const o of units) if (!o.dead && o.team !== player.team) { const d = hyp(o.x - g[0], o.z - g[1]) - o.r; if (d < tol && d < bd) { bd = d; b = o; } }
  return b;
}
function command(g, amove) {
  if (player.dead || over) return;
  player.recall = 0;
  const t = enemyAt(g, touch ? 2.2 : 1.4);
  if (t && !amove) { player.order = { type: 'attack', t }; showMarker(t.x, t.z, '#f87171'); return; }
  const p = snapPt(g[0], g[1]);
  if (!p) return;
  player.order = { type: amove ? 'amove' : 'move', x: p[0], z: p[1] }; player.path = null;
  showMarker(p[0], p[1], amove ? '#f87171' : '#4ade80');
}
function showMarker(x, z, c) { marker.position.set(x, .2, z); marker.material.color.set(c); markerT = now; }
let hud = [], mini = null;
function miniHit(x, y) {
  if (!mini || x < mini.x || y < mini.y || x > mini.x + mini.s || y > mini.y + mini.s) return null;
  return [(x - mini.x) / mini.s * MAP, (y - mini.y) / mini.s * MAP];
}
ov.addEventListener('contextmenu', e => e.preventDefault());
ov.addEventListener('pointerdown', e => {
  const x = e.clientX, y = e.clientY;
  touch = e.pointerType === 'touch';
  if (over) { if (now - over.t > .5 || performance.now() - over.real > 800) location.reload(); return; }
  const b = hud.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
  if (b && e.button !== 2) { b.fn(); return; }
  const m = miniHit(x, y);
  if (m) {
    if (e.button === 2 || touch) command(m, false); else { cam.lock = false; cam.x = m[0]; cam.z = m[1]; }
    return;
  }
  const g = ground(x, y);
  if (!g) return;
  if (e.button === 2 || touch) command(g, false);
  else if (e.button === 0 && aArmed) { command(g, true); aArmed = false; }
});
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (e.pointerType === 'mouse') touch = false; });
ov.addEventListener('wheel', e => { cam.dist = clamp(cam.dist + Math.sign(e.deltaY) * 4, 30, 90); e.preventDefault(); }, { passive: false });
function castAtMouse(k) { const g = mx >= 0 ? ground(mx, my) : null; if (g) cast(player, k, g[0], g[1]); else castAuto(k); }
addEventListener('keydown', e => {
  keysDown.add(e.key);
  if (over) return;
  const c = e.code;
  if (c === 'KeyQ' || c === 'KeyW' || c === 'KeyE' || c === 'KeyR') castAtMouse(c[3].toLowerCase());
  else if (c === 'KeyA') aArmed = true;
  else if (c === 'KeyS') { player.order = null; player.path = null; }
  else if (c === 'KeyB') startRecall(player);
  else if (c === 'Space') { spaceHeld = true; e.preventDefault(); }
  else if (c === 'KeyY' || c === 'KeyZ') cam.lock = !cam.lock;
  else if (c === 'KeyH') help = !help;
  else if (c === 'Escape') aArmed = false;
  else if ((c === 'Digit1' || c === 'Digit2' || c === 'Digit3') && inFount(player)) buy(player, ['dmg', 'hp', 'spd'][+c[5] - 1]);
});
addEventListener('keyup', e => { keysDown.delete(e.key); if (e.code === 'Space') spaceHeld = false; });

// ---------- Anzeige ----------
const mmc = document.createElement('canvas'); mmc.width = mmc.height = MAP;
{
  const g = mmc.getContext('2d'), img = g.createImageData(MAP, MAP);
  for (let i = 0; i < MAP * MAP; i++) { const w = walk[i], o = i * 4; img.data[o] = w ? 128 : 38; img.data[o + 1] = w ? 134 : 44; img.data[o + 2] = w ? 118 : 58; img.data[o + 3] = 255; }
  g.putImageData(img, 0, 0);
}
const pv = new THREE.Vector3();
function toScreen(x, y, z) { pv.set(x, y, z).project(camera); if (pv.z > 1) return null; return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H]; }
function box(x, y, w, h, fill, stroke) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1); } }
function text(t, x, y, size, color, align = 'left', bold = false) { ctx.font = `${bold ? 600 : 400} ${size}px system-ui, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  hud = [];
  for (const u of units) {                              // Lebensbalken
    if (u.dead) continue;
    const s = toScreen(u.x, u.h + (u.kind === 'hero' ? 1.2 : .8), u.z);
    if (!s) continue;
    const hero = u.kind === 'hero', st = isStruct(u), bw = hero ? 54 : st ? 64 : 22, bh = hero ? 7 : st ? 6 : 4;
    const col = u.inv ? '#9ca3af' : u.isPlayer ? '#4ade80' : u.team ? '#f87171' : '#60a5fa';
    const tot = Math.max(u.maxhp, u.hp + (u.shield || 0)), x0 = s[0] - bw / 2;
    box(x0 - 1, s[1] - 1, bw + 2, bh + 2, 'rgba(0,0,0,.75)');
    box(x0, s[1], bw * u.hp / tot, bh, col);
    if (u.shield > 0) box(x0 + bw * u.hp / tot, s[1], bw * u.shield / tot, bh, '#f8fafc');
    if (hero) { box(x0 - 16, s[1] - 4, 15, 15, 'rgba(0,0,0,.8)'); text(String(u.lvl), x0 - 8.5, s[1] + 3.5, 10, '#fff', 'center', true); }
    if (hero && u.recall) { const k = 1 - (u.recall - now) / 4; box(x0, s[1] + bh + 3, bw * k, 3, '#c4b5fd'); }
  }
  for (const f of floats) { const s = toScreen(f.x, 3 + (now - f.t) * 3, f.z); if (s) text(f.txt, s[0], s[1], 13, f.c, 'center', true); }

  // oben: Zeit, Punkte, Meldungen
  box(W / 2 - 92, 8, 184, 30, 'rgba(10,14,24,.8)');
  text(`${kills[0]}`, W / 2 - 70, 23, 15, '#60a5fa', 'center', true);
  text(fmt(now), W / 2, 23, 15, '#e5e7eb', 'center', true);
  text(`${kills[1]}`, W / 2 + 70, 23, 15, '#f87171', 'center', true);
  feed.forEach((f, i) => text(f.txt, W / 2, 52 + i * 18, 13, '#f3f4f6', 'center'));
  const back = { x: 8, y: 8, w: 76, h: 30, fn: () => { location.href = 'index.html'; } };
  box(back.x, back.y, back.w, back.h, 'rgba(10,14,24,.8)', '#374151'); text('Zurück', back.x + 38, back.y + 15, 13, '#e5e7eb', 'center');
  hud.push(back);
  if (help && !touch && W > 900) {
    ['Rechtsklick: laufen / angreifen', 'A + Linksklick: Angriff im Vorbeigehen', 'S: Stopp   B: Rückruf (4 s)', 'Q Geschoss  W Schild  E Sprung  R Einschlag (ab Stufe 6)',
      'Leertaste: Kamera zum Helden   Y: Kamera fest/frei', 'In der Basis: 1/2/3 kaufen   H: Hilfe aus']
      .forEach((l, i) => text(l, 12, 56 + i * 17, 12, '#cbd5e1'));
  }

  // Minikarte
  const ms = W < 760 ? 112 : 170, mxp = W - ms - 10, myp = W < 760 ? 46 : H - ms - 10;
  mini = { x: mxp, y: myp, s: ms };
  box(mxp - 2, myp - 2, ms + 4, ms + 4, 'rgba(0,0,0,.8)');
  ctx.drawImage(mmc, mxp, myp, ms, ms);
  const sc = ms / MAP;
  for (const u of units) {
    if (u.dead && !isStruct(u)) continue;
    const x = mxp + u.x * sc, y = myp + u.z * sc;
    ctx.fillStyle = u.dead ? '#4b5563' : u.team ? '#f87171' : '#60a5fa';
    if (isStruct(u)) ctx.fillRect(x - 3, y - 3, 6, 6);
    else if (u.kind === 'hero') { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); if (u.isPlayer) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.stroke(); } }
    else ctx.fillRect(x - 1, y - 1, 2, 2);
  }
  const cs = [ground(0, 0), ground(W, 0), ground(W, H), ground(0, H)];
  if (cs.every(Boolean)) {
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.beginPath();
    cs.forEach((p, i) => { const x = mxp + clamp(p[0], 0, MAP) * sc, y = myp + clamp(p[1], 0, MAP) * sc; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.closePath(); ctx.stroke();
  }

  // unten: Leiste des Helden
  const h = player, pwid = 372, px = Math.max(8, Math.min(W / 2 - pwid / 2, (W < 760 ? W : mxp) - pwid - 8)), py = H - 104;
  box(px, py, pwid, 96, 'rgba(10,14,24,.88)', '#374151');
  ctx.beginPath(); ctx.arc(px + 32, py + 36, 22, 0, 7); ctx.fillStyle = '#7dd3fc'; ctx.fill();
  text(String(h.lvl), px + 32, py + 36, 16, '#0f172a', 'center', true);
  text(`${Math.floor(h.gold)} G`, px + 32, py + 74, 13, '#facc15', 'center', true);
  const abil = [['q', 'Q', h.cdQ, CD.q, false], ['w', 'W', h.cdW, CD.w, false], ['e', 'E', h.cdE, CD.e, false], ['r', 'R', h.cdR, CD.r, h.lvl < 6]];
  abil.forEach(([k, l, cd, max, lock], i) => {
    const bx = px + 66 + i * 58, by = py + 8;
    box(bx, by, 52, 52, lock ? '#1f2937' : '#334155', '#64748b');
    text(l, bx + 26, by + 22, 18, lock ? '#6b7280' : '#f1f5f9', 'center', true);
    if (lock) text('Stufe 6', bx + 26, by + 42, 10, '#9ca3af', 'center');
    else if (cd > 0) { box(bx, by + 52 * (1 - cd / max), 52, 52 * cd / max, 'rgba(0,0,0,.6)'); text(cd.toFixed(cd < 1 ? 1 : 0), bx + 26, by + 42, 12, '#fde68a', 'center', true); }
    hud.push({ x: bx, y: by, w: 52, h: 52, fn: () => castAuto(k) });
  });
  const bb = { x: px + 66 + 4 * 58, y: py + 8, w: 52, h: 52, fn: () => startRecall(player) };
  box(bb.x, bb.y, 52, 52, '#312e81', '#64748b'); text('B', bb.x + 26, bb.y + 22, 18, '#e0e7ff', 'center', true); text('Rückruf', bb.x + 26, bb.y + 42, 10, '#c7d2fe', 'center');
  hud.push(bb);
  const hbx = px + 66, hbw = pwid - 74;
  box(hbx, py + 66, hbw, 12, '#111827'); box(hbx, py + 66, hbw * h.hp / h.maxhp, 12, '#22c55e');
  if (h.shield > 0) box(hbx + hbw * h.hp / h.maxhp, py + 66, Math.min(hbw * h.shield / h.maxhp, hbw * (1 - h.hp / h.maxhp)), 12, '#f8fafc');
  text(`${Math.ceil(h.hp)} / ${h.maxhp}`, hbx + hbw / 2, py + 72, 10, '#fff', 'center', true);
  box(hbx, py + 82, hbw, 5, '#111827'); box(hbx, py + 82, h.lvl >= 18 ? hbw : hbw * h.xp / need(h.lvl), 5, '#a78bfa');
  text(`Schaden ${Math.round(h.dmg)} · Tempo ${h.spd.toFixed(1)}`, hbx, py + 92, 9, '#94a3b8');
  if (inFount(h) && !h.dead) {                         // Laden
    [['dmg', 'Schaden +18'], ['hp', 'Leben +220'], ['spd', 'Tempo +1,1']].forEach(([k, l], i) => {
      const r = { x: px + i * 124, y: py - 50, w: 120, h: 44, fn: () => buy(player, k) };
      const ok = h.gold >= ITEM_COST && !(k === 'spd' && h.items.spd >= 3);
      box(r.x, r.y, r.w, r.h, ok ? '#14532d' : '#1f2937', '#4b5563');
      text(`${touch ? '' : (i + 1) + ' '}${l} (${h.items[k]})`, r.x + 60, r.y + 15, 12, ok ? '#dcfce7' : '#9ca3af', 'center', true);
      text(`${ITEM_COST} G`, r.x + 60, r.y + 32, 11, '#facc15', 'center');
      hud.push(r);
    });
  }
  if (h.dead) { box(W / 2 - 130, H / 2 - 26, 260, 52, 'rgba(10,14,24,.85)'); text(`Wiederbelebung in ${Math.ceil(h.respawnAt - now)} s`, W / 2, H / 2, 18, '#f3f4f6', 'center', true); }
  if (aArmed) text('Angriff: Linksklick auf ein Ziel', W / 2, py - 64, 13, '#fca5a5', 'center', true);
  ov.style.cursor = aArmed ? 'crosshair' : 'default';
  if (over) {
    if (!over.real) over.real = performance.now();
    box(0, 0, W, H, 'rgba(0,0,0,.55)');
    text(over.win ? 'Sieg!' : 'Niederlage', W / 2, H / 2 - 30, 52, over.win ? '#86efac' : '#fca5a5', 'center', true);
    text(`Zeit ${fmt(over.t)} · Helden besiegt ${player.kills} · gestorben ${player.deaths}`, W / 2, H / 2 + 20, 16, '#e5e7eb', 'center');
    text('Tippen oder klicken für eine neue Runde', W / 2, H / 2 + 50, 14, '#cbd5e1', 'center');
  }
}
function sync() {
  for (const u of units) if (!isStruct(u)) { u.mesh.position.set(u.x, u.r, u.z); if (u.kind === 'hero') u.mesh.visible = !u.dead; }
  for (const s of shots) s.m.position.set(s.x, s.y, s.z);
  for (const q of qshots) q.m.position.set(q.x, 1, q.z);
  ringMe.visible = ringRange.visible = !player.dead;
  ringMe.position.set(player.x, .12, player.z); ringMe.scale.setScalar(player.r + .5);
  ringRange.position.set(player.x, .1, player.z); ringRange.scale.setScalar(player.range + player.r);
  marker.material.opacity = Math.max(0, .9 - (now - markerT) * 1.5);
  marker.scale.setScalar(1 + (now - markerT) * 1.5);
}
let last = performance.now();
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  update(dt); camUpdate(dt); sync();
  R3.render(scene, camera); draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Prüf-Zugang für Tests
window.P = { units, heroes, player, cores, kills, walkAt, findPath, cast, castAuto, buy, command, startRecall,
  get now() { return now; }, get over() { return over; },
  sim(sec, step = 1 / 30) { for (let t = 0; t < sec && !over; t += step) update(step); camUpdate(1); sync(); } };
})();
