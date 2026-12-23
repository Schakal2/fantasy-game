// Fantasy – Epic 23: Truhe (TR2) und Ausrüstungs-Sets (TR3). Wird nach econ.js geladen.
// Truhen stehen im Lager und an jedem fertigen Haupthaus; alle teilen denselben Inhalt (24 Plätze).
const STASH = 24, CHEST_R = 40, SETS = 3;
let stash = [];                                    // Gegenstände in der Truhe
for (const h of heroes) h.sets = [null, null, null];
const campChest = { x: CAMP[0] - 20, y: CAMP[1] + 24 };   // südwestlich vom Feuer, frei von Händler und Hauptmann
const chests = () => [campChest, ...structures.filter(b => b.type === 'hall' && b.built >= 1).map(b => ({ x: b.x + 4, y: b.y + 28 }))];
const chestAt = (wx, wy) => chests().find(c => Math.abs(wx - c.x) < 9 && wy > c.y - 14 && wy < c.y + 6);
const nearChest = h => chests().some(c => dist(h, c) <= CHEST_R);
let gearWin = false;

// ---------- Speichern ----------
const GSAVE = 'fantasy-gear-1';
function saveGear() {
  try { localStorage.setItem(GSAVE, JSON.stringify({ v: 1, stash, sets: heroes.map(h => h.sets) })); } catch (e) {}
}
(function loadGear() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(GSAVE)); } catch (e) {}
  if (d && d.v === 1) {
    stash = (d.stash || []).filter(id => ITEMS[id]);
    (d.sets || []).forEach((s, i) => { if (heroes[i] && Array.isArray(s)) heroes[i].sets = s.slice(0, SETS).map(x => x && typeof x === 'object' ? x : null); });
  }
  for (const h of heroes) if (h.over && h.over.length) { stash.push(...h.over.splice(0)); }   // alter Spielstand: Überzähliges liegt in der Truhe
})();
window.addEventListener('pagehide', () => saveGear());

// ---------- Verschieben ----------
// TR4: gleiche Teile stapeln sich – ein Platz je Sorte mit Anzahl. Voll ist die Truhe erst bei 24 verschiedenen Sorten.
const kinds = () => [...new Set(stash)];
const canStash = id => stash.includes(id) || kinds().length < STASH;
function toStash(id) { if (!canStash(id)) { say(sel, 'Truhe voll'); return false; } stash.push(id); return true; }
const SPARE = 2;                                   // so viele je Sorte bleiben beim Verkauf liegen (eins je Held)
const spareGold = () => kinds().reduce((n, id) => n + Math.max(0, stash.filter(x => x === id).length - SPARE) * Math.floor(ITEMS[id].price / 2), 0);
function sellSpare() {
  const n = spareGold(); if (!n) return;
  for (const id of kinds()) { let c = stash.filter(x => x === id).length - SPARE; while (c-- > 0) stash.splice(stash.lastIndexOf(id), 1); }
  gold += n; sfx('win'); floats.push({ x: sel.x, y: sel.y, h: 30, t: 1.4, txt: '+' + n + ' Gold', c: 14 }); saveGear();
}
function stashToBag(i) {
  const h = sel, id = kinds()[i];
  if (!id) return;
  if (h.inv.length >= INV) return say(h, 'Rucksack voll');
  stash.splice(stash.indexOf(id), 1); h.inv.push(id); sfx('swing'); saveGear();
}
function bagToStash(i) { const h = sel; if (h.inv[i] && toStash(h.inv[i])) { h.inv.splice(i, 1); sfx('swing'); saveGear(); } }
function eqToStash(k) { const h = sel; if (h.eq[k] && toStash(h.eq[k])) { h.eq[k] = null; heroStats(h); sfx('swing'); saveGear(); } }
function dropAll() {                               // „Alles ablegen“: Ersatz-Ausrüstung aus dem Rucksack, Tränke bleiben
  const h = sel;
  for (let i = h.inv.length - 1; i >= 0; i--) if (!ITEMS[h.inv[i]].use && canStash(h.inv[i])) stash.push(h.inv.splice(i, 1)[0]);
  sfx('win'); saveGear();
}
function saveSet(n) { const h = sel; h.sets[n] = Object.assign({}, h.eq); floats.push({ x: h.x, y: h.y, h: 30, t: 1, txt: 'Set ' + (n + 1) + ' gespeichert', c: 14 }); saveGear(); }
function wearSet(n) {                              // holt die Teile aus Rucksack oder Truhe, Getragenes kommt in die Truhe
  const h = sel, s = h.sets[n], miss = [];
  if (!s) return;
  for (const k of EQ) {
    const id = s[k];
    if (!id || h.eq[k] === id) continue;
    let j = h.inv.indexOf(id), from = h.inv;
    if (j < 0) { j = stash.indexOf(id); from = stash; }
    if (j < 0) { miss.push(ITEMS[id].name); continue; }
    from.splice(j, 1);
    if (h.eq[k]) { if (canStash(h.eq[k])) stash.push(h.eq[k]); else h.inv.push(h.eq[k]); }
    h.eq[k] = id;
  }
  heroStats(h); sfx('win'); saveGear();
  floats.push({ x: h.x, y: h.y, h: 30, t: 1.4, txt: miss.length ? 'Fehlt: ' + miss.join(', ') : 'Set ' + (n + 1) + ' angelegt', c: miss.length ? 6 : 14 });
}

// ---------- Truhe in der Welt ----------
HOOKS.mesh.push(m => {
  for (const c of chests()) if (inView(c.x, c.y)) {
    m.box(c.x - 5, 0, c.y - 3.5, c.x + 5, 6, c.y + 3.5, 4);           // Holzkiste
    m.box(c.x - 5.3, 5.5, c.y - 3.8, c.x + 5.3, 7.5, c.y + 3.8, 1);   // Deckel
    m.box(c.x - 1, 3, c.y + 3.5, c.x + 1, 6.5, c.y + 3.9, 14);       // Schloss
  }
});
HOOKS.cmd.unshift((wx, wy) => {                    // Truhe öffnet nur, wenn der Held davor steht; sonst normal laufen
  const c = chestAt(wx, wy);
  if (!c || !heroView() || dist(sel, c) > CHEST_R) return false;
  gearWin = true; return true;
});
HOOKS.left.unshift((wx, wy) => { const c = chestAt(wx, wy); if (!c) return false; if (dist(sel, c) <= CHEST_R) gearWin = true; return true; });
HOOKS.update.push(() => {
  const h = sel;
  if (gearWin && (!nearChest(h) || h.hp <= 0)) gearWin = false;       // weggelaufen: Fenster zu
});

// ---------- Fenster ----------
const GS = 36, GP = 4;                             // Platzgröße, Abstand
function gearLayout() {
  const w = Math.min(W - 12, 6 * (GS + GP) + 24), x = (W - w) / 2, cols = 6, ox = x + (w - cols * (GS + GP) + GP) / 2;
  const h = 34 + 18 + GS + 18 + GS + 18 + 4 * (GS + GP) + 8 + 32 + 36 + 18 + SETS * 38 + 12 + 44, y = Math.max(8, (H - h) / 2 - 34);
  let yy = y + 34;
  const L = { x, y, w, h, ox, close: [x + w - 34, y + 4, 30, 26] };
  L.eqY = yy + 16; yy += 18 + GS;
  L.bagY = yy + 16; yy += 18 + GS;
  L.stY = yy + 16; yy += 18 + 4 * (GS + GP);
  L.drop = [x + 12, yy + 6, w - 24, 30]; yy += 36;
  L.sell = [x + 12, yy + 6, w - 24, 30]; yy += 40;
  L.setY = yy + 14;
  return L;
}
const cell = (L, row, i) => [L.ox + (i % 6) * (GS + GP), row + (i / 6 | 0) * (GS + GP), GS, GS];
const setBtns = (L, n) => { const y = L.setY + n * 38, bw = 74; return { save: [L.x + L.w - 12 - 2 * bw - 6, y, bw, 32], wear: [L.x + L.w - 12 - bw, y, bw, 32], y }; };
function drawSlot(r, id, frame) {
  g.fillStyle = PAL[frame]; g.fillRect(r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2);
  g.fillStyle = PAL[1]; g.fillRect(r[0], r[1], r[2], r[3]);
  if (id) drawIcon(id, r[0], r[1], r[2]);
}
function btn(r, t, ok = true) {
  g.fillStyle = PAL[ok ? 3 : 1]; g.fillRect(r[0], r[1], r[2], r[3]);
  g.fillStyle = PAL[ok ? 15 : 10]; g.font = '12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(t, r[0] + r[2] / 2, r[1] + r[3] / 2 + 1);
}
HOOKS.ui.push(() => {
  if (R3 && heroView()) for (const c of chests()) if (inView(c.x, c.y)) {   // Name über der Truhe
    const [sx, sy] = toScreen(c.x, c.y, 16);
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '11px monospace';
    if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText('Truhe', sx + 1, sy + 1); g.fillStyle = PAL[14]; g.fillText('Truhe', sx, sy); }
  }
  if (R3) for (const n of nodes) if (inView(n.x, n.y)) {          // FX7: Name über Goldmine, Steinbruch, Eisenader
    const [sx, sy] = toScreen(n.x, n.y, 18), t = NODE_T[n.res].name;
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = (heroView() ? 11 : 9) + 'px monospace';
    if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText(t, sx + 1, sy + 1); g.fillStyle = PAL[NODE_T[n.res].c]; g.fillText(t, sx, sy); }
  }
  if (!gearWin) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const L = gearLayout(), h = sel;
  g.fillStyle = PAL[0]; g.fillRect(L.x - 2, L.y - 2, L.w + 4, L.h + 4); g.fillStyle = PAL[2]; g.fillRect(L.x, L.y, L.w, L.h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL[15]; g.font = 'bold 15px monospace';
  g.fillText('Truhe · ' + stash.length + ' Teile', L.x + L.w / 2, L.y + 18);
  btn(L.close, '✕');
  const label = (t, y) => { g.textAlign = 'left'; g.fillStyle = PAL[10]; g.font = '11px monospace'; g.fillText(t, L.ox, y - 9); };
  label('Angelegt (antippen = in die Truhe)', L.eqY);
  EQ.forEach((k, i) => drawSlot(cell(L, L.eqY, i), h.eq[k], 14));
  label('Rucksack (antippen = in die Truhe)', L.bagY);
  for (let i = 0; i < INV; i++) drawSlot(cell(L, L.bagY, i), h.inv[i], 0);
  label('Truhe (antippen = in den Rucksack)', L.stY);
  const ks = kinds();
  for (let i = 0; i < STASH; i++) { const r = cell(L, L.stY, i), n = ks[i] ? stash.filter(x => x === ks[i]).length : 0; drawSlot(r, ks[i], 0);
    if (n > 1) { g.textAlign = 'right'; g.font = 'bold 10px monospace'; g.fillStyle = PAL[0]; g.fillText('×' + n, r[0] + r[2] - 1, r[1] + r[3] - 5); g.fillStyle = PAL[15]; g.fillText('×' + n, r[0] + r[2] - 2, r[1] + r[3] - 6); } }
  btn(L.sell, spareGold() ? 'Überzählige verkaufen (+' + spareGold() + ' Gold)' : 'Nichts überzählig', spareGold() > 0);
  g.textAlign = 'center'; g.fillStyle = PAL[10]; g.font = '10px monospace';   // SB1: Kampfwerte des Helden
  g.fillText('Rüstung ' + Math.round(h.armor) + ' · Magieres. ' + Math.round(h.mr) + ' · Zähigkeit ' + h.ten + ' %', L.x + L.w / 2, L.y + L.h - 40);
  g.fillText('Durchschlag ' + h.leth + ' · Durchdr. ' + h.apenPct + ' % · Krit ' + h.crit + ' %', L.x + L.w / 2, L.y + L.h - 26);
  g.fillText('Magiedurchdringung ' + h.mpen + ' · Zaubertempo ' + mod(h, 'cdPct'), L.x + L.w / 2, L.y + L.h - 12);
  btn(L.drop, 'Alles ablegen (Tränke bleiben)', h.inv.some(id => !ITEMS[id].use));
  for (let n = 0; n < SETS; n++) {
    const B = setBtns(L, n), s = h.sets[n];
    g.textAlign = 'left'; g.fillStyle = PAL[15]; g.font = '12px monospace'; g.fillText('Set ' + (n + 1), L.x + 12, B.y + 16);
    if (s) EQ.forEach((k, i) => { if (s[k]) drawIcon(s[k], L.x + 54 + i * 18, B.y + 7, 18); });
    else { g.fillStyle = PAL[10]; g.font = '10px monospace'; g.fillText('leer', L.x + 56, B.y + 16); }
    btn(B.save, 'Speichern'); btn(B.wear, 'Anlegen', !!s);
  }
});
HOOKS.down.unshift((sx, sy) => {
  if (!gearWin) return false;
  const L = gearLayout(), h = sel;
  if (inBox(sx, sy, L.close) || !inBox(sx, sy, [L.x, L.y, L.w, L.h])) { gearWin = false; return true; }
  EQ.forEach((k, i) => { if (inBox(sx, sy, cell(L, L.eqY, i))) eqToStash(k); });
  for (let i = 0; i < INV; i++) if (inBox(sx, sy, cell(L, L.bagY, i))) bagToStash(i);
  for (let i = 0; i < STASH; i++) if (inBox(sx, sy, cell(L, L.stY, i))) stashToBag(i);
  if (inBox(sx, sy, L.drop)) dropAll();
  if (inBox(sx, sy, L.sell)) sellSpare();
  for (let n = 0; n < SETS; n++) { const B = setBtns(L, n); if (inBox(sx, sy, B.save)) saveSet(n); if (inBox(sx, sy, B.wear) && h.sets[n]) wearSet(n); }
  return true;                                     // offenes Fenster schluckt alle Tipps
});

// ---------- IT1: Wirkung der großen Gegenstände ----------
const _hitG = hit;
hit = function (t, dmg, src, crit) {
  if (src && src.eq && t && foeStructs.includes(t)) { const k = bonus(src, 'siege'); if (k) dmg = Math.round(dmg * (1 + k / 100)); }   // Mauerbrecher
  if (t && t.eq && t.hp > 0) {
    if (!(t.phx > 0) && bonus(t, 'revive') && dmg >= t.hp) {                       // Phönixfeder: tödlicher Treffer wird abgefangen
      t.phx = 180; t.hp = Math.round(t.maxHp * 0.4); t.flash = 0.3; sfx('win'); floats.push({ x: t.x, y: t.y, h: 40, t: 1.6, txt: 'Phönixfeder!', c: 9 }); return; }
    const th = bonus(t, 'thorns');                                                  // Dornenpanzer: Nahkämpfer bekommen einen Teil zurück
    if (th && src && src.enemy && src.hp > 0 && dist(src, t) < 40) _hitG(src, Math.max(1, Math.round(dmg * th / 100)), t, false);
  }
  return _hitG(t, dmg, src, crit);
};
HOOKS.update.push(dt => { for (const h of heroes) { if (h.phx > 0) h.phx -= dt; const r = bonus(h, 'hpRegen'); if (r && h.hp > 0 && h.hp < h.maxHp) h.hp = Math.min(h.maxHp, h.hp + h.maxHp * r / 100 * dt); } });   // Trollherz
