// Balance-Simulation (BA3): Zweikampf Held gegen Gegner, Schritt 0,05 s, mit den Werten und der Schadensformel des Spiels.
'use strict';
function simHero(cls, lvl) { const h = { cls, lvl, xp: 0, inv: [], mods: {}, tal: null, cds: {} }; heroStats(h); h.hp = h.maxHp; h.mana = h.maxMana; return h; }
function simFight(cls, lvl, kind, maxT = 120) {
  const h = simHero(cls, lvl), S = CLASSES[cls].skills, E = typeof kind === 'string' ? STATS[kind] : kind, dt = 0.05;
  let ehp = E.hp, d = Math.max(h.range, AGGRO), t = 0, ha = 0, ea = 0, frozen = 0, poison = 0, rain = 0, rainK = null, dealt = 0;
  const cd = { Q: 0, W: 0, E: 0, R: 0 }, dmg = n => { ehp -= n; dealt += n; };
  const use = k => { const s = S[k]; if (cd[k] > 0 || h.mana < s.mana || lvl < s.lvl) return false; h.mana -= s.mana; cd[k] = s.cd; return true; };
  while (t < maxT && ehp > 0 && h.hp > 0) {
    t += dt; h.mana = Math.min(h.maxMana, h.mana + h.regen * dt);
    for (const k in cd) cd[k] -= dt;
    // Abstand: Gegner läuft auf seine Reichweite heran, Nahkampf-Held läuft ihm entgegen.
    const want = Math.min(E.range, h.range);
    if (d > want && frozen <= 0) d = Math.max(want, d - (E.speed + (h.range < 30 ? h.baseSpeed : 0)) * dt);
    if (frozen > 0) frozen -= dt;
    // Held
    if (d <= h.range) {
      if ((ha -= dt) <= 0) { dmg(roll(h, 1)[0]); ha = h.acd; }
      if (S.Q.type === 'strike' && use('Q')) dmg(roll(h, S.Q.dmg, 'Q')[0]);
      if (S.R && lvl >= S.R.lvl && rain <= 0 && use('R')) { rain = S.R.time; rainK = S.R; }
      if (S.W.type === 'nova' && d <= S.W.r && use('W')) { dmg(roll(h, S.W.dmg, 'W')[0]); frozen = S.W.freeze; }
    }
    if (rain > 0) { const before = Math.floor(rain / rainK.tick); rain -= dt; if (Math.floor(rain / rainK.tick) < before) dmg(roll(h, rainK.dmg, 'R')[0]); }
    if (S.W.type === 'heal' && h.hp < h.maxHp * 0.5 && use('W')) h.hp = Math.min(h.maxHp, h.hp + S.W.heal + S.W.healLvl * lvl);
    if (S.E.type === 'blink' && S.E.away && d <= E.range && E.range < h.range && use('E')) d += S.E.dist;   // Jäger: Rückzug
    if (S.E.type === 'dash' && d > h.range && d <= S.E.r && use('E')) { d = h.range; dmg(roll(h, S.E.dmg, 'E')[0]); }
    // Gegner
    if (frozen <= 0 && d <= E.range && (ea -= dt) <= 0) { h.hp -= Math.max(1, Math.round(E.dmg * (1 - h.armor / 100))); ea = E.cd; if (E.poison) poison = 4; }
    if (poison > 0) { poison -= dt; h.hp -= E.poison * dt; }
  }
  return { win: ehp <= 0 && h.hp > 0, t, hpLeft: Math.max(0, h.hp / h.maxHp), dps: dealt / t };
}
const DUMMY = { hp: 1e9, speed: 0, dmg: 0, range: 0, cd: 1 };
function dummyDps(cls, lvl) { return simFight(cls, lvl, DUMMY, 60).dps; }
const KINDS = ['wolf', 'goblin', 'orc', 'troll', 'spider', 'ghoul', 'golem'], LVLS = [1, 5, 10], N = 100;
const R = { dps: {}, fights: [] };
for (const lvl of LVLS) for (const c of Object.keys(CLASSES)) {
  let s = 0; for (let i = 0; i < 20; i++) s += dummyDps(c, lvl); R.dps[c + lvl] = s / 20;
  for (const k of KINDS) { let w = 0, t = 0, hp = 0; for (let i = 0; i < N; i++) { const o = simFight(c, lvl, k); w += o.win; t += o.t; hp += o.hpLeft; } R.fights.push({ c, lvl, k, win: w / N, t: t / N, hp: hp / N }); }
}
window.BAL = R;
// Tabelle ausgeben
let html = '<h3>Schaden pro Sekunde gegen Puppe (60 s)</h3><table><tr><th>Level</th>' + Object.values(CLASSES).map(c => '<th>' + c.name + '</th>').join('') + '<th>Abstand</th></tr>';
for (const l of LVLS) { const v = Object.keys(CLASSES).map(c => R.dps[c + l]), sp = (Math.max(...v) - Math.min(...v)) / Math.max(...v);
  html += '<tr><td>' + l + '</td>' + v.map(x => '<td>' + x.toFixed(1) + '</td>').join('') + '<td class="' + (sp > 0.15 ? 'bad' : '') + '">' + Math.round(sp * 100) + ' %</td></tr>'; }
html += '</table><h3>Siegquote (Restleben) – ' + N + ' Kämpfe je Feld</h3><table><tr><th>Lvl</th><th>Klasse</th>' + KINDS.map(k => '<th>' + ENEMY_NAMES[k] + '</th>').join('') + '</tr>';
for (const l of LVLS) for (const c of Object.keys(CLASSES)) html += '<tr><td>' + l + '</td><td>' + CLASSES[c].name + '</td>' + KINDS.map(k => { const f = R.fights.find(f => f.c === c && f.lvl === l && f.k === k); return '<td>' + Math.round(f.win * 100) + ' % (' + Math.round(f.hp * 100) + ')</td>'; }).join('') + '</tr>';
document.getElementById('out').innerHTML = html + '</table>';
