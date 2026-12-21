// Fantasy – Stufe 2b: Individualisierung (Charakter-Editor, Rassen, Talente, sichtbare Ausrüstung).
// Wird nach quest.js geladen.
'use strict';

// ---------- Rassen, Farben, Köpfe (E2) ----------
// mods = kleiner Vorteil der Rasse; s/sy/wide = Größe, Höhe, Breite der Figur.
const RACES = {
  human: { name: 'Mensch', info: '+10 % Erfahrung', mods: { xpPct: 10 }, skin: 12, hair: 4, s: 1.25, sy: 1, wide: 1 },
  dwarf: { name: 'Zwerg', info: '+20 Leben', mods: { hp: 20 }, skin: 12, hair: 9, s: 1.25, sy: 0.8, wide: 1.25, beard: true },
  elf:   { name: 'Elf', info: '+8 Tempo', mods: { speed: 8 }, skin: 12, hair: 14, s: 1.25, sy: 1.12, wide: 0.9, ears: true },
  orc:   { name: 'Ork', info: '+2 Schaden', mods: { dmg: 2 }, skin: 11, hair: 0, s: 1.3, sy: 1.05, wide: 1.15, tusks: true },
};
const COLORS = [
  { name: 'Rot', c: [6, 1] }, { name: 'Blau', c: [8, 2] }, { name: 'Grün', c: [11, 5] }, { name: 'Orange', c: [9, 4] },
  { name: 'Grau', c: [10, 3] }, { name: 'Lila', c: [1, 0] },
  // E5: erspielt, nicht gekauft. lock(h) = Text, solange gesperrt.
  { name: 'Gold', c: [14, 9], lock: h => h.lvl < 5 ? 'Gold: ab Level 5' : '' },
  { name: 'Weiß', c: [15, 10], lock: () => chapter1() ? '' : 'Weiß: nach Kapitel 1' },
];
const chapter1 = () => typeof Q !== 'undefined' && Q.i >= CH1_LEN;   // Kapitel 1 abgeschlossen
const HEADS = [{ id: 'helm', name: 'Helm' }, { id: 'hair', name: 'Haare' }, { id: 'hood', name: 'Kapuze' },
  { id: 'grukk', name: 'Grukk', lock: () => chapter1() ? '' : 'Grukks Helm: nach Kapitel 1' }];
const CLASS_INFO = { warrior: 'Nahkampf, viel Leben', hunter: 'Bogen, Fernkampf', mage: 'Zauber, Einfrieren', summoner: 'ruft Begleiter, tauscht Platz' };
hero.look = { race: 'human', col: 0, head: 'helm', beard: false };
hero2.look = { race: 'elf', col: 1, head: 'hair', beard: false };

// ---------- Talentbäume (E3) ----------
// Pro Klasse 3 Äste × 4 Talente: [Name, Wert-Schlüssel, Wert pro Rang, max. Ränge]. Stufe i braucht 2·i Punkte im Ast.
const TALENTS = {
  warrior: [
    ['Waffen', [['Scharfe Klinge', 'dmgPct', 4, 3], ['Wuchtiger Hieb', 'qPct', 15, 3], ['Tödliche Stöße', 'crit', 4, 3], ['Klingensturm', 'rPct', 25, 1]]],
    ['Furor', [['Blutdurst', 'leech', 3, 3], ['Raserei', 'acdPct', 6, 3], ['Zorn', 'regen', 1, 3], ['Berserker', 'dmgPct', 10, 1]]],
    ['Schutz', [['Zähigkeit', 'hpPct', 5, 3], ['Dicke Haut', 'armor', 4, 3], ['Sammeln', 'healPct', 15, 3], ['Bollwerk', 'hpPct', 15, 1]]],
  ],
  hunter: [
    ['Treffsicherheit', [['Weitschuss', 'range', 8, 3], ['Kopfschuss', 'qPct', 15, 3], ['Adlerauge', 'crit', 5, 3], ['Sturmhagel', 'rPct', 25, 1]]],
    ['Überleben', [['Zäh', 'hpPct', 5, 3], ['Flinke Füße', 'speedPct', 4, 3], ['Feldscher', 'healPct', 15, 3], ['Ausweiden', 'leech', 5, 1]]],
    ['Wildnis', [['Schnellschuss', 'acdPct', 6, 3], ['Jagdinstinkt', 'dmgPct', 4, 3], ['Ruhe', 'regen', 1, 3], ['Rudelführer', 'cdPct', 15, 1]]],
  ],
  mage: [
    ['Feuer', [['Glut', 'dmgPct', 4, 3], ['Feuersbrunst', 'qPct', 15, 3], ['Entzünden', 'crit', 5, 3], ['Großer Meteor', 'rPct', 25, 1]]],
    ['Frost', [['Eisige Finger', 'acdPct', 6, 3], ['Permafrost', 'freezePct', 20, 3], ['Eisblock', 'hpPct', 5, 3], ['Frostrüstung', 'armor', 5, 1]]],
    ['Arkan', [['Arkane Ruhe', 'regen', 1.5, 3], ['Zeitkrümmung', 'cdPct', 5, 3], ['Arkane Macht', 'dmgPct', 3, 3], ['Manaquelle', 'manaPct', 20, 1]]],
  ],
  summoner: [
    ['Seelen', [['Seelenstoß', 'qPct', 15, 3], ['Dunkle Macht', 'dmgPct', 4, 3], ['Seelenraub', 'leech', 3, 3], ['Seelensturm', 'dmgPct', 10, 1]]],
    ['Bande', [['Starke Begleiter', 'petPct', 10, 3], ['Zäh', 'hpPct', 5, 3], ['Flinke Füße', 'speedPct', 4, 3], ['Rudelmeister', 'petPct', 20, 1]]],
    ['Geist', [['Ruhe', 'regen', 1.5, 3], ['Zeitkrümmung', 'cdPct', 5, 3], ['Weitsicht', 'range', 8, 3], ['Manaquelle', 'manaPct', 20, 1]]],
  ],
};
// Wirkung als Text (Wert, Fähigkeitsname)
function talText(h, k, v) {
  const S = skillsOf(h);
  const T = { dmgPct: '% Schaden', qPct: '% Schaden ' + S.Q.name, rPct: '% Schaden ' + S.R.name, crit: '% kritische Treffer', leech: '% Lebensraub',
    acdPct: '% Angriffstempo', regen: ' Mana pro Sek.', hpPct: '% Leben', armor: '% weniger Schaden', healPct: '% Heilung', range: ' Reichweite',
    speedPct: '% Tempo', cdPct: '% kürzere Abklingzeiten', freezePct: '% längeres Einfrieren', manaPct: '% Mana', petPct: '% stärkere Begleiter' };
  return '+' + v + T[k];
}
const talOf = h => (h.tal && h.tal.length === 3 ? h.tal : (h.tal = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]));
const talSpent = (h, b) => talOf(h)[b].reduce((a, r) => a + r, 0);
const talFree = h => h.lvl - 1 - [0, 1, 2].reduce((a, b) => a + talSpent(h, b), 0);   // 1 Punkt pro Level ab Level 2
// Kann der Spieler hier einen Punkt setzen? Liefert Grund-Text, wenn nicht.
function talBlock(h, b, i) {
  const t = TALENTS[h.cls][b][1][i];
  if (talOf(h)[b][i] >= t[3]) return 'Voll ausgebaut';
  if (talSpent(h, b) < 2 * i) return 'Braucht ' + 2 * i + ' Punkte in ' + TALENTS[h.cls][b][0];
  if (talFree(h) <= 0) return h.lvl < 2 ? 'Punkte ab Level 2' : 'Keine freien Punkte';
  return '';
}
function talentMods(h) {
  const o = {}; if (!h.tal || !TALENTS[h.cls]) return o;
  TALENTS[h.cls].forEach(([, list], b) => list.forEach(([, k, v], i) => { const r = (h.tal[b] || [])[i] || 0; if (r) o[k] = (o[k] || 0) + v * r; }));
  return o;
}
// Rasse + Talente zusammenzählen, Farben setzen, Werte und Figur neu berechnen.
function applyLook(h) {
  const L = h.look, tc = COLORS[L.col].c, mods = {};
  for (const src of [RACES[L.race].mods, talentMods(h)]) for (const k in src) mods[k] = (mods[k] || 0) + src[k];
  h.mods = mods;
  if (h.tc[0] !== tc[0] || h.tc[1] !== tc[1]) {            // 2D-Bilder (Porträt) in der neuen Farbe
    h.tc = tc; h.img = [makeSprite(SPR_HERO, ...tc), makeSprite(SPR_HERO_STEP, ...tc)]; h.white = null;
  }
  heroStats(h);
}
// 3D-Figur aus Rasse, Kopf, Bart und Klasse (wird von heroStats in rpg.js benutzt).
function lookModel(h) {
  const L = h.look, R = RACES[L.race];
  return Object.assign({}, MODEL.hero, {
    s: R.s, sy: R.sy, wide: R.wide, skin: R.skin, hairC: R.hair, head: L.head, hat: null,
    beard: L.beard || R.beard, ears: R.ears, tusks: R.tusks, weapon: CLASSES[h.cls].weapon, hp: Math.round(24 * R.sy) + 1,
    shoulders: !!(h.eq && h.eq.armor), boots: !!(h.eq && h.eq.boots), glow: !!(h.eq && h.eq.weapon),   // E4
  });
}

// ---------- Editor-Fenster ----------
let editor = null;                         // {h, step: 'Held 1 von 2' …, next}
let camLift = 0;                           // Kamera zeigt den Held im oberen Teil (Editor unten)
function openEditor(h, step, next) { select(h); editor = { h, step, next }; }
const ED_ROWS = ['Rasse', 'Klasse', 'Farbe', 'Kopf', 'Bart'];
const edW = () => Math.min(W - 16, 380);
const edBox = () => { const w = edW(), h = 40 + ED_ROWS.length * 38 + 34 + 46; return [(W - w) / 2, H - h - 8, w, h]; };
function edOptions(row) {
  const h = editor.h;
  if (row === 0) return Object.keys(RACES).map(k => ({ label: RACES[k].name, on: h.look.race === k, set: () => { h.look.race = k; } }));
  if (row === 1) return Object.keys(CLASSES).map(k => ({ label: CLASSES[k].name, on: h.cls === k, set: () => { if (h.cls !== k) { h.cls = k; resetTalents(h); h.cds = { Q: 0, W: 0, E: 0, R: 0 }; } } }));
  if (row === 2) return COLORS.map((c, i) => ({ swatch: c.c[0], on: h.look.col === i, lock: c.lock && c.lock(h), set: () => { h.look.col = i; } }));
  if (row === 3) return HEADS.map(o => ({ label: o.name, on: h.look.head === o.id, lock: o.lock && o.lock(h), set: () => { h.look.head = o.id; } }));
  return [{ label: 'Aus', on: !h.look.beard, set: () => { h.look.beard = false; } }, { label: 'An', on: h.look.beard, set: () => { h.look.beard = true; } }];
}
// Rechtecke der Knöpfe einer Zeile
function edCells(row) {
  const [x, y, w] = edBox(), ops = edOptions(row), x0 = x + 62, cw = (w - 70) / ops.length;
  return ops.map((o, i) => [x0 + i * cw + 2, y + 40 + row * 38, cw - 4, 32, o]);
}
function drawEditor() {
  if (talWin) drawTalents();
  drawLog();
  if (!editor) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [x, y, w, hh] = edBox(), h = editor.h;
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, hh + 4);
  g.fillStyle = PAL[2]; g.fillRect(x, y, w, hh);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = PAL[14]; g.font = 'bold 15px monospace';
  g.fillText('Held anpassen' + (editor.step ? ' – ' + editor.step : ''), x + w / 2, y + 20);
  ED_ROWS.forEach((name, r) => {
    g.textAlign = 'left'; g.fillStyle = PAL[10]; g.font = '12px monospace';
    g.fillText(name, x + 10, y + 40 + r * 38 + 17);
    for (const [cx, cy, cw, ch, o] of edCells(r)) {
      g.fillStyle = PAL[o.on ? 14 : 3]; g.fillRect(cx, cy, cw, ch);
      if (o.swatch !== undefined) { g.fillStyle = PAL[o.swatch]; g.fillRect(cx + 3, cy + 3, cw - 6, ch - 6); }
      if (o.lock) { g.globalAlpha = 0.6; g.fillStyle = PAL[0]; g.fillRect(cx, cy, cw, ch); g.globalAlpha = 1;   // gesperrt: abgedunkelt + Schloss
        const lx = o.swatch === undefined ? cx + cw - 9 : cx + cw / 2, ly = o.swatch === undefined ? cy + 8 : cy + ch / 2;
        g.fillStyle = PAL[10]; g.fillRect(lx - 4, ly - 1, 8, 7); g.strokeStyle = PAL[10]; g.lineWidth = 2; g.strokeRect(lx - 2.5, ly - 6, 5, 6); }
      if (o.swatch === undefined) { g.textAlign = 'center'; g.fillStyle = PAL[o.on ? 0 : o.lock ? 10 : 15]; g.font = (cw < 70 ? '11px' : '13px') + ' monospace'; g.fillText(o.label, cx + cw / 2, cy + ch / 2 + 1); }
    }
  });
  g.textAlign = 'center'; g.fillStyle = PAL[15]; g.font = '12px monospace';
  if (editor.hint) { g.fillStyle = PAL[9]; g.fillText(editor.hint, x + w / 2, y + hh - 62); }
  else g.fillText(RACES[h.look.race].name + ': ' + RACES[h.look.race].info + ' · ' + CLASSES[h.cls].name + ': ' + CLASS_INFO[h.cls], x + w / 2, y + hh - 62);
  g.fillStyle = PAL[11]; g.fillRect(x + w / 2 - 60, y + hh - 42, 120, 32);
  g.fillStyle = PAL[0]; g.font = 'bold 14px monospace'; g.fillText('Fertig', x + w / 2, y + hh - 25);
}
function editorTap(sx, sy) {
  const [x, y, w, hh] = edBox();
  if (sx >= x + w / 2 - 60 && sx < x + w / 2 + 60 && sy >= y + hh - 42 && sy < y + hh - 10) {   // Fertig
    const next = editor.next; editor = null; camLift = 0; saveChar(); cam.fly = 1.2;
    if (next) next();
    return;
  }
  ED_ROWS.forEach((_, r) => { for (const [cx, cy, cw, ch, o] of edCells(r)) if (sx >= cx && sx < cx + cw && sy >= cy && sy < cy + ch) { editor.hint = o.lock || ''; if (!o.lock) { o.set(); applyLook(editor.h); } } });
}
// Knöpfe „Held“ und „Talente“ über dem Inventar
const charBtn = i => { const [x, y] = slotPos(0); return [x + i * 56, y - 34, 52, 26]; };
const inBox = (sx, sy, [x, y, w, h]) => sx >= x && sx < x + w && sy >= y && sy < y + h;
function drawCharButtons() {
  ['Held', 'Talente', 'Log'].forEach((t, i) => {
    const [x, y, w, h] = charBtn(i);
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, w + 2, h + 2);
    g.fillStyle = PAL[2]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[15]; g.font = '12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + w / 2, y + h / 2 + 1);
  });
  const n = talFree(sel);                                    // freie Talentpunkte als Abzeichen
  if (n > 0) { const [x, y, w] = charBtn(1); g.fillStyle = PAL[14]; g.beginPath(); g.arc(x + w, y, 8, 0, 7); g.fill(); g.fillStyle = PAL[0]; g.font = 'bold 11px monospace'; g.fillText(n, x + w, y + 1); }
}

// ---------- Speichern ----------
const CSAVE = 'fantasy-char-1';
function saveChar() { try { localStorage.setItem(CSAVE, JSON.stringify({ v: 1, heroes: heroes.map(h => ({ look: h.look, cls: h.cls, tal: h.tal })) })); } catch (e) {} }
function loadChar() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(CSAVE)); } catch (e) {}
  if (!d || d.v !== 1) return false;
  d.heroes.forEach((o, i) => {
    const h = heroes[i]; if (!h || !o.look) return;
    if (RACES[o.look.race]) h.look.race = o.look.race;
    if (COLORS[o.look.col]) h.look.col = o.look.col;
    if (HEADS.some(x => x.id === o.look.head)) h.look.head = o.look.head;
    h.look.beard = !!o.look.beard;
    if (CLASSES[o.cls]) h.cls = o.cls;
    if (Array.isArray(o.tal) && o.tal.length === 3) h.tal = o.tal.map(a => [0, 1, 2, 3].map(i => Math.max(0, a[i] | 0)));
  });
  return true;
}
// Talente zurücksetzen (kostenlos).
function resetTalents(h) { h.tal = null; applyLook(h); }

// ---------- Talent-Fenster ----------
let talWin = null;                         // {h, b, i} = gewähltes Talent
const talBox = () => { const w = Math.min(W - 16, 380), h = 44 + 4 * 54 + 58 + 44; return [(W - w) / 2, Math.max(8, (H - h) / 2), w, h]; };
function talCell(b, i) { const [x, y, w] = talBox(), cw = (w - 16) / 3; return [x + 8 + b * cw + 2, y + 62 + i * 54, cw - 4, 46]; }
const talBtns = () => { const [x, y, w, h] = talBox(); return [[x + 10, y + h - 40, w / 2 - 15, 32], [x + w / 2 + 5, y + h - 40, w / 2 - 15, 32]]; };
function drawTalents() {
  const h = talWin.h, [x, y, w, hh] = talBox(), tree = TALENTS[h.cls];
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, hh + 4);
  g.fillStyle = PAL[2]; g.fillRect(x, y, w, hh);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = PAL[14]; g.font = 'bold 15px monospace';
  g.fillText('Talente – ' + CLASSES[h.cls].name + ' · ' + talFree(h) + ' frei', x + w / 2, y + 18);
  tree.forEach(([name, list], b) => {
    const [cx] = talCell(b, 0), cw = talCell(b, 0)[2];
    g.fillStyle = PAL[10]; g.font = '12px monospace'; g.fillText(name + ' ' + talSpent(h, b), cx + cw / 2, y + 44);
    list.forEach((t, i) => {
      const [tx, ty, tw, th] = talCell(b, i), r = talOf(h)[b][i], open = talSpent(h, b) >= 2 * i, sel = talWin.b === b && talWin.i === i;
      g.fillStyle = PAL[sel ? 15 : 0]; g.fillRect(tx - 1, ty - 1, tw + 2, th + 2);
      g.fillStyle = PAL[r ? 5 : open ? 3 : 1]; g.fillRect(tx, ty, tw, th);
      g.fillStyle = PAL[open ? 15 : 10]; g.font = (tw < 110 ? '10px' : '12px') + ' monospace'; g.fillText(t[0], tx + tw / 2, ty + 15);
      g.fillStyle = PAL[r >= t[3] ? 14 : open ? 12 : 10]; g.font = 'bold 13px monospace'; g.fillText(r + '/' + t[3], tx + tw / 2, ty + 33);
    });
  });
  // Info zum gewählten Talent
  g.font = '12px monospace'; g.fillStyle = PAL[15];
  if (talWin.b != null) {
    const t = tree[talWin.b][1][talWin.i], why = talBlock(h, talWin.b, talWin.i);
    g.fillText(t[0] + ': ' + talText(h, t[1], t[2]) + (t[3] > 1 ? ' pro Rang' : ''), x + w / 2, y + hh - 72);
    g.fillStyle = PAL[why ? 9 : 12]; g.fillText(why || 'Nochmal tippen: Punkt setzen', x + w / 2, y + hh - 54);
  } else g.fillText('Talent antippen: Wirkung sehen', x + w / 2, y + hh - 64);
  talBtns().forEach(([bx, by, bw, bh], i) => {
    g.fillStyle = PAL[i ? 11 : 3]; g.fillRect(bx, by, bw, bh);
    g.fillStyle = PAL[i ? 0 : 15]; g.font = 'bold 13px monospace'; g.fillText(i ? 'Schließen' : 'Zurücksetzen', bx + bw / 2, by + bh / 2 + 1);
  });
}
function talentTap(sx, sy) {
  const h = talWin.h, [rb, cb] = talBtns();
  if (inBox(sx, sy, cb)) { talWin = null; return; }
  if (inBox(sx, sy, rb)) { resetTalents(h); saveChar(); sfx('swing'); return; }
  for (let b = 0; b < 3; b++) for (let i = 0; i < 4; i++) if (inBox(sx, sy, talCell(b, i))) {
    if (talWin.b === b && talWin.i === i && !talBlock(h, b, i)) { talOf(h)[b][i]++; applyLook(h); saveChar(); sfx('win'); }
    else { talWin.b = b; talWin.i = i; }
    return;
  }
}

// ---------- Haken ----------
function charDown(sx, sy) {
  if (editor) { editorTap(sx, sy); return true; }
  if (talWin) { talentTap(sx, sy); return true; }
  if (logWin) { logTap(sx, sy); return true; }
  if (!heroView()) return false;
  if (inBox(sx, sy, charBtn(2))) { openLog(); return true; }
  if (inBox(sx, sy, charBtn(0))) { openEditor(sel); return true; }
  if (inBox(sx, sy, charBtn(1))) { talWin = { h: sel, b: null, i: null }; return true; }
  return false;
}
function updateChar(dt) {
  if (!editor) return;
  editor.h.rd = (editor.h.rd ?? 0) + dt * 0.8;              // Figur dreht sich langsam
  cam.zoom = zMax(); camLift = (edBox()[3] / 2) / cam.zoom;  // Held oberhalb des Fensters
}
function drawChar() { if (heroView()) drawCharButtons(); }

// Start: gespeicherten Held laden – sonst Editor für beide Helden nacheinander öffnen.
const hadChar = loadChar();
for (const h of heroes) applyLook(h);
for (const h of heroes) { h.hp = h.maxHp; h.mana = h.maxMana; }
if (!hadChar) openEditor(hero, 'Held 1 von 2', () => openEditor(hero2, 'Held 2 von 2', () => { select(hero); cam.fly = 1.2; }));
