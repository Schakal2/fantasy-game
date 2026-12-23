// Fantasy – Stufe 4: Armeen (Soldaten kämpfen, Mehrfachauswahl, Ork-Festung mit Angriffswellen).
// Wird nach econ.js geladen (nutzt UNITS, pick, orderUnits, occupy, goTo).
'use strict';

// ---------- Soldaten kämpfen (AR1) ----------
const ACQUIRE = 64;                          // so nah suchen sich wartende Soldaten selbst einen Gegner
const isArmy = u => u.kind !== 'worker';
// Kampf der eigenen Truppen. Rassen-Besonderheiten (RA1–RA5): bld = ×Schaden gegen Gebäude, charge = erster Schlag doppelt,
// root = Ziel festwurzeln, splash = Flächenschaden; dmgMul/cdMul (races.js) = Banner, Blutrausch, Schamane; wall = Schildwall.
function allyFight(u, dt) {
  u.cool -= dt; u.swing -= dt; u.rootT = (u.rootT || 0) - dt;
  if (u.wall) u.tx = u.ty = null;            // Schildwall: stehen bleiben
  if (u.amove) amoveTick(u);                 // FX9: A-Klick
  let t = u.target && u.target.hp > 0 ? u.target : null;
  if (!t && u.tx === null) t = [...enemies, ...foeStructs].filter(e => e.hp > 0 && dist(e, u) - (e.r || 0) <= Math.max(ACQUIRE, u.st.range + 8)).sort((a, b) => dist(a, u) - dist(b, u))[0] || null;
  u.target = t;
  if (!t) return;
  if (dist(t, u) - (t.r || 0) > u.st.range) return u.wall ? null : goTo(u, t.x, t.r ? t.y + t.r + 6 : t.y);
  u.tx = u.ty = null; u.face = t.x < u.x ? -1 : 1;
  if (u.cool <= 0) {
    u.cool = u.st.cd * cdMul(u); u.swing = 0.15; u.lastAtk = performance.now();
    let dmg = u.st.dmg * (0.85 + 0.3 * Math.random()) * (1 + 0.15 * UPG.weapons) * dmgMul(u);   // ±15 % Streuung; Schmiede: Waffen (WK4)
    if (t.building && u.st.bld) dmg *= u.st.bld;
    if (u.st.charge && u.lastT !== t) { dmg *= 2; floats.push({ x: u.x, y: u.y, h: 26, t: 0.7, txt: 'Ansturm!', c: 14 }); }
    u.lastT = t; dmg = Math.round(dmg);
    if (u.st.root && u.rootT <= 0 && !t.building) { t.frozen = ccT(t, u.st.root.time); u.rootT = u.st.root.cd; }
    if (u.st.range > 30) shots.push({ x: u.x, y: u.y, h: 10, t, dmg, src: u, splash: u.st.splash, c: u.st.shot });
    else { hit(t, dmg, u); if (u.st.splash) splashHit(t, dmg, u, u.st.splash); }
  }
}
function splashHit(t, dmg, src, r) {         // Flächenschaden um das Ziel (Kanone)
  for (const e of enemies) if (e !== t && e.hp > 0 && dist(e, t) <= r) hit(e, Math.round(dmg * 0.6), src);
}

// ---------- Mehrfachauswahl (AR2) ----------
const armyBtn = () => charBtn(3);
HOOKS.box.push((x0, y0, x1, y1) => {         // PC: Rahmen ziehen
  const sel2 = allies.filter(u => { const [sx, sy] = toScreen(u.x, u.y, 6); return sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1; });
  pick = sel2.length ? { units: sel2.some(isArmy) ? sel2.filter(isArmy) : sel2 } : null; buildMenu = false; placing = null;
  return true;
});
HOOKS.down.push((sx, sy) => {                // Handy: Knopf „Armee“ wählt alle Soldaten
  if (panelOn() || !heroView() || !allies.some(isArmy) || !inBox(sx, sy, armyBtn())) return false;
  pick = { units: allies.filter(isArmy) }; buildMenu = false;
  return true;
});
window.addEventListener('keydown', e => {    // PC: Pfeiltasten schieben die Karte (Übersicht)
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!d) return;
  if (following()) cam.zoom = (zMin() + zDef()) / 2 - 0.01;          // aus der Held-Ansicht herauszoomen
  cam.x += d[0] * 60 / cam.zoom; cam.y += d[1] * 60 / cam.zoom; clampCam();
  e.preventDefault();
});

// ---------- Ork-Festung (AR3) ----------
const FTYPES = {
  ohall: { name: 'Orkhalle', hp: 3000, xp: 400, gold: 150 },
  obarr: { name: 'Ork-Kriegslager', hp: 1500, xp: 200, gold: 80 },
};
const RAID = { first: 180, every: 180, train: 20, max: 6, cap: 12 };   // FX13: ab Spielstart, Welle 1 mit 2 Orks, dann je +1 bis 6;   // nach Kapitel 1: erste Welle nach 2 min, dann alle 3 min; bis 6 Orks
const A = { won: false, raidT: RAID.first, trainT: RAID.train, n: 0 };
const raidMax = () => Math.min(RAID.max, 2 + A.n);
function makeFoe(type, tx, ty) {
  const F = FTYPES[type];
  const b = { type, kind: type, tx, ty, w: 2, h: 2, x: (tx + 1) * T, y: (ty + 1) * T, r: T, hp: F.hp, maxHp: F.hp, enemy: true, building: true,
    st: { xp: F.xp, gold: F.gold, range: 0, speed: 0 }, face: 1, cool: 0, swing: 0 };
  occupy(b, true); foeStructs.push(b);
  if (typeof flatAt === 'function') flatAt(b.x, b.y, b.w * T / 2 + 6);   // GT1: Bauplatz einebnen
  return b;
}
// Platz (KA1): tief im Ödland, ganz im Osten; zwei 2×2-Flächen nebeneinander.
const FORT = (() => {
  const ok = (tx, ty) => { for (let y = ty; y < ty + 2; y++) for (let x = tx; x < tx + 2; x++) if (!tileOk(x, y) || map[y * MW + x] !== WASTE) return false; return true; };
  let best = null, bd = 1e9;
  for (let ty = 4; ty < MH - 6; ty++) for (let tx = EW + 20; tx < MW - 4; tx++)
    if (ok(tx, ty) && ok(tx - 3, ty + 1)) { const d = Math.hypot(tx - (MW - 14), ty - MH / 2); if (d < bd) { bd = d; best = [tx, ty]; } }
  return best;
})();
function raiderAI(e, dt) {                   // Ork einer Angriffswelle: kein Heimweg, läuft zur Basis
  e.cool -= dt; e.swing -= dt;
  let t = e.target && e.target.hp > 0 ? e.target : null;
  if (!t) t = [...heroes, ...allies, ...structures].filter(h => h.hp > 0 && !h.hidden && dist(h, e) - (h.r || 0) <= (e.go ? 64 : AGGRO)).sort((a, b) => dist(a, e) - dist(b, e))[0] || null;
  e.target = t;
  if (!t) {
    if (!e.go) return;
    const goal = structures.find(b => b.type === 'hall' && b.hp > 0) || structures.find(b => b.hp > 0);
    return goTo(e, goal ? goal.x : CAMP[0], goal ? goal.y + goal.r + 6 : CAMP[1]);
  }
  if (dist(t, e) - (t.r || 0) > e.st.range) return goTo(e, t.x, t.r ? t.y + t.r + 6 : t.y);
  e.tx = e.ty = null; e.face = t.x < e.x ? -1 : 1;
  if (e.cool <= 0) { e.cool = e.st.cd; e.swing = 0.12; hit(t, e.st.dmg, e); }
}
HOOKS.update.push(dt => {
  for (const u of allies) if (isArmy(u) && u.hp > 0) allyFight(u, dt);
  for (const b of foeStructs) b.flash = Math.max(0, (b.flash || 0) - dt);
  for (let i = 0; i < allies.length; i++) for (let j = i + 1; j < allies.length; j++) {   // Einheiten stehen nicht ineinander
    const a = allies[i], b = allies[j];
    if (Math.abs(b.x - a.x) < 0.01 && Math.abs(b.y - a.y) < 0.01) b.x += j % 2 ? 0.5 : -0.5;   // genau übereinander: leicht anstoßen
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0.01 && d < 7) { const k = (7 - d) / d * 0.25; if (free(a.x - dx * k, a.y - dy * k)) { a.x -= dx * k; a.y -= dy * k; } if (free(b.x + dx * k, b.y + dy * k)) { b.x += dx * k; b.y += dy * k; } }
  }
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].raid && enemies[i].hp <= 0) enemies.splice(i, 1);   // gefallene Angreifer weg
  for (const b of [...foeStructs]) if (b.hp <= 0) {                            // Ork-Gebäude zerstört
    occupy(b, false); foeStructs.splice(foeStructs.indexOf(b), 1);
    floats.push({ x: b.x, y: b.y, h: 30, t: 2, txt: FTYPES[b.type].name + ' zerstört', c: 14 });
    if (b.type === 'ohall') { A.won = true; showBanner('Sieg!', 'Die Ork-Festung ist gefallen', 5); sfx('win'); }
    saveArmy();
  }
  // Angriffswellen erst nach Kapitel 1 (vorher wäre die Basis zu schwach)
  if (A.won) return;                         // FX13: nicht mehr an Kapitel 1 gebunden (sonst kamen bei offenem Kapitel nie Orks)
  // FX10: nur echte Angreifer zählen (e.raider). Früher zählten auch die Gegner-Helden der Städte (battle.js, ebenfalls e.raid) mit:
  // dann wurde kein Ork ausgebildet und die Welle schickte Helden los, die nie kamen.
  const barr = foeStructs.find(b => b.type === 'obarr'), waiting = enemies.filter(e => e.raider && e.hp > 0 && !e.go);
  if (barr && (A.trainT -= dt) <= 0) {
    A.trainT = RAID.train;
    if (waiting.length < raidMax() && enemies.filter(e => e.raider && e.hp > 0).length < RAID.cap) { const e = makeEnemy('orc', ...nearFree(barr.x, barr.y + barr.r + 8)); e.raid = true; e.raider = true; e.ai = raiderAI; e.respawn = Infinity; e.st = { ...e.st, xp: 30 }; enemies.push(e); }
  }
  if ((A.raidT -= dt) <= 0) {
    A.raidT = RAID.every;
    if (waiting.length) {
      for (const e of waiting) e.go = true;
      const goal = structures.find(b => b.type === 'hall' && b.hp > 0) || structures.find(b => b.hp > 0) || { x: CAMP[0], y: CAMP[1] }, e0 = waiting[0];   // wie raiderAI
      const eta = Math.max(10, Math.round(dist(goal, e0) * 1.05 / (e0.st.speed || 40) / 10) * 10);   // Umwege grob mit 5 % eingerechnet (gemessen)
      showBanner('Die Orks ziehen los!', waiting.length + ' Krieger aus dem Osten · Ankunft in ca. ' + (eta >= 150 ? Math.round(eta / 60) + ' min' : eta + ' s'), 4); sfx('lose');
      A.coming = true; A.n++;
    }
  }
  if (A.coming) {                             // FX10: zweite Meldung, wenn die Welle an der Basis ankommt
    const go = enemies.filter(e => e.raider && e.go && e.hp > 0);
    if (!go.length) A.coming = false;
    else if (go.some(e => structures.some(b => b.hp > 0 && dist(b, e) < 25 * T))) {
      A.coming = false; showBanner('Die Orks sind da!', go.length + ' Krieger · verteidigt das Haupthaus', 3); sfx('alarm');
    }
  }
});

// ---------- Aussehen ----------
HOOKS.mesh.push(m => {
  for (const b of foeStructs) {
    const x0 = b.tx * T, z0 = b.ty * T, x1 = x0 + 32, z1 = z0 + 32, cx = x0 + 16, cz = z0 + 16, c = k => (b.flash > 0 ? 15 : k);
    const CT = typeof CODETEX !== 'undefined' && CODETEX && !(b.flash > 0), tx = n => { m.L = CT ? n : null; };   // CT2: Code-Texturen im Ork-Stil (tex3.js: 13 Palisade, 14 Fell-Dach)
    if (b.type === 'otower') continue;                 // Wachturm: battle.js
    if (b.type === 'ohall' || b.type === 'chall') {
      tx(13); m.box(x0 + 2, 0, z0 + 2, x1 - 2, 14, z1 - 2, c(1));
      tx(14); m.cone(cx, cz, 22, 14, 32, 4, Math.PI / 4, c(0));
      tx(0); m.box(cx - 4, 0, z1 - 2.5, cx + 4, 9, z1 - 1.5, c(0));
      m.box(cx - 7, 2, z1 - 1, cx - 5, 12, z1 + 2, c(15)); m.box(cx + 5, 2, z1 - 1, cx + 7, 12, z1 + 2, c(15));   // Hauer am Tor
      if (CT) { for (const [px, pz] of [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [x1 - 2, z1 - 2]]) m.cone(px, pz, 1.8, 12, 23, 4, 0, 15);   // Knochen-Stacheln an den Ecken und am First
        m.cone(cx, cz, 1.6, 30, 39, 4, 0, 15); }
      m.L = null; m.box(x0 + 3, 14, z0 + 3, x0 + 4, 38, z0 + 4, c(4)); tx(7); m.box(x0 + 4, 32, z0 + 3, x0 + 11, 37, z0 + 3.6, c(6)); m.L = null;   // rote Fahne
    } else {
      tx(13); m.box(x0 + 3, 0, z0 + 3, x1 - 3, 10, z1 - 3, c(3));
      tx(14); m.cone(cx, cz, 19, 10, 24, 5, 0.3, c(4));
      if (CT) { tx(0); for (let i = 0; i < 5; i++) { const a = 0.3 - i * 2 * Math.PI / 5; m.cone(cx + Math.cos(a) * 15, cz + Math.sin(a) * 15, 1.4, 9, 18, 4, 0, 15); } }   // Stacheln an den Zelt-Ecken
      tx(0); m.box(cx - 2.5, 4, z1 - 3.4, cx + 2.5, 9, z1 - 2.6, c(15)); m.box(cx - 1.5, 5, z1 - 3.6, cx - 0.5, 6.5, z1 - 3.3, c(0)); m.box(cx + 0.5, 5, z1 - 3.6, cx + 1.5, 6.5, z1 - 3.3, c(0));   // Schädel
      m.L = null;
    }
  }
});
HOOKS.ui.push(() => {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const b of foeStructs) if (b.hp < b.maxHp) { const [sx, sy] = toScreen(b.x, b.y, 40), w = 28, f = b.hp / b.maxHp;
    g.fillStyle = PAL[0]; g.fillRect(sx - w / 2 - 1, sy - 1, w + 2, 5); g.fillStyle = PAL[1]; g.fillRect(sx - w / 2, sy, w, 3); g.fillStyle = PAL[6]; g.fillRect(sx - w / 2, sy, w * f, 3); }
  if (!A.won && foeStructs.some(b => b.type === 'obarr' && !b.city || b.type === 'obarr' && b.city && b.city.fort) && !(typeof alarm !== 'undefined' && alarm.t > 0)) {   // FX13: Überfall ankündigen
    const go = enemies.filter(e => e.raider && e.go && e.hp > 0).length, s = Math.ceil(A.raidT);
    const txt = go ? '☠ ' + go + ' Orks greifen an' : s <= 90 ? '☠ Ork-Überfall in ' + (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') : '';
    if (txt) { g.font = '12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width + 14, y = 68 + (typeof fronts !== 'undefined' ? fronts.length * 22 : 0) + (typeof warCity === 'function' && warCity() ? 36 : 0);   // UI1: oben unter den Kriegszeilen statt über den Knöpfen unten
      g.fillStyle = PAL[0]; g.fillRect(W / 2 - w / 2, y, w, 18); g.fillStyle = PAL[go ? 6 : 9]; g.fillText(txt, W / 2, y + 10); }
  }
  if (dragBox) { const [a, b, c, d] = dragBox; g.strokeStyle = PAL[14]; g.lineWidth = 1; g.strokeRect(Math.min(a, c) + 0.5, Math.min(b, d) + 0.5, Math.abs(c - a), Math.abs(d - b)); }
  if (!panelOn() && heroView() && allies.some(isArmy)) {    // Knopf „Armee“ neben Held / Talente / Log
    const [x, y, w, h] = armyBtn(), n = allies.filter(isArmy).length;
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = PAL[8]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[15]; g.font = '12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Armee ' + n, x + w / 2, y + h / 2 + 1);
  }
});

// ---------- Speichern ----------
const ASAVE = 'fantasy-army-1';
function saveArmy() {
  const hp = t => { const b = foeStructs.find(b => b.type === t); return b ? Math.round(b.hp) : 0; };
  try { localStorage.setItem(ASAVE, JSON.stringify({ v: 1, won: A.won, hall: hp('ohall'), barr: hp('obarr'), raidT: Math.round(A.raidT), n: A.n })); } catch (e) {}
}
let aSaveT = 3;
HOOKS.update.push(dt => { if ((aSaveT -= dt) <= 0) { aSaveT = 3; saveArmy(); } });
window.addEventListener('pagehide', () => saveArmy());
(function loadArmy() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(ASAVE)); } catch (e) {}
  const ok = d && d.v === 1;
  if (ok) { A.won = !!d.won; A.raidT = Math.max(30, +d.raidT || RAID.first); A.n = +d.n || 0; }
  if (!FORT || A.won) return;
  const [tx, ty] = FORT;
  if (!ok || d.hall > 0) makeFoe('ohall', tx, ty).hp = ok ? d.hall : FTYPES.ohall.hp;
  if (!ok || d.barr > 0) makeFoe('obarr', tx - 3, ty + 1).hp = ok ? d.barr : FTYPES.obarr.hp;
  // Wachen: drei Ork-Krieger bei der Festung (kehren wie normale Gegner heim)
  for (const [dx, dy] of [[0, 3], [-3, 4], [2, 2]]) enemies.push(makeEnemy('orkkrieger', ...nearFree((tx + dx) * T, (ty + dy) * T)));
})();
