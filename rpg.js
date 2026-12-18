// Fantasy – Stufe 2: Rollenspiel-Teil (Erfahrung und Level, Fähigkeiten, Beute, Speichern).
// Wird nach game.js geladen und hängt sich über update/draw-Haken ein.
'use strict';

// ---------- Erfahrung und Level (L1) ----------
const LVL_XP = [100, 150, 200, 260, 330, 410, 500, 600, 720];   // Erfahrung von Level n auf n+1
const LVL_MAX = 10;                                               // Levelgrenze Kapitel 1
const PER_LVL = { hp: 20, dmg: 2 };                               // Zuwachs pro Level
const XP_R = 160;                                                 // Helden in diesem Umkreis bekommen Erfahrung
const bonus = (h, k) => 0;                                        // Ausrüstung (kommt mit I1)
// Werte eines Helden aus Level (+ Ausrüstung) neu berechnen. Leben bleibt anteilig.
function heroStats(h) {
  const l = h.lvl - 1, st = STATS.hero, f = h.maxHp ? h.hp / h.maxHp : 1;
  h.maxHp = st.hp + PER_LVL.hp * l + bonus(h, 'hp');
  h.dmg = st.dmg + PER_LVL.dmg * l + bonus(h, 'dmg');
  if (h.hp > 0) h.hp = Math.round(h.maxHp * f);
}
for (const h of heroes) { h.lvl = 1; h.xp = 0; heroStats(h); }
function onKill(e) {
  for (const h of heroes) if (h.hp > 0 && dist(h, e) < XP_R) gainXp(h, e.st.xp);
}
function gainXp(h, n) {
  if (h.lvl >= LVL_MAX) return;
  h.xp += n;
  floats.push({ x: h.x, y: h.y, h: 30, t: 1, txt: '+' + n + ' EP', c: 13 });
  while (h.lvl < LVL_MAX && h.xp >= LVL_XP[h.lvl - 1]) { h.xp -= LVL_XP[h.lvl - 1]; h.lvl++; levelUp(h); }
  if (h.lvl >= LVL_MAX) h.xp = 0;
}
function levelUp(h) {
  heroStats(h); h.hp = h.maxHp; h.lvlFx = 1.5;
  sfx('win');
  floats.push({ x: h.x, y: h.y, h: 38, t: 1.6, txt: 'Level ' + h.lvl + '!', c: 14 });
}

// ---------- Haken für game.js ----------
function updateRpg(dt) {
  for (const h of heroes) h.lvlFx = Math.max(0, (h.lvlFx || 0) - dt);
}
// 3D-Effekte: Lichtsäule beim Level-Aufstieg.
function rpgMesh(m) {
  const t = performance.now() / 1000;
  for (const h of heroes) if (h.lvlFx > 0 && h.hp > 0) {
    const k = Math.min(1, h.lvlFx);
    m.cone(h.x, h.y, 9 * k, 0, 70 * k, 6, t * 4, 14);
    m.cone(h.x, h.y, 5 * k, 0, 90 * k, 5, -t * 6, 15);
  }
}
// Porträt-Zusatz: Level-Zahl und Erfahrungsbalken.
function drawRpg() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  heroes.forEach((h, i) => {
    const [x, y] = slot(i), sz = BAR.size;
    g.fillStyle = PAL[0]; g.fillRect(x + sz - 16, y, 16, 14);
    g.fillStyle = PAL[14]; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(h.lvl, x + sz - 8, y + 7);
    const f = h.lvl >= LVL_MAX ? 1 : h.xp / LVL_XP[h.lvl - 1];
    g.fillStyle = PAL[0]; g.fillRect(x + sz + 3, y, 4, sz);
    g.fillStyle = PAL[13]; g.fillRect(x + sz + 3, y + sz - Math.round(sz * f), 4, Math.round(sz * f));
  });
}
