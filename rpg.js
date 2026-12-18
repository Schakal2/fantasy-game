// Fantasy – Stufe 2: Rollenspiel-Teil (Erfahrung und Level, Fähigkeiten, Beute, Speichern).
// Wird nach game.js geladen und hängt sich über update/draw-Haken ein.
'use strict';

// ---------- Erfahrung und Level (L1) ----------
const LVL_XP = [100, 150, 200, 260, 330, 410, 500, 600, 720];   // Erfahrung von Level n auf n+1
const LVL_MAX = 10;                                               // Levelgrenze Kapitel 1
const PER_LVL = { hp: 20, dmg: 2, mana: 10 };                     // Zuwachs pro Level
const MANA = 60, MANA_REGEN = 4;                                  // Grund-Mana, Aufladen pro Sekunde
const XP_R = 160;                                                 // Helden in diesem Umkreis bekommen Erfahrung
const bonus = (h, k) => (h.inv || []).reduce((n, id) => n + (ITEMS[id][k] || 0), 0);   // Ausrüstung im Inventar
// Werte eines Helden aus Level (+ Ausrüstung) neu berechnen. Leben bleibt anteilig.
function heroStats(h) {
  const l = h.lvl - 1, st = STATS.hero, f = h.maxHp ? h.hp / h.maxHp : 1;
  h.maxHp = st.hp + PER_LVL.hp * l + bonus(h, 'hp');
  h.dmg = st.dmg + PER_LVL.dmg * l + bonus(h, 'dmg');
  h.maxMana = MANA + PER_LVL.mana * l + bonus(h, 'mana');
  h.mana = Math.min(h.mana ?? h.maxMana, h.maxMana);
  if (!h.dash) h.speed = st.speed + bonus(h, 'speed');
  if (h.hp > 0) h.hp = Math.round(h.maxHp * f);
}
for (const h of heroes) { h.lvl = 1; h.xp = 0; heroStats(h); }
function onKill(e) {
  for (const h of heroes) if (h.hp > 0 && dist(h, e) < XP_R) gainXp(h, e.st.xp);
  gold += e.st.gold;
  floats.push({ x: e.x, y: e.y, h: 14, t: 1, txt: '+' + e.st.gold + ' Gold', c: 14 });
  questKill(e);                                    // Quest-Fortschritt (quest.js)
  if (Math.random() < DROP) loot.push({ x: e.x, y: e.y, id: DROPS[(Math.random() * DROPS.length) | 0], t: LOOT_TIME });
}
function gainXp(h, n) {
  if (h.lvl >= LVL_MAX) return;
  h.xp += n;
  floats.push({ x: h.x, y: h.y, h: 30, t: 1, txt: '+' + n + ' EP', c: 13 });
  while (h.lvl < LVL_MAX && h.xp >= LVL_XP[h.lvl - 1]) { h.xp -= LVL_XP[h.lvl - 1]; h.lvl++; levelUp(h); }
  if (h.lvl >= LVL_MAX) h.xp = 0;
}
function levelUp(h) {
  heroStats(h); h.hp = h.maxHp; h.mana = h.maxMana; h.lvlFx = 1.5;
  sfx('win');
  floats.push({ x: h.x, y: h.y, h: 38, t: 1.6, txt: 'Level ' + h.lvl + '!', c: 14 });
}

// ---------- Fähigkeiten Q W E R (F1) ----------
// dmg = Vielfaches des Schadens, cd = Abklingzeit (s), mana = Kosten, lvl = ab Level
const SKILLS = {
  Q: { name: 'Hieb', short: 'Hieb',         dmg: 2.5, cd: 5,  mana: 15, lvl: 1 },   // starker Schlag aufs Ziel
  W: { name: 'Schlachtruf', short: 'Ruf',  heal: 25, healLvl: 5, r: 64, cd: 12, mana: 25, lvl: 1 },   // heilt Helden in der Nähe
  E: { name: 'Ansturm', short: 'Sturm',      dmg: 1.5, r: 96, cd: 8, mana: 20, lvl: 1 },   // Sprung zum Gegner
  R: { name: 'Wirbelwind', short: 'Wirbel',   dmg: 0.6, r: 24, time: 2, tick: 0.25, cd: 30, mana: 40, lvl: 6 },   // Schaden rundum
};
const KEYS = ['Q', 'W', 'E', 'R'];
const rings = [];                     // Effekt-Ringe auf dem Boden {x, y, r, t}
for (const h of heroes) h.cds = { Q: 0, W: 0, E: 0, R: 0 };
const nearestFoe = (h, r) => { let b = null, bd = r; for (const e of enemies) { const d = dist(e, h); if (e.hp > 0 && d <= bd) { b = e; bd = d; } } return b; };
function say(h, txt) { floats.push({ x: h.x, y: h.y, h: 30, t: 0.9, txt, c: 10 }); }
function cast(k, h = sel) {
  const S = SKILLS[k];
  if (h.hp <= 0) return;
  if (h.lvl < S.lvl) return say(h, 'ab Level ' + S.lvl);
  if (h.cds[k] > 0) return;
  if (h.mana < S.mana) return say(h, 'Kein Mana');
  if (k === 'Q') {
    const t = h.target && h.target.hp > 0 && dist(h, h.target) <= h.st.range + 6 ? h.target : nearestFoe(h, h.st.range + 6);
    if (!t) return say(h, 'Kein Ziel');
    hit(t, Math.round(h.dmg * S.dmg), h); h.swing = 0.25; h.target = t;
  }
  if (k === 'W') {
    for (const o of heroes) if (o.hp > 0 && dist(o, h) <= S.r) {
      const n = S.heal + S.healLvl * h.lvl; o.hp = Math.min(o.maxHp, o.hp + n);
      floats.push({ x: o.x, y: o.y, h: 26, t: 0.9, txt: '+' + n, c: 11 });
    }
    rings.push({ x: h.x, y: h.y, r: S.r, t: 0.5, c: 11 });
  }
  if (k === 'E') {
    const t = h.target && h.target.hp > 0 && dist(h, h.target) <= S.r ? h.target : nearestFoe(h, S.r);
    if (!t) return say(h, 'Kein Ziel');
    h.target = t; h.dash = t; h.speed = STATS.hero.speed * 4 + bonus(h, 'speed'); h.cool = 0;
  }
  if (k === 'R') { h.spin = S.time; h.spinTick = 0; }
  h.mana -= S.mana; h.cds[k] = S.cd;
  sfx('swing');
}
function updateSkills(h, dt) {
  for (const k of KEYS) h.cds[k] = Math.max(0, h.cds[k] - dt);
  if (h.hp <= 0) { h.dash = null; h.spin = 0; return; }
  h.mana = Math.min(h.maxMana, h.mana + MANA_REGEN * dt);
  if (h.dash) {                                    // Ansturm: schnell hin, Treffer bei Ankunft
    const t = h.dash;
    if (t.hp <= 0 || !h.target) { h.dash = null; h.speed = STATS.hero.speed + bonus(h, 'speed'); }
    else if (dist(h, t) <= h.st.range) {
      hit(t, Math.round(h.dmg * SKILLS.E.dmg), h); h.swing = 0.25;
      h.dash = null; h.speed = STATS.hero.speed + bonus(h, 'speed');
    }
  }
  if (h.spin > 0) {                                // Wirbelwind: alle 0,25 s Schaden rundum
    const S = SKILLS.R;
    h.spin -= dt; h.spinTick -= dt;
    if (h.spinTick <= 0) {
      h.spinTick = S.tick;
      for (const e of enemies) if (e.hp > 0 && dist(e, h) <= S.r) hit(e, Math.max(1, Math.round(h.dmg * S.dmg)), h);
      rings.push({ x: h.x, y: h.y, r: S.r, t: 0.25, c: 15 });
    }
  }
}
// Knöpfe: Bogen um die Ecke unten rechts.
const BTN_R = 26;
const btnPos = i => { const a = Math.PI / 2 * i / 3; return [W - 36 - 110 * Math.cos(a), H - 36 - 110 * Math.sin(a)]; };
const btnAt = (sx, sy) => KEYS.findIndex((k, i) => { const [x, y] = btnPos(i); return Math.hypot(sx - x, sy - y) <= BTN_R + 4; });
function drawSkills() {
  const h = sel;
  KEYS.forEach((k, i) => {
    const [x, y] = btnPos(i), S = SKILLS[k], cd = h.cds[k], locked = h.lvl < S.lvl, poor = h.mana < S.mana;
    g.fillStyle = PAL[0]; g.beginPath(); g.arc(x, y, BTN_R + 2, 0, 7); g.fill();
    g.fillStyle = locked ? PAL[3] : PAL[2]; g.beginPath(); g.arc(x, y, BTN_R, 0, 7); g.fill();
    if (cd > 0) {                                  // Abklingzeit: dunkles Tortenstück
      g.fillStyle = 'rgba(20,12,28,.7)'; g.beginPath(); g.moveTo(x, y);
      g.arc(x, y, BTN_R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cd / S.cd); g.fill();
    }
    g.strokeStyle = PAL[locked || poor || cd > 0 ? 3 : 14]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, BTN_R, 0, 7); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = PAL[poor && !locked ? 8 : 15]; g.font = 'bold 18px monospace';
    g.fillText(cd > 0 ? Math.ceil(cd) : k, x, y - 3);
    g.font = '9px monospace'; g.fillStyle = PAL[10];
    g.fillText(locked ? 'Lv' + S.lvl : S.short, x, y + 13);
  });
}
// Taste auf dem PC.
window.addEventListener('keydown', e => { const k = e.key.toUpperCase(); if (KEYS.includes(k) && !e.repeat) cast(k); });
// Fingerdruck auf einen Knopf: sofort auslösen (zählt nicht als Tippen/Zoom, Joystick läuft weiter).
function rpgDown(sx, sy) {
  if (shopOpen) { shopTap(sx, sy); return true; }   // offener Laden schluckt alle Tipps
  if (questDown(sx, sy)) return true;               // Quest-Fenster / Quest-Anzeige
  const s = slotAt(sx, sy);
  if (s >= 0) { useItem(sel, s); return true; }
  const i = btnAt(sx, sy);
  if (i < 0) return false;
  cast(KEYS[i]);
  return true;
}

// ---------- Gold, Beute, Inventar, Händler (I1) ----------
// Ausrüstung wirkt, solange sie im Inventar liegt. Tränke: antippen = trinken.
const ITEMS = {
  potion: { name: 'Heiltrank',   info: '+60 Leben',  price: 25,  use: { hp: 60 },   c: 6 },
  ether:  { name: 'Manatrank',   info: '+50 Mana',   price: 20,  use: { mana: 50 }, c: 8 },
  sword:  { name: 'Langschwert', info: '+6 Schaden', price: 120, dmg: 6,   c: 10 },
  armor:  { name: 'Kettenhemd',  info: '+40 Leben',  price: 120, hp: 40,   c: 7 },
  boots:  { name: 'Stiefel',     info: '+12 Tempo',  price: 80,  speed: 12, c: 4 },
  ring:   { name: 'Manaring',    info: '+30 Mana',   price: 90,  mana: 30, c: 14 },
};
const DROP = 0.25;                                   // Chance auf eine Truhe pro besiegtem Gegner
const DROPS = ['potion', 'potion', 'ether', 'sword', 'armor', 'boots', 'ring'];
const LOOT_TIME = 120;                               // Sekunden, bis eine Truhe verschwindet
const INV = 6;                                       // Plätze pro Held
let gold = 0;
const loot = [];                                     // Truhen am Boden {x, y, id, t}
for (const h of heroes) h.inv = [];
function give(h, id) {
  if (h.inv.length >= INV) { say(h, 'Inventar voll'); return false; }
  h.inv.push(id); heroStats(h);
  floats.push({ x: h.x, y: h.y, h: 30, t: 1.2, txt: ITEMS[id].name, c: 14 });
  return true;
}
function useItem(h, i) {
  const it = ITEMS[h.inv[i]];
  if (!it) return;
  if (!it.use) return say(h, it.name + ' ' + it.info);       // Ausrüstung: nur Hinweis
  if (h.hp <= 0) return;
  if (it.use.hp) h.hp = Math.min(h.maxHp, h.hp + it.use.hp);
  if (it.use.mana) h.mana = Math.min(h.maxMana, h.mana + it.use.mana);
  floats.push({ x: h.x, y: h.y, h: 26, t: 0.9, txt: it.info, c: it.use.hp ? 11 : 8 });
  h.inv.splice(i, 1); heroStats(h); sfx('win');
}
function updateLoot(dt) {
  for (let i = loot.length - 1; i >= 0; i--) {
    const l = loot[i];
    if ((l.t -= dt) <= 0) { loot.splice(i, 1); continue; }
    const h = heroes.find(h => h.hp > 0 && dist(h, l) < 10);
    if (h && give(h, l.id)) loot.splice(i, 1);
  }
}
// Händler am Lagerfeuer.
const merchant = { kind: 'merchant', x: CAMP[0] - 24, y: CAMP[1] - 2, hp: 1, maxHp: 1, face: 1, swing: 0, anim: 0, rd: Math.PI / 2, st: { range: 0 } };
const SHOP = Object.keys(ITEMS);
let shopOpen = false;
const SHOP_R = 40;                                   // so nah muss der Held am Händler stehen
// Tipp in die Welt: Händler? -> hinlaufen bzw. Laden öffnen. true = Tipp verbraucht.
function rpgCommand(wx, wy) {
  if (questCommand(wx, wy)) return true;            // Questgeber (quest.js)
  if (!(Math.abs(wx - merchant.x) < 10 && wy > merchant.y - 22 && wy < merchant.y + 5)) return false;
  if (dist(sel, merchant) <= SHOP_R) shopOpen = true;
  else { sel.target = null; sel.tx = merchant.x; sel.ty = merchant.y + 8; sel.wantShop = true; }
  return true;
}
// Inventar-Leiste unten links (3 x 2).
const SLOT = 34;
const slotPos = i => [8 + (i % 3) * (SLOT + 4), H - 8 - (2 - (i / 3 | 0)) * (SLOT + 4)];
const slotAt = (sx, sy) => { for (let i = 0; i < INV; i++) { const [x, y] = slotPos(i); if (sx >= x && sx < x + SLOT && sy >= y && sy < y + SLOT) return i; } return -1; };
function drawIcon(id, x, y, s) {                    // kleine Symbole per Code
  const it = ITEMS[id], c = x + s / 2, m = y + s / 2;
  g.fillStyle = PAL[it.c]; g.strokeStyle = PAL[it.c]; g.lineWidth = 3;
  if (it.use) { g.fillRect(c - 2, y + 5, 4, 6); g.beginPath(); g.arc(c, m + 4, s / 4, 0, 7); g.fill(); }        // Flasche
  else if (id === 'sword') { g.beginPath(); g.moveTo(x + 7, y + s - 7); g.lineTo(x + s - 7, y + 7); g.stroke(); g.fillStyle = PAL[9]; g.fillRect(x + 8, y + s - 14, 7, 3); }
  else if (id === 'armor') { g.fillRect(c - 7, y + 8, 14, s - 14); g.fillRect(c - 11, y + 8, 22, 6); }
  else if (id === 'boots') { g.fillRect(c - 5, y + 7, 7, s - 14); g.fillRect(c - 5, y + s - 12, 14, 5); }
  else { g.beginPath(); g.arc(c, m, s / 4, 0, 7); g.stroke(); }                                                // Ring
}
function drawItems() {
  const h = sel;
  // Gold oben in der Mitte
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 15px monospace';
  g.fillStyle = PAL[0]; g.fillRect(W / 2 - 46, 8, 92, 24);
  g.fillStyle = PAL[14]; g.beginPath(); g.arc(W / 2 - 30, 20, 6, 0, 7); g.fill();
  g.fillText(gold, W / 2 + 6, 21);
  for (let i = 0; i < INV; i++) {
    const [x, y] = slotPos(i);
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, SLOT + 2, SLOT + 2);
    g.fillStyle = PAL[2]; g.fillRect(x, y, SLOT, SLOT);
    if (h.inv[i]) drawIcon(h.inv[i], x, y, SLOT);
  }
  if (R3) {                                         // Name über dem Händler
    const [sx, sy] = toScreen(merchant.x, merchant.y, 30);
    g.font = '11px monospace'; g.fillStyle = PAL[0]; g.fillText('Händler', sx + 1, sy + 1); g.fillStyle = PAL[14]; g.fillText('Händler', sx, sy);
  }
}
const SHOP_W = 270, ROW = 38;
const shopBox = () => { const h = 44 + SHOP.length * ROW + 48; return [(W - SHOP_W) / 2, (H - h) / 2, SHOP_W, h]; };
function drawShop() {
  const [x, y, w, hh] = shopBox();
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, hh + 4);
  g.fillStyle = PAL[2]; g.fillRect(x, y, w, hh);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = PAL[15]; g.font = 'bold 16px monospace'; g.fillText('Händler', x + w / 2, y + 22);
  SHOP.forEach((id, i) => {
    const it = ITEMS[id], ry = y + 44 + i * ROW, ok = gold >= it.price && sel.inv.length < INV;
    g.fillStyle = PAL[3]; g.fillRect(x + 8, ry, w - 16, ROW - 4);
    drawIcon(id, x + 10, ry + 1, ROW - 6);
    g.textAlign = 'left'; g.fillStyle = PAL[15]; g.font = '13px monospace'; g.fillText(it.name, x + 48, ry + 11);
    g.fillStyle = PAL[10]; g.font = '11px monospace'; g.fillText(it.info, x + 48, ry + 25);
    g.textAlign = 'right'; g.fillStyle = PAL[ok ? 14 : 6]; g.font = 'bold 13px monospace'; g.fillText(it.price, x + w - 14, ry + 17);
  });
  g.textAlign = 'center'; g.fillStyle = PAL[3]; g.fillRect(x + w / 2 - 60, y + hh - 40, 120, 30);
  g.fillStyle = PAL[15]; g.font = '14px monospace'; g.fillText('Schließen', x + w / 2, y + hh - 25);
}
function shopTap(sx, sy) {
  const [x, y, w, hh] = shopBox();
  if (sx < x || sx > x + w || sy < y || sy > y + hh || sy > y + hh - 44) { shopOpen = false; return; }   // außerhalb / Schließen
  const i = Math.floor((sy - y - 44) / ROW);
  if (i < 0 || i >= SHOP.length) return;
  const it = ITEMS[SHOP[i]];
  if (gold < it.price) return say(sel, 'Zu wenig Gold');
  if (give(sel, SHOP[i])) { gold -= it.price; sfx('win'); }
}

// ---------- Speichern (P1) ----------
// Gespeichert werden Level, Erfahrung, Inventar je Held und das Gold (alle 2 s und beim Verlassen).
const SAVE_KEY = 'fantasy-save-1';
let saveT = 0;
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, gold, heroes: heroes.map(h => ({ lvl: h.lvl, xp: h.xp, inv: h.inv })) })); } catch (e) {}
}
function loadGame() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {}
  if (!d || d.v !== 1) return;
  gold = d.gold | 0;
  d.heroes.forEach((o, i) => {
    const h = heroes[i]; if (!h) return;
    h.lvl = Math.min(LVL_MAX, Math.max(1, o.lvl | 0)); h.xp = o.xp | 0;
    h.inv = (o.inv || []).filter(id => ITEMS[id]).slice(0, INV);
    heroStats(h); h.hp = h.maxHp; h.mana = h.maxMana;
  });
}
// Löscht alle Spielstände (Held und Kapitel); die Steuerungs-Wahl bleibt.
function resetSave() {
  saveGame = saveQuest = () => {};             // nichts mehr schreiben, bevor die Seite neu lädt
  for (const k of Object.keys(localStorage)) if (k.startsWith('fantasy-')) localStorage.removeItem(k);
  location.reload();
}
loadGame();
window.addEventListener('pagehide', () => saveGame());

// ---------- Haken für game.js ----------
function updateRpg(dt) {
  for (const h of heroes) { h.lvlFx = Math.max(0, (h.lvlFx || 0) - dt); updateSkills(h, dt); }
  for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t -= dt) <= 0) rings.splice(i, 1);
  updateLoot(dt);
  updateQuest(dt);
  if ((saveT -= dt) <= 0) { saveT = 2; saveGame(); }
  if (sel.wantShop && sel.tx === null) { sel.wantShop = false; if (dist(sel, merchant) <= SHOP_R + 8) shopOpen = true; }
  if (shopOpen && dist(sel, merchant) > SHOP_R + 20) shopOpen = false;
}
// 3D-Effekte: Lichtsäule beim Level-Aufstieg.
function rpgMesh(m) {
  const t = performance.now() / 1000;
  unitMesh(m, merchant, [9, 1]);
  questMesh(m);
  for (const l of loot) {                          // Truhe: Kasten, Deckel, goldenes Schloss
    m.box(l.x - 4, 0, l.y - 3, l.x + 4, 4, l.y + 3, 4);
    m.box(l.x - 4.3, 4, l.y - 3.3, l.x + 4.3, 6, l.y + 3.3, 9);
    m.box(l.x - 1, 2.5, l.y + 3, l.x + 1, 5, l.y + 3.6, 14);
  }
  for (const h of heroes) if (h.lvlFx > 0 && h.hp > 0) {
    const k = Math.min(1, h.lvlFx);
    m.cone(h.x, h.y, 9 * k, 0, 70 * k, 6, t * 4, 14);
    m.cone(h.x, h.y, 5 * k, 0, 90 * k, 5, -t * 6, 15);
  }
}
// Porträt-Zusatz: Level-Zahl, Erfahrungs- und Manabalken; Ringe; Mana über dem Held; Knöpfe.
function drawRpg() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const r of rings) {
    g.globalAlpha = Math.min(1, r.t * 3); g.strokeStyle = PAL[r.c]; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 20; i++) { const w = i / 20 * Math.PI * 2, [sx, sy] = toScreen(r.x + Math.cos(w) * r.r, r.y + Math.sin(w) * r.r * 0.8); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }
    g.stroke(); g.globalAlpha = 1;
  }
  if (R3) for (const h of heroes) if (h.hp > 0) {         // Manabalken unter dem Lebensbalken
    const [sx, sy, k] = toScreen(h.x, h.y, MODEL.hero.hp), w = Math.round(14 * k), bh = Math.max(2, Math.round(2 * k));
    const x = Math.round(sx - w / 2), y = Math.round(sy) + bh + 1;
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y, w + 2, Math.max(2, bh >> 1) + 1);
    g.fillStyle = PAL[8]; g.fillRect(x, y, Math.round(w * h.mana / h.maxMana), Math.max(2, bh >> 1));
  }
  drawSkills();
  drawItems();
  heroes.forEach((h, i) => {
    const [x, y] = slot(i), sz = BAR.size;
    g.fillStyle = PAL[0]; g.fillRect(x + sz - 16, y, 16, 14);
    g.fillStyle = PAL[14]; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(h.lvl, x + sz - 8, y + 7);
    const f = h.lvl >= LVL_MAX ? 1 : h.xp / LVL_XP[h.lvl - 1];
    g.fillStyle = PAL[0]; g.fillRect(x + sz + 3, y, 4, sz);
    g.fillStyle = PAL[13]; g.fillRect(x + sz + 3, y + sz - Math.round(sz * f), 4, Math.round(sz * f));
    g.fillStyle = PAL[0]; g.fillRect(x, y + sz + 1, sz, 4);
    g.fillStyle = PAL[8]; g.fillRect(x, y + sz + 1, Math.round(sz * h.mana / h.maxMana), 3);
  });
}
