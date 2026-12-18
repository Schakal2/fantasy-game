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
];
const HEADS = [{ id: 'helm', name: 'Helm' }, { id: 'hair', name: 'Haare' }, { id: 'hood', name: 'Kapuze' }];
const CLASS_INFO = { warrior: 'Nahkampf, viel Leben', hunter: 'Bogen, Fernkampf', mage: 'Zauber, Einfrieren' };
hero.look = { race: 'human', col: 0, head: 'helm', beard: false };
hero2.look = { race: 'elf', col: 1, head: 'hair', beard: false };

// Talent-Boni (E3) – vorerst keine.
function talentMods(h) { return {}; }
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
  if (row === 2) return COLORS.map((c, i) => ({ swatch: c.c[0], on: h.look.col === i, set: () => { h.look.col = i; } }));
  if (row === 3) return HEADS.map(o => ({ label: o.name, on: h.look.head === o.id, set: () => { h.look.head = o.id; } }));
  return [{ label: 'Aus', on: !h.look.beard, set: () => { h.look.beard = false; } }, { label: 'An', on: h.look.beard, set: () => { h.look.beard = true; } }];
}
// Rechtecke der Knöpfe einer Zeile
function edCells(row) {
  const [x, y, w] = edBox(), ops = edOptions(row), x0 = x + 62, cw = (w - 70) / ops.length;
  return ops.map((o, i) => [x0 + i * cw + 2, y + 40 + row * 38, cw - 4, 32, o]);
}
function drawEditor() {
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
      else { g.textAlign = 'center'; g.fillStyle = PAL[o.on ? 0 : 15]; g.font = (cw < 70 ? '11px' : '13px') + ' monospace'; g.fillText(o.label, cx + cw / 2, cy + ch / 2 + 1); }
    }
  });
  g.textAlign = 'center'; g.fillStyle = PAL[15]; g.font = '12px monospace';
  g.fillText(RACES[h.look.race].name + ': ' + RACES[h.look.race].info + ' · ' + CLASSES[h.cls].name + ': ' + CLASS_INFO[h.cls], x + w / 2, y + hh - 62);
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
  ED_ROWS.forEach((_, r) => { for (const [cx, cy, cw, ch, o] of edCells(r)) if (sx >= cx && sx < cx + cw && sy >= cy && sy < cy + ch) { o.set(); applyLook(editor.h); } });
}
// Knöpfe „Held“ und „Talente“ über dem Inventar
const charBtn = i => { const [x, y] = slotPos(0); return [x + i * 56, y - 34, 52, 26]; };
const inBox = (sx, sy, [x, y, w, h]) => sx >= x && sx < x + w && sy >= y && sy < y + h;
function drawCharButtons() {
  ['Held'].forEach((t, i) => {
    const [x, y, w, h] = charBtn(i);
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, w + 2, h + 2);
    g.fillStyle = PAL[2]; g.fillRect(x, y, w, h);
    g.fillStyle = PAL[15]; g.font = '12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + w / 2, y + h / 2 + 1);
  });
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
    if (o.tal) h.tal = o.tal;
  });
  return true;
}
// Talente zurücksetzen (E3 füllt das aus).
function resetTalents(h) { h.tal = null; }

// ---------- Haken ----------
function charDown(sx, sy) {
  if (editor) { editorTap(sx, sy); return true; }
  if (inBox(sx, sy, charBtn(0))) { openEditor(sel); return true; }
  return false;
}
function updateChar(dt) {
  if (!editor) return;
  editor.h.rd = (editor.h.rd ?? 0) + dt * 0.8;              // Figur dreht sich langsam
  cam.zoom = zMax(); camLift = (edBox()[3] / 2) / cam.zoom;  // Held oberhalb des Fensters
}
function drawChar() { drawCharButtons(); }

// Start: gespeicherten Held laden – sonst Editor für beide Helden nacheinander öffnen.
const hadChar = loadChar();
for (const h of heroes) applyLook(h);
for (const h of heroes) { h.hp = h.maxHp; h.mana = h.maxMana; }
if (!hadChar) openEditor(hero, 'Held 1 von 2', () => openEditor(hero2, 'Held 2 von 2', () => { select(hero); cam.fly = 1.2; }));
