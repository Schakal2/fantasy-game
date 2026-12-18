// Armee-Simulation (RA5): Rasse gegen Rasse, gleiche Kosten, Schritt 0,05 s, Werte und Besonderheiten wie im Spiel (races.js).
// Vereinfachungen: offenes Feld (keine Waldtarnung), Geschosse treffen sofort.
'use strict';
const VALUE = { food: 1, wood: 1, gold: 1.5, stone: 1.5, iron: 2 };     // Wert eines Rohstoffs in „Nahrung“
const worth = c => Object.keys(c).reduce((s, k) => s + c[k] * VALUE[k], 0);
const BUDGET = 3000;                                                    // Wert jeder Armee; Mischung der 4 Truppen je Kampf zufällig (wie Spieler sie wählen)
const RACE_KEYS = ['human', 'dwarf', 'elf', 'orc'];
const unitsOf = r => Object.keys(UNITS).filter(k => UNITS[k].at === 'barracks' && UNITS[k].race === r);
function rng(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); }
function makeArmy(r, side, R) {
  const out = [], w = [0, 1, 2, 3].map(() => 0.2 + R()), sw = w.reduce((a, b) => a + b, 0);
  unitsOf(r).forEach((k, i) => { const U = UNITS[k], n = Math.max(1, Math.round(BUDGET * w[i] / sw / worth(U.cost)));
    for (let j = 0; j < n; j++) out.push({ k, U, side, race: r, hp: U.hp, maxHp: U.hp, x: (side ? 340 : 20) + (U.range > 30 ? (side ? 30 : -30) : 0) + R() * 20 - 10, y: R() * 100, cd: R(), healT: 0, rootT: 0, rageCd: 0, rageT: 0, frozen: 0, lastT: null }); });
  return out;
}
function simBattle(ra, rb, seed) {
  const R = rng(seed), us = [...makeArmy(ra, 0, R), ...makeArmy(rb, 1, R)], dt = 0.05, SPs = [{ cd: 0, t: 0 }, { cd: 0, t: 0 }];
  const races = [ra, rb], d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let t = 0;
  for (; t < 180; t += dt) {
    const live = [us.filter(u => u.side === 0 && u.hp > 0), us.filter(u => u.side === 1 && u.hp > 0)];
    if (!live[0].length || !live[1].length) break;
    for (const s of [0, 1]) {                    // Spezialfähigkeit bei Feindkontakt
      const S = SPECIAL[races[s]], P = SPs[s]; P.cd -= dt; P.t -= dt;
      // Wann die KI drückt: Banner/Blutrausch bei Feindkontakt, Schildwall erst im Getümmel (die Hälfte der Gegner ist da)
      const near = r => live[1 - s].filter(e => live[s].some(u => d(u, e) < r)).length;
      if (P.cd <= 0 && (races[s] === 'dwarf' ? near(50) >= live[1 - s].length / 2 : near(110) > 0)) {
        P.cd = S.cd; P.t = S.time; P.x = live[s].reduce((a, u) => a + u.x, 0) / live[s].length; P.y = live[s].reduce((a, u) => a + u.y, 0) / live[s].length;
      }
    }
    for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {   // wie im Spiel: Einheiten stehen nicht ineinander (7 px)
      const a = us[i], b = us[j]; if (a.hp <= 0 || b.hp <= 0) continue;
      let dx = b.x - a.x, dy = b.y - a.y, k = Math.hypot(dx, dy);
      if (k < 0.01) { dx = 0.5; dy = 0; k = 0.5; }
      if (k < 7) { const f = (7 - k) / k * 0.25; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; }
    }
    for (const u of us) {
      if (u.hp <= 0) continue;
      const S = u.U, P = SPs[u.side], race = races[u.side], foes = live[1 - u.side], act = P.t > 0;
      u.cd -= dt; u.rootT -= dt; u.rageT -= dt; u.healT -= dt; u.rageCd -= dt;
      if (u.frozen > 0) { u.frozen -= dt; continue; }
      if (S.heal && u.healT <= 0) { const w = live[u.side].filter(v => v.hp < v.maxHp && d(v, u) <= S.heal.r).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (w) { w.hp = Math.min(w.maxHp, w.hp + S.heal.amt); u.healT = S.heal.cd; } }
      let tg = null, bd = 1e9; for (const e of foes) { const k = d(u, e); if (k < bd) { bd = k; tg = e; } }
      if (!tg) continue;
      if (S.rage && u.rageCd <= 0 && bd < 120) { for (const v of live[u.side]) if (d(v, u) <= S.rage.r) v.rageT = S.rage.time; u.rageCd = S.rage.cd; }
      if (bd > S.range) { if (!(race === 'dwarf' && act)) { u.x += (tg.x - u.x) / bd * S.speed * dt; u.y += (tg.y - u.y) / bd * S.speed * dt; } continue; }
      if (u.cd > 0) continue;
      u.cd = S.cd * (race === 'orc' && act ? (window.RAGEF || 0.6) : 1) * (u.rageT > 0 ? 0.75 : 1);
      let dmg = S.dmg * (0.85 + 0.3 * R()) * (race === 'human' && act && Math.hypot(u.x - P.x, u.y - P.y) <= BANNER_R ? 1.3 : 1);
      if (S.charge && u.lastT !== tg) dmg *= 2;
      u.lastT = tg;
      if (S.root && u.rootT <= 0) { tg.frozen = S.root.time; u.rootT = S.root.cd; }
      const hitU = (e, n) => { const ER = races[e.side], EP = SPs[e.side]; e.hp -= Math.max(1, Math.round(n * (ER === 'dwarf' && EP.t > 0 ? (window.WALLF || 0.6) : 1))); };
      hitU(tg, dmg);
      if (S.splash) for (const e of foes) if (e !== tg && d(e, tg) <= S.splash) hitU(e, dmg * 0.6);
    }
  }
  // Sieger: wer übrig ist; nach 180 s (z. B. Heiler gegen Heiler) entscheidet das übrige Leben.
  const left = s => us.filter(u => u.side === s && u.hp > 0).reduce((a, u) => a + u.hp, 0);
  return { win: left(1) <= 0 ? 1 : left(0) <= 0 ? 0 : left(0) > left(1) ? 1 : 0, t };
}
function matrix(N = 60) {
  const M = {};
  for (const a of RACE_KEYS) for (const b of RACE_KEYS) if (a !== b) { let w = 0; for (let i = 0; i < N; i++) w += simBattle(a, b, i * 7919 + 1).win; M[a + '-' + b] = w / N; }
  return M;
}
if (document.getElementById('out')) {
  const M = matrix(), name = r => RACES[r].name;
  let h = '<table><tr><th></th>' + RACE_KEYS.map(r => '<th>gegen ' + name(r) + '</th>').join('') + '</tr>';
  for (const a of RACE_KEYS) h += '<tr><th>' + name(a) + '</th>' + RACE_KEYS.map(b => a === b ? '<td>–</td>' : '<td class="' + (M[a + '-' + b] < 0.4 || M[a + '-' + b] > 0.6 ? 'bad' : '') + '">' + Math.round(M[a + '-' + b] * 100) + ' %</td>').join('') + '</tr>';
  h += '</table><p>Je Armee Wert ' + BUDGET + ' (Nahrung 1, Holz 1, Gold 1,5, Stein 1,5, Eisen 2), Truppen-Mischung zufällig. Truppen: ' + RACE_KEYS.map(r => name(r) + ': ' + unitsOf(r).map(k => UNITS[k].name).join(', ')).join(' · ') + '</p>';
  document.getElementById('out').innerHTML = h; window.RESULT = M;
}
