// Fantasy – Epic 24 Schlacht: Städte angreifen (LM1), Vasallen-Wellen (LM2, seit NT4 als Städtekrieg aus der eigenen Kaserne), Gegner-Helden (LM3),
// Rückruf (LM4), Sieg und Folgen (LM5). LoL-Gefühl mitten in der großen Welt. Wird nach army.js, gear.js, alarm.js geladen.
'use strict';

// ---------- Werte ----------
const WAVE_EVERY = 30, WAVE_MELEE = 3, WAVE_RANGED = 2;           // Welle je Weg und Seite
const MIN_AGGRO = 56;                                                // Vasallen greifen an, was so nah kommt
const LASTHIT_GOLD = { melee: 14, ranged: 11, cannon: 40 };                      // Gold nur für den letzten Schlag eines Helden
const OTOWER = { range: 100, dmg: 34, cd: 1.4 };
const REBUILD = 20 * 60;                                             // zerstörte Stadt baut sich nach 20 min neu auf
const RECALL_T = 4;
Object.assign(FTYPES, {
  chall: { name: 'Stadthalle', hp: 3000, xp: 400, gold: 150 },
  otower: { name: 'Wachturm', hp: 1200, xp: 150, gold: 60 },
});
Object.assign(STATS, {
  vgrunt: { hp: 130, speed: 34, dmg: 9, range: 14, cd: 1.2, xp: 18, gold: 0 },     // Ork-Vasall (Nahkampf)
  vspear: { hp: 80, speed: 34, dmg: 10, range: 60, cd: 1.5, xp: 14, gold: 0 },      // Ork-Vasall (Fernkampf)
  ohero: { hp: 300, speed: 46, dmg: 18, range: 16, cd: 1.0, xp: 120, gold: 150 },
  vcannon: { hp: 300, speed: 32, dmg: 22, range: 80, cd: 1.8, xp: 40, gold: 0, shot: 15 },   // LR2: Katapult-Vasall, jede 3. Welle
  ohero2: { hp: 220, speed: 48, dmg: 14, range: 70, cd: 1.3, xp: 120, gold: 150, shot: 15 },   // NT6: Speerwerferin   // Werte werden je Stufe neu gesetzt
});
Object.assign(SPR_COL, { vgrunt: [11, 1], vspear: [11, 3], ohero: [11, 6], ohero2: [11, 9], vcannon: [11, 14] });
MODEL.vgrunt = Object.assign({}, MODEL.orc, { s: 1.1, hp: 20 });
MODEL.vspear = Object.assign({}, MODEL.orkschuetze, { s: 1.0, hp: 19 });
MODEL.ohero2 = Object.assign({}, MODEL.orkschuetze, { s: 1.6, body: 9, hat: 14, hp: 30 });
MODEL.vcannon = Object.assign({}, MODEL.orkschuetze, { s: 1.45, hp: 26 });
MODEL.cmin = Object.assign({}, MODEL.archer, { s: 1.45, hp: 26 });
MODEL.siege = Object.assign({}, MODEL.soldier, { s: 1.7, hp: 30 });
MODEL.ohero = Object.assign({}, MODEL.orkkrieger, { s: 1.8, body: 6, hat: 14, hp: 32 });
if (typeof ENEMY_NAMES !== 'undefined') Object.assign(ENEMY_NAMES, { vgrunt: 'Ork-Vasall', vspear: 'Ork-Speerträger', ohero: 'Ork-Häuptling', ohero2: 'Ork-Speerwerferin', vcannon: 'Ork-Katapultist' });

// ---------- LM1 Städte ----------
const CITY_DEF = [
  { name: 'Grünzahn', zone: 1, at: [128, 132], lvl: 5 },          // FX4: aus dem Wald in den Sumpf (Wald = ruhiges Startgebiet)
  { name: 'Moorfang', zone: 1, at: [172, 72], lvl: 8 },
  { name: 'Felsenschlund', zone: 2, at: [178, 12], lvl: 12 },
  { name: 'Gor', zone: 3, fort: true, lvl: 15 },                // die Ork-Festung im Ödland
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
const cities = CITY_DEF.map(d => ({ ...d, lvl0: d.lvl, spot: d.fort ? FORT : citySpot(d), hall: null, barr: null, towers: [], heroes: [], dead: 0 }));
const zoneCamp = z => CAMPS[z];
function towerSpots(c) {                                              // NT7: je Weg 2 Türme hintereinander (innen 7, außen 12 Felder vor der Halle), zur Seite des eigenen Lagers hin
  const [hx, hy] = [(c.spot[0] + 1) * T, (c.spot[1] + 1) * T], cp = zoneCamp(c.zone), a0 = Math.atan2(cp[1] - hy, cp[0] - hx), out = [];
  for (const [rad, sp, outer] of [[7, 0.95, false], [12, 0.6, true]]) [-1, 0, 1].forEach((k, lane) => {
    const px = hx + Math.cos(a0 + k * sp) * rad * T, py = hy + Math.sin(a0 + k * sp) * rad * T;
    let best = null, bd = 1e9;
    for (let ty = Math.floor(py / T) - 5; ty <= Math.floor(py / T) + 5; ty++) for (let tx = Math.floor(px / T) - 5; tx <= Math.floor(px / T) + 5; tx++) {
      if (!spotOk(tx, ty, c.zone) || out.some(([ox, oy]) => Math.abs(ox - tx) < 3 && Math.abs(oy - ty) < 3)) continue;
      if (Math.abs(tx - c.spot[0]) < 4 && Math.abs(ty - c.spot[1]) < 4 || Math.abs(tx - c.spot[0] + 3) < 3 && Math.abs(ty - c.spot[1] - 1) < 3) continue;   // nicht auf Halle/Kaserne
      const dd = Math.hypot(tx * T - px, ty * T - py); if (dd < bd) { bd = dd; best = [tx, ty]; }
    }
    if (best) out.push([...best, lane, outer]);
  });
  return out;
}
const twAlive = w => w.hp > 0 && foeStructs.includes(w);
const laneOpen = (c, i) => !c.towers.some(w => w.lane === i && twAlive(w));          // alle Türme dieses Wegs gefallen
const hallOpen = c => !c.towers.length || [0, 1, 2].some(i => laneOpen(c, i));
function buildCity(c) {
  if (!c.spot) return;
  const [tx, ty] = c.spot;
  if (c.fort) {                                                       // Festung: Halle und Kaserne kommen aus army.js
    if (!foeStructs.some(b => b.type === 'ohall')) { makeFoe('ohall', tx, ty); makeFoe('obarr', tx - 3, ty + 1); A.won = false; }
    c.hall = foeStructs.find(b => b.type === 'ohall'); c.barr = foeStructs.find(b => b.type === 'obarr') || null;
  } else { c.hall = makeFoe('chall', tx, ty); c.barr = makeFoe('obarr', tx - 3, ty + 1); }
  c.towers = towerSpots(c).map(([x, y, lane, outer]) => Object.assign(makeFoe('otower', x, y), { lane, outer }));
  for (const b of c.towers) { b.base = b.maxHp; b.maxHp = b.hp = Math.round(b.base * cityK(c) / cityK({ lvl: c.lvl0 })); }   // ST1: Türme wachsen mit der Stadt-Stufe
  for (const b of [c.hall, c.barr, ...c.towers]) if (b) b.city = c;
  c.heroes = []; c.heroT = [0, 0, 0];
  for (let i = 0; i < OH_N; i++) spawnOHero(c, i);
  c.dead = 0;
}
function ruinCity(c) {                                                // Stadt fällt: Rest verschwindet, baut sich später neu auf
  for (const b of [c.hall, c.barr, ...c.towers]) if (b && foeStructs.includes(b)) { occupy(b, false); foeStructs.splice(foeStructs.indexOf(b), 1); }
  for (const e of c.heroes) if (e) { const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); }
  c.heroes = []; c.towers = []; c.hall = c.barr = null; c.dead = REBUILD;
}
const cityAlive = c => c.hall && c.hall.hp > 0 && foeStructs.includes(c.hall);
const heroLvl = () => Math.max(...heroes.map(h => h.lvl));
// ST1: Stadt-Stufen 1–200. Ork-Städte sind so stark wie ihre Stufe (nicht mehr wie der Held) und wachsen; eigene Städte baut man mit Gold aus.
const CITY_MAX = 200, CITY_GROW = 600;                                // Ork-Stadt: +1 Stufe alle 10 min und nach jedem abgewehrten Krieg
const cityUp = c => 40 + 10 * c.lvl;                                  // Gold für die nächste Stufe einer eigenen Stadt
const postGold = c => 1 + Math.floor(c.lvl / 10);                     // Gold je 3 s
const cityK = c => 1 + 0.06 * (c.lvl - 1);                            // Stärke der Ork-Vasallen und -Türme
const ownK = c => 1 + 0.01 * c.lvl;                                   // eigene Vasallen aus einer eigenen Stadt: +1 % je Stufe
function cityLevel(c, n) { c.lvl = Math.max(1, Math.min(CITY_MAX, c.lvl + n)); for (const e of c.heroes) if (e && e.hp > 0) oheroStats(e);
  for (const b of c.towers) if (b && b.hp > 0 && b.base) { const f = b.hp / b.maxHp; b.maxHp = Math.round(b.base * cityK(c) / cityK({ lvl: c.lvl0 })); b.hp = Math.round(b.maxHp * f); } }

// ---------- LM3 Gegner-Helden ----------
const OH_N = 3;
function oheroStats(e) {
  const L = e.city ? e.city.lvl : heroLvl(), st = e.kite ? { ...STATS.ohero2, hp: 120 + 22 * L, dmg: 9 + 2 * L, xp: 60 + 15 * L } : { ...STATS.ohero, hp: 160 + 30 * L, dmg: 11 + 2.4 * L, xp: 60 + 15 * L };
  const f = e.hp > 0 ? e.hp / e.maxHp : 1;
  e.st = st; e.maxHp = st.hp; e.hp = Math.round(st.hp * f); e.speed = st.speed; e.lvl = L;
}
function spawnOHero(c, i) {
  if (!cityAlive(c)) return;
  const e = makeEnemy(i === 0 ? 'ohero2' : 'ohero', ...nearFree(c.hall.x + (i - 1) * 22, c.hall.y + c.hall.r + 10));
  e.ohero = true; e.city = c; e.raid = true; e.respawn = Infinity; e.ai = oheroAI; e.lane = i; e.kite = i === 0; e.cds = { Q: 2, W: 0, E: 4 };   // NT6: je Weg ein Häuptling, Weg 0 = Speerwerferin (kitet)
  oheroStats(e); e.hp = e.maxHp; e.name = ['Zira', 'Urgul', 'Krazz'][i] + ' von ' + c.name;
  c.heroes[i] = e; enemies.push(e);
}
const fshots = [];                                                    // Geschosse der Gegner-Helden: fliegen gerade, man kann ausweichen
function foeTargets(e, r) { return [...heroes, ...mins, ...allies].filter(t => t.hp > 0 && !t.hidden && dist(t, e) - (t.r || 0) <= r); }
function oheroAI(e, dt) {
  for (const k in e.cds) e.cds[k] -= dt;                             // cool/swing zählt guard() herunter
  const c = e.city, home = c.hall;
  if (!home || home.hp <= 0) return;
  if (e.lvl !== c.lvl) oheroStats(e);
  const fr = frontOf(c), battle = !!fr;
  if (e.hp < e.maxHp * 0.3) e.flee = true;
  if (e.flee) {                                                      // fliehen und an der Halle heilen
    if (dist(e, home) > home.r + 24) return goTo(e, home.x, home.y + home.r + 10);
    e.tx = e.ty = null; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.15 * dt);
    if (e.hp > e.maxHp * 0.9) e.flee = false;
    return;
  }
  if (battle) {                                                      // NT4: Häuptlinge bleiben auf ihrer Hälfte des Wegs
    const m = fr.mid[e.lane] || fr.mid[0];
    if (dist(e, home) > Math.hypot(m[0] - home.x, m[1] - home.y) + 30) { e.target = null; return goTo(e, m[0], m[1]); }
  }
  if (e.cds.W <= 0 && e.hp < e.maxHp * 0.6) { e.cds.W = 15; const n = Math.round(e.maxHp * 0.3); e.hp = Math.min(e.maxHp, e.hp + n); floats.push({ x: e.x, y: e.y, h: 30, t: 0.9, txt: '+' + n, c: 11 }); rings.push({ x: e.x, y: e.y, r: 20, t: 0.5, c: 11 }); }
  // Ziel: angeschlagener Held zuerst, sonst Vasallen (Gold)
  const near = foeTargets(e, battle ? 110 : 90);
  const hs = near.filter(t => heroes.includes(t)), weak = hs.find(h => h.hp / h.maxHp < e.hp / e.maxHp || dist(h, e) < 60);
  let t = e.target && e.target.hp > 0 && dist(e.target, e) < 140 ? e.target : null;
  if (!t) t = weak || near.filter(t => !heroes.includes(t)).sort((a, b) => dist(a, e) - dist(b, e))[0] || hs[0] || null;
  e.target = t;
  if (t && heroes.includes(t)) {
    const a = Math.atan2(t.y - e.y, t.x - e.x);
    if (e.cds.Q <= 0 && dist(t, e) < (e.kite ? 140 : 110)) {                           // Q: Wurfaxt fliegt gerade zur aktuellen Stelle des Helden
      e.cds.Q = 7; e.swing = 0.25;
      fshots.push({ x: e.x, y: e.y, h: 10, a, left: e.kite ? 150 : 120, slow: e.kite, dmg: Math.round(e.st.dmg * (e.kite ? 1.8 : 2.5)), src: e, c: e.kite ? 13 : 6, t: { x: e.x + Math.cos(a) * 99, y: e.y + Math.sin(a) * 99, hp: 1 } });
    }
    if (!e.kite && e.cds.E <= 0 && t.hp < t.maxHp * 0.4 && dist(t, e) < 90) { e.cds.E = 12; e.speed = e.st.speed * 3.5; e.dashT = 0.6; floats.push({ x: e.x, y: e.y, h: 30, t: 0.8, txt: 'Ansturm!', c: 6 }); }
  }
  if ((e.dashT -= dt) <= 0) e.speed = e.st.speed;
  if (battle && t) {                                                  // NT6 wie die Kugel-Test-Bots: nicht allein in eine Welle laufen, Fernkämpfer hält Abstand
    const own = enemies.filter(o => o.minion && o.front === fr && o.hp > 0 && dist(o, e) < 90).length, foe = mins.filter(u => u.hp > 0 && dist(u, e) < 80).length;
    const back = () => { const L = fr.lanes[e.lane], q = L[L.length - 1], a = Math.atan2(q[1] - e.y, q[0] - e.x); e.target = null; return goTo(e, e.x + Math.cos(a) * 40, e.y + Math.sin(a) * 40); };
    if (!own && foe >= 3 && dist(e, home) > 140) return back();
    if (e.kite && e.cool > 0.25) { const m = [...heroes, ...mins].find(u => u.hp > 0 && !u.ranged && dist(u, e) < 46); if (m && dist(e, home) > 60) return back(); }
  }
  if (!t) {
    if (!battle) { if (dist(e, e.home ? { x: e.home[0], y: e.home[1] } : home) > 8) goTo(e, e.home[0], e.home[1]); else e.tx = e.ty = null; return; }
    const L = fr.lanes[e.lane], front = laneFront(fr, e.lane);        // Krieg: an der Front des eigenen Wegs stehen
    const p = front || L[L.length - 1];
    return dist(e, { x: p[0], y: p[1] }) > 14 ? goTo(e, p[0], p[1]) : (e.tx = e.ty = null);
  }
  if (!battle && dist(e, { x: e.home[0], y: e.home[1] }) > 220) { e.target = null; return goTo(e, e.home[0], e.home[1]); }
  if (dist(t, e) - (t.r || 0) > e.st.range) return goTo(e, t.x, t.r ? t.y + t.r + 6 : t.y);
  e.tx = e.ty = null; e.face = t.x < e.x ? -1 : 1;
  if (e.cool <= 0) { e.cool = e.st.cd; e.swing = 0.12; if (e.kite) shots.push({ x: e.x, y: e.y, h: 12, t, dmg: Math.round(e.st.dmg), src: e, c: 13 }); else hit(t, Math.round(e.st.dmg), e); }
}
function laneFront(f, i) {                                            // vorderster Ork-Vasall auf dem Weg (von der Kaserne aus gesehen hinten)
  let best = null, bw = 1e9;
  for (const e of enemies) if (e.minion && e.front === f && e.lane === i && e.hp > 0 && e.wi < bw) { bw = e.wi; best = [e.x, e.y]; }
  return best;
}

// ---------- NT4 Städtekrieg: Kriegsmodus je Stadt, Vasallen aus der eigenen Kaserne (ersetzt das Kriegslager aus LM2) ----------
const FRONT_MAX = 3, MIN_FOOD = 0, SRC_DEF = { range: 120, dmg: 60, cd: 1.0 };   // SRC_DEF: Kaserne/Haupthaus schießt im Krieg                                    // höchstens 3 Fronten; jeder eigene Vasall kostet 1 Nahrung
const fronts = [];                                                    // laufende Kriege: {city, src, lanes, waveT, t, kills, gold0, short}
const mins = [];                                                      // eigene Vasallen (nicht in allies: kein Speichern, keine Auswahl)
const frontOf = c => fronts.find(f => f.city === c);
function pathLen(p) { let n = 0; for (let i = 1; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; }
function frontSrc(c) {                                                // Vasallen entstehen in der Kaserne (ohne Kaserne am Haupthaus) oder in einer eingenommenen Stadt, je nachdem was näher am Ziel liegt
  const home = structures.find(s => s.type === 'barracks' && s.built >= 1 && s.hp > 0) || structures.find(s => s.type === 'hall' && s.built >= 1 && s.hp > 0) || null;
  const all = [home, ...cities.filter(o => o.own && o.post).map(o => o.post)].filter(Boolean);
  if (!c || !c.hall) return all[0] || null;
  return all.sort((a, b) => dist(a, c.hall) - dist(b, c.hall))[0] || null;
}
const SIEGE = { hp: 420, dmg: 26, range: 16, cd: 1.3 };              // NT5: Belagerer, sobald die Ork-Kaserne der Stadt gefallen ist
const POST_GOLD = 1, POST_EVERY = 3;                                  // eingenommene Stadt: 1 Gold alle 3 s
function makePost(c) {                                                // eingenommene Stadt: eigener Außenposten am Platz der Halle
  const [tx, ty] = c.spot;
  c.post = { type: 'outpost', kind: 'outpost', outpost: true, city: c, tx, ty, w: 2, h: 2, x: (tx + 1) * T, y: (ty + 1) * T, r: T, hp: 1, maxHp: 1, built: 1 };
  occupy(c.post, true); c.own = true; c.dead = 0;
  if (typeof flatAt === 'function') flatAt(c.post.x, c.post.y, T + 6);
}
function makeLanes(c, src) {                                          // 3 Wege: eigener Startpunkt → äußerer Turm → innerer Turm → Halle (Gelände formt sie)
  const goal = [c.hall.x, c.hall.y + c.hall.r + 8];
  const a0 = Math.atan2(c.hall.y - src.y, c.hall.x - src.x), s0 = nearFree(src.x + Math.cos(a0) * (src.r + 14), src.y + Math.sin(a0) * (src.r + 14));
  const build = (i, way) => {
    const tw = c.towers.filter(w => w.lane === i).sort((a, b) => (b.outer ? 1 : 0) - (a.outer ? 1 : 0));
    const pts = [s0]; if (way) pts.push(way);
    for (const t of tw.length ? tw : [c.hall]) { const q = pts[pts.length - 1], a = Math.atan2(q[1] - t.y, q[0] - t.x); pts.push(nearFree(t.x + Math.cos(a) * (t.r + 14), t.y + Math.sin(a) * (t.r + 14))); }
    pts.push(goal);
    const L = [[s0[0], s0[1]]];
    for (let k = 1; k < pts.length; k++) L.push(...findPath(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]).map(p => [p[0], p[1]]));
    return L;
  };
  // DP1: Wege fächern sich auf, gemessen am wirklichen mittleren Weg (nicht an der Luftlinie), damit ein Turm zu genau einem Weg gehört
  const mid = build(1), M = laneAt(mid, 0.45), M2 = laneAt(mid, 0.55), dx = M2[0] - M[0], dy = M2[1] - M[1], d = Math.hypot(dx, dy) || 1, D = Math.min(260, pathLen(mid) * 0.2);
  const cand = [1, -1].map(k => nearFree(Math.max(3 * T, Math.min((MW - 3) * T, M[0] - dy / d * D * k)), Math.max(3 * T, Math.min((MH - 3) * T, M[1] + dx / d * D * k))));
  const t0 = c.towers.find(w => w.lane === 0) || c.hall, t2 = c.towers.find(w => w.lane === 2) || c.hall, H2 = (p, t) => Math.hypot(p[0] - t.x, p[1] - t.y);
  const flip = H2(cand[0], t0) + H2(cand[1], t2) > H2(cand[1], t0) + H2(cand[0], t2);   // Seiten so, dass sich die Wege nicht kreuzen
  return [build(0, cand[flip ? 1 : 0]), mid, build(2, cand[flip ? 0 : 1])];
}
function laneAt(l, fr) { let left = pathLen(l) * fr; for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d >= left) { const k = left / (d || 1); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k]; } left -= d; } return l[l.length - 1]; }
function laneMid(l) {                                                 // Punkt auf 45 % des Wegs, von der Ork-Stadt aus: so weit gehen die Häuptlinge höchstens
  let left = pathLen(l) * 0.55;
  for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d >= left) { const k = left / d; return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k]; } left -= d; }
  return l[l.length - 1];
}
// ---------- DP1 Dauerhafte Partie: Zahl der eigenen Türme je Weg entscheidet ----------
const BARR_BACK = 300, BUSH_R = 26, EMP_T = 180;
const LANE_NEAR = 90, DEF_R = 170, DEF_N = 4, DP = { t: 180 }, LANE_TOWER = { range: 100, dmg: 34, hp: 1200 };   // Türme an einem Weg schießen wie Wachtürme        // Turm gehört zum Weg, wenn er höchstens 90 px daneben steht
function segDist(px, py, a, b) { const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((px - a[0]) * vx + (py - a[1]) * vy) / l)); return Math.hypot(px - a[0] - vx * k, py - a[1] - vy * k); }
function laneDist(l, x, y) { let d = Math.hypot(x - l[0][0], y - l[0][1]); for (let i = 1; i < l.length; i++) d = Math.min(d, segDist(x, y, l[i - 1], l[i])); return d; }
function countTowers(f) {                                             // jeder fertige Turm zählt für den nächsten Weg
  f.tw = [[], [], []];
  for (const b of structures) if (b.type === 'tower' && b.built >= 1 && b.hp > 0) {
    const d = f.lanes.map(l => laneDist(l, b.x, b.y)), i = d.indexOf(Math.min(...d));
    if (d[i] <= LANE_NEAR) { f.tw[i].push(b); if (!b.laneTw) { b.laneTw = true; b.hp = Math.round(b.hp / b.maxHp * LANE_TOWER.hp); b.maxHp = LANE_TOWER.hp; } }   // Turm am Weg: so stark wie ein Ork-Wachturm
  }
  f.own = f.tw.map(a => a.length);
}
const laneSends = (f, i) => f.src.outpost || f.own[i] >= 2;           // Außenposten schickt immer; daheim ab 2 Türmen
function paveLanes(f) {                                               // LW1: Wege des Kriegs werden Erdwege im Boden und auf der Minikarte (bleiben danach); im lichten Wald entsteht eine Schneise
  const road = [], dirty = new Map();
  const put = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return; const i = ty * MW + tx; if (ROAD[i]) return;
    if (typeof isTreeT === 'function' && isTreeT(map[i]) && typeof cutTiles !== 'undefined') { map[i] = FLOOR[zoneT(tx, ty)]; cutTiles.push(i); calcDeep(tx - 1, ty - 1, tx + 1, ty + 1); dirty.set(Math.floor(tx / CH) + ':' + Math.floor(ty / CH), [tx, ty]); }
    if (FLOOR.includes(map[i])) { ROAD[i] = 1; road.push([tx, ty]); } };
  for (const l of f.lanes) for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), n = Math.max(1, Math.ceil(d / 6));
    for (let k = 0; k <= n; k++) { const x = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k / n, y = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k / n; put(Math.floor(x / T), Math.floor(y / T)); put(Math.floor((x + 7) / T), Math.floor((y + 7) / T)); } }
  for (const [tx, ty] of dirty.values()) retile(tx, ty);
  const q = typeof mmImg !== 'undefined' ? mmImg.getContext('2d') : null; if (q) { q.fillStyle = '#b08a58'; for (const [tx, ty] of road) q.fillRect(tx, ty, 1, 1); }
  if (typeof R3 !== 'undefined' && R3 && R3.syncMap) R3.syncMap();
  return dirty.size;
}
function startFront(c, perm) {
  if (fronts.length >= FRONT_MAX || frontOf(c) || !cityAlive(c)) return;
  const src = frontSrc(c);
  if (!src) { showBanner('Kein Ausgangspunkt', 'Baue eine Kaserne (oder ein Haupthaus)', 3); return; }
  const f = { city: c, src, lanes: makeLanes(c, src), waveT: 5, t: 0, kills: 0, gold0: gold, short: 0, perm: !!perm, wn: 0 };
  paveLanes(f);
  f.bush = [];
  f.lanes.forEach((l, li) => [0.3, 0.5, 0.7].forEach((fr, k) => { const a = laneAt(l, fr), b = laneAt(l, fr + 0.01), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, sd = (li + k) % 2 ? 1 : -1;
    const q = nearFree(a[0] - dy / d * 44 * sd, a[1] + dx / d * 44 * sd); f.bush.push({ x: q[0], y: q[1], s: li * 3 + k }); }));
  countTowers(f);
  f.mid = f.lanes.map(laneMid);
  fronts.push(f); pick = null; buildMenu = false;
  showBanner(perm ? c.name + ' greift an!' : 'Krieg gegen ' + c.name + '!', src.outpost ? 'Alle ' + WAVE_EVERY + ' s Vasallen aus dem Außenposten' : '2 Türme an einem Weg = eigene Vasallen dort', 5); sfx(perm ? 'alarm' : 'win');
}
function spawnWave(f) {
  const c = f.city, L = heroLvl(), kc = cityK(c), k0 = (1 + 0.06 * (L - 1)) * (f.src && f.src.outpost && f.src.city ? ownK(f.src.city) : 1), ke = f.empT > 0 ? 1.5 : 1;
  f.short = 0; countTowers(f);
  const orcOf = li => !f.src.outpost ? Math.min(WAVE_MELEE + WAVE_RANGED, 1 + 2 * f.own[li]) : WAVE_MELEE + WAVE_RANGED; f.wn++;   // vom Dorf aus (auch selbst erklärter Krieg): je Weg 1 Ork ohne Turm, 3 mit einem, volle Welle ab 2 Türmen
  const siege = !(c.barr && c.barr.hp > 0 && foeStructs.includes(c.barr));
  if (siege && !f.siege) { f.siege = true; showBanner('Ork-Kaserne gefallen!', 'Ab jetzt läuft auf jedem Weg ein Belagerer mit', 4); }
  f.lanes.forEach((lane, li) => {
    const orcN = orcOf(li);
    if (siege && laneSends(f, li)) mins.push({ kind: 'siege', side: 0, minion: true, emp: ke > 1, ranged: false, front: f, lane: li, wi: 1, x: lane[0][0], y: lane[0][1] + 10, tx: null, ty: null, speed: 30,
      hp: Math.round(SIEGE.hp * (k0 * ke)), maxHp: Math.round(SIEGE.hp * (k0 * ke)), st: { ...SIEGE, dmg: SIEGE.dmg * (k0 * ke), speed: 30, shot: 15 }, cool: 0, swing: 0, face: 1, anim: 0, rd: 0, onDeath() { this.gone = true; } });
    if (f.wn % 3 === 0) {                                             // LR2: jede 3. Welle bringt je Seite einen Katapult-Vasallen (stark gegen Gebäude)
      if (laneSends(f, li)) mins.push({ kind: 'cmin', side: 0, minion: true, emp: ke > 1, ranged: true, cannon: true, bld: 2, front: f, lane: li, wi: 1, x: lane[0][0], y: lane[0][1] - 12, tx: null, ty: null, speed: 32,
        hp: Math.round(300 * (k0 * ke)), maxHp: Math.round(300 * (k0 * ke)), st: { hp: 300, dmg: 22 * (k0 * ke), range: 80, cd: 1.8, speed: 32, shot: 15 }, cool: 0.6, swing: 0, face: 1, anim: 0, rd: 0, onDeath() { this.gone = true; } });
      if (cityAlive(c) && orcN >= 3) { const e = makeEnemy('vcannon', lane[lane.length - 1][0], lane[lane.length - 1][1] + 12);
        e.st = { ...e.st, hp: Math.round(e.st.hp * kc), dmg: e.st.dmg * kc }; e.hp = e.maxHp = e.st.hp;
        e.minion = true; e.ranged = true; e.cannon = true; e.bld = 2; e.side = 1; e.front = f; e.lane = li; e.wi = lane.length - 2; e.raid = true; e.respawn = Infinity; e.ai = minionAI; e.cool = 0.6; enemies.push(e); }
    }
    for (let j = 0; j < WAVE_MELEE + WAVE_RANGED; j++) {
      const ranged = j >= WAVE_MELEE, off = (j % 3 - 1) * 6;
      // eigene Seite: kostet Nahrung; reicht sie nicht, bleibt die Welle kleiner
      if (laneSends(f, li)) {
        const S = ranged ? { hp: 80, dmg: 10, range: 60, cd: 1.5 } : { hp: 130, dmg: 9, range: 14, cd: 1.2 };
        mins.push({ kind: ranged ? 'archer' : 'soldier', side: 0, minion: true, emp: ke > 1, ranged, front: f, lane: li, wi: 1, x: lane[0][0] + off, y: lane[0][1] + (j - 2) * 4,
          tx: null, ty: null, speed: 34, hp: Math.round(S.hp * (k0 * ke)), maxHp: Math.round(S.hp * (k0 * ke)), st: { ...S, dmg: S.dmg * (k0 * ke), speed: 34, shot: 15 }, cool: j * 0.1, swing: 0, face: 1, anim: 0, rd: 0,
          onDeath() { this.gone = true; } });
      }
      // Ork-Seite (von der Halle aus, Weg rückwärts)
      if (!cityAlive(c) || j >= WAVE_MELEE && j - WAVE_MELEE >= orcN - Math.min(orcN, WAVE_MELEE) || j < WAVE_MELEE && j >= orcN) continue;
      const e = makeEnemy(ranged ? 'vspear' : 'vgrunt', lane[lane.length - 1][0] + off, lane[lane.length - 1][1] - (j - 2) * 4);
      e.st = { ...e.st, hp: Math.round(e.st.hp * kc), dmg: e.st.dmg * kc }; e.hp = e.maxHp = e.st.hp;
      e.minion = true; e.ranged = ranged; e.side = 1; e.front = f; e.lane = li; e.wi = lane.length - 2; e.raid = true; e.respawn = Infinity; e.ai = minionAI; e.cool = j * 0.1;
      enemies.push(e);
    }
  });
}
function minionAI(u, dt) {                                            // beide Seiten: Weg folgen, unterwegs kämpfen
  if (!u.side) { u.cool -= dt; u.swing -= dt; }                       // Ork-Seite: zählt schon guard() herunter
  const f = u.front;
  if (!f || !fronts.includes(f)) return;
  const R = MIN_AGGRO + u.st.range, lane = f.lanes[u.lane];
  const foe = u.side ? [...foeTargets(u, R), ...structures.filter(b => b.hp > 0 && dist(b, u) - b.r <= R)]   // Orks greifen am Ende auch Gebäude an
    : [...enemies.filter(e => e.minion || e.ohero), ...foeStructs.filter(b => b.city === f.city)].filter(t => t.hp > 0 && dist(t, u) - (t.r || 0) <= R);   // nur Gegner dieses Kriegs, keine Wildtiere
  let t = u.target && u.target.hp > 0 && dist(u.target, u) - (u.target.r || 0) <= u.st.range ? u.target : null;   // Ziel in Reichweite behalten,
  if (!t && foe.length) t = foe.sort((a, b) => dist(a, u) - dist(b, u))[0];                                          // sonst immer das nächste
  u.target = t;
  if (t) {
    if (dist(t, u) - (t.r || 0) > u.st.range) return goTo(u, t.x, t.r ? t.y + (t.y > u.y ? -t.r - 4 : t.r + 4) : t.y);
    u.tx = u.ty = null; u.face = t.x < u.x ? -1 : 1; u.rd = Math.atan2(t.y - u.y, t.x - u.x);
    if (u.cool <= 0) {
      u.cool = u.st.cd; u.swing = 0.15;
      const d = Math.round(u.st.dmg * (0.9 + 0.2 * Math.random()) * (t.building && u.bld ? u.bld : 1));
      if (u.ranged) shots.push({ x: u.x, y: u.y, h: 9, t, dmg: d, src: u, c: u.side ? 4 : 15 }); else hit(t, d, u);
    }
    return;
  }
  const step = u.side ? -1 : 1, p = lane && lane[u.wi];               // Weg weiterlaufen
  if (!p) { u.tx = u.ty = null; return; }
  if ((u.chk = (u.chk || 0) + dt) > 1.5) {                            // hängt fest (Ecke): zurück auf den letzten Wegpunkt
    const q = lane[Math.max(0, Math.min(lane.length - 1, u.wi - step))];
    if (Math.hypot(u.x - (u.cx || 0), u.y - (u.cy || 0)) < 2) { u.x = q[0]; u.y = q[1]; u.pathKey = null; }
    u.chk = 0; u.cx = u.x; u.cy = u.y;
  }
  if (Math.hypot(p[0] - u.x, p[1] - u.y) < 10) { u.wi = Math.max(0, Math.min(lane.length - 1, u.wi + step)); return; }
  goTo(u, p[0], p[1]);
}
function endFront(f, win) {                                           // win: true Sieg, false Niederlage, null Frieden
  const c = f.city, secs = Math.round(f.t), dg = Math.round(gold - f.gold0);
  let item = null;
  if (win) {
    const bonus = 200 + 100 * c.zone; gold += bonus;
    item = ['sword', 'armor', 'boots', 'ring'][Math.random() * 4 | 0];
    if (stash.length < STASH) stash.push(item); else if (!give(sel, item)) item = null;
    saveGear(); ruinCity(c); makePost(c); if (c.fort) { A.won = true; saveArmy(); }
  }
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].front === f) enemies.splice(i, 1);
  for (let i = mins.length - 1; i >= 0; i--) if (mins[i].front === f) mins.splice(i, 1);
  fronts.splice(fronts.indexOf(f), 1);
  if (!win && cityAlive(c) && c.lvl < CITY_MAX) cityLevel(c, 1);        // ST1: abgewehrt = die Stadt wird stärker
  if (f.perm) DP.t = win ? 120 : 300;                                 // nächste Stadt meldet sich nach 2 min, Frieden hält 5 min
  if (!fronts.length) fshots.length = 0;
  const txt = 'Dauer ' + (secs / 60 | 0) + ':' + String(secs % 60).padStart(2, '0') + ' · Kills ' + f.kills + ' · Gold +' + (win ? dg + 200 + 100 * c.zone : Math.max(0, dg)) + (win ? ' · Außenposten' : '');
  showBanner(win ? c.name + ' eingenommen!' : win === null ? 'Frieden mit ' + c.name : 'Niederlage gegen ' + c.name, txt + (item ? ' · ' + ITEMS[item].name + ' in der Truhe' : ''), win === null ? 3 : 7);
  sfx(win ? 'win' : win === null ? 'swing' : 'lose');
  saveCities();
}

let postT = POST_EVERY;
// ---------- LM4 Rückruf ----------
let recall = null;                                                    // {t, hp}
const recallPos = () => [W - 206, H - 64];
const RECALL_R = 22;
function startRecall() {
  if (recall || sel.hp <= 0) return;
  recall = { t: RECALL_T, hp: sel.hp, x: sel.x, y: sel.y };
  sel.tx = sel.ty = null; sel.target = null;
}
function recallDest() { return nearCamp(sel); }
window.addEventListener('keydown', e => { if (e.key.toUpperCase() === 'B' && !e.repeat) startRecall(); });
HOOKS.down.push((sx, sy) => {
  if (!heroView() || Math.hypot(sx - recallPos()[0], sy - recallPos()[1]) > RECALL_R + 4) return false;
  startRecall(); return true;
});

// ---------- Ablauf ----------
const _hitB = hit;
hit = function (t, dmg, src, crit) {
  if (t.city && src && heroes.includes(src) && !frontOf(t.city) && cityAlive(t.city)) startFront(t.city);   // NT5: Held greift die Stadt an = Krieg
  if (t.city && (t === t.city.hall && !hallOpen(t.city) || t.type === 'otower' && !t.outer && t.city.towers.some(w => w.outer && w.lane === t.lane && twAlive(w)))) {   // NT7: Halle offen, wenn auf einem Weg beide Türme gefallen sind; innerer Turm erst nach dem äußeren
    const now = performance.now(); if (now - (t.invT || 0) > 1500) { t.invT = now; floats.push({ x: t.x, y: t.y, h: 40, t: 1, txt: t.type === 'otower' ? 'erst den äußeren Turm' : 'erst beide Türme eines Wegs', c: 15 }); }
    return;
  }
  const before = t.hp;
  _hitB(t, dmg, src, crit);
  if (src && heroes.includes(src)) src.revealT = performance.now();     // LR2: wer zuschlägt, ist im Busch kurz sichtbar
  if (src && heroes.includes(src) && t.ohero) src.aggroT = performance.now();   // Turm nimmt Helden ins Visier, die Gegner-Helden angreifen
  if (before > 0 && t.hp <= 0 && src && heroes.includes(src) && (t.minion || t.ohero)) {
    const f = t.front || (t.city && frontOf(t.city)); if (f) f.kills++;
    if (t.minion) { if (f) f.cs = (f.cs || 0) + 1; const n = LASTHIT_GOLD[t.cannon ? 'cannon' : t.ranged ? 'ranged' : 'melee']; gold += n; floats.push({ x: t.x, y: t.y, h: 16, t: 0.9, txt: '+' + n, c: 14 }); }
  }
  if (before > 0 && t.hp <= 0 && heroes.includes(t) && src) { const f = src.front || (src.city && frontOf(src.city)); if (f) { f.deaths = (f.deaths || 0) + 1;
    t.dead = Math.min(30, 5 + 2 * (t.lvl - 1)); showBanner((t.name || 'Dein Held') + ' ist gefallen', 'Zurück in ' + Math.round(t.dead) + ' s', 3); } }   // AN1: Wiederbelebung dauert im Krieg mit der Stufe länger (wie in LoL)
  if (before > 0 && t.hp <= 0 && t.type === 'otower' && t.city && frontOf(t.city)) { showBanner('Turm zerstört!', ['Oberer', 'Mittlerer', 'Unterer'][t.lane] + ' Weg · ' + (t.outer ? 'jetzt der innere Turm' : 'der Weg zur Halle ist frei'), 3); sfx('win'); }
  if (before > 0 && t.hp <= 0 && t.type === 'tower' && t.laneTw && fronts.length) { showBanner('Dein Turm ist gefallen', '', 3); sfx('lose'); }
  if (t.ohero && before > 0 && t.hp <= 0) { const f0 = frontOf(t.city); if (f0 && src && (heroes.includes(src) || src.owner)) f0.hk = (f0.hk || 0) + 1;
    { const now = performance.now(), AN = hit.an || (hit.an = { t: 0, n: 0 }); AN.n = now - AN.t < 10000 ? AN.n + 1 : 1; AN.t = now;   // AN1: Ansagen wie in LoL
      const all = t.city.heroes.every(e => !e || e.hp <= 0), first = f0 && !f0.fb; if (f0) f0.fb = true;
      showBanner(AN.n >= 3 ? 'Dreifachkill!' : AN.n === 2 ? 'Doppelkill!' : first ? 'Erstes Blut!' : t.name + ' besiegt!', all ? 'Alle Häuptlinge sind gefallen' : AN.n >= 2 || first ? t.name + ' besiegt' : '', 3); if (AN.n >= 2 || first || all) sfx('win'); } const c = t.city, i = c.heroes.indexOf(t); if (i >= 0) c.heroT[i] = 10 + 2 * heroLvl(); }
  if (recall && t === sel && t.hp < before) { recall = null; say(sel, 'Rückruf unterbrochen'); }
};
const _onKillB = onKill;
onKill = function (e, src) {
  if (e.minion) { for (const h of heroes) if (h.hp > 0 && dist(h, e) < XP_R) gainXp(h, e.st.xp); return; }   // keine Beute, keine Quests
  if (e.kind === 'steingolem' && fronts.length) { for (const f of fronts) f.empT = EMP_T; for (const u of mins) if (!u.emp) { u.emp = true; u.maxHp = Math.round(u.maxHp * 1.5); u.hp = Math.round(u.hp * 1.5); u.st = { ...u.st, dmg: u.st.dmg * 1.5 }; }
    showBanner('Kriegssegen!', 'Deine Vasallen sind 3 min lang 50 % stärker', 5); sfx('win'); }   // KS1: der Steingolem ist unser „Baron“
  _onKillB(e, src);
};
HOOKS.update.push(dt => {
  // Städte neu aufbauen, gefallene Gegner-Helden zurückholen
  if ((postT -= dt) <= 0) { postT = POST_EVERY; for (const c of cities) if (c.own) gold += POST_GOLD * postGold(c); }
  for (const c of cities) if (!c.own && cityAlive(c) && (c.growT = (c.growT || CITY_GROW) - dt) <= 0) { c.growT = CITY_GROW; if (c.lvl < CITY_MAX) cityLevel(c, 1); }
  for (const c of cities) {
    if (c.own) continue;
    if (c.dead > 0) { if ((c.dead -= dt) <= 0) { buildCity(c); saveCities(); } continue; }
    if (!c.hall) continue;
    if (!cityAlive(c) && !frontOf(c)) { ruinCity(c); saveCities(); continue; }
    c.heroes.forEach((e, i) => { if (e && e.hp <= 0) { const j = enemies.indexOf(e); if (j >= 0) enemies.splice(j, 1); c.heroes[i] = null; c.heroT[i] = c.heroT[i] || 10 + 2 * heroLvl(); } });
    for (let i = 0; i < OH_N; i++) if (!c.heroes[i] && c.heroT[i] > 0 && (c.heroT[i] -= dt) <= 0) { c.heroT[i] = 0; spawnOHero(c, i); }
  }
  // Türme: Vasallen zuerst; Helden, wenn sie Gegner-Helden angreifen oder nichts anderes da ist
  const now = performance.now();
  for (const b of foeStructs) if (b.type === 'otower' && b.hp > 0 && (b.cool = (b.cool || 0) - dt) <= 0) {
    const inR = t => t.hp > 0 && !t.hidden && dist(t, b) - (t.r || 0) <= OTOWER.range;
    const t = heroes.find(h => inR(h) && now - (h.aggroT || 0) < 2000) || mins.filter(inR).sort((a, c) => dist(a, b) - dist(c, b))[0]
      || allies.filter(inR)[0] || heroes.find(inR);
    if (t) {                                                          // NT4 wie Kugel-Test: auf denselben Helden je Schuss +30 % Schaden
      b.cool = OTOWER.cd; b.ramp = heroes.includes(t) && b.last === t ? (b.ramp || 0) + 1 : 0; b.last = t;
      shots.push({ x: b.x, y: b.y, h: 34, t, dmg: Math.round((OTOWER.dmg + 2 * heroLvl()) * (1 + 0.3 * b.ramp)), src: b, c: 6 });
    }
  }
  for (const u of [...heroes, ...mins]) if (u.slowT > 0) u.slowT -= dt;
  // Gegner-Geschosse
  for (let i = fshots.length - 1; i >= 0; i--) {
    const a = fshots[i], st = 200 * dt; a.x += Math.cos(a.a) * st; a.y += Math.sin(a.a) * st; a.left -= st;
    a.t.x = a.x + Math.cos(a.a) * 99; a.t.y = a.y + Math.sin(a.a) * 99;
    const t = [...heroes, ...mins, ...allies].find(u => u.hp > 0 && Math.hypot(u.x - a.x, u.y - a.y) < LINE_R);
    if (t) { dtype = 'm'; hit(t, a.dmg, a.src); dtype = null; if (a.slow && t.hp > 0) { t.slowK = 0.55; t.slowT = ccT(t, 2); floats.push({ x: t.x, y: t.y, h: 30, t: 0.8, txt: 'verlangsamt', c: 13 }); } fshots.splice(i, 1); } else if (a.left <= 0) fshots.splice(i, 1);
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
  // LR2: Büsche verstecken Helden (nicht, wenn ein Gegner mit drin steht oder der Held gerade zugeschlagen hat)
  { const now = performance.now(), B = fronts.flatMap(f => f.bush || []);
    for (const h of heroes) { const b = h.hp > 0 && B.find(b => dist(h, b) < BUSH_R);
      h.hidden = !!b && now - (h.revealT || 0) > 2000 && !enemies.some(e => e.hp > 0 && dist(e, b) < BUSH_R + 6); h.inBush = !!b; }
    for (const e of enemies) if (e.target && e.target.hidden && heroes.includes(e.target)) e.target = null; }
  // DP1: dauerhafte Partie gegen die nächste Ork-Stadt
  if (!fronts.some(f => f.perm) && fronts.length < FRONT_MAX && (DP.t -= dt) <= 0) {
    const home = structures.find(b => b.type === 'hall' && b.built >= 1 && b.hp > 0);
    const c = home && cities.filter(c => cityAlive(c) && !frontOf(c)).sort((a, b) => dist(a.hall, home) - dist(b.hall, home))[0];
    if (c) startFront(c, true); else DP.t = 30;
  }
  // DP1: Wer nichts zu tun hat, verteidigt – ohne Turm das Dorf, mit einem Turm den Turm
  if ((DP.dT = (DP.dT || 0) - dt) <= 0) {
    DP.dT = 0.5;
    for (const f of fronts) {
      countTowers(f);
      if (f.src.outpost) continue;
      for (let i = 0; i < 3; i++) if (f.own[i] < 2) {
        const P = f.own[i] === 1 ? f.tw[i][0] : f.src;
        const orcs = enemies.filter(e => e.minion && e.front === f && e.lane === i && e.hp > 0 && dist(e, P) < DEF_R);
        if (!orcs.length) continue;
        const free = allies.filter(u => u.hp > (isArmy(u) ? 0 : u.maxHp * 0.4) && !u.job && !u.amove && !(u.target && u.target.hp > 0) && (u.tx === null || u.defT > 0) && dist(u, P) < 420).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, DEF_N);
        for (const u of free) { u.target = orcs.sort((a, b) => dist(a, u) - dist(b, u))[0]; u.defT = 2; }
      }
    }
  }
  for (const u of allies) if (u.defT > 0) { u.defT -= dt; if (!isArmy(u) && u.hp > 0 && !u.job) { if (u.hp < u.maxHp * 0.4) { u.target = null; u.defT = 0; const hb = structures.find(b => b.type === 'hall'); if (hb) goTo(u, hb.x, hb.y + hb.r + 6); continue; } if (u.target && u.target.hp <= 0) u.target = null; allyFight(u, dt); } }   // Arbeiter kämpfen nur als Verteidiger
  // Kriege (NT4)
  for (const f of [...fronts]) {
    f.t += dt; if (f.empT > 0) f.empT -= dt;
    if ((f.waveT -= dt) <= 0) { f.waveT = WAVE_EVERY; spawnWave(f); }
    if (!cityAlive(f.city)) { endFront(f, true); continue; }
    { const c = f.city, up = c.barr && c.barr.hp > 0 && foeStructs.includes(c.barr);   // LR2: Ork-Kaserne steht nach 5 min wieder (wie der Inhibitor)
      if (up) c.barrT = 0;
      else if ((c.barrT = (c.barrT || 0) + dt) >= BARR_BACK && c.spot) { c.barrT = 0; const o = { tx: c.spot[0] - 3, ty: c.spot[1] + 1, w: 2, h: 2 };
        if (!mins.some(u => Math.abs(u.x - (o.tx + 1) * T) < 26 && Math.abs(u.y - (o.ty + 1) * T) < 26)) { c.barr = makeFoe('obarr', o.tx, o.ty); c.barr.city = c; f.siege = false; showBanner('Ork-Kaserne steht wieder', 'Die Belagerer bleiben aus', 3); } } }
    if (!f.src.outpost && (f.src.hp <= 0 || !structures.includes(f.src))) {               // Kaserne zerstört: nächstes Gebäude übernimmt, sonst verloren
      const n = frontSrc(f.city); if (n) { f.src = n; f.lanes = makeLanes(f.city, n); f.mid = f.lanes.map(laneMid); paveLanes(f); } else endFront(f, false);
    }
  }
  for (const b of new Set(fronts.map(f => f.src))) if ((b.wcool = (b.wcool || 0) - dt) <= 0) {   // Ausgangsgebäude wehrt sich im Krieg (wie ein eigener Turm)
    const t = enemies.filter(e => e.hp > 0 && (e.front || e.ohero) && dist(e, b) - b.r <= SRC_DEF.range).sort((a, c) => dist(a, b) - dist(c, b))[0];
    if (t) { b.wcool = SRC_DEF.cd; shots.push({ x: b.x, y: b.y, h: 26, t, dmg: SRC_DEF.dmg + 3 * heroLvl(), src: b, c: 14 }); }
  }
  for (const u of mins) if (u.hp > 0) { minionAI(u, dt); moveUnit(u, dt); }
  for (let i = mins.length - 1; i >= 0; i--) if (mins[i].hp <= 0) mins.splice(i, 1);
});

// ---------- Aussehen ----------
HOOKS.mesh.push(m => {
  for (const b of foeStructs) if (b.type === 'otower') {
    const x0 = b.tx * T, z0 = b.ty * T, cx = x0 + 16, cz = z0 + 16, c = k => (b.flash > 0 ? 15 : k);
    if (b.type === 'otower') {
      const CT = typeof CODETEX !== 'undefined' && CODETEX && !(b.flash > 0), tx = n => { m.L = CT ? n : null; };   // CT2: Code-Texturen im Ork-Stil (13 Palisade, 11 Bohlen)
      tx(13); m.box(cx - 7, 0, cz - 7, cx + 7, 30, cz + 7, c(3)); tx(11); m.box(cx - 9, 30, cz - 9, cx + 9, 34, cz + 9, c(1));
      tx(13); for (const [dx, dz] of [[-9, -9], [5, -9], [-9, 5], [5, 5]]) { m.box(cx + dx, 34, cz + dz, cx + dx + 4, 38, cz + dz + 4, c(1));   // Zinnen
        if (CT) { m.L = 0; m.cone(cx + dx + 2, cz + dz + 2, 1.6, 38, 46, 4, 0, 15); m.L = 13; } }                                   // Knochen-Stacheln
      m.L = null; m.box(cx - 1, 38, cz - 1, cx + 1, 50, cz + 1, c(4)); tx(7); m.box(cx + 1, 44, cz - 0.5, cx + 9, 49, cz + 0.5, c(6)); m.L = null;   // Fahne
    }
  }
  for (const f of fronts) for (const b of f.bush || []) if (inView(b.x, b.y)) {   // LR2: Busch = Büschel aus hohem Gras
    for (let i = 0; i < 16; i++) { const a = i * 2.4 + b.s, r = (i ? 5 + (i * 7 % 17) : 0), x = b.x + Math.cos(a) * r, z = b.y + Math.sin(a) * r * 0.9, hh = 8 + (i * 5 % 8);
      m.L = 5; m.cone(x, z, 3.6, 0, hh, 5, a, i % 3 ? 5 : 11); }
    m.L = null;
  }
  for (const c of cities) if (c.own && c.post) {                      // NT5: eingenommene Stadt = Steinhaus mit eigener Fahne
    const b = c.post, x0 = b.tx * T, z0 = b.ty * T, x1 = x0 + 32, z1 = z0 + 32, cx = x0 + 16, cz = z0 + 16, CT = typeof CODETEX !== 'undefined' && CODETEX, tx = n => { m.L = CT ? n : null; };
    tx(10); m.box(x0 + 2, 0, z0 + 2, x1 - 2, 14, z1 - 2, 10);
    tx(12); m.cone(cx, cz, 22, 14, 30, 4, Math.PI / 4, 9);
    tx(11); m.box(cx - 4, 0, z1 - 2.5, cx + 4, 9, z1 - 1.5, 4);
    m.L = null; m.box(x0 + 3, 14, z0 + 3, x0 + 4, 40, z0 + 4, 4); m.box(x0 + 4, 33, z0 + 3, x0 + 12, 39, z0 + 3.6, (heroes[0].tc || [8])[0]);
  }
  for (const u of mins) if (u.hp > 0 && inView(u.x, u.y)) figOrMesh(m, u, heroes[0].tc || [9, 1]);
  for (const a of fshots) arrowMesh(m, a);
});
HOOKS.ui.push(() => {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const c of cities) if (c.hall && inView(c.hall.x, c.hall.y, 40)) {      // Stadtname über der Halle
    const [sx, sy] = toScreen(c.hall.x, c.hall.y, 48); g.font = 'bold 12px monospace';
    if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText(c.name + ' (Stufe ' + c.lvl + ')', sx + 1, sy + 1); g.fillStyle = PAL[6]; g.fillText(c.name + ' (Stufe ' + c.lvl + ')', sx, sy); }
  }
  for (const c of cities) if (c.own && c.post && inView(c.post.x, c.post.y, 40)) { const [sx, sy] = toScreen(c.post.x, c.post.y, 48); g.font = 'bold 12px monospace';
    if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText(c.name + ' (eingenommen)', sx + 1, sy + 1); g.fillStyle = PAL[13]; g.fillText(c.name + ' (eingenommen)', sx, sy); } }
  if (shopPost() && !panelOn()) { const [x, y, w, h] = shopBtn(); g.font = 'bold 13px monospace'; g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = PAL[9]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[15]; g.fillText('Laden', x + w / 2, y + h / 2 + 1); }
  for (const f of fronts) f.lanes.forEach((l, li) => {                 // DP1: Wege sichtbar
    g.fillStyle = PAL[f.src.outpost || (f.own && f.own[li] >= 2) ? 11 : f.own && f.own[li] === 1 ? 9 : 6];
    for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), n = Math.max(1, Math.round(d / 64));
      for (let k = 0; k < n; k++) { const x = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k / n, y = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k / n;
        if (inView(x, y)) { const [sx, sy] = toScreen(x, y, 0), c = g.fillStyle; g.fillStyle = PAL[0]; g.fillRect(sx - 4, sy - 4, 8, 8); g.fillStyle = c; g.fillRect(sx - 3, sy - 3, 6, 6); } } }
  });
  for (const h of heroes) if (h.hidden && inView(h.x, h.y)) { const [sx, sy] = toScreen(h.x, h.y, 30); g.font = '10px monospace'; g.fillStyle = PAL[11]; g.fillText('versteckt', sx, sy); }
  const wc = warCity();
  if (wc) { const [x, y, w, h] = warBtn(); g.font = 'bold 13px monospace'; g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = PAL[6]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[15]; g.fillText('⚔ Krieg gegen ' + wc.name, x + w / 2, y + h / 2 + 1); }
  for (const u of mins) if (u.hp > 0 && u.hp < u.maxHp && inView(u.x, u.y)) hpBar(u.x, u.y, 22 * USC, u.hp / u.maxHp, 12);
  if (!(typeof alarm !== 'undefined' && alarm.t > 0)) fronts.forEach((f, i) => {   // je Krieg eine Zeile oben
    const tm = Math.floor(f.t), slim = W < 560, txt = slim ? '⚔ ' + f.city.name + (f.siege ? ' ★' : '') + (f.empT > 0 ? ' ✦' : '') + ' ' + (tm / 60 | 0) + ':' + String(tm % 60).padStart(2, '0') + ' · Türme ' + f.city.towers.filter(twAlive).length + '/' + f.city.towers.length + ' · ' + (f.hk || 0) + '/' + (f.deaths || 0) + '/' + (f.cs || 0)
      : '⚔ ' + f.city.name + (f.siege ? ' ★' : '') + (f.empT > 0 ? ' ✦' : '') + ' ' + (tm / 60 | 0) + ':' + String(tm % 60).padStart(2, '0') + ' · Welle ' + Math.ceil(f.waveT) + ' s · Türme ' + f.city.towers.filter(twAlive).length + '/' + f.city.towers.length
      + (f.src.outpost ? '' : ' · eigene ' + (f.own || [0, 0, 0]).join('/')) + ' · K/T/V ' + (f.hk || 0) + '/' + (f.deaths || 0) + '/' + (f.cs || 0);   // LR2: Punktestand wie in LoL (Kills, Tode, Vasallen)
    fitFont(txt, W - 150, 12); const w = g.measureText(txt).width + 14, y = 38 + i * 22;
    g.fillStyle = PAL[0]; g.fillRect(W / 2 - w / 2, y, w, 20); g.fillStyle = PAL[15]; g.fillText(txt, W / 2, y + 11);
  });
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
// LD1: Laden im Außenposten (wie im Kugel-Test: Schaden, Leben, Tempo gegen Gold)
const LADEN = { dmg: ['Schaden', 4, '+4 Schaden'], hp: ['Leben', 40, '+40 Leben'], speed: ['Tempo', 3, '+3 Tempo'] }, LADEN_MAX = 10, SHOPSAVE = 'fantasy-shop-1';
const shopCost = n => 100 + 50 * n;
for (const h of heroes) h.shop = { dmg: 0, hp: 0, speed: 0 };
try { const d = JSON.parse(localStorage.getItem(SHOPSAVE)); if (d && d.v === 1) heroes.forEach((h, i) => { if (d.h[i]) Object.assign(h.shop, d.h[i]); }); } catch (e) {}
const _heroStatsS = heroStats;
heroStats = function (h) {
  _heroStatsS(h);
  const s = h.shop; if (!s) return;
  const f = h.maxHp ? h.hp / h.maxHp : 1;
  h.dmg += LADEN.dmg[1] * s.dmg; h.maxHp += LADEN.hp[1] * s.hp; if (h.hp > 0) h.hp = Math.round(h.maxHp * f);
  h.baseSpeed += LADEN.speed[1] * s.speed; if (!h.dash) h.speed = h.baseSpeed;
};
for (const h of heroes) heroStats(h);
function shopBuy(h, k) {
  const n = h.shop[k], c = shopCost(n);
  if (n >= LADEN_MAX || gold < c) return sfx('lose');
  gold -= c; h.shop[k]++; heroStats(h); sfx('win'); floats.push({ x: h.x, y: h.y, h: 40, t: 1.2, txt: LADEN[k][2], c: 14 });
  try { localStorage.setItem(SHOPSAVE, JSON.stringify({ v: 1, h: heroes.map(h => h.shop) })); } catch (e) {}
}
const LADEN_NEAR = 110;
const shopPost = () => heroView() && sel && sel.hp > 0 ? cities.find(c => c.own && c.post && dist(sel, c.post) < LADEN_NEAR) || null : null;
const shopBtn = () => [W / 2 - 60, 62 + fronts.length * 22, 120, 30];
HOOKS.down.unshift((sx, sy) => { if (panelOn() || !shopPost() || !inBox(sx, sy, shopBtn())) return false; pick = { shop: sel }; buildMenu = false; return true; });
HOOKS.update.push(() => { if (pick && pick.shop && !shopPost()) pick = null; });   // weggelaufen: Laden zu
// NT5: in der Held-Ansicht erscheint nahe einer Stadt der Knopf „Krieg gegen …“
const WAR_NEAR = 340;
const warCity = () => heroView() && !panelOn() && fronts.length < FRONT_MAX && sel && sel.hp > 0 ? cities.find(c => cityAlive(c) && !frontOf(c) && dist(sel, c.hall) < WAR_NEAR) || null : null;
const warBtn = () => [W / 2 - 110, 62 + fronts.length * 22, 220, 30];
HOOKS.down.unshift((sx, sy) => { const c = warCity(); if (!c || !inBox(sx, sy, warBtn())) return false; startFront(c); return true; });
const cityAt = (wx, wy) => cities.find(c => c.hall && Math.hypot(wx - c.hall.x, wy - c.hall.y) < 30);
HOOKS.cmd.unshift((wx, wy) => {
  if (heroView() || (pick && pick.units)) return false;
  const c = cityAt(wx, wy);
  if (!c) return false;
  pick = { city: c }; buildMenu = false; return true;
});
HOOKS.left.unshift((wx, wy) => { if (heroView() || (pick && pick.units)) return false; const c = cityAt(wx, wy); if (!c) return false; pick = { city: c }; return true; });
const _panelB = panelSpec;
panelSpec = function () {
  if (pick && pick.shop) { const h = pick.shop, sp = shopPost(), pc = sp && (sp.city || (sp.post ? sp : null));
    return { title: 'Laden · Gold ' + Math.floor(gold), text: 'Für ' + (h.name || 'den gewählten Helden') + ' · bleibt dauerhaft',
      btns: [...Object.keys(LADEN).map(k => ({ label: LADEN[k][2], sub: h.shop[k] >= LADEN_MAX ? 'voll' : shopCost(h.shop[k]) + ' Gold · ' + h.shop[k] + '/' + LADEN_MAX, ok: h.shop[k] < LADEN_MAX && gold >= shopCost(h.shop[k]), fn: () => shopBuy(h, k) })),
        ...(pc && pc.own ? [{ label: '▲ ' + pc.name + ' ausbauen', sub: pc.lvl >= CITY_MAX ? 'Stufe ' + CITY_MAX + ' (voll)' : 'Stufe ' + pc.lvl + ' → ' + (pc.lvl + 1) + ' · ' + cityUp(pc) + ' Gold', ok: pc.lvl < CITY_MAX && gold >= cityUp(pc),
          fn: () => { gold -= cityUp(pc); cityLevel(pc, 1); sfx('win'); floats.push({ x: pc.post.x, y: pc.post.y, h: 40, t: 1.6, txt: pc.name + ' Stufe ' + pc.lvl, c: 13 }); saveCities(); } }] : []),
        { label: 'Gegenstände', sub: 'Waffen, Rüstung …', ok: true, fn: () => { pick = null; shopTab = 1; shopOpen = true; } },
        { label: '✕', ok: true, fn: () => { pick = null; } }] }; }
  if (!pick || !pick.city) return _panelB();
  const c = pick.city, f = frontOf(c), alive = cityAlive(c), tw = c.towers.filter(t => t.hp > 0 && foeStructs.includes(t)).length;
  return { title: c.name + ' · Stufe ' + c.lvl,
    text: alive ? (f ? 'Krieg läuft · ' : '') + 'Türme ' + tw + '/' + c.towers.length + ' · 3 Häuptlinge · Halle ' + Math.ceil(c.hall.hp) + '/' + c.hall.maxHp : 'Zerstört – baut sich in ' + Math.ceil(c.dead / 60) + ' min neu auf',
    btns: [f ? { label: '☮ Frieden', sub: 'Krieg beenden', ok: true, fn: () => { endFront(f, null); pick = null; } }
             : { label: '⚔ Krieg erklären', sub: fronts.length >= FRONT_MAX ? 'höchstens ' + FRONT_MAX + ' Kriege' : 'Vasallen ab 2 Türmen je Weg', ok: alive && fronts.length < FRONT_MAX, fn: () => startFront(c) },
           { label: '✕', ok: true, fn: () => { pick = null; } }] };
};

// ---------- SP1: Stadtboden – gepflasterter Platz um Halle, Außenposten und Ork-Städte (nur Bodenbild) ----------
const PLAZA = { own: 8, post: 7, city: 10, fort: 12, tower: 2.2 };
function pavePlaza(cx, cy, R, kind) {                                 // Mitte in Kacheln; Rand leicht ausgefranst, nur auf Boden und unter Gebäuden
  const q = typeof mmImg !== 'undefined' ? mmImg.getContext('2d') : null; if (q) q.fillStyle = kind === 1 ? '#a39c8a' : '#4c4246';
  for (let ty = Math.max(0, Math.floor(cy - R - 1)); ty <= Math.min(MH - 1, Math.ceil(cy + R + 1)); ty++) for (let tx = Math.max(0, Math.floor(cx - R - 1)); tx <= Math.min(MW - 1, Math.ceil(cx + R + 1)); tx++) {
    const i = ty * MW + tx, t = map[i]; if (!(FLOOR.includes(t) || t === BUILD)) continue;
    const n = ((tx * 73856093 ^ ty * 19349663) >>> 0) % 100 / 100;
    if (Math.hypot(tx + 0.5 - cx, ty + 0.5 - cy) + n * 1.6 > R) continue;
    PAVE[i] = kind; if (q && t !== BUILD) q.fillRect(tx, ty, 1, 1);
  }
  if (typeof R3 !== 'undefined' && R3 && R3.syncMap) R3.syncMap();
}
let paveT = 0;
HOOKS.update.push(dt => {
  if ((paveT -= dt) > 0) return; paveT = 1.5;
  for (const b of structures) if (!b.paved && b.built >= 1) { b.paved = true;
    if (b.type === 'hall') pavePlaza(b.tx + b.w / 2, b.ty + b.h / 2, PLAZA.own, 1); else if (b.type === 'tower') pavePlaza(b.tx + b.w / 2, b.ty + b.h / 2, PLAZA.tower, 1); }
  for (const c of cities) { if (!c.spot) continue; const k = c.own ? 1 : 2; if (c.paveK === k) continue; if (k === 2 && !c.hall && !c.fort) continue; c.paveK = k;
    pavePlaza(c.spot[0] + 1, c.spot[1] + 1, c.own ? PLAZA.post : c.fort ? PLAZA.fort : PLAZA.city, k);
    for (const b of c.towers || []) if (b && b.tx != null) pavePlaza(b.tx + b.w / 2, b.ty + b.h / 2, PLAZA.tower, k); }
});
// ---------- HK1: Eigenleben der Helden – wer gerade nicht gespielt wird, kämpft im Krieg selbst auf einem Weg (und hilft bei Überfällen) ----------
const HAI = { on: true, near: 125, safe: 0.5, fit: 0.8, rest: 0.08, base: 0.16 };   // base: Heilung je s am eigenen Ende des Wegs
try { HAI.on = localStorage.getItem('fantasy-heroai') !== 'off'; } catch (e) {}
const aiLaneD = (l, u) => { let b = 1e9; for (const q of l) b = Math.min(b, Math.hypot(q[0] - u.x, q[1] - u.y)); return b; };
const aiGo = (h, x, y) => { if (h.tx == null || Math.hypot(h.tx - x, h.ty - y) > 12) { h.tx = x; h.ty = y; } };
const canHitB = (c, b) => b && b.hp > 0 && foeStructs.includes(b) && !(b === c.hall && !hallOpen(c)) && !(b.type === 'otower' && !b.outer && c.towers.some(w => w.outer && w.lane === b.lane && twAlive(w)));
function aiCast(h, t) {                                               // Fähigkeiten: nur was ohne Zielen sicher trifft
  const S = skillsOf(h);
  for (const k of KEYS) { const s = S[k]; if (!s || h.lvl < s.lvl || h.cds[k] > 0 || h.mana < s.mana) continue;
    if (s.type === 'strike' && t && t.enemy && dist(h, t) <= h.range + 6) { cast(k, h); return; }
    if (s.type === 'heal' && heroes.some(o => o.hp > 0 && o.hp < o.maxHp * 0.6 && dist(o, h) <= s.r)) { cast(k, h); return; }
    if ((s.type === 'spin' || s.type === 'nova') && enemies.filter(e => e.hp > 0 && dist(e, h) < 34).length >= 2) { cast(k, h); return; }
    if (s.type === 'summon' && t) { cast(k, h); return; } }
}
function heroAI(h, dt) {
  const A = h.ai || (h.ai = { t: 0, lane: 1, back: false });
  const f = fronts.length ? fronts.reduce((a, b) => dist(h, b.city.hall || h) < dist(h, a.city.hall || h) ? b : a) : null;
  if (!f) {                                                           // kein Krieg: nur bei einem Überfall zum Dorf laufen und kämpfen
    const hb = structures.find(b => b.type === 'hall' && b.hp > 0), r = hb ? enemies.filter(e => e.raider && e.go && e.hp > 0 && dist(e, hb) < 420) : []; A.busy = r.length > 0; if (!r.length || dist(h, hb) > 900) return;   // nur Angreifer am Dorf, nicht quer über die Karte
    const t = r.reduce((a, b) => dist(h, b) < dist(h, a) ? b : a); h.target = t; aiCast(h, t); return; }
  A.busy = true;
  if ((A.t -= dt) <= 0) { A.t = 8;                                    // Weg wählen: nicht den des gespielten Helden, sonst den mit den meisten Kämpfern
    const mine = sel && sel !== h && sel.hp > 0 ? [0, 1, 2].reduce((a, i) => aiLaneD(f.lanes[i], sel) < aiLaneD(f.lanes[a], sel) ? i : a, 0) : -1;
    const taken = heroes.filter(o => o !== h && o !== sel && o.ai && o.hp > 0).map(o => o.ai.lane);
    let best = -1, bs = -1e9; for (let i = 0; i < 3; i++) { const sc = mins.filter(u => u.front === f && u.lane === i && u.hp > 0).length * 2 + enemies.filter(e => e.front === f && e.lane === i && e.minion && e.hp > 0).length
      + (i === 1 ? 0.5 : 0) - (i === mine && aiLaneD(f.lanes[i], sel) < 160 ? 6 : 0) - (taken.includes(i) ? 4 : 0) + (i === A.lane ? 1 : 0); if (sc > bs) { bs = sc; best = i; } }
    A.lane = best; }
  const L = f.lanes[A.lane], c = f.city;
  if (h.hp < h.maxHp * HAI.safe) A.back = true; else if (A.back && h.hp > h.maxHp * HAI.fit) A.back = false;
  const bite = enemies.filter(e => e.hp > 0 && e.target === h && dist(e, h) < 60).sort((a, b) => dist(a, h) - dist(b, h))[0];   // wer ihn gerade beißt (auch Wildtiere am Weg)
  const big = enemies.filter(e => e.hp > 0 && !e.minion && !e.ohero && !e.raider && e.maxHp > h.maxHp * 1.2 && dist(e, h) < 95).sort((a, b) => dist(a, h) - dist(b, h))[0];   // starkes Wildtier (Golem, Troll): ausweichen, nicht kämpfen
  if (big && (big.target === h || dist(big, h) < 40)) { const q = laneAt(L, 0.3); h.target = null; aiGo(h, q[0], q[1]); return; }   // weglaufen den Weg entlang, das Tier kehrt um
  if (A.back) {                                                       // Rückzug: weg vom Kampf, in Ruhe verschnaufen, am eigenen Ende des Wegs heilt es schneller
    const war = enemies.some(e => e.hp > 0 && (e.minion || e.ohero) && dist(e, h) < 150), calm = !enemies.some(e => e.hp > 0 && (e.minion || e.ohero || e.raider || e.target === h) && dist(e, h) < 190), home = Math.hypot(h.x - L[0][0], h.y - L[0][1]) < 70;
    if (bite && !war && !bite.ohero && !bite.minion && h.hp > h.maxHp * 0.35) { h.target = bite; h.tx = h.ty = null; aiCast(h, bite); }       // nur ein Wildtier hängt dran: abwehren
    else if (calm && !home) { h.target = null; h.tx = h.ty = null; }
    else { h.target = null; aiGo(h, L[0][0], L[0][1]); }
    if (home || calm) { h.hp = Math.min(h.maxHp, h.hp + h.maxHp * (home ? HAI.base : HAI.rest) * dt); h.mana = Math.min(h.maxMana || h.mana, h.mana + (h.maxMana || 0) * 0.05 * dt); } return; }
  const tw = c.towers.find(b => twAlive(b) && dist(h, b) < OTOWER.range + 18);   // nie allein in einen Turm laufen
  if (tw && mins.filter(u => u.hp > 0 && dist(u, tw) < OTOWER.range).length < 2) { h.target = null; const a = Math.atan2(h.y - tw.y, h.x - tw.x); aiGo(h, tw.x + Math.cos(a) * (OTOWER.range + 40), tw.y + Math.sin(a) * (OTOWER.range + 40)); return; }
  const hot = c.towers.filter(b => twAlive(b) && mins.filter(u => u.hp > 0 && dist(u, b) < OTOWER.range).length < 2);   // Türme ohne eigene Vasallen davor: dort nicht hineinjagen
  const foes = enemies.filter(e => e.hp > 0 && (e.minion || e.ohero || e.raider) && dist(e, h) < HAI.near && !hot.some(b => dist(e, b) < OTOWER.range + 12));
  if (bite && !foes.includes(bite)) foes.unshift(bite);
  for (let i = foes.length - 1; i >= 0; i--) if (foes[i] === big) foes.splice(i, 1);
  if (h.hp < h.maxHp * 0.6 && foes.some(e => e.ohero && e.hp > e.maxHp * 0.4) && mins.filter(u => u.hp > 0 && dist(u, h) < 110).length < 3) A.back = true;   // angeschlagen vor einem Häuptling: lieber gehen
  let t = null;
  if (foes.length) { const dmg = (h.dmg || 10) * 1.6, pals = mins.filter(u => u.hp > 0 && dist(u, h) < 110).length;
    t = foes.filter(e => e.minion && e.hp <= dmg).sort((a, b) => dist(a, h) - dist(b, h))[0]                  // letzter Schlag zuerst
      || foes.filter(e => e.ohero && (pals >= 2 || e.hp < e.maxHp * 0.5)).sort((a, b) => a.hp - b.hp)[0]
      || foes.filter(e => !e.ohero).sort((a, b) => dist(a, h) - dist(b, h))[0] || foes[0];
    if (foes.length >= pals + 5 || pals < 1 && foes.length >= 3 && h.hp < h.maxHp * 0.85) { const a = Math.atan2(L[0][1] - h.y, L[0][0] - h.x); h.target = null; aiGo(h, h.x + Math.cos(a) * 70, h.y + Math.sin(a) * 70); aiCast(h, t); return; } }   // allein gegen eine Welle: zurückweichen bis die eigenen Vasallen da sind
  if (!t) { const bs = [...c.towers, c.barr, c.hall].filter(b => canHitB(c, b) && dist(h, b) < 150 && mins.filter(u => u.hp > 0 && dist(u, b) < 115).length >= 2);
    if (bs.length) t = bs.reduce((a, b) => dist(h, b) < dist(h, a) ? b : a); }
  if (t) { h.target = t; aiCast(h, t); return; }
  h.target = null; aiCast(h, null);
  const own = mins.filter(u => u.front === f && u.lane === A.lane && u.hp > 0);
  if (own.length) { const lead = own.reduce((a, b) => dist(b, c.hall || b) < dist(a, c.hall || a) ? b : a), a = Math.atan2(L[0][1] - lead.y, L[0][0] - lead.x); aiGo(h, lead.x + Math.cos(a) * 24, lead.y + Math.sin(a) * 24); return; }
  const orc = enemies.filter(e => e.front === f && e.lane === A.lane && e.minion && e.hp > 0);
  if (orc.length) { const o = orc.reduce((a, b) => dist(b, { x: L[0][0], y: L[0][1] }) < dist(a, { x: L[0][0], y: L[0][1] }) ? b : a); aiGo(h, o.x, o.y); return; }
  const q = laneAt(L, 0.22); aiGo(h, q[0], q[1]);
}
HOOKS.update.push(dt => { for (const h of heroes) { const on = HAI.on && h !== sel && h.hp > 0 && !(h.dead > 0); h.warpath = on && fronts.length > 0; if (on) heroAI(h, dt); else if (h.ai) h.ai.busy = false; } });
HOOKS.ui.push(() => {                                                 // kleines Zeichen über Helden, die gerade selbst kämpfen
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '10px monospace';
  for (const h of heroes) if (h !== sel && h.hp > 0 && h.ai && h.ai.busy && inView(h.x, h.y)) { const [sx, sy] = toScreen(h.x, h.y, 44), txt = h.ai.back ? '↩ zieht sich zurück' : '⚔ kämpft selbst';
    if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText(txt, sx + 1, sy + 1); g.fillStyle = PAL[h.ai.back ? 9 : 13]; g.fillText(txt, sx, sy); } }
});
if (typeof MENU_EXTRA !== 'undefined') MENU_EXTRA.push([HAI.on ? 'Helden-Eigenleben: an (ausschalten)' : 'Helden-Eigenleben: aus (einschalten)', () => { try { localStorage.setItem('fantasy-heroai', HAI.on ? 'off' : 'on'); } catch (e) {} location.reload(); }]);
// ---------- FS1: Feuerschalen – leuchtende Punkte an Dorf, Außenposten, Städten und Türmen (eigene blau-weiß, Ork rot-orange) ----------
const BRAZ = { list: [], key: '', t: 0, objs: [], tex: null };
function brazierSpots() {
  const out = [], ok = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx > 0 && ty > 0 && tx < MW - 1 && ty < MH - 1 && FLOOR.includes(map[ty * MW + tx]); };
  const ring = (cx, cy, r, own) => { for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + dx * r, y = cy + dy * r; if (ok(x, y)) out.push([x, y, own]); } };
  for (const b of structures) { if (b.built < 1 || b.hp <= 0) continue; if (b.type === 'hall') ring(b.x, b.y, 5.2 * T, 1); else if (b.type === 'tower' && b.laneTw && ok(b.x + 15, b.y + 12)) out.push([b.x + 15, b.y + 12, 1]); }
  for (const c of cities) { if (c.own && c.post) ring(c.post.x, c.post.y, 3.2 * T, 1);
    else if (c.hall && c.hall.hp > 0) { ring(c.hall.x, c.hall.y, 4.6 * T, 0); for (const b of c.towers) if (b && b.hp > 0 && ok(b.x + 17, b.y + 13)) out.push([b.x + 17, b.y + 13, 0]); } }
  return out;
}
function brazierSync() {
  if (typeof R3 === 'undefined' || !R3 || !R3.three || !window.THREE) return;
  const L = brazierSpots(), key = L.map(b => (b[0] | 0) + ',' + (b[1] | 0) + ',' + b[2]).join(';');
  if (key === BRAZ.key) return; BRAZ.key = key; BRAZ.list = L;
  const sc = R3.three.scene; for (const o of BRAZ.objs) { sc.remove(o.fl); sc.remove(o.gl); } BRAZ.objs = [];
  if (!BRAZ.tex) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); BRAZ.tex = new THREE.CanvasTexture(cv);
    BRAZ.geo = new THREE.PlaneGeometry(1, 1); BRAZ.geo.rotateX(-Math.PI / 2); }
  for (const [x, y, own] of L) { const h = hAt(x, y), col = own ? 0x58b4ff : 0xff6a1e;
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRAZ.tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); fl.position.set(x, h + 12.5, y); fl.scale.set(13, 19, 1);
    const gl = new THREE.Mesh(BRAZ.geo, new THREE.MeshBasicMaterial({ map: BRAZ.tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.42 })); gl.position.set(x, h + 0.6, y); gl.scale.set(92, 1, 92); gl.renderOrder = 1;
    sc.add(fl); sc.add(gl); BRAZ.objs.push({ fl, gl, s: x * 0.37 + y * 0.11 }); }
}
HOOKS.update.push(dt => { if ((BRAZ.t -= dt) <= 0) { BRAZ.t = 2; brazierSync(); } });
HOOKS.mesh.push(m => {
  const now = performance.now() / 1000;
  for (const o of BRAZ.objs) { const hh = hAt(o.gl.position.x, o.gl.position.z); o.gl.position.y = hh + 0.7; o.fl.position.y = hh + 12.5; const f = 0.85 + 0.15 * Math.sin(now * 9 + o.s) + 0.08 * Math.sin(now * 23 + o.s * 3); o.fl.scale.set(13 * f, 19 * (1.9 - f * 0.9) * 1.0, 1); o.gl.material.opacity = 0.3 + 0.14 * f; }
  for (const [x, y, own] of BRAZ.list) if (inView(x, y)) {            // Sockel und Schale
    m.L = typeof CODETEX !== 'undefined' && CODETEX ? 10 : null; m.box(x - 2.2, 0, y - 2.2, x + 2.2, 5.5, y + 2.2, own ? 7 : 1);
    m.L = null; m.box(x - 3.6, 5.5, y - 3.6, x + 3.6, 8, y + 3.6, own ? 15 : 3); m.box(x - 2.4, 8, y - 2.4, x + 2.4, 8.6, y + 2.4, own ? 13 : 9);
  }
});
// ---------- MK1: die Partie auf der Minikarte (eigene Vasallen, Außenposten, wo gerade gekämpft wird) ----------
const _drawMinimapB = drawMinimap;
drawMinimap = function () {
  _drawMinimapB();
  const [x, y] = mmPos(), k = MM / (MW * T), blink = (performance.now() / 250 | 0) % 2;
  const dot = (wx, wy, c, sz) => { g.fillStyle = PAL[c]; g.fillRect(Math.round(x + wx * k - sz / 2), Math.round(y + wy * k - sz / 2), sz, sz); };
  for (const c of cities) if (c.own && c.post) { dot(c.post.x, c.post.y, 0, 7); dot(c.post.x, c.post.y, 13, 5); }
  for (const u of mins) if (u.hp > 0) dot(u.x, u.y, 13, 2);
  if (blink) for (const f of fronts) for (let i = 0; i < 3; i++) {
    const u = mins.find(u => u.front === f && u.lane === i && u.hp > 0 && u.target && u.target.hp > 0) || enemies.find(e => e.front === f && e.lane === i && e.minion && e.hp > 0 && e.target && e.target.hp > 0);
    if (u) { dot(u.x, u.y, 0, 6); dot(u.x, u.y, 14, 4); }
  }
};
// ---------- Speichern ----------
const CITYSAVE = 'fantasy-city-1';
function saveCities() { try { localStorage.setItem(CITYSAVE, JSON.stringify({ v: 1, dead: cities.map(c => Math.round(c.dead)), own: cities.map(c => c.own ? 1 : 0), lvl: cities.map(c => c.lvl) })); } catch (e) {} }
window.addEventListener('pagehide', () => saveCities());
(function loadCities() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(CITYSAVE)); } catch (e) {}
  cities.forEach((c, i) => {
    if (d && d.v === 1 && d.lvl && +d.lvl[i] > 0) c.lvl = Math.min(CITY_MAX, +d.lvl[i]);
    const dead = d && d.v === 1 ? +d.dead[i] || 0 : 0;
    if (d && d.v === 1 && d.own && d.own[i] && c.spot) {               // NT5: eingenommen bleibt eingenommen
      if (c.fort) for (const b of foeStructs.filter(b => b.type === 'ohall' || b.type === 'obarr')) { occupy(b, false); foeStructs.splice(foeStructs.indexOf(b), 1); }
      makePost(c); return; }
    if (c.fort && A.won && !dead) { c.dead = REBUILD; return; }        // Festung schon früher erobert
    if (dead > 0) { c.dead = dead; if (c.fort) for (const b of foeStructs.filter(b => b.type === 'ohall' || b.type === 'obarr')) { occupy(b, false); foeStructs.splice(foeStructs.indexOf(b), 1); } return; }
    buildCity(c);
  });
})();
