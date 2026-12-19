'use strict';
// Kugel-Test: kleine 3-Wege-Schlacht nur aus Kugeln und Klötzen, nur Mechanik (BAUPLAN Epic 28: NT1, NT2).
// Eigene Seite, unabhängig vom Hauptspiel. Eigene schlichte Karte und eigene Helden (kein Nachbau eines echten Spiels).
(() => {
const MAP = 200, BASE_R = 26, LANE_W = 7, RIVER_W = 5, FOUNT_R = 5;
const CORE = [[16, 184], [184, 16]];                 // Team 0 Blau unten links, Team 1 Rot oben rechts
const FOUNT = [[8, 192], [192, 8]];                  // Heilquelle klein in der Ecke hinter dem Kern (Julian: Aufladefläche zu groß)
const LANES = [[CORE[0], [16, 16], CORE[1]], [CORE[0], CORE[1]], [CORE[0], [184, 184], CORE[1]]];
const LANE_NAME = ['oben', 'Mitte', 'unten'], TEAM = ['Blau', 'Rot'];
const RIVER = [[16, 16], [184, 184]];
// Dschungel (NT3): ein Feld entworfen, dreimal gespiegelt. T0 links, T1 unten (Blau), T2 rechts, T3 oben (Rot)
const TF = [(x, z) => [x, z], (x, z) => [200 - z, 200 - x], (x, z) => [200 - x, 200 - z], (x, z) => [z, x]];
const JCLEAR = [[42, 100, 7], [34, 66, 5.5], [60, 122, 5.5]];
const JCORR = [[[23, 92], [42, 100]], [[42, 100], [34, 66]], [[34, 66], [48, 52]], [[42, 100], [60, 122]], [[60, 122], [74, 126]], [[42, 100], [72, 92]], [[72, 92], [86, 87]]];
const PITS = [[58, 58, 8], [142, 142, 8]];
const jClear = [], jCorr = [];
TF.forEach(f => { JCLEAR.forEach(([x, z, r]) => jClear.push([...f(x, z), r])); JCORR.forEach(([a, b]) => jCorr.push([f(...a), f(...b)])); });
PITS.forEach(p => jClear.push(p));
const inJungle = (x, z) => jClear.some(([cx, cz, r]) => hyp(x - cx, z - cz) <= r) || jCorr.some(([a, b]) => segD(x, z, a, b) <= 4);
const WAVE_EVERY = 30, FIRST_WAVE = 8, ITEM_COST = 300;
const STATS = {
  melee:  { r: .75, hp: 320,  dmg: 14,  range: 1.2, acd: 1.1, spd: 7,  ranged: false },
  ranged: { r: .65, hp: 220,  dmg: 22,  range: 8,   acd: 1.4, spd: 7,  ranged: true },
  wisp:   { r: .6,  hp: 200,  dmg: 16,  range: 1.2, acd: 1.0, spd: 10, ranged: false },
  golem:  { r: 1.6, hp: 1200, dmg: 50,  range: 1.8, acd: 1.2, spd: 8,  ranged: false },
  tower:  { r: 1.8, hp: 2000, dmg: 110, range: 13,  acd: 1.1, spd: 0,  ranged: true },
  core:   { r: 3.2, hp: 4500, dmg: 180, range: 14,  acd: 1.0, spd: 0,  ranged: true },
};
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
const isPet = u => u.kind === 'wisp' || u.kind === 'golem';
const isMin = u => u.kind === 'melee' || u.kind === 'ranged' || isPet(u);
const isStruct = u => u.kind === 'tower' || u.kind === 'core';
const isMob = u => u.kind === 'mob';
const canHit = u => u.kind === 'hero' || isMin(u) || isMob(u);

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
      CORE.some(c => hyp(px - c[0], pz - c[1]) <= BASE_R) || inJungle(px, pz)) walk[z * MAP + x] = 1;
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
    else if (PITS.some(([px, pz, r]) => hyp(x - px, z - pz) <= r + 1)) c.set('#857a66');
    else if (inJungle(Math.min(x, MAP - .5), Math.min(z, MAP - .5)) || inJungle(x - .9, z - .9)) c.set('#5f7a5a');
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
const geoCone = new THREE.ConeGeometry(1, 1, 4);
const mats = {};
const mat = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
const flat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
const COL = { hero: ['#3b82f6', '#ef4444'], melee: ['#1d4ed8', '#b91c1c'], ranged: ['#93c5fd', '#fca5a5'], wisp: ['#a5b4fc', '#fda4af'],
  golem: ['#4338ca', '#9f1239'], tower: ['#1e3a8a', '#7f1d1d'], core: ['#2563eb', '#dc2626'] };
function makeMesh(u) {
  let m;
  if (isStruct(u)) {
    u.h = u.kind === 'tower' ? 6 : 5;
    m = new THREE.Mesh(geoC, mat(COL[u.kind][u.team])); m.scale.set(u.r, u.h, u.r); m.position.set(u.x, u.h / 2, u.z);
  } else {
    u.h = u.r * 2;
    m = new THREE.Mesh(geoS, mat(u.col || (u.isPlayer ? '#7dd3fc' : COL[u.kind][u.team]))); m.scale.setScalar(u.r);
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
let now = 0, nextWave = FIRST_WAVE, over = null, uid = 0, phase = 'pick', player = null, pickRole = 'mid';
const units = [], heroes = [], shots = [], qshots = [], zones = [], traps = [], floats = [], feed = [], camps = [];
const kills = [0, 0];
function mk(team, kind, x, z, extra = {}) {
  const S = extra.stats || STATS[kind];
  const u = { id: ++uid, team, kind, x, z, px: x, pz: z, vx: 0, vz: 0, fx: 1, fz: 0, r: S.r, hp: S.hp, maxhp: S.hp, dmg: S.dmg, range: S.range,
    acd: S.acd, spd: S.spd, ranged: S.ranged, cd: 0, dead: false, target: null, stunT: 0, rootT: 0, slowT: 0, slowK: 0, ...extra };
  u.mesh = makeMesh(u);
  units.push(u);
  return u;
}
const need = l => 100 + 45 * l;
function heroStats(h) {
  const B = h.base, old = h.maxhp;
  h.maxhp = B.hp + 85 * (h.lvl - 1) + 220 * h.items.hp;
  h.dmg = B.dmg + 4.5 * (h.lvl - 1) + 18 * h.items.dmg;
  h.spd = B.spd + 1.1 * h.items.spd;
  if (old) h.hp = Math.min(h.maxhp, h.hp + Math.max(0, h.maxhp - old));
}
const bonus = h => h.dmg - h.base.dmg;

// ---------- Helfer für Fähigkeiten ----------
function cc(t, o) {                                     // Zustände: betäubt, festgehalten, verlangsamt (Gebäude sind immun)
  if (t.dead || isStruct(t)) return;
  if (o.stun) { t.stunT = Math.max(t.stunT, now + o.stun); t.recall = 0; t.dash = null; }
  if (o.root) t.rootT = Math.max(t.rootT, now + o.root);
  if (o.slow) { t.slowK = Math.max(o.slow, t.slowT > now ? t.slowK : 0); t.slowT = Math.max(t.slowT, now + (o.slowT || 1)); }
}
function skill(h, ux, uz, o) {
  const m = new THREE.Mesh(geoS, mat(o.color || (h.team ? '#fb923c' : '#22d3ee'))); m.scale.setScalar(o.size || .6); scene.add(m);
  qshots.push({ x: h.x + ux * 1.4, z: h.z + uz * 1.4, dx: ux, dz: uz, left: o.range, spd: o.spd || 45, w: o.w || 1.1, team: h.team, src: h,
    dmg: o.dmg, pierce: o.pierce, aoe: o.aoe, hit: new Set(), m });
}
function zone(h, x, z, o) {                             // Fläche: einmal (Einschlag) oder mehrmals (Feld)
  const m = new THREE.Mesh(geoDisc, flat(o.color || (h.team ? '#ef4444' : '#38bdf8'), o.every ? .3 : .22)); m.scale.setScalar(o.r); m.position.set(x, .15, z); scene.add(m);
  const ring = new THREE.Mesh(geoRing, flat('#ffffff', .6)); ring.scale.setScalar(o.r); ring.position.set(x, .18, z); scene.add(ring);
  zones.push({ x, z, team: h.team, src: h, t: now + (o.delay || 0), next: 0, ...o, m, ring });
}
function hitArea(z) {
  for (const o of units.slice()) {
    if (o.dead || o.team === z.team || !canHit(o) || hyp(o.x - z.x, o.z - z.z) > z.r + o.r) continue;
    if (z.dmg) hurt(o, z.dmg, z.src);
    cc(o, z);
  }
}
function blink(h, ux, uz, maxL) {
  for (let L = maxL; L > 0; L -= .5) { const x = h.x + ux * L, z = h.z + uz * L; if (walkAt(x, z)) { h.x = x; h.z = z; h.path = null; return true; } }
  return false;
}
function dashTo(h, ux, uz, maxL, hit) {
  let L = maxL, ex = h.x, ez = h.z;
  for (; L > 0; L -= .5) { ex = h.x + ux * L; ez = h.z + uz * L; if (walkAt(ex, ez)) break; }
  if (L <= 0) return false;
  h.dash = { x: ex, z: ez, end: now + L / 40 + .1, hit }; h.path = null;
  return true;
}
const petsOf = h => units.filter(u => !u.dead && isPet(u) && u.owner === h);
function summon(h, kind, n, life) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, p = snapPt(h.x + Math.cos(a) * 2.5, h.z + Math.sin(a) * 2.5) || [h.x, h.z];
    const S = { ...STATS[kind] };
    if (kind === 'wisp') { S.hp = 180 + 15 * h.lvl; S.dmg = 14 + 2 * h.lvl; } else { S.hp = 1000 + 80 * h.lvl; S.dmg = 40 + 5 * h.lvl; }
    mk(h.team, kind, p[0], p[1], { owner: h, until: now + life, stats: S });
  }
}
const pred = (t, h, spd) => { const d = dist(h, t) / spd; return [t.x + t.vx * d, t.z + t.vz * d]; };
const away = (h, t) => { const f = FOUNT[h.team]; return [h.x + (f[0] - h.x) * .3 + (h.x - t.x), h.z + (f[1] - h.z) * .3 + (h.z - t.z)]; };
const lowHp = (u, k) => u.hp < u.maxhp * k;

// ---------- Helden (NT2): eigene Namen und Fähigkeiten ----------
const HEROES = {
  brann: { name: 'Brann', role: 'Krieger · Nahkampf', r: 1.45, hp: 760, dmg: 62, range: 1.8, acd: .85, spd: 9.8, ranged: false, kit: {
    q: { name: 'Ansturm', cd: 8, range: 11, aim: 'dir', text: 'stürmt los, betäubt den ersten Gegner',
      run: (h, ux, uz) => dashTo(h, ux, uz, 11, { dmg: 60 + 22 * h.lvl + .6 * bonus(h), stun: .9 }),
      bot: (h, eh, d) => eh && d > 3 && d < 11 && (lowHp(eh, .5) || h.hp > eh.hp * 1.2) && !coveredBy(h.team, eh) ? [eh.x, eh.z] : null },
    w: { name: 'Kampfschrei', cd: 14, aim: 'self', text: 'Schild und schnellere Schläge',
      run: h => { h.shield = 100 + 30 * h.lvl; h.shieldT = now + 3; h.hasteT = now + 4; return true; },
      bot: (h, eh, d) => (eh && d < 5) || (now - (h.hitT ?? -9) < .5 && lowHp(h, .7)) ? [h.x, h.z] : null },
    e: { name: 'Wirbel', cd: 6, aim: 'self', text: 'Schaden rundum',
      run: h => { zone(h, h.x, h.z, { r: 4.5, dmg: 50 + 18 * h.lvl + .5 * bonus(h) }); return true; },
      bot: (h, eh, d) => (eh && d < 4.5) || units.filter(o => !o.dead && o.team !== h.team && canHit(o) && dist(o, h) < 4.5).length >= 3 ? [h.x, h.z] : null },
    r: { name: 'Erdbeben', cd: 70, aim: 'self', text: 'betäubt alle in der Nähe',
      run: h => { zone(h, h.x, h.z, { r: 8, delay: .5, dmg: 120 + 40 * h.lvl, stun: 1.5 }); return true; },
      bot: (h, eh, d) => eh && d < 6 ? [h.x, h.z] : null } } },
  ysra: { name: 'Ysra', role: 'Magierin · Flächen', r: 1.2, hp: 560, dmg: 48, range: 9, acd: .95, spd: 9.3, ranged: true, kit: {
    q: { name: 'Feuerkugel', cd: 5, range: 24, aim: 'dir', text: 'explodiert beim Treffer',
      run: (h, ux, uz) => { skill(h, ux, uz, { range: 24, dmg: 70 + 24 * h.lvl + .6 * bonus(h), aoe: 3, color: '#f97316', size: .7 }); return true; },
      bot: (h, eh, d) => eh && d < 22 ? pred(eh, h, 45) : null },
    w: { name: 'Frostfeld', cd: 12, range: 18, aim: 'point', text: 'Feld, das verlangsamt',
      run: (h, ux, uz, x, z) => { zone(h, x, z, { r: 5, delay: .2, every: .5, until: now + 3.2, dmg: 12 + 4 * h.lvl, slow: .45, slowT: .7, color: '#7dd3fc' }); return true; },
      bot: (h, eh, d) => eh && d < 18 ? [eh.x, eh.z] : null },
    e: { name: 'Blinzeln', cd: 11, range: 9, aim: 'dir', text: 'Sprung, auch durch Wände',
      run: (h, ux, uz) => blink(h, ux, uz, 9), auto: h => h.order && h.order.x != null ? [h.order.x, h.order.z] : [h.x + h.fx * 9, h.z + h.fz * 9],
      bot: (h, eh, d) => eh && d < 9 && lowHp(h, .4) ? away(h, eh) : null },
    r: { name: 'Meteor', cd: 60, range: 30, aim: 'point', text: 'großer Einschlag nach 1 s',
      run: (h, ux, uz, x, z) => { zone(h, x, z, { r: 7, delay: 1, dmg: 200 + 50 * h.lvl, color: '#f97316' }); return true; },
      bot: (h, eh, d) => eh && d < 30 && lowHp(eh, .6) ? [eh.x + eh.vx, eh.z + eh.vz] : null } } },
  kael: { name: 'Kael', role: 'Schützin · Fernkampf', r: 1.2, hp: 580, dmg: 58, range: 11, acd: .8, spd: 9.8, ranged: true, kit: {
    q: { name: 'Durchschuss', cd: 7, range: 34, aim: 'dir', text: 'trifft alle in einer Linie',
      run: (h, ux, uz) => { skill(h, ux, uz, { range: 34, spd: 60, w: .9, dmg: 65 + 24 * h.lvl + .8 * bonus(h), pierce: true, color: '#fde047', size: .45 }); return true; },
      bot: (h, eh, d) => eh && d < 30 ? pred(eh, h, 60) : null },
    w: { name: 'Falle', cd: 8, range: 12, aim: 'point', text: 'hält fest (bis zu 3)',
      run: (h, ux, uz, x, z) => {
        const p = snapPt(x, z); if (!p) return false;
        const mine = traps.filter(t => t.src === h);
        if (mine.length >= 3) { scene.remove(mine[0].m); traps.splice(traps.indexOf(mine[0]), 1); }
        const m = new THREE.Mesh(geoCone, mat(h.team ? '#fca5a5' : '#93c5fd')); m.scale.set(.7, .5, .7); m.position.set(p[0], .25, p[1]); scene.add(m);
        traps.push({ x: p[0], z: p[1], team: h.team, src: h, until: now + 40, dmg: 40 + 15 * h.lvl, m });
        return true;
      },
      auto: h => [h.x, h.z],
      bot: (h, eh, d) => eh && d < 10 ? [h.x, h.z] : null },
    e: { name: 'Rolle', cd: 9, range: 6, aim: 'dir', text: 'kurzer Sprung, nächster Schuss stärker',
      run: (h, ux, uz) => { if (!dashTo(h, ux, uz, 6)) return false; h.empT = now + 3; return true; },
      auto: h => h.order && h.order.x != null ? [h.order.x, h.order.z] : [h.x + h.fx * 6, h.z + h.fz * 6],
      bot: (h, eh, d) => eh && d < 5 ? away(h, eh) : null },
    r: { name: 'Pfeilregen', cd: 55, range: 28, aim: 'point', text: 'Fläche, die trifft und verlangsamt',
      run: (h, ux, uz, x, z) => { zone(h, x, z, { r: 6, delay: .3, every: .5, until: now + 2, dmg: 50 + 18 * h.lvl, slow: .3, slowT: .8, color: '#fde047' }); return true; },
      bot: (h, eh, d) => eh && d < 28 && lowHp(eh, .6) ? [eh.x, eh.z] : null } } },
  moro: { name: 'Moro', role: 'Beschwörer · Begleiter', r: 1.3, hp: 600, dmg: 44, range: 8, acd: 1, spd: 9.3, ranged: true, kit: {
    q: { name: 'Seelenblitz', cd: 5, range: 22, aim: 'dir', text: 'Geschoss, heilt die eigenen Begleiter',
      run: (h, ux, uz) => { skill(h, ux, uz, { range: 22, dmg: 55 + 20 * h.lvl + .6 * bonus(h), color: '#c084fc' }); for (const p of petsOf(h)) p.hp = Math.min(p.maxhp, p.hp + 60); return true; },
      bot: (h, eh, d) => eh && d < 20 ? pred(eh, h, 45) : null },
    w: { name: 'Irrlichter', cd: 10, aim: 'self', text: 'ruft 2 Begleiter (bis zu 4)',
      run: h => { const n = Math.min(2, 4 - petsOf(h).filter(p => p.kind === 'wisp').length); if (n <= 0) return false; summon(h, 'wisp', n, 20); return true; },
      bot: (h, eh, d) => (eh && d < 14) || (h.order && h.order.type === 'attack') ? [h.x, h.z] : null },
    e: { name: 'Platztausch', cd: 10, range: 40, aim: 'point', text: 'tauscht den Platz mit einem Begleiter',
      run: (h, ux, uz, x, z) => {
        let b = null, bd = 1e9;
        for (const p of petsOf(h)) { const d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } }
        if (!b) return false;
        [h.x, b.x] = [b.x, h.x]; [h.z, b.z] = [b.z, h.z]; h.path = null; b.path = null;
        return true;
      },
      auto: h => { const e = nearestEnemy(h, 30, o => o.kind === 'hero') || h; let b = null, bd = -1; for (const p of petsOf(h)) { const d = dist(p, e); if (d > bd) { bd = d; b = p; } } return b ? [b.x, b.z] : null; },
      bot: (h, eh) => { if (!eh || !lowHp(h, .35)) return null; let b = null, bd = -1; for (const p of petsOf(h)) { const d = dist(p, eh); if (d > bd) { bd = d; b = p; } } return b ? [b.x, b.z] : null; } },
    r: { name: 'Golem', cd: 70, aim: 'self', text: 'ruft einen großen Begleiter',
      run: h => { summon(h, 'golem', 1, 25); return true; },
      bot: (h, eh, d) => eh && d < 15 ? [h.x, h.z] : null } } },
};
const HERO_KEYS = Object.keys(HEROES);
function mkHero(team, lane, kind, isPlayer) {                // lane -1 = Dschungel
  const f = FOUNT[team], B = HEROES[kind];
  const h = mk(team, 'hero', f[0], f[1], { stats: B, base: B, hk: kind, name: B.name, kit: B.kit, lane, isPlayer, bot: !isPlayer, lvl: 1, xp: 0, gold: 500,
    items: { dmg: 0, hp: 0, spd: 0 }, buys: 0, cds: { q: 0, w: 0, e: 0, r: 0 }, shield: 0, shieldT: 0, order: null, recall: 0, dash: null,
    kills: 0, deaths: 0, maxhp: 0, hasteT: 0, empT: 0, buffs: {}, role: lane < 0 ? 'jungle' : 'lane' });
  heroStats(h); h.hp = h.maxhp;
  heroes.push(h);
  return h;
}
for (let l = 0; l < 3; l++) for (let team = 0; team < 2; team++) {
  const p = lanePts(l, team), L = polyLen(p);
  [0, 1].forEach(tier => { const [x, z] = pointAt(p, L * (tier ? .18 : .36)); mk(team, 'tower', x, z, { lane: l, tier }); });
}
const cores = CORE.map((c, team) => mk(team, 'core', c[0], c[1]));

// ---------- Dschungel-Lager (NT3), Team 2 = neutral ----------
const MOB = (name, hp, dmg, r, gold, xp, col) => ({ name, hp, dmg, r, gold, xp, col });
TF.forEach((f, q) => {
  const side = q < 2 ? 0 : 1, glut = q % 2 === 0, [ax, az] = f(42, 100), [bx, bz] = f(34, 66), [cx, cz] = f(60, 122);
  const bn = glut ? 'Glutbestie' : 'Quellgeist';
  camps.push({ name: bn, x: ax, z: az, first: 45, every: 120, buff: glut ? 'glut' : 'quell', side, mobs: [MOB(bn, 1400, 45, 1.8, 80, 120, glut ? '#f97316' : '#22d3ee')] });
  camps.push({ name: 'Wölfe', x: bx, z: bz, first: 35, every: 60, side, mobs: [MOB('Wolf', 700, 30, 1.2, 40, 50, '#a8a29e'), MOB('', 300, 15, .8, 20, 20, '#d6d3d1'), MOB('', 300, 15, .8, 20, 20, '#d6d3d1')] });
  camps.push({ name: 'Waldgeister', x: cx, z: cz, first: 35, every: 60, side, mobs: [MOB('', 500, 22, 1, 35, 40, '#86efac'), MOB('', 500, 22, 1, 35, 40, '#86efac')] });
});
camps.push({ name: 'Flussgeist', x: 142, z: 142, first: 120, every: 240, epic: 'fluss', side: -1, mobs: [MOB('Flussgeist', 2500, 60, 2.2, 0, 150, '#2dd4bf')] });
camps.push({ name: 'Steinwächter', x: 58, z: 58, first: 180, every: 300, epic: 'stein', side: -1, mobs: [MOB('Steinwächter', 3500, 80, 2.6, 0, 200, '#78716c')] });
camps.forEach(c => { c.alive = []; c.at = c.first; });
const campUp = c => c.alive.some(m => !m.dead);
function spawnCamp(c) {
  c.alive = c.mobs.map((m, i) => {
    const a = i / c.mobs.length * 6.28, off = c.mobs.length > 1 ? 1.8 : 0, x = c.x + Math.cos(a) * off, z = c.z + Math.sin(a) * off;
    return mk(2, 'mob', x, z, { stats: { r: m.r, hp: m.hp, dmg: m.dmg, range: 1.2, acd: 1.2, spd: 8, ranged: false }, col: m.col, name: m.name, gold: m.gold, xpv: m.xp, camp: c, home: [x, z] });
  });
  if (c.epic) say(`${c.name} ist im Fluss erschienen`);
}
const shuffle = a => { for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function startMatch(kind) {
  if (phase !== 'pick') return;
  const myLane = pickRole === 'jungle' ? -1 : 1;
  player = mkHero(0, myLane, kind, true);
  const rest = shuffle(HERO_KEYS.filter(k => k !== kind)), lanes = [0, 1, 2, -1].filter(l => l !== myLane);
  rest.forEach((k, i) => mkHero(0, lanes[i], k, false));
  shuffle(HERO_KEYS.slice()).forEach((k, i) => mkHero(1, [0, 1, 2, -1][i], k, false));
  phase = 'play';
  cam.x = player.x; cam.z = player.z;
}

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
function moveBy(u, mx, mz) {                            // an Wänden entlanggleiten: geradeaus, sonst leicht gedreht
  for (const a of [0, .5, -.5, 1, -1, 1.57, -1.57]) {
    const c = Math.cos(a), s = Math.sin(a), k = a ? .8 : 1, nx = u.x + (mx * c - mz * s) * k, nz = u.z + (mx * s + mz * c) * k;
    if (walkAt(nx, nz)) { u.x = nx; u.z = nz; return; }
  }
}
function steer(u, tx, tz, dt, stop = 0) {
  const d = hyp(tx - u.x, tz - u.z);
  if (d <= stop + .05) { u.path = null; return true; }
  if (u.rootT > now) return false;
  let gx = tx, gz = tz, direct = true;
  if (!lineClear(u.x, u.z, tx, tz)) {
    const stale = !u.path || !u.path.length || hyp(u.pgx - tx, u.pgz - tz) > 3 || !lineClear(u.x, u.z, u.path[0][0], u.path[0][1]);
    if (stale && now - (u.pT ?? -9) > .4) { u.path = findPath(u.x, u.z, tx, tz); u.pgx = tx; u.pgz = tz; u.pT = now; }
    if (u.path && u.path.length) {
      while (u.path.length > 1 && hyp(u.path[0][0] - u.x, u.path[0][1] - u.z) < .8) u.path.shift();
      gx = u.path[0][0]; gz = u.path[0][1]; direct = false;
    }
  } else u.path = null;
  const gd = hyp(gx - u.x, gz - u.z) || 1;
  let step = u.spd * (u.slowT > now ? 1 - u.slowK : 1) * dt;
  if (direct) step = Math.min(step, d - stop);
  let fx = (gx - u.x) / gd, fz = (gz - u.z) / gd;
  for (const o of units) {                              // um Türme und Kerne herumlaufen statt frontal dagegen
    if (o.dead || !isStruct(o)) continue;
    const sx = o.x - u.x, sz = o.z - u.z, sd = hyp(sx, sz), R = o.r + u.r + 1.2;
    if (sd > R + 1.5 || sd < .01 || sd > gd + o.r) continue;
    const ahead = (sx * fx + sz * fz) / sd;
    if (ahead <= .2) continue;
    const cr = fx * sz - fz * sx, bx = fx, bz = fz, px = cr > 0 ? bz : -bz, pz = cr > 0 ? -bx : bx;
    fx = bx + px * ahead * 1.4; fz = bz + pz * ahead * 1.4;
    const n = hyp(fx, fz) || 1; fx /= n; fz /= n;
  }
  u.fx = fx; u.fz = fz;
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
    if (o.dead || o.team === u.team || o.inv || o.team === 2) continue;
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
  u.lastTgt = t; u.lastTgtT = now;
  if (u.cd <= 0) {
    u.cd = u.acd * (u.hasteT > now ? .65 : 1);
    let dmg = u.dmg;
    if (u.empT > now) { dmg *= 1.6; u.empT = 0; }
    if (u.ranged) shoot(u, t, dmg); else hurt(t, dmg, u);
  }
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
  const sb = src && (src.buffs || (src.owner && src.owner.buffs));
  if (sb) { if (sb.glut > now) amt *= 1.2; if (sb.stein > now) amt *= 1.1; }
  if (t.buffs && t.buffs.stein > now) amt *= .9;
  if (t.shield > 0) { const a = Math.min(t.shield, amt); t.shield -= a; amt -= a; }
  t.hp -= amt; t.hitT = now;
  if (t.kind === 'hero' && t.recall) t.recall = 0;
  if (isMob(t) && src && !t.resetting) for (const m of t.camp.alive) if (!m.dead && !m.resetting) m.target = src;
  if (src && src.kind === 'hero') {
    t.lastHero = src; t.lastHeroT = now;
    if (t.kind === 'hero') {                            // Held greift Held an: Türme und Vasallen des Opfers wenden sich gegen ihn
      src.aggroT = now; src.aggroTeam = t.team;
      for (const m of units) if (!m.dead && isMin(m) && !isPet(m) && m.team === t.team && dist(m, src) < 10 && (!m.target || m.target.kind !== 'hero')) { m.target = src; m.retarget = now; }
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
  if (t.kind === 'melee' || t.kind === 'ranged') { if (killer) give(killer, t.kind === 'melee' ? 21 : 15, t); }
  else if (isMob(t)) {
    const who = src && (src.kind === 'hero' ? src : isPet(src) ? src.owner : null), c = t.camp;
    if (who) { give(who, t.gold, t); gainXp(who, t.xpv); }
    if (!campUp(c)) {
      c.at = now + c.every;
      if (who && c.buff) { who.buffs[c.buff] = now + 90; if (who === player) say(c.buff === 'glut' ? 'Glut: +20 % Schaden (90 s)' : 'Quelle: Fähigkeiten laden schneller (90 s)'); }
      if (who && c.epic === 'fluss') { for (const h of heroes) if (h.team === who.team) give(h, 150, h === player ? t : null); say(`${TEAM[who.team]} besiegt den Flussgeist: +150 Gold fürs Team`); }
      if (who && c.epic === 'stein') { for (const h of heroes) if (h.team === who.team) h.buffs.stein = now + 180; say(`${TEAM[who.team]} besiegt den Steinwächter: Team 3 min stärker`); }
    }
  }
  else if (t.kind === 'hero') {
    t.deaths++; t.respawnAt = now + 4 + 1.5 * t.lvl; t.mesh.visible = false;
    t.order = null; t.recall = 0; t.dash = null; t.path = null; t.shield = 0; t.stunT = t.rootT = t.slowT = 0; t.buffs = {};
    kills[1 - t.team]++;
    if (killer) { killer.kills++; give(killer, 300, t); }
    say(killer ? `${killer === player ? 'Du' : killer.name + ' (' + TEAM[killer.team] + ')'} besiegt ${t === player ? 'dich' : t.name + ' (' + TEAM[t.team] + ')'}` : `${t === player ? 'Du wurdest' : t.name + ' wurde'} besiegt`);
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
  if (h.dead || h.recall || inFount(h) || h.stunT > now) return;
  h.recall = now + 4; h.order = null; h.path = null;
}
function buy(h, k) {
  if (h.gold < ITEM_COST || (k === 'spd' && h.items.spd >= 3)) return false;
  h.gold -= ITEM_COST; h.items[k]++; heroStats(h);
  return true;
}

// ---------- Fähigkeiten auslösen ----------
function cast(h, k, x, z) {
  const ab = h && h.kit[k];
  if (!ab || h.dead || over || h.dash || h.stunT > now || h.cds[k] > 0 || (k === 'r' && h.lvl < 6)) return false;
  let dx = x - h.x, dz = z - h.z, d = hyp(dx, dz);
  if (d < .01) { dx = h.fx; dz = h.fz; d = 1; }
  const ux = dx / d, uz = dz / d;
  if (ab.aim === 'point' && ab.range && d > ab.range) { x = h.x + ux * ab.range; z = h.z + uz * ab.range; }
  if (ab.aim === 'self') { x = h.x; z = h.z; }
  if (!ab.run(h, ux, uz, x, z)) return false;
  h.cds[k] = ab.cd; h.recall = 0;
  if (ab.aim !== 'self') { h.fx = ux; h.fz = uz; }
  return true;
}
function nearestEnemy(h, range, f) {
  let b = null, bd = range;
  for (const o of units) if (!o.dead && o.team !== h.team && f(o)) { const d = dist(h, o); if (d < bd) { bd = d; b = o; } }
  return b;
}
function castAuto(k) {                                  // Knopf (Handy oder Klick): zielt selbst
  const h = player;
  if (!h || h.dead) return false;
  const ab = h.kit[k];
  if (ab.aim === 'self') return cast(h, k, h.x, h.z);
  if (ab.auto) { const p = ab.auto(h); return p ? cast(h, k, p[0], p[1]) : false; }
  const range = ab.range || 12;
  const t = nearestEnemy(h, range, o => o.kind === 'hero') || nearestEnemy(h, range, isMin) || nearestEnemy(h, range, isMob);
  if (t) return cast(h, k, t.x, t.z);
  if (h.order && h.order.x != null) return cast(h, k, h.order.x, h.order.z);
  return cast(h, k, h.x + h.fx * 10, h.z + h.fz * 10);
}

// ---------- KI ----------
function mobAI(m, dt) {                                 // Monster: greifen nur Angreifer an, laufen zurück und heilen sich
  const hx = m.home[0], hz = m.home[1], off = hyp(m.x - hx, m.z - hz);
  if (m.target && (m.target.dead || off > 12 || hyp(m.target.x - hx, m.target.z - hz) > 14)) { m.target = null; m.resetting = true; }
  if (m.resetting) { m.hp = Math.min(m.maxhp, m.hp + m.maxhp * .5 * dt); if (steer(m, hx, hz, dt, .3)) m.resetting = false; return; }
  if (m.target) { if (!tryAttack(m, m.target)) steer(m, m.target.x, m.target.z, dt, m.range + m.r + m.target.r - .2); return; }
  if (off > .4) steer(m, hx, hz, dt, .3);
}
function minionAI(m, dt) {
  if (m.target && (m.target.dead || m.target.inv || dist(m, m.target) > 12)) m.target = null;
  if (!m.target || (now - (m.retarget || 0) > 1 && m.target.kind !== 'hero')) { m.target = acquire(m, 9, minionPrio); m.retarget = now; }
  if (m.target) { if (!tryAttack(m, m.target)) steer(m, m.target.x, m.target.z, dt, m.range + m.r + m.target.r - .2); return; }
  const p = m.pts;
  while (m.wp < p.length - 1 && hyp(p[m.wp][0] - m.x, p[m.wp][1] - m.z) < 3) m.wp++;
  steer(m, p[m.wp][0], p[m.wp][1], dt, 0);
}
function petAI(p, dt) {                                 // Begleiter: greifen an, was der Beschwörer angreift, sonst folgen
  const o = p.owner;
  if (o.dead || now > p.until) { p.dead = true; return; }
  const ot = o.lastTgt;
  if (ot && !ot.dead && !ot.inv && now - o.lastTgtT < 3 && dist(o, ot) < 16) p.target = ot;
  else if (p.target && (p.target.dead || p.target.inv || dist(p, o) > 12)) p.target = null;
  if (!p.target) p.target = acquire(p, 7, minionPrio);
  if (p.target && dist(p, o) < 14) { if (!tryAttack(p, p.target)) steer(p, p.target.x, p.target.z, dt, p.range + p.r + p.target.r - .2); return; }
  p.target = null;
  steer(p, o.x, o.z, dt, 3);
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
  const eh = nearestEnemy(h, 30, o => o.kind === 'hero'), d = eh ? dist(h, eh) : 99;
  for (const k of ['q', 'w', 'e', 'r']) {                // Fähigkeiten des eigenen Helden passend einsetzen
    const ab = h.kit[k];
    if (h.cds[k] > 0 || (k === 'r' && h.lvl < 6) || h.recall) continue;
    const p = ab.bot(h, eh, d);
    if (p && Math.random() < .7 && cast(h, k, p[0], p[1])) break;
  }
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
  if (lowHp(h, .28)) { h.retreat = true; return; }
  if (h.role === 'jungle') return junglerAI(h);
  const p = lanePts(h.lane, h.team);
  const tw = coveredBy(h.team, h);                      // unter gegnerischem Turm ohne Vasallen davor: zurück
  if (tw && (!tanked(h.team, tw) || tw.target === h)) {
    const back = pointAt(p, progOn(p, h.x, h.z) - 10);
    h.order = { type: 'move', x: back[0], z: back[1] };
    return;
  }
  let tgt = null;
  if (eh && d < 14 && !coveredBy(h.team, eh) && (eh.hp < h.hp * 1.1 || lowHp(eh, .35))) tgt = eh;
  if (!tgt) {
    let lh = null, nm = null, nd = 1e9;
    for (const m of units) {
      if (m.dead || m.team === h.team || !isMin(m)) continue;
      const dm = dist(h, m);
      if (dm > 14) continue;
      const c = coveredBy(h.team, m);
      if (c && !tanked(h.team, c)) continue;
      if (m.hp <= h.dmg * 1.05 && (!lh || m.hp < lh.hp)) lh = m;
      if (dm < nd) { nd = dm; nm = m; }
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
  } else best -= h.base.ranged ? 5 : 2;
  const g = pointAt(p, best);
  h.order = hyp(g[0] - h.x, g[1] - h.z) > 2 ? { type: 'move', x: g[0], z: g[1] } : null;
}

function junglerAI(h) {                                // Dschungel-Bot: Überfall auf schwache Gegner, sonst Lager räumen, sonst zum Weg
  const eh = nearestEnemy(h, 26, o => o.kind === 'hero');
  if (eh && !coveredBy(h.team, eh) && !lowHp(h, .5) && (lowHp(eh, .55) || (eh.hp < h.hp && h.lvl >= eh.lvl))) { h.order = { type: 'attack', t: eh }; return; }
  const tw = coveredBy(h.team, h), f = FOUNT[h.team];
  if (tw && !tanked(h.team, tw)) { h.order = { type: 'move', x: (h.x * 2 + f[0]) / 3, z: (h.z * 2 + f[1]) / 3 }; return; }
  let c = h.camp && campUp(h.camp) ? h.camp : null;
  if (!c) {
    let bs = 1e9;
    for (const k of camps) {
      if (!campUp(k)) continue;
      if (k.epic === 'fluss' && (h.lvl < 4 || lowHp(h, .7))) continue;
      if (k.epic === 'stein' && (h.lvl < 6 || lowHp(h, .8))) continue;
      const sc = hyp(k.x - h.x, k.z - h.z) + (k.side === 1 - h.team ? 60 : 0) - (k.epic ? 30 : 0);
      if (sc < bs) { bs = sc; c = k; }
    }
    h.camp = c;
  }
  if (c) {
    let m = null;
    for (const o of c.alive) if (!o.dead && (!m || o.hp < m.hp)) m = o;
    if (hyp(c.x - h.x, c.z - h.z) > 14) h.order = { type: 'move', x: c.x, z: c.z };
    else { h.order = { type: 'attack', t: m }; if (h.cds.q <= 0 && h.kit.q.aim !== 'self') cast(h, 'q', m.x, m.z); }
    return;
  }
  const em = nearestEnemy(h, 10, o => isMin(o) && !coveredBy(h.team, o));
  if (em) { h.order = { type: 'attack', t: em }; return; }
  if (!(now < h.gankT)) { h.gank = Math.random() * 3 | 0; h.gankT = now + 25; }
  const p = lanePts(h.gank, h.team);
  let best = -1;
  for (const m of units) if (!m.dead && isMin(m) && !isPet(m) && m.team === h.team && m.lane === h.gank) best = Math.max(best, progOn(p, m.x, m.z));
  const g = pointAt(p, Math.max(30, best - 6));
  h.order = hyp(g[0] - h.x, g[1] - h.z) > 2 ? { type: 'move', x: g[0], z: g[1] } : null;
}

// ---------- Helden ----------
function heroUpdate(h, dt) {
  if (h.dead) { if (now >= h.respawnAt) respawn(h); return; }
  const cdr = h.buffs.quell > now ? 1.4 : 1;
  for (const k in h.cds) h.cds[k] = Math.max(0, h.cds[k] - dt * cdr);
  if (h.shield > 0 && now > h.shieldT) h.shield = 0;
  const f = FOUNT[h.team];
  h.hp = Math.min(h.maxhp, h.hp + (inFount(h) ? h.maxhp * .2 : 1.5) * dt);
  if (h.stunT > now) return;
  if (h.recall && now >= h.recall) { h.recall = 0; h.x = f[0]; h.z = f[1]; h.order = null; h.path = null; }
  if (h.dash) {
    const d = h.dash, L = hyp(d.x - h.x, d.z - h.z), st = Math.min(40 * dt, L);
    if (L > .01) { h.x += (d.x - h.x) / L * st; h.z += (d.z - h.z) / L * st; }
    if (d.hit) {                                        // Ansturm: erster Gegner im Weg wird getroffen und betäubt
      const t = units.find(o => !o.dead && o.team !== h.team && canHit(o) && dist(o, h) < o.r + h.r + .3);
      if (t) { hurt(t, d.hit.dmg, h); cc(t, { stun: d.hit.stun }); h.dash = null; if (!t.dead) h.order = { type: 'attack', t }; return; }
    }
    if (L - st < .05 || now > d.end) h.dash = null;
    return;
  }
  if (h.bot) botAI(h);
  if (h.recall || h.dash) return;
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
  if (over || phase !== 'play') return;
  now += dt;
  if (now >= nextWave) { spawnWave(); nextWave += WAVE_EVERY; }
  for (const c of camps) if (c.at && now >= c.at && !campUp(c)) { c.at = 0; spawnCamp(c); }
  for (const u of units) if (isStruct(u)) u.inv = !u.dead && invuln(u);
  for (const u of units) {
    if (u.dead && u.kind !== 'hero') continue;
    u.px = u.x; u.pz = u.z;
    if (u.cd > 0) u.cd -= dt;
    if (u.kind === 'hero') heroUpdate(u, dt);
    else if (u.stunT > now) continue;
    else if (isMob(u)) mobAI(u, dt);
    else if (isPet(u)) petAI(u, dt);
    else if (isMin(u)) minionAI(u, dt);
    else towerAI(u);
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
      for (const o of units) {
        if (o.dead || o.team === q.team || !canHit(o) || q.hit.has(o) || hyp(o.x - q.x, o.z - q.z) > o.r + q.w) continue;
        if (q.aoe) { zone(q.src, q.x, q.z, { r: q.aoe, dmg: q.dmg, color: '#f97316' }); q.left = 0; break; }
        q.hit.add(o); hurt(o, q.dmg, q.src);
        if (!q.pierce) { q.left = 0; break; }
      }
    }
    if (q.left <= 0 || !walkAt(q.x, q.z)) { scene.remove(q.m); qshots.splice(i, 1); }
  }
  for (let i = zones.length; i--;) {
    const z = zones[i];
    if (now < z.t) continue;
    if (z.every) { if (now >= z.next) { z.next = now + z.every; hitArea(z); } if (now < z.until) continue; }
    else hitArea(z);
    scene.remove(z.m); scene.remove(z.ring); zones.splice(i, 1);
  }
  for (let i = traps.length; i--;) {
    const t = traps[i];
    const v = now > t.until ? null : units.find(o => !o.dead && o.team !== t.team && o.team !== 2 && canHit(o) && !isPet(o) && hyp(o.x - t.x, o.z - t.z) < o.r + .9);
    if (v) { hurt(v, t.dmg, t.src); cc(v, { root: 1.5 }); }
    if (v || now > t.until) { scene.remove(t.m); traps.splice(i, 1); }
  }
  if (now > 20) for (const h of heroes) h.gold += 1.6 * dt;
  for (let i = units.length; i--;) { const u = units[i]; if (u.dead && (isMin(u) || isMob(u))) { scene.remove(u.mesh); units.splice(i, 1); } }
  for (let i = floats.length; i--;) if (now - floats[i].t > 1.4) floats.splice(i, 1);
  for (let i = feed.length; i--;) if (now - feed[i].t > 6) feed.splice(i, 1);
}

// ---------- Kamera und Eingabe ----------
const cam = { x: FOUNT[0][0] + 10, z: FOUNT[0][1] - 10, dist: innerWidth < innerHeight ? 84 : 62, lock: true };
let W = 0, H = 0, dpr = 1, mx = -1, my = -1, aArmed = false, touch = matchMedia('(pointer: coarse)').matches, spaceHeld = false, help = true;
const keysDown = new Set();
function resize() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  R3.setSize(W, H, false);
  ov.width = W * dpr; ov.height = H * dpr;
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
function camUpdate(dt) {
  if (player && (cam.lock || spaceHeld) && !player.dead) { const k = Math.min(1, dt * 10); cam.x += (player.x - cam.x) * k; cam.z += (player.z - cam.z) * k; }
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
  if (!player || player.dead || over) return;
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
  if (over) { if (over.real && performance.now() - over.real > 800) location.reload(); return; }
  const b = hud.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
  if (b && e.button !== 2) { b.fn(); return; }
  if (phase !== 'play') return;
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
function castAtMouse(k) {
  const ab = player.kit[k];
  if (ab.aim === 'self') return cast(player, k, player.x, player.z);
  const g = mx >= 0 ? ground(mx, my) : null;
  return g ? cast(player, k, g[0], g[1]) : castAuto(k);
}
addEventListener('keydown', e => {
  keysDown.add(e.key);
  if (over) return;
  const c = e.code;
  if (phase === 'pick') { const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c); if (i >= 0) startMatch(HERO_KEYS[i]); return; }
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
function drawPick() {
  box(0, 0, W, H, 'rgba(10,14,24,.72)');
  const narrow = W < 760, cw = narrow ? Math.min(W / 2 - 14, 200) : 230, ch = narrow ? 238 : 250, cols = narrow ? 2 : 4;
  const tw = cols * cw + (cols - 1) * 12, x0 = (W - tw) / 2, y0 = Math.max(70, (H - (narrow ? 2 * ch + 12 : ch)) / 2);
  text('Wähle deinen Helden', W / 2, y0 - 34, narrow ? 20 : 26, '#f1f5f9', 'center', true);
  HERO_KEYS.forEach((k, i) => {
    const B = HEROES[k], x = x0 + (i % cols) * (cw + 12), y = y0 + Math.floor(i / cols) * (ch + 12);
    box(x, y, cw, ch, '#1e293b', '#475569');
    ctx.beginPath(); ctx.arc(x + 30, y + 32, B.r * 13, 0, 7); ctx.fillStyle = '#7dd3fc'; ctx.fill();
    text(`${touch ? '' : (i + 1) + ' '}${B.name}`, x + 56, y + 26, 18, '#f8fafc', 'left', true);
    text(B.role, x + 56, y + 45, 11, '#94a3b8');
    ['q', 'w', 'e', 'r'].forEach((q, j) => {
      const ab = B.kit[q], yy = y + 76 + j * 42;
      text(`${q.toUpperCase()}  ${ab.name}`, x + 12, yy, 13, '#e2e8f0', 'left', true);
      let fs = narrow ? 10 : 11;
      ctx.font = `400 ${fs}px system-ui, sans-serif`;
      while (fs > 7 && ctx.measureText(ab.text).width > cw - 20) { fs -= .5; ctx.font = `400 ${fs}px system-ui, sans-serif`; }
      text(ab.text, x + 12, yy + 16, fs, '#cbd5e1');
    });
    hud.push({ x, y, w: cw, h: ch, fn: () => startMatch(k) });
  });
  const ry = y0 + (narrow ? 2 * ch + 12 : ch) + 18;
  if (!narrow) text('Rolle:', W / 2 - 170, ry + 20, 14, '#cbd5e1', 'right', true);
  [['mid', 'Mitte (Weg)'], ['jungle', 'Dschungel']].forEach(([r, l], i) => {
    const b = { x: W / 2 - 160 + i * 166, y: ry, w: 156, h: 40, fn: () => { pickRole = r; } }, on = pickRole === r;
    box(b.x, b.y, b.w, b.h, on ? '#1d4ed8' : '#1e293b', on ? '#93c5fd' : '#475569');
    text(l, b.x + b.w / 2, b.y + 20, 14, on ? '#fff' : '#cbd5e1', 'center', true);
    hud.push(b);
  });
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  hud = [];
  const back = { x: 8, y: 8, w: 76, h: 30, fn: () => { location.href = 'index.html'; } };
  if (phase === 'pick') { drawPick(); box(back.x, back.y, back.w, back.h, 'rgba(10,14,24,.8)', '#374151'); text('Zurück', back.x + 38, back.y + 15, 13, '#e5e7eb', 'center'); hud.push(back); return; }
  for (const u of units) {                              // Lebensbalken, Namen, Zustände
    if (u.dead) continue;
    const s = toScreen(u.x, u.h + (u.kind === 'hero' ? 1.2 : .8), u.z);
    if (!s) continue;
    const hero = u.kind === 'hero', st = isStruct(u), bw = hero ? 54 : st ? 64 : u.r > 1.5 ? 48 : u.kind === 'golem' || u.r > 1.1 ? 34 : 22, bh = hero ? 7 : st ? 6 : 4;
    const col = u.inv ? '#9ca3af' : u.team === 2 ? '#fbbf24' : u.isPlayer ? '#4ade80' : u.team ? '#f87171' : '#60a5fa';
    const tot = Math.max(u.maxhp, u.hp + (u.shield || 0)), x0 = s[0] - bw / 2;
    box(x0 - 1, s[1] - 1, bw + 2, bh + 2, 'rgba(0,0,0,.75)');
    box(x0, s[1], bw * u.hp / tot, bh, col);
    if (u.shield > 0) box(x0 + bw * u.hp / tot, s[1], bw * u.shield / tot, bh, '#f8fafc');
    if (hero) {
      box(x0 - 16, s[1] - 4, 15, 15, 'rgba(0,0,0,.8)'); text(String(u.lvl), x0 - 8.5, s[1] + 3.5, 10, '#fff', 'center', true);
      text(u.isPlayer ? 'Du' : u.name, s[0], s[1] - 8, 11, u.team ? '#fecaca' : '#dbeafe', 'center', true);
    }
    if (isMob(u) && u.name) text(u.name, s[0], s[1] - 8, 11, '#fde68a', 'center', true);
    const tag = u.stunT > now ? 'betäubt' : u.rootT > now ? 'festgehalten' : u.slowT > now ? 'verlangsamt' : '';
    if (tag) text(tag, s[0], s[1] + bh + 9, 10, '#fde68a', 'center', true);
    if (hero && u.recall) { const k = 1 - (u.recall - now) / 4; box(x0, s[1] + bh + 3, bw * k, 3, '#c4b5fd'); }
  }
  for (const f of floats) { const s = toScreen(f.x, 3 + (now - f.t) * 3, f.z); if (s) text(f.txt, s[0], s[1], 13, f.c, 'center', true); }

  // oben: Zeit, Punkte, Meldungen
  box(W / 2 - 92, 8, 184, 30, 'rgba(10,14,24,.8)');
  text(`${kills[0]}`, W / 2 - 70, 23, 15, '#60a5fa', 'center', true);
  text(fmt(now), W / 2, 23, 15, '#e5e7eb', 'center', true);
  text(`${kills[1]}`, W / 2 + 70, 23, 15, '#f87171', 'center', true);
  feed.forEach((f, i) => text(f.txt, W / 2, 52 + i * 18, 13, '#f3f4f6', 'center'));
  box(back.x, back.y, back.w, back.h, 'rgba(10,14,24,.8)', '#374151'); text('Zurück', back.x + 38, back.y + 15, 13, '#e5e7eb', 'center');
  hud.push(back);
  if (help && !touch && W > 900) {
    ['Rechtsklick: laufen / angreifen', 'A + Linksklick: Angriff im Vorbeigehen', 'S: Stopp   B: Rückruf (4 s)', 'Q W E R: Fähigkeiten zum Mauszeiger (Namen unten)',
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
    ctx.fillStyle = u.dead ? '#4b5563' : u.team === 2 ? '#fbbf24' : u.team ? '#f87171' : '#60a5fa';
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
  ctx.beginPath(); ctx.arc(px + 32, py + 32, 22, 0, 7); ctx.fillStyle = '#7dd3fc'; ctx.fill();
  text(String(h.lvl), px + 32, py + 32, 16, '#0f172a', 'center', true);
  text(h.name, px + 32, py + 62, 11, '#e2e8f0', 'center', true);
  text(`${Math.floor(h.gold)} G`, px + 32, py + 80, 13, '#facc15', 'center', true);
  ['q', 'w', 'e', 'r'].forEach((k, i) => {
    const ab = h.kit[k], cd = h.cds[k], lock = k === 'r' && h.lvl < 6, bx = px + 66 + i * 58, by = py + 8;
    box(bx, by, 52, 52, lock ? '#1f2937' : '#334155', '#64748b');
    text(k.toUpperCase(), bx + 26, by + 18, 17, lock ? '#6b7280' : '#f1f5f9', 'center', true);
    if (lock) text('Stufe 6', bx + 26, by + 40, 10, '#9ca3af', 'center');
    else if (cd > 0) { box(bx, by + 52 * (1 - cd / ab.cd), 52, 52 * cd / ab.cd, 'rgba(0,0,0,.6)'); text(cd.toFixed(cd < 1 ? 1 : 0), bx + 26, by + 40, 12, '#fde68a', 'center', true); }
    else text(ab.name, bx + 26, by + 40, ab.name.length > 9 ? 8 : 9.5, '#cbd5e1', 'center');
    hud.push({ x: bx, y: by, w: 52, h: 52, fn: () => castAuto(k) });
  });
  const bb = { x: px + 66 + 4 * 58, y: py + 8, w: 52, h: 52, fn: () => startRecall(player) };
  box(bb.x, bb.y, 52, 52, '#312e81', '#64748b'); text('B', bb.x + 26, bb.y + 18, 17, '#e0e7ff', 'center', true); text('Rückruf', bb.x + 26, bb.y + 40, 9.5, '#c7d2fe', 'center');
  hud.push(bb);
  const hbx = px + 66, hbw = pwid - 74;
  box(hbx, py + 66, hbw, 12, '#111827'); box(hbx, py + 66, hbw * h.hp / h.maxhp, 12, '#22c55e');
  if (h.shield > 0) box(hbx + hbw * h.hp / h.maxhp, py + 66, Math.min(hbw * h.shield / h.maxhp, hbw * (1 - h.hp / h.maxhp)), 12, '#f8fafc');
  text(`${Math.ceil(h.hp)} / ${h.maxhp}`, hbx + hbw / 2, py + 72, 10, '#fff', 'center', true);
  box(hbx, py + 82, hbw, 5, '#111827'); box(hbx, py + 82, h.lvl >= 18 ? hbw : hbw * h.xp / need(h.lvl), 5, '#a78bfa');
  text(`Schaden ${Math.round(h.dmg)} · Tempo ${h.spd.toFixed(1)}`, hbx, py + 92, 9, '#94a3b8');
  if (inFount(h) && !h.dead) {                         // Laden
    if (now < 20) text(touch ? 'Kaufen: Knopf antippen' : 'Kaufen: Knopf anklicken oder 1/2/3', px + pwid / 2, py - 62, 14, '#fde68a', 'center', true);
    [['dmg', 'Schaden +18'], ['hp', 'Leben +220'], ['spd', 'Tempo +1,1']].forEach(([k, l], i) => {
      const r = { x: px + i * 124, y: py - 50, w: 120, h: 44, fn: () => buy(player, k) };
      const ok = h.gold >= ITEM_COST && !(k === 'spd' && h.items.spd >= 3);
      box(r.x, r.y, r.w, r.h, ok ? '#14532d' : '#1f2937', ok && now < 20 && (now * 2 | 0) % 2 ? '#facc15' : '#4b5563');
      text(`${touch ? '' : (i + 1) + ' '}${l} (${h.items[k]})`, r.x + 60, r.y + 15, 12, ok ? '#dcfce7' : '#9ca3af', 'center', true);
      text(`${ITEM_COST} G`, r.x + 60, r.y + 32, 11, '#facc15', 'center');
      hud.push(r);
    });
  }
  const bl = [['glut', 'Glut', '#f97316'], ['quell', 'Quelle', '#22d3ee'], ['stein', 'Steinwächter', '#a8a29e']].filter(([k]) => h.buffs[k] > now);
  bl.forEach(([k, l, c], i) => { const by = inFount(h) ? py - 100 : py - 24, bx = px + i * 124; box(bx, by, 120, 18, 'rgba(10,14,24,.85)', c); text(`${l} ${Math.ceil(h.buffs[k] - now)} s`, bx + 60, by + 9, 11, c, 'center', true); });
  if (h.dead) { box(W / 2 - 130, H / 2 - 26, 260, 52, 'rgba(10,14,24,.85)'); text(`Wiederbelebung in ${Math.ceil(h.respawnAt - now)} s`, W / 2, H / 2, 18, '#f3f4f6', 'center', true); }
  if (aArmed) text('Angriff: Linksklick auf ein Ziel', W / 2, py - 76, 13, '#fca5a5', 'center', true);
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
  for (const z of zones) { const k = now < z.t ? 1 - (z.t - now) / (z.delay || 1) : 1; z.ring.scale.setScalar(z.r * Math.max(.05, k)); }
  const show = player && !player.dead;
  ringMe.visible = ringRange.visible = !!show;
  if (show) {
    ringMe.position.set(player.x, .12, player.z); ringMe.scale.setScalar(player.r + .5);
    ringRange.position.set(player.x, .1, player.z); ringRange.scale.setScalar(player.range + player.r);
  }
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
window.P = { units, heroes, cores, kills, HEROES, qshots, zones, traps, camps, setRole: r => { pickRole = r; }, walkAt, findPath, cast, castAuto, buy, command, startRecall, startMatch,
  get player() { return player; }, get now() { return now; }, get over() { return over; }, get phase() { return phase; },
  sim(sec, step = 1 / 30) { for (let t = 0; t < sec && !over; t += step) update(step); camUpdate(1); sync(); } };
})();
