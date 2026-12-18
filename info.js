// Fantasy – Stufe 2c: Faires Balancing (Werte-Tabelle, Schaden pro Sekunde).
// Wird nach char.js geladen.
'use strict';

// ---------- Kampf-Statistik (BA2): Schaden pro Sekunde der letzten 10 s ----------
const DPS_WIN = 10;
for (const h of heroes) h.dlog = [];
function dpsOf(h) {
  const now = performance.now();
  while (h.dlog.length && now - h.dlog[0][0] > DPS_WIN * 1000) h.dlog.shift();
  return Math.round(h.dlog.reduce((a, d) => a + d[1], 0) / DPS_WIN);
}
HOOKS.ui.push(() => {                       // klein neben dem Porträt
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  heroes.forEach((h, i) => {
    const d = dpsOf(h); if (!d) return;
    const x = BAR.x + BAR.size + 10, y = BAR.y + i * (BAR.size + BAR.gap) + BAR.size - 6;
    g.font = '11px monospace'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = PAL[0]; g.fillText(d + ' SpS', x + 1, y + 1); g.fillStyle = PAL[9]; g.fillText(d + ' SpS', x, y);
  });
});

// ---------- Werte-Tabelle (BA1) ----------
const ENEMY_NAMES = { wolf: 'Wolf', goblin: 'Goblin', orc: 'Ork', troll: 'Troll', spider: 'Moorspinne', ghoul: 'Moorleiche', golem: 'Sumpfgolem',
  frostwolf: 'Frostwolf', bergtroll: 'Bergtroll', steingolem: 'Steingolem', warg: 'Warg', orkkrieger: 'Ork-Krieger', orkschuetze: 'Ork-Schütze', chief: 'Grukk (Boss)', witch: 'Vesra (Boss)' };
const TYPE_TXT = { strike: 'Schlag', heal: 'Heilung', dash: 'Ansturm', spin: 'Wirbel', blink: 'Sprung', rain: 'Fläche', nova: 'Frost' };
let statWin = null;                         // {page}
const STAT_PAGES = ['Klassen', 'Fähigk.', 'Gegner', 'Armee'];
const pad = (v, n) => String(v).padStart(n);
function statLines(page) {
  if (page === 0) return [' Klasse    Leben Schad. Reichw. Ang/s Mana', ...Object.values(CLASSES).map(c =>
    (' ' + c.name).padEnd(10) + pad(c.hp, 6) + pad(c.dmg, 7) + pad(c.range, 8) + pad((1 / c.cd).toFixed(2), 6) + pad(c.mana, 5)),
    '', ' Pro Level: +' + PER_LVL.hp + ' Leben, +' + PER_LVL.dmg + ' Schaden, +' + PER_LVL.mana + ' Mana', ' Tempo aller Helden: ' + STATS.hero.speed,
    ' Mana-Erholung: ' + MANA_REGEN + '/s', '', ' Rassen:', ...Object.values(RACES).map(r => '  ' + r.name.padEnd(8) + r.info)];
  if (page === 1) {
    const out = [' Taste Name             Art     ×Sch. Abkl. Mana'];
    for (const c of Object.values(CLASSES)) {
      out.push(' ' + c.name + ':');
      for (const [k, S] of Object.entries(c.skills)) out.push('  ' + k + '  ' + S.name.slice(0, 16).padEnd(17) + (TYPE_TXT[S.type] || S.type).padEnd(8) + pad(S.dmg ? S.dmg : '-', 5) + pad(S.cd + 's', 6) + pad(S.mana, 5));
    }
    out.push('', ' ×Sch. = Vielfaches des Grundschadens');
    return out;
  }
  if (page === 3) {                          // Armee mit Schmiede-Stufen (WK4)
    const wm = 1 + 0.15 * UPG.weapons, am = 1 - UPG.armor / 10;
    return [' Einheit         Leben Schad. Reichw. Ang/s', ...unitsAt('barracks').concat(['worker']).map(k => { const U = UNITS[k], arm = k !== 'worker';
      return (' ' + U.name).padEnd(16) + pad(U.hp, 6) + pad(arm ? Math.round(U.dmg * wm) : U.dmg, 7) + pad(U.range, 8) + pad((1 / U.cd).toFixed(2), 6); }),
      '', ' Schmiede: Waffen ' + (['-', 'I', 'II', 'III'][UPG.weapons]) + ' (+' + UPG.weapons * 15 + ' % Schaden)', '           Rüstung ' + (['-', 'I', 'II', 'III'][UPG.armor]) + ' (−' + UPG.armor * 10 + ' % Schaden)',
      ' Rasse der Armee: ' + RACES[armyRace()].name];
  }
  return [' Gegner        Leben Schad. Reichw. Tempo  EP', ...Object.keys(ENEMY_NAMES).filter(k => STATS[k]).map(k => {
    const s = STATS[k]; return (' ' + ENEMY_NAMES[k]).padEnd(14) + pad(s.hp, 6) + pad(s.dmg, 7) + pad(s.range, 8) + pad(s.speed, 6) + pad(s.xp || '-', 5);
  }), '', ' Schaden pro Treffer. Reichweite, Tempo:', ' Welt-Pixel (1 Kachel = ' + T + ').'];
}
const statBox = () => { const w = Math.min(W - 8, 400), h = Math.min(H - 16, 420); return [(W - w) / 2, (H - h) / 2, w, h]; };
const statTab = i => { const [x, y, w] = statBox(), tw = (w - 16) / STAT_PAGES.length; return [x + 8 + i * tw, y + 34, tw - 4, 26]; };
HOOKS.top.push(() => {
  if (!statWin) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [x, y, w, h] = statBox();
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle = PAL[2]; g.fillRect(x, y, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL[14]; g.font = 'bold 15px monospace';
  g.fillText('Werte (offen für alle)', x + w / 2, y + 17);
  STAT_PAGES.forEach((t, i) => { const [bx, by, bw, bh] = statTab(i), on = statWin.page === i;
    g.fillStyle = PAL[on ? 14 : 3]; g.fillRect(bx, by, bw, bh); g.fillStyle = PAL[on ? 0 : 15]; g.font = '13px monospace'; g.fillText(t, bx + bw / 2, by + bh / 2 + 1); });
  const lines = statLines(statWin.page), fs = Math.min(12, Math.floor((w - 12) / 46 / 0.6));
  g.textAlign = 'left'; g.font = fs + 'px monospace';
  lines.forEach((l, i) => { g.fillStyle = PAL[i === 0 ? 10 : 15]; g.fillText(l, x + 4, y + 76 + i * (fs + 4)); });
  g.textAlign = 'center'; g.fillStyle = PAL[11]; g.fillRect(x + w / 2 - 60, y + h - 40, 120, 30);
  g.fillStyle = PAL[0]; g.font = 'bold 14px monospace'; g.fillText('Schließen', x + w / 2, y + h - 25);
});
HOOKS.down.push((sx, sy) => {
  if (!statWin) return false;
  const [x, y, w, h] = statBox();
  STAT_PAGES.forEach((_, i) => { if (inBox(sx, sy, statTab(i))) statWin.page = i; });
  if (sy >= y + h - 40 && sy < y + h - 10 && Math.abs(sx - x - w / 2) < 60) statWin = null;
  return true;
});
MENU_EXTRA.push(['Werte', () => { statWin = { page: 0 }; }]);
