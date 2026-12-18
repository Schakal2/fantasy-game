// Fantasy – Stufe 9: Rassen-Armeen (RA1–RA5). Jede Rasse hat 4 eigene Truppen und eine Spezialfähigkeit.
// Die Rasse von Held 1 bestimmt Kaserne, Truppen und Aussehen der Gebäude. Wird nach army.js geladen.
'use strict';

// ---------- Truppen ----------
// need = Stufe des Haupthauses (1 Haupthaus, 2 Festung, 3 Burg). Besonderheiten: heal = heilt Verbündete, repair = repariert Gebäude,
// charge = erster Schlag doppelt, splash = Flächenschaden, bld = ×Schaden gegen Gebäude, root = Ziel festwurzeln, rage = Schamanen-Ruf.
const BARR = 'barracks';
Object.assign(UNITS, {
  // RA1 Menschen: ausgewogen
  soldier:  { ...UNITS.soldier, hp: 166, dmg: 11, race: 'human', info: 'Nahkampf, zäh' },
  archer:   { ...UNITS.archer, hp: 88, dmg: 9, race: 'human', info: 'Fernkampf' },
  knight:   { name: 'Ritter', race: 'human', hp: 312, speed: 60, dmg: 18, range: 16, cd: 1.1, charge: true, cost: { food: 80, gold: 60, iron: 30 }, time: 18, at: BARR, need: 2, info: 'schnell, Ansturm: 1. Schlag doppelt' },
  priest:   { name: 'Priesterin', race: 'human', hp: 107, speed: 42, dmg: 5, range: 60, cd: 1.5, heal: { amt: 16, cd: 1.6, r: 70 }, shot: 14, cost: { food: 60, gold: 70 }, time: 16, at: BARR, need: 3, info: 'heilt Verbündete' },
  // RA2 Zwerge: zäh, stark gegen Gebäude
  axeman:   { name: 'Axtkämpfer', race: 'dwarf', hp: 224, speed: 40, dmg: 13, range: 16, cd: 1.1, cost: { food: 70, gold: 25 }, time: 13, at: BARR, need: 1, info: 'Nahkampf, sehr zäh' },
  crossbow: { name: 'Armbrust', race: 'dwarf', hp: 117, speed: 36, dmg: 17, range: 84, cd: 1.7, cost: { food: 50, wood: 40 }, time: 13, at: BARR, need: 1, info: 'Fernkampf, harte Bolzen' },
  cannon:   { name: 'Kanone', race: 'dwarf', hp: 195, speed: 26, dmg: 23, range: 90, cd: 3.0, splash: 10, bld: 2.5, shot: 0, cost: { wood: 80, gold: 60, iron: 40 }, time: 20, at: BARR, need: 2, info: 'Flächenschaden, ×2,5 gegen Gebäude' },
  runesmith:{ name: 'Runenschmied', race: 'dwarf', hp: 166, speed: 38, dmg: 8, range: 16, cd: 1.2, heal: { amt: 10, cd: 1.5, r: 60 }, repair: 25, cost: { food: 60, gold: 70 }, time: 16, at: BARR, need: 3, info: 'repariert Gebäude, heilt Truppen' },
  // RA3 Elfen: schnell, weitreichend
  blade:    { name: 'Klingentänzerin', race: 'elf', hp: 161, speed: 54, dmg: 14, range: 16, cd: 0.7, cost: { food: 60, gold: 25 }, time: 12, at: BARR, need: 1, info: 'schnell, viele Schläge' },
  longbow:  { name: 'Langbogen', race: 'elf', hp: 104, speed: 46, dmg: 13, range: 84, cd: 1.4, cost: { food: 50, wood: 40 }, time: 13, at: BARR, need: 1, info: 'sehr große Reichweite' },
  druid:    { name: 'Druidin', race: 'elf', hp: 138, speed: 44, dmg: 7, range: 60, cd: 1.5, heal: { amt: 12, cd: 1.6, r: 70 }, root: { cd: 6, time: 1.5 }, shot: 11, cost: { food: 60, gold: 60 }, time: 16, at: BARR, need: 2, info: 'heilt, Wurzeln halten Gegner fest' },
  treant:   { name: 'Baumhirte', race: 'elf', hp: 621, speed: 30, dmg: 29, range: 18, cd: 1.8, bld: 2, cost: { wood: 150, gold: 80, iron: 30 }, time: 24, at: BARR, need: 3, info: 'Riese, ×2 gegen Gebäude' },
  // RA4 Orks: hart und schnell
  grunt:    { name: 'Grunzer', race: 'orc', hp: 164, speed: 42, dmg: 12, range: 16, cd: 1.0, cost: { food: 65, gold: 20 }, time: 12, at: BARR, need: 1, info: 'Nahkampf, hart' },
  spear:    { name: 'Speerwerfer', race: 'orc', hp: 90, speed: 42, dmg: 11, range: 60, cd: 1.3, shot: 4, cost: { food: 50, wood: 30 }, time: 12, at: BARR, need: 1, info: 'Fernkampf' },
  wolfrider:{ name: 'Wolfsreiter', race: 'orc', hp: 213, speed: 72, dmg: 13, range: 16, cd: 0.9, cost: { food: 80, gold: 50, iron: 25 }, time: 16, at: BARR, need: 2, info: 'sehr schnell' },
  shaman:   { name: 'Schamane', race: 'orc', hp: 99, speed: 40, dmg: 12, range: 64, cd: 1.6, rage: { cd: 8, time: 4, r: 70 }, shot: 13, cost: { food: 60, gold: 70 }, time: 16, at: BARR, need: 3, info: 'Blitz, Kriegsruf: Verbündete schlagen schneller' },
});

// ---------- Spezialfähigkeiten (Knopf in der Strategie-Leiste) ----------
const SPECIAL = {
  human: { name: 'Banner', cd: 60, time: 15, info: 'Truppen nahe dem Banner: +30 % Schaden' },
  dwarf: { name: 'Schildwall', cd: 45, time: 10, info: 'Truppen stehen still, −40 % Schaden' },
  elf:   { name: 'Waldtarnung', cd: 50, time: 20, info: 'im Wald unsichtbar, bis sie angreifen' },
  orc:   { name: 'Blutrausch', cd: 45, time: 10, info: 'Truppen greifen viel schneller an' },
};
const SP = { cd: 0, t: 0, x: 0, y: 0 };      // Abklingzeit, Restdauer, Ort des Banners
const BANNER_R = 100;
const army = () => allies.filter(u => u.kind !== 'worker' && u.hp > 0);
function useSpecial() {
  const S = SPECIAL[armyRace()], a = army();
  if (SP.cd > 0 || !a.length) { sfx('lose'); return; }
  SP.cd = S.cd; SP.t = S.time;
  const g0 = pick && pick.units && pick.units.some(isArmy) ? pick.units.filter(isArmy) : a;   // Banner: Mitte der Auswahl
  SP.x = g0.reduce((s, u) => s + u.x, 0) / g0.length; SP.y = g0.reduce((s, u) => s + u.y, 0) / g0.length;
  showBanner(S.name + '!', S.info, 2); sfx('win');
}
const nearBanner = u => armyRace() === 'human' && SP.t > 0 && Math.hypot(u.x - SP.x, u.y - SP.y) <= BANNER_R;
function dmgMul(u) { return nearBanner(u) ? 1.3 : 1; }
function cdMul(u) { return (armyRace() === 'orc' && SP.t > 0 ? 0.6 : 1) * (u.rageT > 0 ? 0.75 : 1); }
const nearForest = u => { const tx = Math.floor(u.x / T), ty = Math.floor(u.y / T);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = map[(ty + dy) * MW + tx + dx]; if (t === FOREST || t === DEAD) return true; } return false; };

HOOKS.update.push(dt => {
  SP.cd = Math.max(0, SP.cd - dt); SP.t = Math.max(0, SP.t - dt);
  const race = armyRace(), now = performance.now();
  for (const u of allies) {
    if (u.hp <= 0 || u.kind === 'worker') continue;
    u.wall = race === 'dwarf' && SP.t > 0;
    u.hidden = race === 'elf' && SP.t > 0 && nearForest(u) && now - (u.lastAtk || 0) > 2000;
    u.rageT = (u.rageT || 0) - dt;
    const S = u.st;
    if (S.heal && (u.healT = (u.healT || 0) - dt) <= 0) {        // Heiler: der am meisten Verletzte in Reichweite
      const w = [...allies, ...heroes].filter(v => v.hp > 0 && v.hp < v.maxHp && dist(v, u) <= S.heal.r).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (w) { const n = Math.min(S.heal.amt, w.maxHp - w.hp); w.hp += n; u.healT = S.heal.cd; u.swing = 0.2; floats.push({ x: w.x, y: w.y, h: 22, t: 0.8, txt: '+' + Math.round(n), c: 11 }); }
      else u.healT = 0.3;
    }
    if (S.repair) { const b = structures.find(b => b.built >= 1 && b.hp < b.maxHp && dist(b, u) - b.r <= 24); if (b) { b.hp = Math.min(b.maxHp, b.hp + S.repair * dt); if (u.tx === null && !u.target) u.swing = 0.1; } }
    if (S.rage && (u.rageCd = (u.rageCd || 0) - dt) <= 0 && u.target) {   // Schamane: Kriegsruf
      for (const v of allies) if (v.kind !== 'worker' && dist(v, u) <= S.rage.r) v.rageT = S.rage.time;
      u.rageCd = S.rage.cd; floats.push({ x: u.x, y: u.y, h: 30, t: 0.9, txt: 'Kriegsruf!', c: 6 });
    }
  }
});

// ---------- Aussehen: Truppen ----------
Object.assign(MODEL, {
  knight:    { s: 1.3, skin: 12, hat: 10, body: 10, legs: 3, arms: 10, blade: 15, grip: 4, weapon: 'sword', shoulders: 1, hp: 26 },
  priest:    { s: 1.15, skin: 12, hat: 15, body: 15, legs: 15, arms: 15, blade: 4, grip: 4, weapon: 'staff', orb: 14, hp: 23 },
  axeman:    { s: 1.15, wide: 1.3, sy: 0.82, skin: 12, hat: 10, body: 7, legs: 3, arms: 12, blade: 10, grip: 4, weapon: 'axe', beard: 1, hairC: 9, hp: 18 },
  crossbow:  { s: 1.15, wide: 1.3, sy: 0.82, skin: 12, hat: 4, body: 4, legs: 3, arms: 12, blade: 3, grip: 4, weapon: 'bow', beard: 1, hairC: 4, hp: 18 },
  runesmith: { s: 1.2, wide: 1.3, sy: 0.82, skin: 12, hat: 9, body: 2, legs: 3, arms: 12, blade: 4, grip: 4, weapon: 'staff', orb: 13, beard: 1, hairC: 15, hp: 19 },
  cannon:    { s: 1.2, hp: 16 },
  blade:     { s: 1.1, sy: 1.12, skin: 12, hat: null, body: 5, legs: 11, arms: 12, blade: 15, grip: 4, weapon: 'sword', ears: 1, head: 'hair', hairC: 14, hp: 24 },
  longbow:   { s: 1.1, sy: 1.12, skin: 12, hat: null, body: 11, legs: 5, arms: 12, blade: 4, grip: 4, weapon: 'bow', ears: 1, head: 'hood', hp: 24 },
  druid:     { s: 1.1, sy: 1.12, skin: 12, hat: null, body: 5, legs: 4, arms: 5, blade: 4, grip: 4, weapon: 'staff', orb: 11, ears: 1, head: 'hair', hairC: 15, hp: 24 },
  treant:    { s: 2.4, skin: 4, hat: 5, body: 4, legs: 4, arms: 4, blade: 5, grip: 4, weapon: 'club', hp: 40 },
  grunt:     { s: 1.35, wide: 1.15, skin: 11, hat: null, body: 4, legs: 1, arms: 11, blade: 10, grip: 4, weapon: 'axe', tusks: 1, hp: 25 },
  spear:     { s: 1.25, wide: 1.1, skin: 11, hat: 1, body: 1, legs: 0, arms: 11, blade: 10, grip: 4, weapon: 'spear', tusks: 1, hp: 23 },
  wolfrider: { s: 1.45, fur: 3, dark: 0, rider: 11, hp: 24 },
  shaman:    { s: 1.25, skin: 11, hat: 6, body: 1, legs: 0, arms: 11, blade: 4, grip: 4, weapon: 'staff', orb: 9, tusks: 1, hp: 23 },
});
// Spielerfarbe der Truppen: wie Held 1 (X/Y im Modell), sonst Orange.
HOOKS.mesh.push(m => {
  if (SP.t > 0 && armyRace() === 'human' && inView(SP.x, SP.y)) {             // Banner: Stange mit roter Fahne
    m.box(SP.x - 0.6, 0, SP.y - 0.6, SP.x + 0.6, 34, SP.y + 0.6, 4);
    m.box(SP.x + 0.6, 24, SP.y - 0.3, SP.x + 12, 33, SP.y + 0.3, (performance.now() / 300 | 0) % 2 ? 6 : 1);
  }
});
HOOKS.ui.push(() => {                         // Schildwall / Tarnung: Ring um die Truppen; Banner: Umkreis
  if (!SP.t) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const r = armyRace();
  if (r === 'human') { g.globalAlpha = 0.5; ring(SP.x, SP.y, BANNER_R, 6); g.globalAlpha = 1; }
  for (const u of army()) if (inView(u.x, u.y) && (u.wall || u.hidden || (r === 'orc'))) { g.globalAlpha = 0.7; ring(u.x, u.y, 6, u.wall ? 10 : u.hidden ? 11 : 6); g.globalAlpha = 1; }
});

// ---------- Aussehen: Gebäude je Rasse (RA5) ----------
const RACE_LOOK = { human: { wall: 12, roof: 6 }, dwarf: { wall: 7, roof: 3 }, elf: { wall: 15, roof: 13 }, orc: { wall: 4, roof: 1 } };
const raceLook = () => RACE_LOOK[armyRace()];

// ---------- Strategie-Leiste: Knopf für die Spezialfähigkeit ----------
const _stratSpec = stratSpec;
stratSpec = () => { const S = SPECIAL[armyRace()], n = army().length;
  return [..._stratSpec(), { label: S.name, sub: SP.t > 0 ? 'aktiv ' + Math.ceil(SP.t) + ' s' : SP.cd > 0 ? Math.ceil(SP.cd) + ' s' : n ? 'bereit' : 'keine Truppen', ok: SP.cd <= 0 && n > 0, fn: useSpecial }]; };

// ---------- Speichern ----------
const _saveEcon = saveEcon;
saveEcon = () => { _saveEcon(); try { localStorage.setItem('fantasy-race-1', JSON.stringify({ v: 1, cd: Math.round(SP.cd) })); } catch (e) {} };
(function loadRace() { try { const d = JSON.parse(localStorage.getItem('fantasy-race-1')); if (d && d.v === 1) SP.cd = Math.max(0, +d.cd || 0); } catch (e) {} })();
