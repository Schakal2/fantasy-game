// Fantasy – Stufe 3: Wirtschaft wie AoE (Ressourcen, Haupthaus, Arbeiter, Gebäude auf dem Raster).
// Wird nach info.js geladen. Gold ist der gemeinsame Vorrat `gold` aus rpg.js.
'use strict';

// ---------- Ressourcen (WI1) ----------
const res = { wood: 100, food: 100, stone: 0, iron: 0 };   // Stein und Eisen (WK1)
const RES_NAME = { wood: 'Holz', food: 'Nahrung', gold: 'Gold', stone: 'Stein', iron: 'Eisen' };
const have = k => (k === 'gold' ? gold : res[k]);
const canPay = c => Object.keys(c).every(k => have(k) >= c[k]);
function pay(c) { for (const k in c) if (k === 'gold') gold -= c[k]; else res[k] -= c[k]; }
const RES_SHORT = { wood: 'H', food: 'N', gold: 'G', stone: 'St', iron: 'Ei' };
const costText = (c, short) => Object.keys(c).map(k => c[k] + (short ? RES_SHORT[k] : ' ' + RES_NAME[k])).join(' ');

// ---------- Gebäude und Einheiten (Werte) ----------
// need = Stufe des Haupthauses (1 Haupthaus, 2 Festung, 3 Burg), ab der man es bauen kann (WK3).
const BTYPES = {
  hall:     { name: 'Haupthaus', w: 2, h: 2, hp: 1500, time: 40, cost: { wood: 300, stone: 150 }, info: 'Lager für Rohstoffe, bildet Arbeiter aus', need: 1 },
  farm:     { name: 'Bauernhof', w: 2, h: 2, hp: 400, time: 15, cost: { wood: 60 }, info: '+1 Nahrung alle 2 s, +5 Einheiten', need: 1 },
  barracks: { name: 'Kaserne', w: 2, h: 2, hp: 800, time: 25, cost: { wood: 120, gold: 40 }, info: 'bildet Soldaten aus', need: 1 },
  tower:    { name: 'Turm', w: 1, h: 1, hp: 600, time: 20, cost: { wood: 60, stone: 60, gold: 40 }, info: 'schießt auf Gegner', need: 1 },
  smith:    { name: 'Schmiede', w: 2, h: 2, hp: 700, time: 30, cost: { wood: 100, stone: 80 }, info: 'Waffen und Rüstung für alle Truppen', need: 2 },
};
const BUILDABLE = ['farm', 'barracks', 'tower', 'smith', 'hall'];
// Haupthaus-Stufen (WK3)
const HALL_LV = [null, { name: 'Haupthaus', hp: 1500 }, { name: 'Festung', hp: 2500, cost: { wood: 150, stone: 200, gold: 100 }, time: 45 },
  { name: 'Burg', hp: 4000, cost: { stone: 300, iron: 150, gold: 200 }, time: 60 }];
const TIER_NAME = ['', 'Haupthaus', 'Festung', 'Burg'];
const tier = () => Math.max(0, ...structures.filter(b => b.type === 'hall' && b.built >= 1).map(b => b.lvl || 1));
const needTxt = n => (tier() >= n ? '' : 'ab ' + TIER_NAME[n]);
// Schmiede (WK4): je 3 Stufen; Waffen +15 % Schaden, Rüstung −10 % Schaden je Stufe (UPG in game.js)
const SMITH = { weapons: { name: 'Waffen' }, armor: { name: 'Rüstung' } };
const UPG_COST = [null, { cost: { gold: 100, stone: 50 }, time: 30, need: 2 }, { cost: { gold: 200, iron: 60 }, time: 45, need: 2 }, { cost: { gold: 300, iron: 150 }, time: 60, need: 3 }];
// at = Gebäude, das die Einheit ausbildet.
const UNITS = {
  worker:  { name: 'Arbeiter', hp: 60, speed: 44, dmg: 3, range: 14, cd: 1.2, cost: { food: 50 }, time: 10, at: 'hall', need: 1 },
  // Armee (AR1): Kaserne
  soldier: { name: 'Fußsoldat', hp: 170, speed: 42, dmg: 11, range: 16, cd: 1.0, cost: { food: 60, gold: 20 }, time: 12, at: 'barracks', need: 1 },
  archer:  { name: 'Bogenschütze', hp: 90, speed: 44, dmg: 9, range: 60, cd: 1.3, cost: { food: 50, wood: 30 }, time: 12, at: 'barracks', need: 1 },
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
    hp: Math.max(1, Math.round(B.hp * (built >= 1 ? 1 : 0.1))), maxHp: B.hp, built, queue: [], cool: 0, building: true, st: { range: 0 }, face: 1, lvl: 1 };
  b.onDeath = () => {                        // zerstört: Kacheln frei, verschwindet
    occupy(b, false); structures.splice(structures.indexOf(b), 1);
    if (pick && pick.b === b) pick = null;
    floats.push({ x: b.x, y: b.y, h: 30, t: 1.5, txt: B.name + ' zerstört', c: 6 });
  };
  occupy(b, true); structures.push(b);
  if (typeof flatAt === 'function') flatAt(b.x, b.y, b.w * T / 2 + 6);   // GT1: Bauplatz einebnen
  return b;
}
// Freien Bauplatz (w×h) um einen Punkt suchen, Abstand in Kacheln von..bis.
function findSpot(type, x, y, from, to) {
  const ctx = Math.floor(x / T), cty = Math.floor(y / T);
  for (let r = from; r <= to; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && placeOk(type, ctx + dx, cty + dy)) return [ctx + dx, cty + dy];
  return null;
}
// Bauplatz ohne Gegner im Umkreis von clear Kacheln (sonst laufen Arbeiter in den Ork), sonst irgendein freier.
function safeSpot(type, x, y, from, to, clear) {
  for (let r = from; r <= to; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const tx = Math.floor(x / T) + dx, ty = Math.floor(y / T) + dy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && placeOk(type, tx, ty) && !enemies.some(e => Math.hypot(e.x - (tx + 1) * T, e.y - (ty + 1) * T) < clear * T)) return [tx, ty];
  }
  return findSpot(type, x, y, from, to);
}
// ---------- Vorkommen (WK1, WK2): Goldminen, Steinbrüche, Eisenadern – endlich, über die Karte verteilt ----------
const NODE_T = { gold: { name: 'Goldmine', amount: 1500, c: 14 }, stone: { name: 'Steinbruch', amount: 1200, c: 10 }, iron: { name: 'Eisenader', amount: 1000, c: 9 } };
const nodes = [];
function makeNode(r, tx, ty) {
  const n = { res: r, tx, ty, w: 2, h: 2, x: (tx + 1) * T, y: (ty + 1) * T, r: T, node: true, amount: NODE_T[r].amount };
  occupy(n, true); nodes.push(n);
  return n;
}
function removeNode(n) {
  occupy(n, false); nodes.splice(nodes.indexOf(n), 1);
  if (pick && pick.node === n) pick = null;
  floats.push({ x: n.x, y: n.y, h: 24, t: 2, txt: NODE_T[n.res].name + ' erschöpft', c: 10 });
}
// Start: Goldmine und Steinbruch nah am Lager (ohne Gegner), dann per Seed verteilt: [Gebiet, Art, Anzahl, Mindestabstand zum Lager]
(function placeNodes() {
  makeNode('gold', ...safeSpot('hall', CAMP[0], CAMP[1], 7, 16, 9));
  makeNode('stone', ...safeSpot('hall', CAMP[0] - 96, CAMP[1], 3, 16, 9));   // FX7: näher am Lager (vorher 16 Kacheln vom Haupthaus)
  nodes[0].start = nodes[1].start = true;
  const PLAN = [[0, 'gold', 3, 25], [0, 'stone', 1, 20], [0, 'iron', 1, 30], [1, 'gold', 3, 10], [1, 'stone', 1, 10],
    [2, 'gold', 3, 8], [2, 'stone', 5, 8], [2, 'iron', 4, 8], [3, 'gold', 3, 8], [3, 'stone', 2, 8], [3, 'iron', 2, 8]];
  PLAN.forEach(([z, r, cnt, dmin], pi) => {
    const camp = CAMPS[[0, 1, 2, 3][z]], fl = FLOOR[z];
    for (let k = 0, got = 0; k < 4000 && got < cnt; k++) {
      const tx = (hash2(k, pi, SEED + 77) * MW) | 0, ty = (hash2(k, pi + 50, SEED + 77) * MH) | 0;
      if (zoneT(tx, ty) !== z || map[ty * MW + tx] !== fl || !placeOk('hall', tx, ty)) continue;
      const x = (tx + 1) * T, y = (ty + 1) * T;
      if (Math.hypot(x - camp[0], y - camp[1]) < dmin * T || nodes.some(n => Math.hypot(n.x - x, n.y - y) < 14 * T)) continue;
      makeNode(r, tx, ty); got++;
    }
  });
})();
const MINE = nodes[0];                       // Start-Goldmine (Name aus Stufe 3)
// FX7: einen Arbeiter zum Vorkommen schicken – zuerst einen freien, sonst den nächsten, der nicht schon hier arbeitet.
function sendWorker(n) {
  const ws = allies.filter(u => u.kind === 'worker' && u.hp > 0 && !(u.job && u.job.node === n));
  const w = ws.filter(u => !u.job && u.tx === null).sort((a, b) => dist(a, n) - dist(b, n))[0] || ws.sort((a, b) => dist(a, n) - dist(b, n))[0];
  if (!w) { sfx('lose'); return; }
  orderUnits([w], n.x, n.y); sfx('swing');
  floats.push({ x: w.x, y: w.y, h: 24, t: 1, txt: '→ ' + NODE_T[n.res].name, c: 15 });
}
const nodeAt = (wx, wy) => nodes.find(n => Math.abs(wx - n.x) < n.r + 4 && wy > n.y - n.r - 16 && wy < n.y + n.r + 4);
// ---------- Bäume gehen aus (WK2): 6 Ladungen je Waldkachel, dann wird sie zu Boden ----------
const WOOD_PER_TILE = 6;
const woodCut = new Uint8Array(MW * MH);       // abgeholte Ladungen je Kachel
const cutTiles = [];                           // gefällte Kacheln (für den Spielstand)
function fellTile(i) {
  const tx = i % MW, ty = i / MW | 0;
  map[i] = FLOOR[zoneT(tx, ty)]; cutTiles.push(i);
  calcDeep(tx - 1, ty - 1, tx + 1, ty + 1);   // GT3: Nachbarn werden zum Waldrand (begehbar, fällbar)
  retile(tx, ty);
}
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
  // Sammeln: hin, arbeiten, zum Haupthaus tragen, zurück. Vorkommen und Bäume gehen aus (WK2).
  if (j.ph === 'go') {
    if (j.node && !nodes.includes(j.node)) { u.job = null; return; }          // Vorkommen erschöpft
    if (!j.node && !isTree(j.i)) { if (!nextTree(j)) { u.job = null; return; } }   // Baum schon gefällt: nächsten suchen
    if (Math.hypot(u.x - j.x, u.y - j.y) > (j.node ? j.node.r + 12 : 8)) return goTo(u, j.x, j.y);
    u.tx = u.ty = null; j.ph = 'work'; j.w = GATHER.time;
  }
  if (j.ph === 'work') {
    if ((u.cool -= dt) <= 0) { u.cool = 0.7; u.swing = 0.25; }
    if ((j.w -= dt) <= 0) {
      let n = GATHER.carry;
      if (j.node) {
        if (!nodes.includes(j.node)) { u.job = null; return; }
        n = Math.min(n, j.node.amount); j.node.amount -= n;
        if (j.node.amount <= 0) removeNode(j.node);
      } else {
        if (!isTree(j.i)) { j.ph = 'go'; return; }
        if (++woodCut[j.i] >= WOOD_PER_TILE) fellTile(j.i);
      }
      u.carry = { res: j.res, n }; j.ph = 'back';
    }
    return;
  }
  const hall = hallNear(u);
  if (!hall) return;
  if (dist(u, hall) > hall.r + 12) return goTo(u, hall.x, hall.y + hall.r + 6);
  if (u.carry.res === 'gold') gold += u.carry.n; else res[u.carry.res] += u.carry.n;
  floats.push({ x: u.x, y: u.y, h: 22, t: 1, txt: '+' + u.carry.n + ' ' + RES_NAME[u.carry.res], c: { gold: 14, wood: 9, stone: 10, iron: 9 }[u.carry.res] });
  u.carry = null; j.ph = 'go';
  if (j.node && !nodes.includes(j.node)) u.job = null;                     // erschöpft: Arbeiter wird frei
}
const isTree = i => map[i] === FOREST || map[i] === DEAD;
function nextTree(j) {                       // nächste Waldkachel im Umkreis von 8 Kacheln
  const cx = j.i % MW, cy = j.i / MW | 0;
  for (let r = 1; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = cx + dx, y = cy + dy;
    if (x >= 0 && y >= 0 && x < MW && y < MH && isTree(y * MW + x) && !DEEP[y * MW + x]) { j.i = y * MW + x; j.x = x * T + 8; j.y = y * T + 8; return true; }
  }
  return false;
}
// Befehl an die Auswahl: Wald/Goldmine = sammeln, Baustelle = bauen, Gegner = angreifen, sonst laufen (Raster-Formation).
function orderUnits(units, wx, wy) {
  const t = tileAt(wx, wy), foe = enemyAt(wx, wy), site = buildingAt(wx, wy);
  const nd = nodeAt(wx, wy);
  const n = units.length, cols = Math.ceil(Math.sqrt(n));
  units.forEach((u, i) => {
    u.target = null; u.job = null; u.carry = null; u.amove = null;
    if (u.kind === 'worker' && nd) u.job = { t: 'gather', res: nd.res, node: nd, x: nd.x + ((i % 3) - 1) * 8, y: nd.y + nd.r + 6, ph: 'go' };
    else if (u.kind === 'worker' && (t === FOREST || t === DEAD)) { u.job = { t: 'gather', res: 'wood', i: tileKey(wx, wy), x: Math.floor(wx / T) * T + 8, y: Math.floor(wy / T) * T + 8, ph: 'go' }; if (DEEP[u.job.i] && !nextTree(u.job)) u.job = null; }   // GT3: tiefer Wald → nächster Randbaum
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
// FX8 (ersetzt HA1): Antippen wählt NUR diese Einheit (nochmal antippen = abwählen), Doppeltipp = alle sichtbaren gleichen Typs.
let lastTap = null;                          // {u, t}
function tapUnit(u) {
  const now = performance.now(), dbl = lastTap && lastTap.u === u && now - lastTap.t < 400;
  lastTap = { u, t: now }; buildMenu = false;
  if (dbl) { pick = { units: allies.filter(v => v.kind === u.kind && v.hp > 0 && inView(v.x, v.y)) }; return; }
  if (pick && pick.units && pick.units.length === 1 && pick.units[0] === u) { pick = null; return; }
  pick = { units: [u] };
}
HOOKS.cmd.push((wx, wy) => {
  if (placing) { setPlacing(wx, wy); return true; }
  const u = allyAt(wx, wy), b = buildingAt(wx, wy);
  if (u) { tapUnit(u); return true; }
  if (pick && pick.units) { orderUnits(pick.units, wx, wy); return true; }
  const nd = nodeAt(wx, wy);
  if (nd) { pick = { node: nd }; return true; }   // Vorkommen antippen: zeigt, wie viel übrig ist (WK2)
  if (b) { pick = { b }; buildMenu = false; return true; }   // FX5: Gebäude auch herangezoomt wählbar
  if (heroView()) { if (pick) { pick = null; buildMenu = false; } return false; }   // Held-Ansicht: Tipp daneben = abwählen und laufen
  if (pick) { pick = null; return true; }    // Gebäude gewählt + Tipp daneben: nur abwählen
  return false;
});
HOOKS.left.push((wx, wy) => {               // PC: Linksklick wählt
  if (placing) { setPlacing(wx, wy); return true; }
  const u = allyAt(wx, wy), b = buildingAt(wx, wy), nd = nodeAt(wx, wy);
  if (u) { pick = { units: [u] }; buildMenu = false; return true; }
  if (b) { pick = { b }; buildMenu = false; return true; }
  if (nd) { pick = { node: nd }; return true; }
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
    if (b.up && (b.up.t -= dt) <= 0) {      // Haupthaus-Ausbau fertig (WK3)
      const L = HALL_LV[++b.lvl]; b.hp += L.hp - b.maxHp; b.maxHp = L.hp; b.up = null; sfx('win');
      showBanner(L.name + ' fertig', 'Neue Gebäude und Truppen freigeschaltet', 3);
    }
    if (b.res && (b.res.t -= dt) <= 0) {    // Forschung in der Schmiede fertig (WK4)
      UPG[b.res.k]++; floats.push({ x: b.x, y: b.y, h: 30, t: 2, txt: SMITH[b.res.k].name + ' ' + 'I'.repeat(UPG[b.res.k]), c: 14 }); b.res = null; sfx('win');
    }
    if (b.type === 'farm') foodAcc += 0.5 * dt;
    if (b.type === 'tower' && (b.cool -= dt) <= 0) {
      const TW = b.laneTw && typeof LANE_TOWER !== 'undefined' ? LANE_TOWER : TOWER;   // DP1: Turm an einem Weg ist stärker
      const e = enemies.filter(e => e.hp > 0 && dist(e, b) <= TW.range).sort((a, c) => dist(a, b) - dist(c, b))[0];
      if (e) { shots.push({ x: b.x, y: b.y, h: 28, t: e, dmg: TW.dmg, src: b, c: 9 }); b.cool = TOWER.cd; }
    }
  }
  if (foodAcc >= 1) { res.food += Math.floor(foodAcc); foodAcc -= Math.floor(foodAcc); }
  if (placing && (!pick || !pick.units)) placing = null;
  if ((eSaveT -= dt) <= 0) { eSaveT = 3; saveEcon(); }
});
function train(b, kind) {
  const U = UNITS[kind];
  if (!canPay(U.cost) || popNow() >= popCap() || b.queue.length >= 5 || tier() < (U.need || 1)) { sfx('lose'); return; }
  pay(U.cost); b.queue.push({ kind, t: U.time, full: U.time });
}
function upgradeHall(b) {
  const L = HALL_LV[b.lvl + 1];
  if (!L || b.up || !canPay(L.cost)) { sfx('lose'); return; }
  pay(L.cost); b.up = { t: L.time, full: L.time }; sfx('swing');
}
function research(b, k) {
  const C = UPG_COST[UPG[k] + 1];
  if (!C || b.res || structures.some(o => o.res && o.res.k === k) || !canPay(C.cost) || tier() < C.need) { sfx('lose'); return; }
  pay(C.cost); b.res = { k, t: C.time, full: C.time }; sfx('swing');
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
  const tx = n => { m.L = CODETEX && !(b.flash > 0) ? n : null; };   // CT2: Code-Textur-Ebene (tex3.js DET_FN) für die folgenden Teile; ohne CODETEX wie bisher
  if (f < 1) {                               // Baustelle: Gerüst wächst
    const H = 4 + 16 * f;
    tx(11); m.box(x0 + 3, 0, z0 + 3, x1 - 3, H, z1 - 3, c(4)); m.L = null;
    for (const [px, pz] of [[x0 + 1, z0 + 1], [x1 - 3, z0 + 1], [x0 + 1, z1 - 3], [x1 - 3, z1 - 3]]) m.box(px, 0, pz, px + 2, 20, pz + 2, c(9));
    return;
  }
  if (b.type === 'hall') {
    const L = b.lvl || 1, hh = 13 + (L - 1) * 4;
    const RL = raceLook();                    // Farben je Rasse (RA5)
    tx(8);                                                                    // CT1: Code-Textur Wand (Stein + Fachwerk)
    m.box(x0 + 2, 0, z0 + 2, x1 - 2, hh, z1 - 2, c(RL.wall));
    tx(9);                                                                    // CT1: Dachschindeln
    m.cone(cx, cz, b.w * T * (armyRace() === 'elf' ? 0.6 : 0.72), hh, hh + 15, armyRace() === 'elf' ? 6 : 4, armyRace() === 'elf' ? 0 : Math.PI / 4, c(RL.roof));   // Elfen: Sechseck, flache Seite nach vorn, nicht breiter als das Haus (FX2)
    tx(11); m.box(cx - 3, 0, z1 - 2.5, cx + 3, 8, z1 - 1.5, c(4));           // Tür (Bohlen mit Eisenband)
    m.L = null;
    m.box(x1 - 5, hh, z0 + 4, x1 - 4, hh + 21, z0 + 5, c(4)); tx(7); m.box(x1 - 4, hh + 15, z0 + 4, x1 + 3, hh + 20, z0 + 4.6, c(8)); m.L = null;   // Fahne
    if (L >= 2) for (const [px, pz] of [[x0, z0], [x1 - 6, z0], [x0, z1 - 6], [x1 - 6, z1 - 6]]) {   // Festung: Ecktürme
      tx(10); m.box(px, 0, pz, px + 6, hh + 8, pz + 6, c(7)); tx(9); m.cone(px + 3, pz + 3, 4.5, hh + 8, hh + 14, 4, Math.PI / 4, c(L >= 3 ? 14 : 6));
    }
    tx(10);
    if (L >= 3) { m.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z0 - 1, c(10)); m.box(x0 - 3, 0, z0 - 3, x0 - 1, 5, z1 + 3, c(10)); m.box(x1 + 1, 0, z0 - 3, x1 + 3, 5, z1 + 3, c(10)); }   // Burg: Mauer
    m.L = null;
    if (b.up) { const f = 1 - b.up.t / b.up.full; for (const [px, pz] of [[x0 - 1, z1 - 1], [x1 - 1, z1 - 1]]) m.box(px, 0, pz, px + 2, 6 + 24 * f, pz + 2, c(9)); }   // Gerüst beim Ausbau
  } else if (b.type === 'farm') {
    tx(15); for (let i = 0; i < 5; i++) m.quad([x0 + 2 + i * 5.6, 0.3, z0 + 2], [x0 + 2 + i * 5.6, 0.3, z1 - 2], [x0 + 5 + i * 5.6, 0.3, z1 - 2], [x0 + 5 + i * 5.6, 0.3, z0 + 2], c(i % 2 ? 9 : 14), true);
    m.L = null; m.box(x0, 0, z0, x1, 2.5, z0 + 1, c(4)); m.box(x0, 0, z1 - 1, x1, 2.5, z1, c(4)); m.box(x0, 0, z0, x0 + 1, 2.5, z1, c(4)); m.box(x1 - 1, 0, z0, x1, 2.5, z1, c(4));
    tx(11); m.box(x1 - 11, 0, z0 + 2, x1 - 2, 8, z0 + 11, c(raceLook().wall)); tx(12); m.cone(x1 - 6.5, z0 + 6.5, CODETEX ? 8 : 7, 8, 15, 4, Math.PI / 4, c(raceLook().roof)); m.L = null;   // CT2: Bohlen-Scheune mit Strohdach
  } else if (b.type === 'barracks') {
    const RL = raceLook();
    tx(10); m.box(x0 + 2, 0, z0 + 2, x1 - 2, 14, z1 - 2, c(RL.wall === 15 ? 10 : RL.wall === 12 ? 7 : RL.wall));
    tx(9); m.cone(cx, cz, b.w * T * (armyRace() === 'elf' ? 0.6 : 0.72), 14, 25, armyRace() === 'elf' ? 6 : 4, armyRace() === 'elf' ? 0 : Math.PI / 4, c(RL.roof === 6 ? 1 : RL.roof));
    tx(7); m.box(cx - 4, 4, z1 - 2.6, cx + 4, 11, z1 - 1.6, c(6)); tx(0); m.box(cx - 1, 5, z1 - 2.8, cx + 1, 10, z1 - 2.4, c(14)); m.L = null;   // Wappen
  } else if (b.type === 'smith') {         // Schmiede: Steinhaus, Esse mit Glut, Amboss
    tx(10); m.box(x0 + 2, 0, z0 + 2, x1 - 8, 11, z1 - 2, c(7));
    tx(9); m.cone(cx - 3, cz, 15, 11, 19, 4, Math.PI / 4, c(3));
    tx(18); m.box(x1 - 10, 0, z0 + 3, x1 - 3, 22, z0 + 10, c(3)); tx(0); m.box(x1 - 9, 22, z0 + 4, x1 - 4, 23, z0 + 9, c((performance.now() / 250 | 0) % 2 ? 9 : 6));   // Esse
    m.L = null; m.box(x1 - 9, 0, z1 - 9, x1 - 4, 3, z1 - 5, c(0)); m.box(x1 - 10, 3, z1 - 9, x1 - 3, 5, z1 - 5, c(10));                 // Amboss
  } else if (b.type === 'tower') {
    tx(10); m.box(x0 + 3, 0, z0 + 3, x1 - 3, 28, z1 - 3, c(7));
    m.box(x0 + 1, 28, z0 + 1, x1 - 1, 31, z1 - 1, c(3));
    for (const [px, pz] of [[x0 + 1, z0 + 1], [x1 - 4, z0 + 1], [x0 + 1, z1 - 4], [x1 - 4, z1 - 4]]) m.box(px, 31, pz, px + 3, 35, pz + 3, c(7));
    m.L = null;
  }
}
// Vorkommen: Fels mit Brocken in der Farbe des Rohstoffs; je weniger übrig, desto flacher.
function nodeMesh(m, n) {
  const x0 = n.tx * T, z0 = n.ty * T, f = 0.5 + 0.5 * n.amount / NODE_T[n.res].amount, c = NODE_T[n.res].c, base = n.res === 'iron' ? 3 : n.res === 'stone' ? 7 : 3;
  m.box(x0 + 2, 0, z0 + 3, x0 + 30, 9 * f, z0 + 29, base); m.box(x0 + 6, 9 * f, z0 + 6, x0 + 24, 15 * f, z0 + 24, n.res === 'stone' ? 10 : 7);
  if (n.res === 'gold') m.box(x0 + 12, 0, z0 + 28.5, x0 + 20, 7 * f, z0 + 29.5, 0);   // Eingang
  for (const [a, b2, h] of [[6, 8, 9], [20, 12, 15], [14, 20, 9], [24, 24, 6]]) m.box(x0 + a, h * f, z0 + b2, x0 + a + 3, h * f + 2.5, z0 + b2 + 3, c);
}
HOOKS.mesh.push(m => {
  for (const n of nodes) if (inView(n.x, n.y)) nodeMesh(m, n);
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
  const items = [[14, Math.floor(gold)], [4, Math.floor(res.wood)], [6, Math.floor(res.food)], [10, Math.floor(res.stone)], [9, Math.floor(res.iron)], [15, popNow() + '/' + popCap()]];
  g.font = 'bold ' + (W < 430 ? 12 : 13) + 'px monospace'; g.textBaseline = 'middle';
  const ws = items.map(([, v]) => g.measureText(String(v)).width + 22), tw = ws.reduce((a, b) => a + b, 0) + 8;
  let x = W / 2 - tw / 2;
  g.fillStyle = PAL[0]; g.fillRect(x, 8, tw, 24); x += 6;
  items.forEach(([c, v], i) => {
    g.fillStyle = PAL[c];
    if (i === 0 || i === 2) { g.beginPath(); g.arc(x + 6, 20, 5, 0, 7); g.fill(); }
    else if (i === 1) { g.fillRect(x + 1, 16, 11, 8); g.fillStyle = PAL[9]; g.fillRect(x + 1, 18, 11, 2); }
    else if (i === 3) { g.fillRect(x + 1, 15, 10, 10); g.fillStyle = PAL[7]; g.fillRect(x + 1, 21, 10, 4); }          // Stein
    else if (i === 4) { g.fillStyle = PAL[3]; g.fillRect(x, 17, 12, 7); g.fillStyle = PAL[9]; g.fillRect(x + 2, 18, 3, 2); g.fillRect(x + 7, 21, 3, 2); }   // Eisenerz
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
const roman = n => ['', 'I', 'II', 'III'][n];
const lockBtn = (label, cost, need, ok, fn) => { const nt = needTxt(need || 1);   // gesperrt: Knopf zeigt, was fehlt (WK3)
  return { label, sub: nt || costText(cost, true), ok: !nt && ok, fn }; };
// Einheiten eines Gebäudes (RA5: Kaserne je nach Rasse)
const unitsAt = type => Object.keys(UNITS).filter(k => UNITS[k].at === type && (!UNITS[k].race || UNITS[k].race === armyRace()));
const armyRace = () => (hero.look && hero.look.race) || 'human';
function panelSpec() {                        // {title, text, btns: [{label, sub, ok, fn}]}
  if (placing) {
    const B = BTYPES[placing.type], ok = placeOk(placing.type, placing.tx, placing.ty);
    return { title: 'Bauplatz: ' + B.name + (ok ? '' : ' – blockiert'), text: 'Karte antippen: Platz wählen (gelb = passt, rot = blockiert)',
      btns: [{ label: 'Hier bauen', ok: ok && canPay(B.cost), fn: startBuild }, { label: 'Abbrechen', ok: true, fn: () => { placing = null; } }] };
  }
  if (pick.node) {
    const n = pick.node, N = NODE_T[n.res];
    const ws = allies.filter(u => u.kind === 'worker' && u.hp > 0), here = ws.filter(u => u.job && u.job.node === n).length, free = ws.filter(u => !u.job && u.tx === null);
    return { title: N.name, text: 'Noch ' + n.amount + ' ' + RES_NAME[n.res] + ' von ' + N.amount + ' · hier arbeiten: ' + here,
      btns: [{ label: 'Arbeiter schicken', sub: free.length ? free.length + ' frei' : 'nächster', ok: ws.length > here, fn: () => sendWorker(n) }, { label: '✕', ok: true, fn: () => { pick = null; } }] };
  }
  if (pick.units) {
    const n = pick.units.length, workers = pick.units.filter(u => u.kind === 'worker');
    if (buildMenu) return { title: 'Was bauen?', text: 'G Gold · H Holz · St Stein · Ei Eisen',
      btns: [...BUILDABLE.map(k => lockBtn(BTYPES[k].name, BTYPES[k].cost, BTYPES[k].need, canPay(BTYPES[k].cost),
        () => { placing = { type: k }; setPlacing(...toWorld(W / 2, H / 2)); buildMenu = false; })), { label: 'Zurück', ok: true, fn: () => { buildMenu = false; } }] };
    const names = [...new Set(pick.units.map(u => UNITS[u.kind].name))].join(', ');
    return { title: names + (n > 1 ? ' ×' + n : ''), text: workers.length ? 'Wald: Holz · Mine: Gold · Steinbruch · Eisenader · Baustelle' : 'Einheit antippen: dazu/weg · 2× tippen: alle gleichen · Boden/Gegner: los',
      btns: [...(workers.length ? [{ label: 'Bauen', ok: true, fn: () => { buildMenu = true; } }] : []), { label: '✕ ' + n, sub: 'leeren', ok: true, fn: () => { pick = null; } }] };
  }
  const b = pick.b, B = BTYPES[b.type], name = b.type === 'hall' ? HALL_LV[b.lvl].name : B.name;
  const q = b.queue[0], qt = q ? ' · bildet aus: ' + UNITS[q.kind].name + ' ' + Math.ceil(q.t) + ' s' + (b.queue.length > 1 ? ' (+' + (b.queue.length - 1) + ')' : '') : '';
  let btns = [], text = (B.info || '') + qt;
  if (b.built >= 1) {
    btns = unitsAt(b.type).map(k => lockBtn(UNITS[k].name, UNITS[k].cost, UNITS[k].need, canPay(UNITS[k].cost) && popNow() < popCap(), () => train(b, k)));
    if (b.type === 'hall') {
      const L = HALL_LV[b.lvl + 1];
      if (b.up) text = 'Ausbau zur ' + L.name + ': ' + Math.ceil(b.up.t) + ' s' + qt;
      else if (L) btns.push({ label: '→ ' + L.name, sub: costText(L.cost, true), ok: canPay(L.cost), fn: () => upgradeHall(b) });
    }
    if (b.type === 'smith') {
      for (const k of Object.keys(SMITH)) { const C = UPG_COST[UPG[k] + 1];
        btns.push(C ? lockBtn(SMITH[k].name + ' ' + roman(UPG[k] + 1), C.cost, C.need, canPay(C.cost) && !b.res && !structures.some(o => o.res && o.res.k === k), () => research(b, k)) : { label: SMITH[k].name + ' III', sub: 'fertig', ok: false, fn: () => {} }); }
      text = b.res ? 'Forschung: ' + SMITH[b.res.k].name + ' ' + roman(UPG[b.res.k] + 1) + ' ' + Math.ceil(b.res.t) + ' s' : 'Waffen +15 % Schaden, Rüstung −10 % Schaden je Stufe · jetzt: ' + roman(UPG.weapons) + '/' + roman(UPG.armor);
    }
  }
  return { title: name + ' ' + Math.ceil(b.hp) + '/' + b.maxHp, text: b.built < 1 ? 'Im Bau: ' + Math.floor(b.built * 100) + ' % – Arbeiter wählen, Baustelle antippen' : text,
    btns: [...btns, { label: '✕', ok: true, fn: () => { pick = null; } }] };
}
function fitFont(t, w, size) { do g.font = size + 'px monospace'; while (g.measureText(t).width > w && --size > 7); }   // Schrift verkleinern, bis der Text passt
const btnRects = n => { const gap = n > 5 ? 3 : 6, bw = Math.min(120, (W - 8) / n - gap); return Array.from({ length: n }, (_, i) => [W / 2 - (n * (bw + gap) - gap) / 2 + i * (bw + gap), H - 54, bw, 44]); };
HOOKS.ui.push(() => {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const b of structures) if (b.hp < b.maxHp || (pick && pick.b === b)) hpBar(b.x, b.y, b.built < 1 ? 22 : 36, b.hp / b.maxHp, b.w * 14);
  if (pick && pick.units) for (const u of pick.units) ring(u.x, u.y, 7, 14);
  if (pick && pick.b) ring(pick.b.x, pick.b.y, pick.b.r + 4, 14);
  if (pick && pick.node) ring(pick.node.x, pick.node.y, pick.node.r + 4, 14);
  if (!panelOn()) return;
  const s = panelSpec();
  g.fillStyle = PAL[0]; g.fillRect(0, H - PANEL_H - 2, W, PANEL_H + 2);
  g.fillStyle = PAL[2]; g.fillRect(0, H - PANEL_H, W, PANEL_H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = PAL[14]; g.font = 'bold 14px monospace'; g.fillText(s.title, W / 2, H - PANEL_H + 14);
  g.fillStyle = PAL[10]; g.font = '11px monospace';
  if (g.measureText(s.text).width <= W - 12) g.fillText(s.text, W / 2, H - PANEL_H + 34);
  else { const w = s.text.split(' '); let k = w.length; while (k > 1 && g.measureText(w.slice(0, k).join(' ')).width > W - 12) k--;   // zu lang: zwei Zeilen
    g.fillText(w.slice(0, k).join(' '), W / 2, H - PANEL_H + 29); g.fillText(w.slice(k).join(' '), W / 2, H - PANEL_H + 43); }
  btnRects(s.btns.length).forEach(([x, y, w, h], i) => {
    const o = s.btns[i];
    g.fillStyle = PAL[o.ok ? 3 : 1]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[o.ok ? 15 : 10]; fitFont(o.label, w - 4, w < 90 ? 11 : 13);
    g.fillText(o.label, x + w / 2, y + (o.sub ? 14 : 22));
    if (o.sub) { fitFont(o.sub, w - 4, 10); g.fillStyle = PAL[o.ok ? 14 : 10]; g.fillText(o.sub, x + w / 2, y + 31); }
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
function jobSave(u) {                         // AS1: Arbeiter merken sich ihre Arbeit (Sammeln, Bauen, Getragenes)
  const j = u.job; if (!j) return 0;
  const c = u.carry ? [u.carry.res, u.carry.n] : 0;
  if (j.t === 'build') return ['b', j.b.tx, j.b.ty];
  if (j.node) return ['g', j.res, j.node.tx, j.node.ty, Math.round(j.x), Math.round(j.y), c];
  return ['w', j.i, Math.round(j.x), Math.round(j.y), c];
}
function jobLoad(u, s) {
  if (!s || u.kind !== 'worker') return;
  if (s[0] === 'b') { const b = structures.find(b => b.tx === s[1] && b.ty === s[2] && b.built < 1); if (b) u.job = { t: 'build', b }; return; }
  let j = null, c = null;
  if (s[0] === 'g') { const nd = nodes.find(n => n.res === s[1] && n.tx === s[2] && n.ty === s[3]); if (nd) j = { t: 'gather', res: nd.res, node: nd, x: s[4], y: s[5], ph: 'go' }; c = s[6]; }
  else if (s[0] === 'w') { j = { t: 'gather', res: 'wood', i: s[1], x: s[2], y: s[3], ph: 'go' }; if (!isTree(j.i) && !nextTree(j)) j = null; c = s[4]; }
  if (c && RES_NAME[c[0]]) { u.carry = { res: c[0], n: c[1] }; if (j) j.ph = 'back'; else { j = { t: 'gather', res: c[0], x: u.x, y: u.y, ph: 'back', node: null, i: -1 }; } }
  if (j) u.job = j;
}
function saveEcon() {
  try { localStorage.setItem(ESAVE, JSON.stringify({ v: 1, world: MW, mapv: MAPV, wood: res.wood, food: res.food, stone: res.stone, iron: res.iron, upg: UPG,
    b: structures.map(b => [b.type, b.tx, b.ty, +b.built.toFixed(3), Math.round(b.hp), b.lvl, b.up ? Math.round(b.up.t) : 0, b.res ? [b.res.k, Math.round(b.res.t)] : 0]),
    u: allies.map(u => [u.kind, Math.round(u.x), Math.round(u.y), Math.round(u.hp), jobSave(u)]),
    n: nodes.map(n => [n.res, n.tx, n.ty, n.amount]), cut: cutTiles })); } catch (e) {}
}
window.addEventListener('pagehide', () => saveEcon());
(function loadEcon() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(ESAVE)); } catch (e) {}
  if (d && d.v === 1) {
    res.wood = +d.wood || 0; res.food = +d.food || 0; res.stone = +d.stone || 0; res.iron = +d.iron || 0;
    if (d.upg) { UPG.weapons = Math.min(3, d.upg.weapons | 0); UPG.armor = Math.min(3, d.upg.armor | 0); }
    if (d.world === MW && d.mapv !== MAPV) {   // GT3: Karte neu aufgebaut – Gebäude und Einheiten werden erstattet, Basis startet neu
      const add = c => { for (const k in c) if (k === 'gold') gold += c[k]; else res[k] += c[k]; };
      let freeHall = true;                     // das erste Haupthaus war geschenkt
      for (const [type, , , , , lvl] of d.b || []) if (BTYPES[type]) {
        if (type === 'hall' && freeHall) freeHall = false; else add(BTYPES[type].cost);
        if (type === 'hall') for (let l = 2; l <= Math.min(3, lvl || 1); l++) add(HALL_LV[l].cost);
      }
      for (const [kind] of d.u || []) if (UNITS[kind]) add(UNITS[kind].cost);
      d.b = d.u = []; d.n = null; d.cut = []; d.world = -1; setTimeout(() => showBanner('Neue Karte', 'Gebäude und Einheiten wurden erstattet', 6), 1500);
    }
    if (d.world !== MW) d.b = d.u = [];   // Spielstand von der alten, kleineren Karte: Vorräte bleiben, Basis startet neu
    else {
      if (d.n) {                             // Vorkommen: Restmengen, erschöpfte weg (WK2)
        for (const n of [...nodes]) { const o = d.n.find(o => o[0] === n.res && o[1] === n.tx && o[2] === n.ty); if (!o) { if (!n.start) removeNode(n); } else n.amount = o[3]; }   // FX7: verschobener Start-Steinbruch bleibt
        floats.length = 0;
      }
      for (const i of d.cut || []) if (map[i] === FOREST || map[i] === DEAD) { map[i] = FLOOR[zoneT(i % MW, i / MW | 0)]; cutTiles.push(i); }
      const done = new Set();                // je Kartenstück nur einmal neu bauen
      calcDeep();
      for (const i of cutTiles) { const k = Math.floor((i % MW) / CH) + ',' + Math.floor((i / MW | 0) / CH); retile(i % MW, i / MW | 0, !done.has(k)); done.add(k); }
    }
    for (const [type, tx, ty, built, hp, lvl, up, rs] of d.b || []) if (BTYPES[type] && placeOk(type, tx, ty)) {
      const b = makeBuilding(type, tx, ty, built);
      if (type === 'hall' && lvl > 1) { b.lvl = Math.min(3, lvl); b.maxHp = HALL_LV[b.lvl].hp; }
      b.hp = hp; if (up) b.up = { t: up, full: HALL_LV[b.lvl + 1].time }; if (rs && SMITH[rs[0]]) b.res = { k: rs[0], t: rs[1], full: rs[1] };
    }
    for (const [kind, x, y, hp, job] of d.u || []) if (UNITS[kind] && walkT(Math.floor(x / T), Math.floor(y / T))) { const u = makeAlly(kind, x, y); u.hp = hp; jobLoad(u, job); }
  }
  if (!structures.some(b => b.type === 'hall')) {   // Start: Haupthaus beim Lager und zwei Arbeiter
    const [tx, ty] = safeSpot('hall', CAMP[0], CAMP[1] + 40, 2, 12, 7);
    const h = makeBuilding('hall', tx, ty, 1);
    if (!d || !(d.u || []).length) { makeAlly('worker', ...nearFree(h.x - 10, h.y + h.r + 8)); makeAlly('worker', ...nearFree(h.x + 10, h.y + h.r + 8)); }
  }
})();
