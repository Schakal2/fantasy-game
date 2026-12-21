// Fantasy – HZ1 Heldenzauber (zwei frei wählbare Zauber auf D und F je Held), ST1 Zustände (verlangsamt, betäubt,
// brennt, geschwächt, Schild) und KP1 Klassen-Passive. Eigene Namen und Werte; wird nach battle.js und amove.js geladen.
'use strict';

// ---------- HZ1: Zauber ----------
const ZAUBER = {
  sprung: { name: 'Sprung',      short: 'Sprung', cd: 90, c: 13, info: 'Springt ein Stück in Laufrichtung (PC: zur Maus)' },
  quell:  { name: 'Lebensquell', short: 'Quell',  cd: 90, c: 11, info: 'Heilt dich und Helden in der Nähe um 30 % Leben' },
  brand:  { name: 'Brandmal',    short: 'Brand',  cd: 75, c: 9,  info: 'Nächster Gegner brennt 5 s (Häuptlinge zuerst)' },
  wind:   { name: 'Windschritt', short: 'Wind',   cd: 75, c: 15, info: '+50 % Tempo für 6 s' },
  wall:   { name: 'Schutzwall',  short: 'Schutz', cd: 90, c: 14, info: 'Schild für 3 s, fängt Schaden ab' },
  bann:   { name: 'Bannschlag',  short: 'Bann',   cd: 30, c: 6,  info: 'Großer Schaden an einem Monster oder Vasallen' },
  lahm:   { name: 'Lähmung',     short: 'Lähm',   cd: 90, c: 8,  info: 'Gegner 3,5 s langsam und schwächer' },
  mana:   { name: 'Manaquell',   short: 'Mana',   cd: 90, c: 12, info: 'Füllt 50 % Mana, auch bei Helden in der Nähe' },
};
const Z_DEF = { warrior: ['sprung', 'brand'], hunter: ['sprung', 'quell'], mage: ['sprung', 'wall'] };
const Z_SLOTS = ['D', 'F'];
const Z_R = 20;
const ZSAVE = 'fantasy-zauber-1';
// KP1: eine feste Eigenschaft je Klasse (wirkt immer)
const PASSIV = {
  warrior: ['Kampfrausch', 'Jeder Treffer: +4 % Schaden (bis 5-mal, hält 4 s)'],
  hunter:  ['Adlerauge', '+20 % Schaden auf Ziele in der Ferne'],
  mage:    ['Arkane Glut', '+25 % Schaden auf verlangsamte, betäubte oder brennende Ziele'],
};
for (const h of heroes) { h.zs = (Z_DEF[h.cls] || Z_DEF.warrior).slice(); h.zcd = { D: 0, F: 0 }; }
(function loadZ() {
  try { const d = JSON.parse(localStorage.getItem(ZSAVE)); if (d && d.v === 1) heroes.forEach((h, i) => { const z = d.heroes[i]; if (z && ZAUBER[z[0]] && ZAUBER[z[1]] && z[0] !== z[1]) h.zs = [z[0], z[1]]; }); } catch (e) {}
})();
function saveZ() { try { localStorage.setItem(ZSAVE, JSON.stringify({ v: 1, heroes: heroes.map(h => h.zs) })); } catch (e) {} }

const zFoes = (h, r, f) => enemies.filter(e => e.hp > 0 && !e.hidden && dist(e, h) <= r && (!f || f(e))).sort((a, b) => (b.ohero ? 1 : 0) - (a.ohero ? 1 : 0) || dist(a, h) - dist(b, h));
function castZ(slot, h = sel) {
  if (!h.zs || h.hp <= 0 || h.zcd[slot] > 0) return;
  const id = h.zs[slot === 'D' ? 0 : 1], Z = ZAUBER[id], near = heroes.filter(o => o.hp > 0 && dist(o, h) <= 64);
  if (id === 'sprung') {
    let a = facing(h);
    if (typeof kbCast !== 'undefined' && kbCast && mouse) { const [wx, wy] = toWorld(mouse[0], mouse[1]); a = Math.atan2(wy - h.y, wx - h.x); }
    else if (h.jx || h.jy) a = Math.atan2(h.jy, h.jx);
    else if (h.tx !== null && h.tx !== undefined) a = Math.atan2(h.ty - h.y, h.tx - h.x);
    let bx = h.x, by = h.y;
    for (let d = 4; d <= 72; d += 4) { const x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d; if (!free(x, y)) break; bx = x; by = y; }
    rings.push({ x: h.x, y: h.y, r: 12, t: 0.4, c: 13 }, { x: bx, y: by, r: 12, t: 0.4, c: 13 });
    h.x = bx; h.y = by; h.tx = h.ty = null; h.pathKey = null;
  } else if (id === 'quell') {
    for (const o of near) { const n = Math.round(o.maxHp * 0.3); o.hp = Math.min(o.maxHp, o.hp + n); floats.push({ x: o.x, y: o.y, h: 26, t: 0.9, txt: '+' + n, c: 11 }); }
    rings.push({ x: h.x, y: h.y, r: 64, t: 0.5, c: 11 });
  } else if (id === 'brand') {
    const t = zFoes(h, 110)[0];
    if (!t) return say(h, 'Kein Ziel');
    t.burn = { t: 5, dps: (40 + 15 * h.lvl) / 5, src: h, tick: 0 };
    floats.push({ x: t.x, y: t.y, h: 30, t: 1, txt: 'brennt', c: 9 }); rings.push({ x: t.x, y: t.y, r: 12, t: 0.5, c: 9 });
  } else if (id === 'wind') {
    h.windT = 6; rings.push({ x: h.x, y: h.y, r: 14, t: 0.5, c: 15 });
  } else if (id === 'wall') {
    h.shield = 40 + 20 * h.lvl; h.shieldT = 3;
  } else if (id === 'bann') {
    const t = zFoes(h, 90, e => !e.ohero)[0];
    if (!t) return say(h, 'Kein Monster in der Nähe');
    hit(t, 150 + 40 * h.lvl, h); rings.push({ x: t.x, y: t.y, r: 16, t: 0.4, c: 6 }, { x: t.x, y: t.y, r: 8, t: 0.6, c: 15 });
    h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * 0.1));
  } else if (id === 'lahm') {
    const t = zFoes(h, 110)[0];
    if (!t) return say(h, 'Kein Ziel');
    t.slowK = 0.5; t.slowT = 3.5; t.weakT = 3.5;
    floats.push({ x: t.x, y: t.y, h: 30, t: 1, txt: 'gelähmt', c: 8 }); rings.push({ x: t.x, y: t.y, r: 14, t: 0.5, c: 8 });
  } else if (id === 'mana') {
    for (const o of near) { const n = Math.round(o.maxMana * 0.5); o.mana = Math.min(o.maxMana, o.mana + n); floats.push({ x: o.x, y: o.y, h: 26, t: 0.9, txt: '+' + n + ' Mana', c: 12 }); }
    rings.push({ x: h.x, y: h.y, r: 64, t: 0.5, c: 12 });
  }
  h.zcd[slot] = Z.cd; sfx('win');
}

// ---------- ST1: Zustände ----------
const _moveZ = moveUnit;
moveUnit = function (u, dt) { return _moveZ(u, dt * (u.slowT > 0 ? u.slowK || 0.6 : 1) * (u.windT > 0 ? 1.5 : 1)); };
const _hitZ = hit;
hit = function (t, dmg, src, crit) {
  if (src && src.weakT > 0) dmg = Math.max(1, Math.round(dmg * 0.6));          // gelähmt: schwächer
  if (src && heroes.includes(src) && t.enemy && !src.inBurn) {                  // KP1 Passive
    if (src.cls === 'warrior') { dmg = Math.round(dmg * (1 + 0.04 * (src.rage || 0))); src.rage = Math.min(5, (src.rage || 0) + 1); src.rageT = 4; }
    else if (src.cls === 'hunter' && dist(src, t) > 45) dmg = Math.round(dmg * 1.2);
    else if (src.cls === 'mage' && (t.slowT > 0 || t.frozen > 0 || t.burn)) dmg = Math.round(dmg * 1.25);
  }
  if (t.shield > 0) {                                                           // Schutzwall fängt Schaden ab
    const a = Math.min(t.shield, dmg); t.shield -= a; dmg -= a;
    if (a > 0) floats.push({ x: t.x, y: t.y, h: 30, t: 0.6, txt: 'Schild', c: 14 });
    if (dmg <= 0) return;
  }
  return _hitZ(t, dmg, src, crit);
};
HOOKS.update.push(dt => {
  for (const h of heroes) {
    for (const s of Z_SLOTS) h.zcd[s] = Math.max(0, h.zcd[s] - dt);
    if (h.windT > 0) h.windT -= dt;
    if (h.shieldT > 0 && (h.shieldT -= dt) <= 0) h.shield = 0;
    if (h.rageT > 0 && (h.rageT -= dt) <= 0) h.rage = 0;
    if (h.hp <= 0) { h.shield = 0; h.windT = 0; h.rage = 0; }
  }
  for (const e of enemies) {
    if (e.slowT > 0) e.slowT -= dt;
    if (e.weakT > 0) e.weakT -= dt;
    const b = e.burn;
    if (b) {
      if (e.hp <= 0) { e.burn = null; continue; }
      b.t -= dt; b.tick -= dt;
      if (b.tick <= 0) { b.tick = 0.5; b.src.inBurn = true; hit(e, Math.max(1, Math.round(b.dps * 0.5)), b.src); b.src.inBurn = false; rings.push({ x: e.x, y: e.y, r: 7, t: 0.25, c: 9 }); }
      if (b.t <= 0) e.burn = null;
    }
  }
});

// ---------- Knöpfe D und F (links neben Q W E R), Stift = Zauber wählen ----------
const zPos = i => i === 0 ? [W - 196, H - 114] : i === 1 ? [W - 152, H - 156] : [W - 232, H - 150];   // D, F, Stift
let zPick = null;                                   // offenes Auswahl-Fenster: {slot: 0|1}
const zShown = () => heroView() && !menuOpen && (typeof gearWin === 'undefined' || !gearWin) && !shopOpen;
const zBox = () => { const w = Math.min(W - 16, 360), rh = 36, n = Object.keys(ZAUBER).length, h = 54 + n * rh + 54; return { x: (W - w) / 2, y: Math.max(8, (H - h) / 2), w, h, rh }; };
HOOKS.down.unshift((sx, sy) => {
  if (zPick) {
    const B = zBox(), i = Math.floor((sy - B.y - 50) / B.rh), ids = Object.keys(ZAUBER);
    if (sx >= B.x && sx < B.x + B.w && i >= 0 && i < ids.length) {
      const o = 1 - zPick.slot;
      if (sel.zs[o] === ids[i]) sel.zs[o] = sel.zs[zPick.slot];           // schon im anderen Platz: tauschen
      sel.zs[zPick.slot] = ids[i]; saveZ();
      zPick = zPick.slot === 0 ? { slot: 1 } : null;
    } else zPick = null;
    return true;
  }
  if (!zShown()) return false;
  for (let i = 0; i < 3; i++) {
    const [x, y] = zPos(i);
    if (Math.hypot(sx - x, sy - y) <= (i < 2 ? Z_R + 4 : 15)) { if (i < 2) castZ(Z_SLOTS[i]); else zPick = { slot: 0 }; return true; }
  }
  return false;
});
window.addEventListener('keydown', e => {
  const k = e.key.toUpperCase();
  if (e.repeat || e.ctrlKey || e.metaKey) return;
  if (k === 'ESCAPE') zPick = null;
  if ((k === 'D' || k === 'F') && heroView()) castZ(k);
});
HOOKS.ui.push(() => {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
  // Zustände über Gegnern und Helden
  g.font = 'bold 10px monospace';
  for (const e of enemies) if (e.hp > 0 && (e.slowT > 0 || e.burn || e.weakT > 0) && inView(e.x, e.y)) {
    const [sx, sy] = toScreen(e.x, e.y, 34), txt = e.burn ? 'brennt' : e.weakT > 0 ? 'gelähmt' : 'langsam';
    g.fillStyle = PAL[0]; g.fillText(txt, sx + 1, sy + 1); g.fillStyle = PAL[e.burn ? 9 : 13]; g.fillText(txt, sx, sy);
  }
  for (const h of heroes) if (h.hp > 0 && h.shield > 0 && inView(h.x, h.y)) {
    const [sx, sy] = toScreen(h.x, h.y, 10); g.strokeStyle = PAL[14]; g.lineWidth = 3; g.globalAlpha = 0.8;
    g.beginPath(); g.ellipse(sx, sy, 16 * cam.zoom, 20 * cam.zoom, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
  }
  if (zShown()) {
    for (let i = 0; i < 2; i++) {
      const [x, y] = zPos(i), Z = ZAUBER[sel.zs[i]], cd = sel.zcd[Z_SLOTS[i]];
      g.fillStyle = PAL[0]; g.beginPath(); g.arc(x, y, Z_R + 2, 0, 7); g.fill();
      g.fillStyle = PAL[1]; g.beginPath(); g.arc(x, y, Z_R, 0, 7); g.fill();
      if (cd > 0) { g.fillStyle = 'rgba(20,12,28,.7)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, Z_R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, cd / Z.cd)); g.fill(); }
      g.strokeStyle = PAL[cd > 0 ? 3 : Z.c]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, Z_R, 0, 7); g.stroke();
      g.fillStyle = PAL[15]; g.font = 'bold 14px monospace'; g.fillText(cd > 0 ? Math.ceil(cd) : Z_SLOTS[i], x, y - 4);
      g.font = '8px monospace'; g.fillStyle = PAL[10]; g.fillText(Z.short, x, y + 9);
    }
    const [px, py] = zPos(2);
    g.fillStyle = PAL[0]; g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill(); g.fillStyle = PAL[2]; g.beginPath(); g.arc(px, py, 11, 0, 7); g.fill();
    g.fillStyle = PAL[15]; g.font = '12px monospace'; g.fillText('✎', px, py);
  }
  if (zPick) {
    const B = zBox(), ids = Object.keys(ZAUBER), P = PASSIV[sel.cls];
    g.fillStyle = 'rgba(10,6,16,.6)'; g.fillRect(0, 0, W, H);
    g.fillStyle = PAL[0]; g.fillRect(B.x - 2, B.y - 2, B.w + 4, B.h + 4); g.fillStyle = PAL[1]; g.fillRect(B.x, B.y, B.w, B.h);
    g.fillStyle = PAL[14]; g.font = 'bold 14px monospace'; g.fillText('Heldenzauber für ' + Z_SLOTS[zPick.slot] + ' wählen', W / 2, B.y + 18);
    g.fillStyle = PAL[10]; g.font = '10px monospace'; g.fillText(CLASSES[sel.cls].name + ' · jetzt: D ' + ZAUBER[sel.zs[0]].name + ', F ' + ZAUBER[sel.zs[1]].name, W / 2, B.y + 36);
    ids.forEach((id, i) => {
      const Z = ZAUBER[id], y = B.y + 50 + i * B.rh, on = sel.zs.indexOf(id);
      g.fillStyle = PAL[on === zPick.slot ? 3 : 2]; g.fillRect(B.x + 6, y + 2, B.w - 12, B.rh - 4);
      g.fillStyle = PAL[Z.c]; g.fillRect(B.x + 6, y + 2, 4, B.rh - 4);
      g.textAlign = 'left'; g.fillStyle = PAL[15]; g.font = 'bold 12px monospace'; g.fillText(Z.name + (on >= 0 ? '  [' + Z_SLOTS[on] + ']' : ''), B.x + 16, y + 12);
      g.fillStyle = PAL[10]; g.font = '9px monospace'; let t = Z.info + ' · ' + Z.cd + ' s';
      while (g.measureText(t).width > B.w - 28 && t.length > 8) t = t.slice(0, -2);
      g.fillText(t, B.x + 16, y + 25); g.textAlign = 'center';
    });
    if (P) { g.fillStyle = PAL[14]; g.font = 'bold 10px monospace'; g.fillText('Passiv des ' + CLASSES[sel.cls].name + 's: ' + P[0], W / 2, B.y + B.h - 38);
      g.fillStyle = PAL[10]; g.font = '9px monospace'; let t = P[1]; while (g.measureText(t).width > B.w - 12 && t.length > 8) t = t.slice(0, -2); g.fillText(t, W / 2, B.y + B.h - 24); }
    g.fillStyle = PAL[10]; g.font = '9px monospace'; g.fillText('daneben tippen = schließen', W / 2, B.y + B.h - 8);
  }
});

// ---------- WB1: Buff-Monster in der großen Welt (wie die Dschungel-Buffs im Kugel-Test) ----------
// Wer in der Nähe ist, wenn so ein Monster fällt, bekommt die Stärkung. Sie endet mit der Zeit oder beim Tod.
const WBUFF = {
  glut:  { name: 'Glut',   c: 9,  t: 120, info: '+20 % Schaden' },
  quell: { name: 'Quelle', c: 12, t: 120, info: 'Fähigkeiten und Zauber laden 40 % schneller' },
  stein: { name: 'Stein',  c: 10, t: 180, info: '−15 % erlittener Schaden' },
};
const WBUFF_OF = { bergtroll: 'glut', golem: 'quell', steingolem: 'stein' };
for (const h of heroes) h.wb = {};
const _onKillW = onKill;
onKill = function (e, src) {
  const id = WBUFF_OF[e.kind];
  if (id) for (const h of heroes) if (h.hp > 0 && dist(h, e) < XP_R) { h.wb[id] = WBUFF[id].t; floats.push({ x: h.x, y: h.y, h: 44, t: 1.8, txt: WBUFF[id].name + ': ' + WBUFF[id].info, c: WBUFF[id].c }); }
  return _onKillW(e, src);
};
const _hitW = hit;
hit = function (t, dmg, src, crit) {
  if (src && src.wb && src.wb.glut > 0 && t.enemy) dmg = Math.round(dmg * 1.2);
  if (t.wb && t.wb.stein > 0) dmg = Math.max(1, Math.round(dmg * 0.85));
  return _hitW(t, dmg, src, crit);
};
HOOKS.update.push(dt => {
  for (const h of heroes) {
    if (h.hp <= 0) { h.wb = {}; continue; }
    for (const k in h.wb) if (h.wb[k] > 0) h.wb[k] -= dt;
    if (h.wb.quell > 0) { for (const k of KEYS) h.cds[k] = Math.max(0, h.cds[k] - 0.4 * dt); for (const s of Z_SLOTS) h.zcd[s] = Math.max(0, h.zcd[s] - 0.4 * dt); }
  }
});
HOOKS.ui.push(() => {                               // Stärkungen des gewählten Helden: kleine Marken über den Knöpfen
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 10px monospace';
  for (const e of enemies) if (e.hp > 0 && WBUFF_OF[e.kind] && inView(e.x, e.y)) {                // Buff-Monster erkennbar machen
    const B = WBUFF[WBUFF_OF[e.kind]], [sx, sy] = toScreen(e.x, e.y, 46);
    g.fillStyle = PAL[0]; g.fillText('◆ ' + B.name, sx + 1, sy + 1); g.fillStyle = PAL[B.c]; g.fillText('◆ ' + B.name, sx, sy);
  }
  if (!zShown()) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = 'bold 11px monospace';
  let y = H - 200;
  for (const k in WBUFF) if (sel.wb[k] > 0) {
    const txt = WBUFF[k].name + ' ' + Math.ceil(sel.wb[k]) + ' s', w = g.measureText(txt).width + 12;
    g.fillStyle = PAL[0]; g.fillRect(W - 10 - w, y - 9, w, 18); g.fillStyle = PAL[WBUFF[k].c]; g.fillRect(W - 10 - w, y - 9, 3, 18); g.fillStyle = PAL[15]; g.fillText(txt, W - 16, y);
    y -= 22;
  }
  g.textAlign = 'center';
});
