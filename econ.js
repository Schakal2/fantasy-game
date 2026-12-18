// Fantasy – Stufe 3: Wirtschaft wie AoE (Ressourcen, Haupthaus, Arbeiter, Gebäude auf dem Raster).
// Wird nach info.js geladen. Gold ist der gemeinsame Vorrat `gold` aus rpg.js.
'use strict';

// ---------- Ressourcen (WI1) ----------
const res = { wood: 100, food: 100 };
const RES_NAME = { wood: 'Holz', food: 'Nahrung', gold: 'Gold' };
const have = k => (k === 'gold' ? gold : res[k]);
const canPay = c => Object.keys(c).every(k => have(k) >= c[k]);
function pay(c) { for (const k in c) if (k === 'gold') gold -= c[k]; else res[k] -= c[k]; }
const costText = c => Object.keys(c).map(k => c[k] + ' ' + RES_NAME[k]).join(' ');

// ---------- Gebäude und Einheiten (Werte) ----------
const BTYPES = {
  hall:     { name: 'Haupthaus', w: 2, h: 2, hp: 1500, time: 30, cost: {} },
  farm:     { name: 'Bauernhof', w: 2, h: 2, hp: 400, time: 15, cost: { wood: 60 }, info: '+1 Nahrung alle 2 s, +5 Einheiten' },
  barracks: { name: 'Kaserne', w: 2, h: 2, hp: 800, time: 25, cost: { wood: 120, gold: 40 }, info: 'bildet Soldaten aus' },
  tower:    { name: 'Turm', w: 1, h: 1, hp: 600, time: 20, cost: { wood: 80, gold: 60 }, info: 'schießt auf Gegner' },
};
const BUILDABLE = ['farm', 'barracks', 'tower'];
// at = Gebäude, das die Einheit ausbildet.
const UNITS = {
  worker:  { name: 'Arbeiter', hp: 60, speed: 44, dmg: 3, range: 14, cd: 1.2, cost: { food: 50 }, time: 10, at: 'hall' },
  // Armee (AR1): Kaserne
  soldier: { name: 'Fußsoldat', hp: 170, speed: 42, dmg: 11, range: 16, cd: 1.0, cost: { food: 60, gold: 20 }, time: 12, at: 'barracks' },
  archer:  { name: 'Bogenschütze', hp: 90, speed: 44, dmg: 9, range: 60, cd: 1.3, cost: { food: 50, wood: 30 }, time: 12, at: 'barracks' },
};
const GATHER = { time: 4, carry: 10 };      // 4 s arbeiten, 10 tragen
const TOWER = { range: 80, dmg: 12, cd: 1.2 };
const popCap = () => Math.min(50, 5 + 5 * structures.filter(b => b.type === 'farm' && b.built >= 1).length);
const popNow = () => allies.length + structures.reduce((n, b) => n + b.queue.length, 0);

// ---------- Gebäude auf dem Raster ----------
const tileOk = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return false; const t = map[ty * MW + tx]; return t === GRASS || t === SWAMP || t === MOUNT || t === WASTE; };
function placeOk(type, tx, ty) {
  const B = BTYPES[type], cx = (tx + B.w / 2) * T, cy = (ty + B.h / 2) * T;
  for (let y = ty; y < ty + B.h; y++) for (let x = tx; x < tx + B.w; x++) if (!tileOk(x, y)) return false;
  if (CAMPS.some(c => Math.hypot(c[0] - cx, c[1] - cy) < 30)) return false;          // nicht aufs Lagerfeuer
  if ([...NPCS, merchant].some(n => Math.abs(n.x - cx) < B.w * 8 + 6 && Math.abs(n.y - cy) < B.h * 8 + 6)) return false;
  return true;
}
function occupy(o, on) {                     // Kacheln sperren (Wegsuche läuft drumherum) bzw. freigeben
  for (let y = o.ty; y < o.ty + o.h; y++) for (let x = o.tx; x < o.tx + o.w; x++) {
    const i = y * MW + x;
    if (on) { o.under = o.under || {}; o.under[i] = map[i]; map[i] = BUILD; } else map[i] = o.under[i];
  }
  // Wer jetzt auf gesperrtem Boden steht, wird an den Rand geschoben.
  if (on) for (const u of [...heroes, ...allies, ...enemies]) if (!free(u.x, u.y)) { [u.x, u.y] = nearFree(u.x, u.y); u.pathKey = null; }
}
function nearFree(x, y) {                    // nächster begehbarer Punkt (spiralförmig)
  const tx = Math.floor(x / T), ty = Math.floor(y / T);
  for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (walkT(tx + dx, ty + dy) && free((tx + dx) * T + 8, (ty + dy) * T + 8)) return [(tx + dx) * T + 8, (ty + dy) * T + 8];
  return [x, y];
}
function makeBuilding(type, tx, ty, built = 1) {
  const B = BTYPES[type];
  const b = { type, tx, ty, w: B.w, h: B.h, x: (tx + B.w / 2) * T, y: (ty + B.h / 2) * T, r: B.w * T / 2,
    hp: Math.max(1, Math.round(B.hp * (built >= 1 ? 1 : 0.1))), maxHp: B.hp, built, queue: [], cool: 0, building: true, st: { range: 0 }, face: 1 };
  b.onDeath = () => {                        // zerstört: Kacheln frei, verschwindet
    occupy(b, false); structures.splice(structures.indexOf(b), 1);
    if (pick && pick.b === b) pick = null;
    floats.push({ x: b.x, y: b.y, h: 30, t: 1.5, txt: B.name + ' zerstört', c: 6 });
  };
  occupy(b, true); structures.push(b);
  return b;
}
// Freien Bauplatz (w×h) um einen Punkt suchen, Abstand in Kacheln von..bis.
function findSpot(type, x, y, from, to) {
  const ctx = Math.floor(x / T), cty = Math.floor(y / T);
  for (let r = from; r <= to; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && placeOk(type, ctx + dx, cty + dy)) return [ctx + dx, cty + dy];
  return null;
}
// Goldmine: fest per Seed, 7–11 Kacheln vom Lager (unendlich ergiebig).
// Bauplatz ohne Gegner im Umkreis von clear Kacheln (sonst laufen Arbeiter in den Ork), sonst irgendein freier.
function safeSpot(type, x, y, from, to, clear) {
  for (let r = from; r <= to; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const tx = Math.floor(x / T) + dx, ty = Math.floor(y / T) + dy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && placeOk(type, tx, ty) && !enemies.some(e => Math.hypot(e.x - (tx + 1) * T, e.y - (ty + 1) * T) < clear * T)) return [tx, ty];
  }
  return findSpot(type, x, y, from, to);
}
const MINE = (() => {
  const [tx, ty] = safeSpot('hall', CAMP[0], CAMP[1], 7, 16, 9);
  const m = { tx, ty, w: 2, h: 2, x: (tx + 1) * T, y: (ty + 1) * T, r: T, mine: true }; occupy(m, true); return m;
})();

// ---------- Einheiten ----------
function makeAlly(kind, x, y) {
  const U = UNITS[kind];
  const u = { kind, x, y, tx: null, ty: null, speed: U.speed, hp: U.hp, maxHp: U.hp, st: U, target: null, cool: 0, swing: 0, face: 1, anim: 0, ally: true, job: null, rd: Math.PI / 2 };
  u.onDeath = () => {
    allies.splice(allies.indexOf(u), 1);
    if (pick && pick.units) { pick.units = pick.units.filter(v => v !== u); if (!pick.units.length) pick = null; }
    floats.push({ x: u.x, y: u.y, h: 20, t: 1.2, txt: U.name + ' gefallen', c: 6 });
  };
  allies.push(u);
  return u;
}
const hallNear = u => structures.filter(b => b.type === 'hall' && b.built >= 1).sort((a, b) => dist(a, u) - dist(b, u))[0];
function goTo(u, x, y) { if (u.tx === null || Math.hypot(u.tx - x, u.ty - y) > 4) { u.tx = x; u.ty = y; u.pathKey = null; } }
function updateWorker(u, dt) {
  const j = u.job;
  if (!j) return;
  if (j.t === 'build') {
    const b = j.b, B = BTYPES[b.type];
    if (b.hp <= 0 || b.built >= 1 || !structures.includes(b)) { u.job = null; return; }
    if (dist(u, b) > b.r + 12) return goTo(u, b.x, b.y + b.r + 6);
    u.tx = u.ty = null; u.face = b.x < u.x ? -1 : 1; u.rd = Math.atan2(b.y - u.y, b.x - u.x);
    if ((u.cool -= dt) <= 0) { u.cool = 0.6; u.swing = 0.25; }
    b.built = Math.min(1, b.built + dt / B.time); b.hp = Math.min(b.maxHp, b.hp + B.hp * 0.9 * dt / B.time);
    if (b.built >= 1) { u.job = null; sfx('win'); floats.push({ x: b.x, y: b.y, h: 30, t: 1.5, txt: B.name + ' fertig', c: 11 }); }
    return;
  }
  // Sammeln: hin, arbeiten, zum Haupthaus tragen, zurück
  if (j.ph === 'go') {
    if (Math.hypot(u.x - j.x, u.y - j.y) > (j.res === 'gold' ? MINE.r + 12 : 8)) return goTo(u, j.x, j.y);
    u.tx = u.ty = null; j.ph = 'work'; j.w = GATHER.time;
  }
  if (j.ph === 'work') {
    if ((u.cool -= dt) <= 0) { u.cool = 0.7; u.swing = 0.25; }
    if ((j.w -= dt) <= 0) { u.carry = { res: j.res, n: GATHER.carry }; j.ph = 'back'; }
    return;
  }
  const hall = hallNear(u);
  if (!hall) return;
  if (dist(u, hall) > hall.r + 12) return goTo(u, hall.x, hall.y + hall.r + 6);
  if (u.carry.res === 'gold') gold += u.carry.n; else res[u.carry.res] += u.carry.n;
  floats.push({ x: u.x, y: u.y, h: 22, t: 1, txt: '+' + u.carry.n + ' ' + RES_NAME[u.carry.res], c: u.carry.res === 'gold' ? 14 : 9 });
  u.carry = null; j.ph = 'go';
}
// Befehl an die Auswahl: Wald/Goldmine = sammeln, Baustelle = bauen, Gegner = angreifen, sonst laufen (Raster-Formation).
function orderUnits(units, wx, wy) {
  const t = tileAt(wx, wy), foe = enemyAt(wx, wy), site = buildingAt(wx, wy);
  const onMine = Math.abs(wx - MINE.x) < MINE.r + 4 && wy > MINE.y - MINE.r - 16 && wy < MINE.y + MINE.r + 4;
  const n = units.length, cols = Math.ceil(Math.sqrt(n));
  units.forEach((u, i) => {
    u.target = null; u.job = null; u.carry = null;
    if (u.kind === 'worker' && onMine) u.job = { t: 'gather', res: 'gold', x: MINE.x, y: MINE.y + MINE.r + 6, ph: 'go' };
    else if (u.kind === 'worker' && (t === FOREST || t === DEAD)) u.job = { t: 'gather', res: 'wood', x: Math.floor(wx / T) * T + 8, y: Math.floor(wy / T) * T + 8, ph: 'go' };
    else if (u.kind === 'worker' && site && site.built < 1) u.job = { t: 'build', b: site };
    else if (foe && u.kind !== 'worker') u.target = foe;
    else { const ox = (i % cols - (cols - 1) / 2) * 12, oy = ((i / cols | 0) - (Math.ceil(n / cols) - 1) / 2) * 12; u.tx = wx + ox; u.ty = wy + oy; u.pathKey = null; }
  });
  marker = { x: wx, y: wy, t: 0.6, foe: !!foe };
}

// ---------- Auswahl und Befehle ----------
let pick = null;                             // {units: [...]} oder {b: Gebäude}
let placing = null;                          // {type, tx, ty} Bauplatz-Vorschau
let buildMenu = false;
const buildingAt = (wx, wy) => structures.find(b => wx > b.tx * T - 2 && wx < (b.tx + b.w) * T + 2 && wy > b.ty * T - 20 && wy < (b.ty + b.h) * T + 3);
// Treffer für den Finger: mindestens 16 Bildschirmpunkte, auch herausgezoomt (HA1); die nächste Einheit gewinnt.
const allyAt = (wx, wy) => { const r = Math.max(9, 16 / cam.zoom);
  return allies.filter(u => Math.abs(wx - u.x) < r && wy > u.y - Math.max(18, r * 1.5) && wy < u.y + r * 0.6).sort((a, b) => Math.hypot(a.x - wx, a.y - 8 - wy) - Math.hypot(b.x - wx, b.y - 8 - wy))[0]; };
const _select = select;
select = h => { pick = null; placing = null; buildMenu = false; _select(h); };   // Held gewählt: Auswahl aufheben
function setPlacing(wx, wy) { const B = BTYPES[placing.type]; placing.tx = Math.floor(wx / T - B.w / 2 + 0.5); placing.ty = Math.floor(wy / T - B.h / 2 + 0.5); }
// HA1: Antippen sammelt (eigene Einheit = dazu/weg), Doppeltipp = alle sichtbaren gleichen Typs.
let lastTap = null;                          // {u, t}
function tapUnit(u) {
  const now = performance.now(), dbl = lastTap && lastTap.u === u && now - lastTap.t < 400;
  lastTap = { u, t: now }; buildMenu = false;
  if (dbl) { pick = { units: allies.filter(v => v.kind === u.kind && v.hp > 0 && inView(v.x, v.y)) }; return; }
  if (!pick || !pick.units) { pick = { units: [u] }; return; }
  if (pick.units.includes(u)) { pick.units = pick.units.filter(v => v !== u); if (!pick.units.length) pick = null; }
  else pick.units.push(u);
}
HOOKS.cmd.push((wx, wy) => {
  if (placing) { setPlacing(wx, wy); return true; }
  const u = allyAt(wx, wy), b = buildingAt(wx, wy);
  if (u) { tapUnit(u); return true; }
  if (pick && pick.units) { orderUnits(pick.units, wx, wy); return true; }
  if (b) { pick = { b }; buildMenu = false; return true; }
  if (pick) { pick = null; return true; }    // Gebäude gewählt + Tipp daneben: nur abwählen
  return false;
});
HOOKS.left.push((wx, wy) => {               // PC: Linksklick wählt
  if (placing) { setPlacing(wx, wy); return true; }
  const u = allyAt(wx, wy), b = buildingAt(wx, wy);
  if (u) { pick = { units: [u] }; buildMenu = false; return true; }
  if (b) { pick = { b }; buildMenu = false; return true; }
  if (pick) pick = null;
  return false;
});

// ---------- Ablauf ----------
let foodAcc = 0, eSaveT = 3;
HOOKS.update.push(dt => {
  for (const u of allies) if (u.kind === 'worker' && u.hp > 0) { u.swing -= dt; updateWorker(u, dt); }
  for (const b of structures) {
    b.flash = Math.max(0, (b.flash || 0) - dt);
    if (b.built < 1) continue;
    if (b.queue.length) {                    // Ausbildung
      const q = b.queue[0];
      if ((q.t -= dt) <= 0) { b.queue.shift(); const u = makeAlly(q.kind, ...nearFree(b.x, b.y + b.r + 8)); if (b.rally) { u.tx = b.rally[0]; u.ty = b.rally[1]; } sfx('win'); }
    }
    if (b.type === 'farm') foodAcc += 0.5 * dt;
    if (b.type === 'tower' && (b.cool -= dt) <= 0) {
      const e = enemies.filter(e => e.hp > 0 && dist(e, b) <= TOWER.range).sort((a, c) => dist(a, b) - dist(c, b))[0];
      if (e) { shots.push({ x: b.x, y: b.y, h: 28, t: e, dmg: TOWER.dmg, src: b, c: 9 }); b.cool = TOWER.cd; }
    }
  }
  if (foodAcc >= 1) { res.food += Math.floor(foodAcc); foodAcc -= Math.floor(foodAcc); }
  if (placing && (!pick || !pick.units)) placing = null;
  if ((eSaveT -= dt) <= 0) { eSaveT = 3; saveEcon(); }
});
function train(b, kind) {
  const U = UNITS[kind];
  if (!canPay(U.cost) || popNow() >= popCap() || b.queue.length >= 5) { sfx('lose'); return; }
  pay(U.cost); b.queue.push({ kind, t: U.time, full: U.time });
}
function startBuild() {
  const B = BTYPES[placing.type];
  if (!placeOk(placing.type, placing.tx, placing.ty) || !canPay(B.cost)) { sfx('lose'); return; }
  pay(B.cost);
  const b = makeBuilding(placing.type, placing.tx, placing.ty, 0);
  for (const u of pick.units) if (u.kind === 'worker') { u.job = { t: 'build', b }; u.carry = null; u.target = null; }
  placing = null; buildMenu = false; sfx('swing');
}

// ---------- Aussehen 3D ----------
function buildingMesh(m, b) {
  const x0 = b.tx * T, z0 = b.ty * T, x1 = x0 + b.w * T, z1 = z0 + b.h * T, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, f = b.built;
  const c = k => (b.flash > 0 ? 15 : k);
  if (f < 1) {                               // Baustelle: Gerüst wächst
    const H = 4 + 16 * f;
    m.box(x0 + 3, 0, z0 + 3, x1 - 3, H, z1 - 3, c(4));
    for (const [px, pz] of [[x0 + 1, z0 + 1], [x1 - 3, z0 + 1], [x0 + 1, z1 - 3], [x1 - 3, z1 - 3]]) m.box(px, 0, pz, px + 2, 20, pz + 2, c(9));
    return;
  }
  if (b.type === 'hall') {
    m.box(x0 + 2, 0, z0 + 2, x1 - 2, 13, z1 - 2, c(12));
    m.cone(cx, cz, b.w * T * 0.72, 13, 28, 4, Math.PI / 4, c(6));
    m.box(cx - 3, 0, z1 - 2.5, cx + 3, 8, z1 - 1.5, c(4));                   // Tür
    m.box(x1 - 5, 13, z0 + 4, x1 - 4, 34, z0 + 5, c(4)); m.box(x1 - 4, 28, z0 + 4, x1 + 3, 33, z0 + 4.6, c(8));   // Fahne
  } else if (b.type === 'farm') {
    for (let i = 0; i < 5; i++) m.quad([x0 + 2 + i * 5.6, 0.3, z0 + 2], [x0 + 2 + i * 5.6, 0.3, z1 - 2], [x0 + 5 + i * 5.6, 0.3, z1 - 2], [x0 + 5 + i * 5.6, 0.3, z0 + 2], c(i % 2 ? 9 : 14), true);
    m.box(x0, 0, z0, x1, 2.5, z0 + 1, c(4)); m.box(x0, 0, z1 - 1, x1, 2.5, z1, c(4)); m.box(x0, 0, z0, x0 + 1, 2.5, z1, c(4)); m.box(x1 - 1, 0, z0, x1, 2.5, z1, c(4));
    m.box(x1 - 11, 0, z0 + 2, x1 - 2, 8, z0 + 11, c(12)); m.cone(x1 - 6.5, z0 + 6.5, 7, 8, 15, 4, Math.PI / 4, c(6));
  } else if (b.type === 'barracks') {
    m.box(x0 + 2, 0, z0 + 2, x1 - 2, 14, z1 - 2, c(7));
    m.cone(cx, cz, b.w * T * 0.72, 14, 25, 4, Math.PI / 4, c(1));
    m.box(cx - 4, 4, z1 - 2.6, cx + 4, 11, z1 - 1.6, c(6)); m.box(cx - 1, 5, z1 - 2.8, cx + 1, 10, z1 - 2.4, c(14));   // Wappen
  } else if (b.type === 'tower') {
    m.box(x0 + 3, 0, z0 + 3, x1 - 3, 28, z1 - 3, c(7));
    m.box(x0 + 1, 28, z0 + 1, x1 - 1, 31, z1 - 1, c(3));
    for (const [px, pz] of [[x0 + 1, z0 + 1], [x1 - 4, z0 + 1], [x0 + 1, z1 - 4], [x1 - 4, z1 - 4]]) m.box(px, 31, pz, px + 3, 35, pz + 3, c(7));
  }
}
function mineMesh(m) {
  const x0 = MINE.tx * T, z0 = MINE.ty * T;
  m.box(x0 + 2, 0, z0 + 3, x0 + 30, 9, z0 + 29, 3); m.box(x0 + 6, 9, z0 + 6, x0 + 24, 15, z0 + 24, 7);
  m.box(x0 + 12, 0, z0 + 28.5, x0 + 20, 7, z0 + 29.5, 0);                     // Eingang
  for (const [a, b2, h] of [[6, 8, 9], [20, 12, 15], [14, 20, 9], [24, 24, 6]]) m.box(x0 + a, h, z0 + b2, x0 + a + 3, h + 2.5, z0 + b2 + 3, 14);   // Goldbrocken
}
HOOKS.mesh.push(m => {
  mineMesh(m);
  for (const b of structures) buildingMesh(m, b);
  if (placing) {                             // Vorschau: grün passt, rot blockiert
    const B = BTYPES[placing.type], ok = placeOk(placing.type, placing.tx, placing.ty), x0 = placing.tx * T, z0 = placing.ty * T;
    const x1 = x0 + B.w * T, z1 = z0 + B.h * T, c = ok ? 14 : 6, hb = 2 + 1.5 * Math.sin(performance.now() / 150);
    m.box(x0, 0, z0, x1, hb, z0 + 2, c); m.box(x0, 0, z1 - 2, x1, hb, z1, c); m.box(x0, 0, z0, x0 + 2, hb, z1, c); m.box(x1 - 2, 0, z0, x1, hb, z1, c);   // blinkender Rahmen
    m.box(x0 + 4, 0, z0 + 4, x1 - 4, 0.6, z1 - 4, ok ? 15 : 1);
  }
});

// ---------- Anzeige: Ressourcen oben, Auswahl, Leiste unten ----------
function drawRes() {                         // ersetzt die Gold-Anzeige (rpg.js)
  const items = [[14, Math.floor(gold)], [4, Math.floor(res.wood)], [6, Math.floor(res.food)], [15, popNow() + '/' + popCap()]];
  g.font = 'bold 13px monospace'; g.textBaseline = 'middle';
  const ws = items.map(([, v]) => g.measureText(String(v)).width + 22), tw = ws.reduce((a, b) => a + b, 0) + 8;
  let x = W / 2 - tw / 2;
  g.fillStyle = PAL[0]; g.fillRect(x, 8, tw, 24); x += 6;
  items.forEach(([c, v], i) => {
    g.fillStyle = PAL[c];
    if (i === 0 || i === 2) { g.beginPath(); g.arc(x + 6, 20, 5, 0, 7); g.fill(); }
    else if (i === 1) { g.fillRect(x + 1, 16, 11, 8); g.fillStyle = PAL[9]; g.fillRect(x + 1, 18, 11, 2); }
    else { g.fillRect(x + 3, 13, 6, 5); g.fillRect(x + 1, 19, 10, 6); }
    g.fillStyle = PAL[15]; g.textAlign = 'left'; g.fillText(String(v), x + 16, 21);
    x += ws[i];
  });
}
function hpBar(x, y, h, f, w = 24) {
  const [sx, sy] = toScreen(x, y, h), bx = Math.round(sx - w / 2), by = Math.round(sy);
  g.fillStyle = PAL[0]; g.fillRect(bx - 1, by - 1, w + 2, 5); g.fillStyle = PAL[6]; g.fillRect(bx, by, w, 3); g.fillStyle = PAL[11]; g.fillRect(bx, by, Math.round(w * f), 3);
}
function ring(x, y, r, c) {
  g.strokeStyle = PAL[c]; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i <= 20; i++) { const w = i / 20 * 6.283, [sx, sy] = toScreen(x + Math.cos(w) * r, y + Math.sin(w) * r * 0.8); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }
  g.stroke();
}
const PANEL_H = 112;
const panelOn = () => !!(pick || placing);
function panelSpec() {                        // {title, text, btns: [{label, sub, ok, fn}]}
  if (placing) {
    const B = BTYPES[placing.type], ok = placeOk(placing.type, placing.tx, placing.ty);
    return { title: 'Bauplatz: ' + B.name + (ok ? '' : ' – blockiert'), text: 'Karte antippen: Platz wählen (gelb = passt, rot = blockiert)',
      btns: [{ label: 'Hier bauen', ok: ok && canPay(B.cost), fn: startBuild }, { label: 'Abbrechen', ok: true, fn: () => { placing = null; } }] };
  }
  if (pick.units) {
    const n = pick.units.length, workers = pick.units.filter(u => u.kind === 'worker');
    if (buildMenu) return { title: 'Was bauen?', text: '',
      btns: [...BUILDABLE.map(k => ({ label: BTYPES[k].name, sub: costText(BTYPES[k].cost), ok: canPay(BTYPES[k].cost),
        fn: () => { placing = { type: k }; setPlacing(...toWorld(W / 2, H / 2)); buildMenu = false; } })), { label: 'Zurück', ok: true, fn: () => { buildMenu = false; } }] };
    const names = [...new Set(pick.units.map(u => UNITS[u.kind].name))].join(', ');
    return { title: names + (n > 1 ? ' ×' + n : ''), text: workers.length ? 'Wald: Holz · Goldmine: Gold · Baustelle: bauen' : 'Einheit antippen: dazu/weg · 2× tippen: alle gleichen · Boden/Gegner: los',
      btns: [...(workers.length ? [{ label: 'Bauen', ok: true, fn: () => { buildMenu = true; } }] : []), { label: '✕ ' + n, sub: 'leeren', ok: true, fn: () => { pick = null; } }] };
  }
  const b = pick.b, B = BTYPES[b.type];
  const q = b.queue[0], qt = q ? ' · bildet aus: ' + UNITS[q.kind].name + ' ' + Math.ceil(q.t) + ' s' + (b.queue.length > 1 ? ' (+' + (b.queue.length - 1) + ')' : '') : '';
  const btns = b.built < 1 ? [] : Object.keys(UNITS).filter(k => UNITS[k].at === b.type).map(k => ({ label: UNITS[k].name, sub: costText(UNITS[k].cost), ok: canPay(UNITS[k].cost) && popNow() < popCap(), fn: () => train(b, k) }));
  return { title: B.name + ' ' + Math.ceil(b.hp) + '/' + b.maxHp, text: b.built < 1 ? 'Im Bau: ' + Math.floor(b.built * 100) + ' % – Arbeiter wählen, Baustelle antippen' : (B.info || 'Arbeiter ausbilden') + qt,
    btns: [...btns, { label: 'Abwählen', ok: true, fn: () => { pick = null; } }] };
}
const btnRects = n => { const bw = Math.min(120, (W - 16) / n - 6); return Array.from({ length: n }, (_, i) => [W / 2 - (n * (bw + 6) - 6) / 2 + i * (bw + 6), H - 54, bw, 44]); };
HOOKS.ui.push(() => {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const b of structures) if (b.hp < b.maxHp || (pick && pick.b === b)) hpBar(b.x, b.y, b.built < 1 ? 22 : 36, b.hp / b.maxHp, b.w * 14);
  if (pick && pick.units) for (const u of pick.units) ring(u.x, u.y, 7, 14);
  if (pick && pick.b) ring(pick.b.x, pick.b.y, pick.b.r + 4, 14);
  if (!panelOn()) return;
  const s = panelSpec();
  g.fillStyle = PAL[0]; g.fillRect(0, H - PANEL_H - 2, W, PANEL_H + 2);
  g.fillStyle = PAL[2]; g.fillRect(0, H - PANEL_H, W, PANEL_H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = PAL[14]; g.font = 'bold 14px monospace'; g.fillText(s.title, W / 2, H - PANEL_H + 14);
  g.fillStyle = PAL[10]; g.font = '11px monospace'; g.fillText(s.text, W / 2, H - PANEL_H + 34);
  btnRects(s.btns.length).forEach(([x, y, w, h], i) => {
    const o = s.btns[i];
    g.fillStyle = PAL[o.ok ? 3 : 1]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[o.ok ? 15 : 10]; g.font = (w < 90 ? '11px' : '13px') + ' monospace';
    g.fillText(o.label, x + w / 2, y + (o.sub ? 14 : 22));
    if (o.sub) { g.font = '10px monospace'; g.fillStyle = PAL[o.ok ? 14 : 10]; g.fillText(o.sub, x + w / 2, y + 31); }
  });
});
HOOKS.down.push((sx, sy) => {
  if (!panelOn() || sy < H - PANEL_H) return false;
  const s = panelSpec();
  btnRects(s.btns.length).forEach((r, i) => { if (inBox(sx, sy, r)) { if (s.btns[i].ok) s.btns[i].fn(); else sfx('lose'); } });
  return true;
});

// ---------- Strategie-Leiste (ZA1): herausgezoomt statt Fähigkeiten und Inventar ----------
function stratSpec() {
  const workers = allies.filter(u => u.kind === 'worker'), army = allies.filter(u => u.kind !== 'worker'), idle = workers.filter(u => !u.job && u.tx === null);
  const hall = structures.find(b => b.type === 'hall'), barr = structures.find(b => b.type === 'barracks' && b.built >= 1);
  return [
    { label: 'Haupthaus', ok: !!hall, fn: () => { pick = { b: hall }; } },
    { label: 'Arbeiter ' + workers.length, sub: idle.length ? idle.length + ' frei' : '', ok: workers.length > 0, fn: () => { pick = { units: idle.length ? idle : workers }; buildMenu = false; } },
    { label: 'Bauen', ok: workers.length > 0, fn: () => { pick = { units: [idle[0] || workers[0]] }; buildMenu = true; } },
    { label: 'Kaserne', ok: !!barr, fn: () => { pick = { b: barr }; } },
    { label: 'Armee ' + army.length, ok: army.length > 0, fn: () => { pick = { units: army }; buildMenu = false; } },
  ];
}
const stratOn = () => !heroView() && !panelOn();
const stratRects = n => { const bw = Math.min(96, (W - 12) / n - 4); return Array.from({ length: n }, (_, i) => [W / 2 - (n * (bw + 4) - 4) / 2 + i * (bw + 4), H - 52, bw, 42]); };
HOOKS.ui.push(() => {
  if (!stratOn()) return;
  const s = stratSpec();
  g.fillStyle = 'rgba(20,12,28,.75)'; g.fillRect(0, H - 60, W, 60);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  stratRects(s.length).forEach(([x, y, w, h], i) => {
    const o = s[i];
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = PAL[o.ok ? 2 : 1]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[o.ok ? 15 : 10]; g.font = (w < 80 ? '11px' : '12px') + ' monospace'; g.fillText(o.label, x + w / 2, y + (o.sub ? 15 : 21));
    if (o.sub) { g.fillStyle = PAL[14]; g.font = '10px monospace'; g.fillText(o.sub, x + w / 2, y + 30); }
  });
});
HOOKS.down.push((sx, sy) => {
  if (!stratOn() || sy < H - 60) return false;
  const s = stratSpec();
  stratRects(s.length).forEach((r, i) => { if (inBox(sx, sy, r)) { if (s[i].ok) s[i].fn(); else sfx('lose'); } });
  return true;
});

// ---------- Speichern (WI3) ----------
const ESAVE = 'fantasy-econ-1';
function saveEcon() {
  try { localStorage.setItem(ESAVE, JSON.stringify({ v: 1, world: MW, wood: res.wood, food: res.food,
    b: structures.map(b => [b.type, b.tx, b.ty, +b.built.toFixed(3), Math.round(b.hp)]), u: allies.map(u => [u.kind, Math.round(u.x), Math.round(u.y), Math.round(u.hp)]) })); } catch (e) {}
}
window.addEventListener('pagehide', () => saveEcon());
(function loadEcon() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(ESAVE)); } catch (e) {}
  if (d && d.v === 1) {
    res.wood = +d.wood || 0; res.food = +d.food || 0;
    if (d.world !== MW) d.b = d.u = [];   // Spielstand von der alten, kleineren Karte: Vorräte bleiben, Basis startet neu
    for (const [type, tx, ty, built, hp] of d.b || []) if (BTYPES[type] && placeOk(type, tx, ty)) makeBuilding(type, tx, ty, built).hp = hp;
    for (const [kind, x, y, hp] of d.u || []) if (UNITS[kind] && walkT(Math.floor(x / T), Math.floor(y / T))) makeAlly(kind, x, y).hp = hp;
  }
  if (!structures.some(b => b.type === 'hall')) {   // Start: Haupthaus beim Lager und zwei Arbeiter
    const [tx, ty] = safeSpot('hall', CAMP[0], CAMP[1] + 40, 2, 12, 7);
    const h = makeBuilding('hall', tx, ty, 1);
    if (!d || !(d.u || []).length) { makeAlly('worker', ...nearFree(h.x - 10, h.y + h.r + 8)); makeAlly('worker', ...nearFree(h.x + 10, h.y + h.r + 8)); }
  }
})();
