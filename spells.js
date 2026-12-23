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
const Z_DEF = { warrior: ['sprung', 'brand'], hunter: ['sprung', 'quell'], mage: ['sprung', 'wall'], summoner: ['sprung', 'mana'] };
const Z_SLOTS = ['D', 'F'];
const Z_R = 20;
const ZSAVE = 'fantasy-zauber-1';
// KP1: eine feste Eigenschaft je Klasse (wirkt immer)
const PASSIV = {
  warrior: ['Kampfrausch', 'Jeder Treffer: +4 % Schaden (bis 5-mal, hält 4 s)'],
  hunter:  ['Adlerauge', '+20 % Schaden auf Ziele in der Ferne'],
  mage:    ['Arkane Glut', '+25 % Schaden auf verlangsamte, betäubte oder brennende Ziele'],
  summoner: ['Seelenband', '+15 % Schaden, solange ein Begleiter lebt'],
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
    else if (src.cls === 'summoner' && mins.some(p => p.owner === src && p.hp > 0)) dmg = Math.round(dmg * 1.15);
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
// Auswahl-Fenster: im Querformat (niedriger Bildschirm) zwei Spalten, damit alles passt
const zBox = () => { const cols = H < 540 ? 2 : 1, n = Object.keys(ZAUBER).length, rows = Math.ceil(n / cols), w = Math.min(W - 16, cols === 2 ? 640 : 360), foot = 96,
  rh = Math.max(26, Math.min(36, (H - 16 - 50 - foot) / rows)), h = 50 + rows * rh + foot; return { x: (W - w) / 2, y: Math.max(4, (H - h) / 2), w, h, rh, cols, rows, cw: (w - 12) / cols }; };
// Kurzbeschreibung einer Fähigkeit aus ihren Werten (für das Fenster)
function skillDesc(S) {
  const T = { strike: 'starker Treffer', heal: 'heilt Helden in der Nähe', dash: 'Ansturm zum Gegner', spin: 'Schaden rundum', nova: 'Schaden rundum, friert ein', blink: S.away ? 'Sprung weg vom Gegner' : 'kurzer Sprung', rain: 'Flächenschaden',
    summon: 'ruft ' + (S.n > 1 ? S.n + ' Begleiter' : 'einen Begleiter') + ' für ' + S.life + ' s', swap: 'tauscht Platz mit einem Begleiter' };
  let t = T[S.type] || S.type;
  if (S.fx && S.fx.slow) t += ', verlangsamt ' + S.fx.slow[1] + ' s';
  if (S.fx && S.fx.stun) t += ', betäubt ' + S.fx.stun + ' s';
  if (S.fx && S.fx.burn) t += ', brennt ' + S.fx.burn[1] + ' s';
  if (S.emp) t += ', nächster Angriff +' + Math.round((S.emp - 1) * 100) + ' %';
  if (S.petHeal) t += ', heilt Begleiter';
  return t + ' · ' + S.cd + ' s';
}
HOOKS.down.unshift((sx, sy) => {
  if (zPick) {
    const B = zBox(), r = Math.floor((sy - B.y - 50) / B.rh), c = Math.floor((sx - B.x - 6) / B.cw), ids = Object.keys(ZAUBER), i = c * B.rows + r;
    if (c >= 0 && c < B.cols && r >= 0 && r < B.rows && i < ids.length) {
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
    const fit = (t, w) => { while (g.measureText(t).width > w && t.length > 8) t = t.slice(0, -2); return t; };
    ids.forEach((id, i) => {
      const Z = ZAUBER[id], x = B.x + 6 + Math.floor(i / B.rows) * B.cw, y = B.y + 50 + (i % B.rows) * B.rh, on = sel.zs.indexOf(id), w = B.cw;
      g.fillStyle = PAL[on === zPick.slot ? 3 : 2]; g.fillRect(x, y + 2, w - 2, B.rh - 4);
      g.fillStyle = PAL[Z.c]; g.fillRect(x, y + 2, 4, B.rh - 4);
      g.textAlign = 'left'; g.fillStyle = PAL[15]; g.font = 'bold 12px monospace'; g.fillText(Z.name + (on >= 0 ? '  [' + Z_SLOTS[on] + ']' : ''), x + 10, y + B.rh / 2 - 6);
      g.fillStyle = PAL[10]; g.font = '9px monospace'; g.fillText(fit(Z.info + ' · ' + Z.cd + ' s', w - 16), x + 10, y + B.rh / 2 + 7); g.textAlign = 'center';
    });
    let fy = B.y + 50 + B.rows * B.rh + 12;                                        // Fuß: Q W E R und Passiv der Klasse
    g.textAlign = 'left'; g.font = '9px monospace';
    for (const k of KEYS) { const S = skillsOf(sel)[k]; g.fillStyle = PAL[14]; g.fillText(k, B.x + 10, fy); g.fillStyle = PAL[15]; g.fillText(fit(S.name + ': ' + skillDesc(S), B.w - 34), B.x + 24, fy); fy += 13; }
    g.textAlign = 'center';
    if (P) { g.fillStyle = PAL[14]; g.font = 'bold 9px monospace'; g.fillText(fit('Passiv ' + P[0] + ': ' + P[1], B.w - 12), W / 2, fy + 2); }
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
    if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText('◆ ' + B.name, sx + 1, sy + 1); g.fillStyle = PAL[B.c]; g.fillText('◆ ' + B.name, sx, sy); }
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

// ---------- KL4: Begleiter des Beschwörers (Irrlichter, Seelengolem) ----------
// Begleiter stehen in mins (battle.js): Türme und Orks greifen sie an, sie werden dort bewegt, gezeichnet und entfernt.
MODEL.wisp = { s: 0.75, skin: 15, hat: 12, body: 12, legs: 13, arms: 15, blade: 15, grip: 12, weapon: 'staff', orb: 15, hp: 14 };
MODEL.sgolem = Object.assign({}, MODEL.golem, { s: 2.0, skin: 13, body: 12, hat: 15, legs: 8, arms: 13, hp: 38 });
const PETS = {
  wisp:   { name: 'Irrlicht',    hp: l => 40 + 10 * l,  dmg: l => 5 + 1.5 * l, range: 60, cd: 1.2, speed: 52, ranged: true },
  sgolem: { name: 'Seelengolem', hp: l => 300 + 60 * l, dmg: l => 14 + 3 * l,  range: 16, cd: 1.4, speed: 42, ranged: false },
};
const petsOf = (h, kind) => mins.filter(p => p.owner === h && p.hp > 0 && (!kind || p.kind === kind));
function summonPet(h, S) {
  const P = PETS[S.pet], k = 1 + mod(h, 'petPct') / 100, old = petsOf(h, S.pet);
  for (let i = 0; i < S.n; i++) {
    if (old.length + i >= S.max) { const o = old.shift(); if (o) o.hp = 0; }        // voll: der älteste geht
    const [x, y] = nearFree(h.x + Math.cos(facing(h) + (i - (S.n - 1) / 2) * 1.2) * 16, h.y + Math.sin(facing(h) + (i - (S.n - 1) / 2) * 1.2) * 16);
    const hp = Math.round(P.hp(h.lvl) * k);
    mins.push({ kind: S.pet, model: MODEL[S.pet], pet: true, magic: true, owner: h, side: 0, ranged: P.ranged, x, y, tx: null, ty: null, speed: P.speed, hp, maxHp: hp,
      st: { hp, dmg: P.dmg(h.lvl) * k, range: P.range, cd: P.cd, speed: P.speed, shot: 12 }, cool: 0.3, swing: 0, face: 1, anim: 0, rd: facing(h), life: S.life, tc: h.tc,
      onDeath() { this.gone = true; } });
    rings.push({ x, y, r: 10, t: 0.5, c: 12 });
  }
  return true;
}
function swapPet(h) {
  let ps = petsOf(h);
  if (!ps.length) return false;
  let ref = h;
  if (typeof kbCast !== 'undefined' && kbCast && mouse) { const [wx, wy] = toWorld(mouse[0], mouse[1]); ref = { x: wx, y: wy }; ps.sort((a, b) => dist(a, ref) - dist(b, ref)); }
  else ps.sort((a, b) => dist(b, h) - dist(a, h));                                  // Handy: der am weitesten entfernte
  const p = ps[0], x = h.x, y = h.y;
  rings.push({ x: h.x, y: h.y, r: 12, t: 0.4, c: 12 }, { x: p.x, y: p.y, r: 12, t: 0.4, c: 12 });
  h.x = p.x; h.y = p.y; p.x = x; p.y = y; h.tx = h.ty = p.tx = p.ty = null; h.pathKey = p.pathKey = null;
  return true;
}
function healPets(h, n) { for (const p of petsOf(h)) { p.hp = Math.min(p.maxHp, p.hp + n); floats.push({ x: p.x, y: p.y, h: 20, t: 0.7, txt: '+' + n, c: 11 }); } }
HOOKS.update.push(dt => {
  for (const p of mins) if (p.pet && p.hp > 0) {
    const h = p.owner;
    if ((p.life -= dt) <= 0 || h.hp <= 0) { p.hp = 0; rings.push({ x: p.x, y: p.y, r: 8, t: 0.4, c: 12 }); continue; }
    let t = p.target && p.target.hp > 0 && dist(p.target, p) < 130 ? p.target : null;
    if (!t) t = (h.target && h.target.hp > 0 && h.target.enemy && dist(h.target, p) < 130 ? h.target : null)
      || enemies.filter(e => e.hp > 0 && !e.hidden && dist(e, p) <= 90).sort((a, b) => dist(a, p) - dist(b, p))[0] || null;
    if (dist(p, h) > 170) t = null;                                                   // zu weit weg: zurück zum Beschwörer
    p.target = t;
    if (t) {
      if (dist(t, p) - (t.r || 0) > p.st.range) { goTo(p, t.x, t.y); continue; }
      p.tx = p.ty = null; p.face = t.x < p.x ? -1 : 1; p.rd = Math.atan2(t.y - p.y, t.x - p.x);
      if (p.cool <= 0) {
        p.cool = p.st.cd; p.swing = 0.15;
        const d = Math.max(1, Math.round(p.st.dmg * (0.9 + 0.2 * Math.random())));
        if (p.ranged) shots.push({ x: p.x, y: p.y, h: 9, t, dmg: d, src: p, c: 12 }); else hit(t, d, p);
      }
    } else if (dist(p, h) > 34) goTo(p, h.x + (p.kind === 'wisp' ? 14 : -14), h.y + 10); else p.tx = p.ty = null;
  }
});
