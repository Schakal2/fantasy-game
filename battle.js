// Fantasy – Epic 24 Schlacht: Städte angreifen (LM1), Kriegslager und Vasallen-Wellen (LM2), Gegner-Helden (LM3),
// Rückruf (LM4), Sieg und Folgen (LM5). LoL-Gefühl mitten in der großen Welt. Wird nach army.js, gear.js, alarm.js geladen.
'use strict';

// ---------- Werte ----------
const WAVE_EVERY = 30, WAVE_MELEE = 3, WAVE_RANGED = 2;           // Welle je Weg und Seite
const MIN_AGGRO = 56;                                                // Vasallen greifen an, was so nah kommt
const LASTHIT_GOLD = { melee: 14, ranged: 11 };                      // Gold nur für den letzten Schlag eines Helden
const OTOWER = { range: 100, dmg: 34, cd: 1.4 };
const WCAMP = { hp: 4000, range: 100, dmg: 50, cd: 1.0, heal: 40, r: 40 };   // Kriegslager: schießt, heilt Helden in der Nähe
const REBUILD = 20 * 60;                                             // zerstörte Stadt baut sich nach 20 min neu auf
const RECALL_T = 4;
Object.assign(FTYPES, {
  chall: { name: 'Stadthalle', hp: 3000, xp: 400, gold: 150 },
  otower: { name: 'Wachturm', hp: 1200, xp: 150, gold: 60 },
});
Object.assign(STATS, {
  vgrunt: { hp: 130, speed: 34, dmg: 9, range: 14, cd: 1.2, xp: 18, gold: 0 },     // Ork-Vasall (Nahkampf)
  vspear: { hp: 80, speed: 34, dmg: 10, range: 60, cd: 1.5, xp: 14, gold: 0 },      // Ork-Vasall (Fernkampf)
  ohero: { hp: 300, speed: 46, dmg: 18, range: 16, cd: 1.0, xp: 120, gold: 150 },   // Werte werden je Stufe neu gesetzt
});
Object.assign(SPR_COL, { vgrunt: [11, 1], vspear: [11, 3], ohero: [11, 6] });
MODEL.vgrunt = Object.assign({}, MODEL.orc, { s: 1.1, hp: 20 });
MODEL.vspear = Object.assign({}, MODEL.orkschuetze, { s: 1.0, hp: 19 });
MODEL.ohero = Object.assign({}, MODEL.orkkrieger, { s: 1.8, body: 6, hat: 14, hp: 32 });
if (typeof ENEMY_NAMES !== 'undefined') Object.assign(ENEMY_NAMES, { vgrunt: 'Ork-Vasall', vspear: 'Ork-Speerträger', ohero: 'Ork-Häuptling' });

// ---------- LM1 Städte ----------
const CITY_DEF = [
  { name: 'Grünzahn', zone: 1, at: [128, 132], lvl: '5–8' },          // FX4: aus dem Wald in den Sumpf (Wald = ruhiges Startgebiet)
  { name: 'Moorfang', zone: 1, at: [172, 72], lvl: '6–10' },
  { name: 'Felsenschlund', zone: 2, at: [178, 12], lvl: '10–15' },
  { name: 'Gor', zone: 3, fort: true, lvl: '10–15' },                // die Ork-Festung im Ödland
];
const spotOk = (tx, ty, z) => { for (let y = ty; y < ty + 2; y++) for (let x = tx; x < tx + 2; x++) if (!tileOk(x, y) || zoneT(x, y) !== z) return false; return true; };
function citySpot(d) {                                                // nächster Platz für Halle + Kaserne zum Wunschort
  let best = null, bd = 1e9;
  for (let ty = 3; ty < MH - 4; ty++) for (let tx = 5; tx < MW - 4; tx++) {
    const dd = Math.hypot(tx - d.at[0], ty - d.at[1]);
    if (dd < bd && spotOk(tx, ty, d.zone) && spotOk(tx - 3, ty + 1, d.zone)) { bd = dd; best = [tx, ty]; }
  }
  return best;
}
const cities = CITY_DEF.map(d => ({ ...d, spot: d.fort ? FORT : citySpot(d), hall: null, barr: null, towers: [], heroes: [], dead: 0 }));
const zoneCamp = z => CAMPS[z];
function towerSpots(c) {                                              // 3 Türme vor der Stadt, zur Seite des eigenen Lagers hin
  const [hx, hy] = [(c.spot[0] + 1) * T, (c.spot[1] + 1) * T], cp = zoneCamp(c.zone), a0 = Math.atan2(cp[1] - hy, cp[0] - hx), out = [];
  for (const da of [-0.95, 0, 0.95]) {
    const px = hx + Math.cos(a0 + da) * 7 * T, py = hy + Math.sin(a0 + da) * 7 * T;
    let best = null, bd = 1e9;
    for (let ty = Math.floor(py / T) - 5; ty <= Math.floor(py / T) + 5; ty++) for (let tx = Math.floor(px / T) - 5; tx <= Math.floor(px / T) + 5; tx++) {
      if (!spotOk(tx, ty, c.zone) || out.some(([ox, oy]) => Math.abs(ox - tx) < 3 && Math.abs(oy - ty) < 3)) continue;
      const dd = Math.hypot(tx * T - px, ty * T - py); if (dd < bd) { bd = dd; best = [tx, ty]; }
    }
    if (best) out.push(best);
  }
  return out;
}
function buildCity(c) {
  if (!c.spot) return;
  const [tx, ty] = c.spot;
  if (c.fort) {                                                       // Festung: Halle und Kaserne kommen aus army.js
    if (!foeStructs.some(b => b.type === 'ohall')) { makeFoe('ohall', tx, ty); makeFoe('obarr', tx - 3, ty + 1); A.won = false; }
    c.hall = foeStructs.find(b => b.type === 'ohall'); c.barr = foeStructs.find(b => b.type === 'obarr') || null;
  } else { c.hall = makeFoe('chall', tx, ty); c.barr = makeFoe('obarr', tx - 3, ty + 1); }
  c.towers = towerSpots(c).map(([x, y]) => makeFoe('otower', x, y));
  for (const b of [c.hall, c.barr, ...c.towers]) if (b) b.city = c;
  c.heroes = []; c.heroT = [0, 0];
  for (let i = 0; i < 2; i++) spawnOHero(c, i);
  c.dead = 0;
}
function ruinCity(c) {                                                // Stadt fällt: Rest verschwindet, baut sich später neu auf
  for (const b of [c.hall, c.barr, ...c.towers]) if (b && foeStructs.includes(b)) { occupy(b, false); foeStructs.splice(foeStructs.indexOf(b), 1); }
  for (const e of c.heroes) if (e) { const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); }
  c.heroes = []; c.towers = []; c.hall = c.barr = null; c.dead = REBUILD;
}
const cityAlive = c => c.hall && c.hall.hp > 0 && foeStructs.includes(c.hall);
const heroLvl = () => Math.max(...heroes.map(h => h.lvl));

// ---------- LM3 Gegner-Helden ----------
function oheroStats(e) {
  const L = heroLvl(), st = { ...STATS.ohero, hp: 160 + 30 * L, dmg: 11 + 2.4 * L, xp: 60 + 15 * L };
  const f = e.hp > 0 ? e.hp / e.maxHp : 1;
  e.st = st; e.maxHp = st.hp; e.hp = Math.round(st.hp * f); e.speed = st.speed; e.lvl = L;
}
function spawnOHero(c, i) {
  if (!cityAlive(c)) return;
  const e = makeEnemy('ohero', ...nearFree(c.hall.x + (i ? 20 : -20), c.hall.y + c.hall.r + 10));
  e.ohero = true; e.city = c; e.raid = true; e.respawn = Infinity; e.ai = oheroAI; e.lane = i ? 2 : 1; e.cds = { Q: 2, W: 0, E: 4 };
  oheroStats(e); e.hp = e.maxHp; e.name = (i ? 'Krazz' : 'Urgul') + ' von ' + c.name;
  c.heroes[i] = e; enemies.push(e);
}
const fshots = [];                                                    // Geschosse der Gegner-Helden: fliegen gerade, man kann ausweichen
function foeTargets(e, r) { return [...heroes, ...mins, ...allies, ...(B && B.wc.hp > 0 ? [B.wc] : [])].filter(t => t.hp > 0 && !t.hidden && dist(t, e) - (t.r || 0) <= r); }
function oheroAI(e, dt) {
  for (const k in e.cds) e.cds[k] -= dt;                             // cool/swing zählt guard() herunter
  const c = e.city, home = c.hall;
  if (!home || home.hp <= 0) return;
  if (e.lvl !== heroLvl()) oheroStats(e);
  const battle = B && B.city === c;
  if (e.hp < e.maxHp * 0.3) e.flee = true;
  if (e.flee) {                                                      // fliehen und an der Halle heilen
    if (dist(e, home) > home.r + 24) return goTo(e, home.x, home.y + home.r + 10);
    e.tx = e.ty = null; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.15 * dt);
    if (e.hp > e.maxHp * 0.9) e.flee = false;
    return;
  }
  if (e.cds.W <= 0 && e.hp < e.maxHp * 0.6) { e.cds.W = 15; const n = Math.round(e.maxHp * 0.3); e.hp = Math.min(e.maxHp, e.hp + n); floats.push({ x: e.x, y: e.y, h: 30, t: 0.9, txt: '+' + n, c: 11 }); rings.push({ x: e.x, y: e.y, r: 20, t: 0.5, c: 11 }); }
  // Ziel: angeschlagener Held zuerst, sonst Vasallen (Gold), sonst Kriegslager
  const near = foeTargets(e, battle ? 110 : 90);
  const hs = near.filter(t => heroes.includes(t)), weak = hs.find(h => h.hp / h.maxHp < e.hp / e.maxHp || dist(h, e) < 60);
  let t = e.target && e.target.hp > 0 && dist(e.target, e) < 140 ? e.target : null;
  if (!t) t = weak || near.filter(t => !heroes.includes(t)).sort((a, b) => dist(a, e) - dist(b, e))[0] || hs[0] || null;
  e.target = t;
  if (t && heroes.includes(t)) {
    const a = Math.atan2(t.y - e.y, t.x - e.x);
    if (e.cds.Q <= 0 && dist(t, e) < 110) {                           // Q: Wurfaxt fliegt gerade zur aktuellen Stelle des Helden
      e.cds.Q = 7; e.swing = 0.25;
      fshots.push({ x: e.x, y: e.y, h: 10, a, left: 120, dmg: Math.round(e.st.dmg * 2.5), src: e, c: 6, t: { x: e.x + Math.cos(a) * 99, y: e.y + Math.sin(a) * 99, hp: 1 } });
    }
    if (e.cds.E <= 0 && t.hp < t.maxHp * 0.4 && dist(t, e) < 90) { e.cds.E = 12; e.speed = e.st.speed * 3.5; e.dashT = 0.6; floats.push({ x: e.x, y: e.y, h: 30, t: 0.8, txt: 'Ansturm!', c: 6 }); }
  }
  if ((e.dashT -= dt) <= 0) e.speed = e.st.speed;
  if (!t) {
    if (!battle) { if (dist(e, e.home ? { x: e.home[0], y: e.home[1] } : home) > 8) goTo(e, e.home[0], e.home[1]); else e.tx = e.ty = null; return; }
    const L = B.lanes[e.lane], front = laneFront(e.lane);             // Schlacht: an der Front des eigenen Wegs stehen
    const p = front || L[L.length - 1];
    return dist(e, { x: p[0], y: p[1] }) > 14 ? goTo(e, p[0], p[1]) : (e.tx = e.ty = null);
  }
  if (!battle && dist(e, { x: e.home[0], y: e.home[1] }) > 220) { e.target = null; return goTo(e, e.home[0], e.home[1]); }
  if (dist(t, e) - (t.r || 0) > e.st.range) return goTo(e, t.x, t.r ? t.y + t.r + 6 : t.y);
  e.tx = e.ty = null; e.face = t.x < e.x ? -1 : 1;
  if (e.cool <= 0) { e.cool = e.st.cd; e.swing = 0.12; hit(t, Math.round(e.st.dmg), e); }
}
function laneFront(i) {                                               // vorderster Ork-Vasall auf dem Weg (vom Kriegslager aus gesehen hinten)
  let best = null, bw = 1e9;
  for (const e of enemies) if (e.minion && e.lane === i && e.hp > 0 && e.wi < bw) { bw = e.wi; best = [e.x, e.y]; }
  return best;
}

// ---------- LM2 Kriegslager, Wege, Vasallen ----------
let B = null;                                                         // laufende Schlacht
const mins = [];                                                      // eigene Vasallen (nicht in allies: kein Speichern, keine Auswahl)
function pathLen(p) { let n = 0; for (let i = 1; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; }
function wcSpot(c) {                                                  // 30 Felder vor der Stadt Richtung eigenes Lager
  const cp = zoneCamp(c.zone), start = [c.hall.x, c.hall.y + c.hall.r + 10], p = [start, ...findPath(start[0], start[1], cp[0], cp[1])];
  let left = 30 * T;
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d >= left) { const f = left / d; return nearFree(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f); }
    left -= d;
  }
  return nearFree(cp[0], cp[1]);
}
function makeLanes(c, wc) {                                           // 3 Wege: Kriegslager → vor jeden Turm → Halle (Gelände formt sie)
  const goal = [c.hall.x, c.hall.y + c.hall.r + 8];
  const tw = c.towers.length ? c.towers : [c.hall, c.hall, c.hall];
  return [0, 1, 2].map(i => {
    const t = tw[i] || c.hall, a = Math.atan2(wc.y - t.y, wc.x - t.x), via = nearFree(t.x + Math.cos(a) * (t.r + 14), t.y + Math.sin(a) * (t.r + 14));
    return [[wc.x, wc.y], ...findPath(wc.x, wc.y, via[0], via[1]).map(p => [p[0], p[1]]), ...findPath(via[0], via[1], goal[0], goal[1]).map(p => [p[0], p[1]])];
  });
}
function startBattle(c) {
  if (B || !cityAlive(c)) return;
  const [x, y] = wcSpot(c);
  const wc = { kind: 'wcamp', x, y, r: 12, hp: WCAMP.hp, maxHp: WCAMP.hp, building: true, cool: 0, onDeath() {} };
  B = { city: c, wc, lanes: makeLanes(c, wc), waveT: 20, t: 0, kills: 0, gold0: gold, xp0: heroes.map(h => h.xp + 1e4 * h.lvl) };
  pick = null; buildMenu = false;
  showBanner('Kriegslager steht!', 'Angriff auf ' + c.name + ' · „Rückruf“ bringt dich hin', 5); sfx('win');
  cam.zoom = (zMin() + zDef()) / 2 - 0.001; cam.x = x; cam.y = y; clampCam();
}
function spawnWave() {
  const c = B.city, L = heroLvl(), k = 1 + 0.06 * (L - 1);
  B.lanes.forEach((lane, li) => {
    for (let j = 0; j < WAVE_MELEE + WAVE_RANGED; j++) {
      const ranged = j >= WAVE_MELEE, off = (j % 3 - 1) * 6;
      // eigene Seite
      const S = ranged ? { hp: 80, dmg: 10, range: 60, cd: 1.5 } : { hp: 130, dmg: 9, range: 14, cd: 1.2 };
      const u = { kind: ranged ? 'archer' : 'soldier', side: 0, minion: true, ranged, lane: li, wi: 1, x: lane[0][0] + off, y: lane[0][1] + (j - 2) * 4,
        tx: null, ty: null, speed: 34, hp: Math.round(S.hp * k), maxHp: Math.round(S.hp * k), st: { ...S, dmg: S.dmg * k, speed: 34, shot: 15 }, cool: j * 0.1, swing: 0, face: 1, anim: 0, rd: 0,
        onDeath() { this.gone = true; } };
      mins.push(u);
      // Ork-Seite (von der Halle aus, Weg rückwärts)
      if (!cityAlive(c)) continue;
      const e = makeEnemy(ranged ? 'vspear' : 'vgrunt', lane[lane.length - 1][0] + off, lane[lane.length - 1][1] - (j - 2) * 4);
      e.st = { ...e.st, hp: Math.round(e.st.hp * k), dmg: e.st.dmg * k }; e.hp = e.maxHp = e.st.hp;
      e.minion = true; e.ranged = ranged; e.side = 1; e.lane = li; e.wi = lane.length - 2; e.raid = true; e.respawn = Infinity; e.ai = minionAI; e.cool = j * 0.1;
      enemies.push(e);
    }
  });
}
function minionAI(u, dt) {                                            // beide Seiten: Weg folgen, unterwegs kämpfen
  if (!u.side) { u.cool -= dt; u.swing -= dt; }                       // Ork-Seite: zählt schon guard() herunter
  if (!B) return;
  const lane = B.lanes[u.lane], foe = u.side ? foeTargets(u, MIN_AGGRO + u.st.range) : [...enemies.filter(e => e.minion || e.ohero), ...foeStructs.filter(b => b.city === B.city)].filter(t => t.hp > 0 && dist(t, u) - (t.r || 0) <= MIN_AGGRO + u.st.range);   // nur Gegner der Schlacht, keine Wildtiere
  let t = u.target && u.target.hp > 0 && dist(u.target, u) - (u.target.r || 0) <= u.st.range ? u.target : null;   // Ziel in Reichweite behalten,
  if (!t && foe.length) t = foe.sort((a, b) => dist(a, u) - dist(b, u))[0];                                          // sonst immer das nächste
  u.target = t;
  if (t) {
    if (dist(t, u) - (t.r || 0) > u.st.range) return goTo(u, t.x, t.r ? t.y + (t.y > u.y ? -t.r - 4 : t.r + 4) : t.y);
    u.tx = u.ty = null; u.face = t.x < u.x ? -1 : 1; u.rd = Math.atan2(t.y - u.y, t.x - u.x);
    if (u.cool <= 0) {
      u.cool = u.st.cd; u.swing = 0.15;
      const d = Math.round(u.st.dmg * (0.9 + 0.2 * Math.random()));
      if (u.ranged) shots.push({ x: u.x, y: u.y, h: 9, t, dmg: d, src: u, c: u.side ? 4 : 15 }); else hit(t, d, u);
    }
    return;
  }
  const step = u.side ? -1 : 1, p = lane[u.wi];                       // Weg weiterlaufen
  if (!p) { u.tx = u.ty = null; return; }
  if ((u.chk = (u.chk || 0) + dt) > 1.5) {                            // hängt fest (Ecke): zurück auf den letzten Wegpunkt
    const q = lane[Math.max(0, Math.min(lane.length - 1, u.wi - step))];
    if (Math.hypot(u.x - (u.cx || 0), u.y - (u.cy || 0)) < 2) { u.x = q[0]; u.y = q[1]; u.pathKey = null; }
    u.chk = 0; u.cx = u.x; u.cy = u.y;
  }
  if (Math.hypot(p[0] - u.x, p[1] - u.y) < 10) { u.wi = Math.max(0, Math.min(lane.length - 1, u.wi + step)); return; }
  goTo(u, p[0], p[1]);
}
function endBattle(win) {
  const c = B.city, secs = Math.round(B.t), dg = Math.round(gold - B.gold0);
  let item = null;
  if (win) {
    const bonus = 200 + 100 * c.zone; gold += bonus;
    item = ['sword', 'armor', 'boots', 'ring'][Math.random() * 4 | 0];
    if (stash.length < STASH) stash.push(item); else if (!give(sel, item)) item = null;
    saveGear(); ruinCity(c);
  }
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].minion) enemies.splice(i, 1);
  mins.length = 0; fshots.length = 0;
  const txt = 'Dauer ' + (secs / 60 | 0) + ':' + String(secs % 60).padStart(2, '0') + ' · Kills ' + B.kills + ' · Gold +' + (win ? dg + 200 + 100 * c.zone : Math.max(0, dg));
  showBanner(win ? 'Sieg über ' + c.name + '!' : 'Niederlage', txt + (item ? ' · ' + ITEMS[item].name + ' in der Truhe' : ''), 7);
  sfx(win ? 'win' : 'lose');
  B = null; saveCities();
}

// ---------- LM4 Rückruf ----------
let recall = null;                                                    // {t, hp}
const recallPos = () => [W - 206, H - 64];
const RECALL_R = 22;
function startRecall() {
  if (recall || sel.hp <= 0) return;
  recall = { t: RECALL_T, hp: sel.hp, x: sel.x, y: sel.y };
  sel.tx = sel.ty = null; sel.target = null;
}
function recallDest() { return B && B.wc.hp > 0 ? [B.wc.x, B.wc.y + 16] : nearCamp(sel); }
window.addEventListener('keydown', e => { if (e.key.toUpperCase() === 'B' && !e.repeat) startRecall(); });
HOOKS.down.push((sx, sy) => {
  if (!heroView() || Math.hypot(sx - recallPos()[0], sy - recallPos()[1]) > RECALL_R + 4) return false;
  startRecall(); return true;
});

// ---------- Ablauf ----------
const _hitB = hit;
hit = function (t, dmg, src, crit) {
  const before = t.hp;
  _hitB(t, dmg, src, crit);
  if (src && heroes.includes(src) && t.ohero) src.aggroT = performance.now();   // Turm nimmt Helden ins Visier, die Gegner-Helden angreifen
  if (before > 0 && t.hp <= 0 && src && heroes.includes(src) && (t.minion || t.ohero)) {
    if (B) B.kills++;
    if (t.minion) { const n = LASTHIT_GOLD[t.ranged ? 'ranged' : 'melee']; gold += n; floats.push({ x: t.x, y: t.y, h: 16, t: 0.9, txt: '+' + n, c: 14 }); }
  }
  if (t.ohero && before > 0 && t.hp <= 0) { showBanner(t.name + ' besiegt!', '', 2.5); const c = t.city, i = c.heroes.indexOf(t); if (i >= 0) c.heroT[i] = 10 + 2 * heroLvl(); }
  if (recall && t === sel && t.hp < before) { recall = null; say(sel, 'Rückruf unterbrochen'); }
};
const _onKillB = onKill;
onKill = function (e, src) {
  if (e.minion) { for (const h of heroes) if (h.hp > 0 && dist(h, e) < XP_R) gainXp(h, e.st.xp); return; }   // keine Beute, keine Quests
  _onKillB(e, src);
};
HOOKS.update.push(dt => {
  // Städte neu aufbauen, gefallene Gegner-Helden zurückholen
  for (const c of cities) {
    if (c.dead > 0) { if ((c.dead -= dt) <= 0) { buildCity(c); saveCities(); } continue; }
    if (!c.hall) continue;
    if (!cityAlive(c) && !(B && B.city === c)) { ruinCity(c); saveCities(); continue; }
    c.heroes.forEach((e, i) => { if (e && e.hp <= 0) { const j = enemies.indexOf(e); if (j >= 0) enemies.splice(j, 1); c.heroes[i] = null; c.heroT[i] = c.heroT[i] || 10 + 2 * heroLvl(); } });
    for (let i = 0; i < 2; i++) if (!c.heroes[i] && c.heroT[i] > 0 && (c.heroT[i] -= dt) <= 0) { c.heroT[i] = 0; spawnOHero(c, i); }
  }
  // Türme: Vasallen zuerst; Helden, wenn sie Gegner-Helden angreifen oder nichts anderes da ist
  const now = performance.now();
  for (const b of foeStructs) if (b.type === 'otower' && b.hp > 0 && (b.cool = (b.cool || 0) - dt) <= 0) {
    const inR = t => t.hp > 0 && !t.hidden && dist(t, b) - (t.r || 0) <= OTOWER.range;
    const t = heroes.find(h => inR(h) && now - (h.aggroT || 0) < 2000) || mins.filter(inR).sort((a, c) => dist(a, b) - dist(c, b))[0]
      || allies.filter(inR)[0] || heroes.find(inR) || (B && inR(B.wc) ? B.wc : null);
    if (t) { b.cool = OTOWER.cd; shots.push({ x: b.x, y: b.y, h: 34, t, dmg: OTOWER.dmg + 2 * heroLvl(), src: b, c: 6 }); }
  }
  // Gegner-Geschosse
  for (let i = fshots.length - 1; i >= 0; i--) {
    const a = fshots[i], st = 200 * dt; a.x += Math.cos(a.a) * st; a.y += Math.sin(a.a) * st; a.left -= st;
    a.t.x = a.x + Math.cos(a.a) * 99; a.t.y = a.y + Math.sin(a.a) * 99;
    const t = [...heroes, ...mins, ...allies].find(u => u.hp > 0 && Math.hypot(u.x - a.x, u.y - a.y) < LINE_R);
    if (t) { hit(t, a.dmg, a.src); fshots.splice(i, 1); } else if (a.left <= 0) fshots.splice(i, 1);
  }
  // Rückruf
  if (recall) {
    if (sel.hp <= 0 || sel.tx !== null || sel.jx || sel.jy || Math.hypot(sel.x - recall.x, sel.y - recall.y) > 2) { recall = null; }
    else if ((recall.t -= dt) <= 0) {
      const [x, y] = recallDest(); recall = null;
      heroes.forEach((h, i) => { if (h.hp > 0) { [h.x, h.y] = nearFree(x - 10 + 20 * i, y); h.tx = h.ty = null; h.target = null; h.pathKey = null; } });
      rings.push({ x, y, r: 16, t: 0.6, c: 13 }); sfx('win'); cam.fly = 0.6;
    }
  }
  if (!B) return;
  // Schlacht
  B.t += dt;
  const wc = B.wc;
  for (const h of heroes) if (h.hp > 0 && dist(h, wc) < WCAMP.r) { h.hp = Math.min(h.maxHp, h.hp + WCAMP.heal * dt); h.mana = Math.min(h.maxMana, h.mana + 20 * dt); }
  if (wc.hp > 0 && (wc.cool -= dt) <= 0) {
    const t = enemies.filter(e => e.hp > 0 && dist(e, wc) <= WCAMP.range).sort((a, b) => dist(a, wc) - dist(b, wc))[0];
    if (t) { wc.cool = WCAMP.cd; shots.push({ x: wc.x, y: wc.y, h: 26, t, dmg: WCAMP.dmg + 3 * heroLvl(), src: wc, c: 14 }); }
  }
  for (const u of mins) if (u.hp > 0) { minionAI(u, dt); moveUnit(u, dt); }
  for (let i = mins.length - 1; i >= 0; i--) if (mins[i].hp <= 0) mins.splice(i, 1);
  if ((B.waveT -= dt) <= 0) { B.waveT = WAVE_EVERY; spawnWave(); }
  if (!cityAlive(B.city)) endBattle(true);
  else if (wc.hp <= 0) endBattle(false);
});

// ---------- Aussehen ----------
HOOKS.mesh.push(m => {
  for (const b of foeStructs) if (b.type === 'otower') {
    const x0 = b.tx * T, z0 = b.ty * T, cx = x0 + 16, cz = z0 + 16, c = k => (b.flash > 0 ? 15 : k);
    if (b.type === 'otower') {
      m.box(cx - 7, 0, cz - 7, cx + 7, 30, cz + 7, c(3)); m.box(cx - 9, 30, cz - 9, cx + 9, 34, cz + 9, c(1));
      for (const [dx, dz] of [[-9, -9], [5, -9], [-9, 5], [5, 5]]) m.box(cx + dx, 34, cz + dz, cx + dx + 4, 38, cz + dz + 4, c(1));   // Zinnen
      m.box(cx - 1, 38, cz - 1, cx + 1, 50, cz + 1, c(4)); m.box(cx + 1, 44, cz - 0.5, cx + 9, 49, cz + 0.5, c(6));   // Fahne
    }
  }
  if (B && B.wc.hp > 0 && inView(B.wc.x, B.wc.y, 40)) {               // Kriegslager: Zelt, Palisade, Fahne
    const { x, y } = B.wc;
    m.cone(x, y, 13, 14, 20, 4, Math.PI / 4, 6); m.box(x - 2, 0, y + 9, x + 2, 7, y + 10, 0);
    for (let a = 0; a < 8; a++) { const px = x + Math.cos(a * 0.785) * 18, pz = y + Math.sin(a * 0.785) * 18; if (a !== 2) m.box(px - 1.2, 0, pz - 1.2, px + 1.2, 9, pz + 1.2, 4); }
    m.box(x + 12, 0, y - 12, x + 13, 30, y - 11, 4); m.box(x + 13, 22, y - 12, x + 22, 29, y - 11.5, heroes[0].tc ? heroes[0].tc[0] : 9);
  }
  for (const u of mins) if (u.hp > 0 && inView(u.x, u.y)) figOrMesh(m, u, heroes[0].tc || [9, 1]);
  for (const a of fshots) arrowMesh(m, a);
});
HOOKS.ui.push(() => {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const c of cities) if (c.hall && inView(c.hall.x, c.hall.y, 40)) {      // Stadtname über der Halle
    const [sx, sy] = toScreen(c.hall.x, c.hall.y, 48); g.font = 'bold 12px monospace';
    g.fillStyle = PAL[0]; g.fillText(c.name + ' (Stufe ' + c.lvl + ')', sx + 1, sy + 1); g.fillStyle = PAL[6]; g.fillText(c.name + ' (Stufe ' + c.lvl + ')', sx, sy);
  }
  for (const u of mins) if (u.hp > 0 && u.hp < u.maxHp && inView(u.x, u.y)) hpBar(u.x, u.y, 22 * USC, u.hp / u.maxHp, 12);
  if (B && B.wc.hp > 0) {
    hpBar(B.wc.x, B.wc.y, 30, B.wc.hp / B.wc.maxHp, 30);
    if (inView(B.wc.x, B.wc.y)) { const [sx, sy] = toScreen(B.wc.x, B.wc.y, 40); g.font = 'bold 12px monospace'; g.fillStyle = PAL[0]; g.fillText('Kriegslager', sx + 1, sy + 1); g.fillStyle = PAL[11]; g.fillText('Kriegslager', sx, sy); }
    const txt = '⚔ ' + B.city.name + ' · Welle in ' + Math.ceil(B.waveT) + ' s · Türme ' + B.city.towers.filter(t => t.hp > 0 && foeStructs.includes(t)).length + '/3';
    g.font = '12px monospace'; const w = g.measureText(txt).width + 14;
    if (!(typeof alarm !== 'undefined' && alarm.t > 0)) { g.fillStyle = PAL[0]; g.fillRect(W / 2 - w / 2, 38, w, 20); g.fillStyle = PAL[15]; g.fillText(txt, W / 2, 49); }
  }
  if (heroView()) {                                                   // Rückruf-Knopf links neben Q
    const [x, y] = recallPos();
    g.fillStyle = PAL[0]; g.beginPath(); g.arc(x, y, RECALL_R + 2, 0, 7); g.fill();
    g.fillStyle = PAL[recall ? 13 : 2]; g.beginPath(); g.arc(x, y, RECALL_R, 0, 7); g.fill();
    if (recall) { g.fillStyle = PAL[8]; g.beginPath(); g.moveTo(x, y); g.arc(x, y, RECALL_R, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - recall.t / RECALL_T)); g.fill(); }
    g.fillStyle = PAL[15]; g.font = 'bold 14px monospace'; g.fillText('⌂', x, y - 5); g.font = '9px monospace'; g.fillText('Rückruf', x, y + 9);
  }
  if (recall) { const [sx, sy] = toScreen(sel.x, sel.y, 0); g.strokeStyle = PAL[13]; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy, 14 * cam.zoom, 8 * cam.zoom, 0, 0, 7); g.stroke(); }
});

// ---------- Stadt antippen (Strategie-Ansicht): Fenster mit „Angreifen“ ----------
const cityAt = (wx, wy) => cities.find(c => c.hall && Math.hypot(wx - c.hall.x, wy - c.hall.y) < 30);
HOOKS.cmd.unshift((wx, wy) => {
  if (heroView() || (pick && pick.units)) return false;
  const c = cityAt(wx, wy);
  if (!c) return false;
  pick = { city: c }; buildMenu = false; return true;
});
HOOKS.left.unshift((wx, wy) => { if (heroView() || (pick && pick.units)) return false; const c = cityAt(wx, wy); if (!c) return false; pick = { city: c }; return true; });
HOOKS.cmd.unshift((wx, wy) => {                                       // Händler am Kriegslager
  if (!B || !heroView() || Math.hypot(wx - B.wc.x, wy - B.wc.y) > 16) return false;
  if (dist(sel, B.wc) <= WCAMP.r) shopOpen = true; else { sel.target = null; sel.tx = B.wc.x; sel.ty = B.wc.y + 16; }
  return true;
});
const _panelB = panelSpec;
panelSpec = function () {
  if (!pick || !pick.city) return _panelB();
  const c = pick.city, alive = cityAlive(c), tw = c.towers.filter(t => t.hp > 0 && foeStructs.includes(t)).length;
  return { title: c.name + ' · Stufe ' + c.lvl,
    text: alive ? (B && B.city === c ? 'Schlacht läuft' : 'Türme ' + tw + '/3 · 2 Häuptlinge · Halle ' + Math.ceil(c.hall.hp) + '/' + c.hall.maxHp) : 'Zerstört – baut sich in ' + Math.ceil(c.dead / 60) + ' min neu auf',
    btns: [{ label: '⚔ Angreifen', sub: B ? 'erst andere Schlacht' : 'Kriegslager', ok: alive && !B, fn: () => startBattle(c) }, { label: '✕', ok: true, fn: () => { pick = null; } }] };
};

// ---------- Speichern ----------
const CITYSAVE = 'fantasy-city-1';
function saveCities() { try { localStorage.setItem(CITYSAVE, JSON.stringify({ v: 1, dead: cities.map(c => Math.round(c.dead)) })); } catch (e) {} }
window.addEventListener('pagehide', () => saveCities());
(function loadCities() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(CITYSAVE)); } catch (e) {}
  cities.forEach((c, i) => {
    const dead = d && d.v === 1 ? +d.dead[i] || 0 : 0;
    if (c.fort && A.won && !dead) { c.dead = REBUILD; return; }        // Festung schon früher erobert
    if (dead > 0) { c.dead = dead; if (c.fort) for (const b of foeStructs.filter(b => b.type === 'ohall' || b.type === 'obarr')) { occupy(b, false); foeStructs.splice(foeStructs.indexOf(b), 1); } return; }
    buildCity(c);
  });
})();
