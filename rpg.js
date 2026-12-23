// Fantasy – Stufe 2: Rollenspiel-Teil (Erfahrung und Level, Fähigkeiten, Beute, Speichern).
// Wird nach game.js geladen und hängt sich über update/draw-Haken ein.
'use strict';

// ---------- Erfahrung und Level (L1) ----------
const LVL_XP = [100, 150, 200, 260, 330, 410, 500, 600, 720, 860, 1020, 1200, 1400, 1620];   // Erfahrung von Level n auf n+1
const LVL_MAX = 15;                                               // Levelgrenze Kapitel 2 (WE4)
const PER_LVL = { hp: 20, dmg: 2, mana: 10 };                     // Zuwachs pro Level
const MANA = 60, MANA_REGEN = 4;                                  // Grund-Mana, Aufladen pro Sekunde
const XP_R = 160;                                                 // Helden in diesem Umkreis bekommen Erfahrung
const bonus = (h, k) => Object.values(h.eq || {}).reduce((n, id) => n + ((id && ITEMS[id][k]) || 0), 0);   // nur angelegte Ausrüstung wirkt, jedes Teil einmal (TR1)
// ---------- Klassen (E1): Grundwerte und Fähigkeiten Q W E R ----------
// hp/dmg/mana = Grundwerte, range = Reichweite, cd = Sekunden zwischen Angriffen, shot = Farbe der Geschosse.
// Fähigkeiten: dmg = Vielfaches des Schadens, cd = Abklingzeit (s), mana = Kosten, lvl = ab Level, type = Art.
const CLASSES = {
  warrior: { name: 'Krieger', hp: 120, dmg: 10, range: 16, cd: 1.0, mana: 60, weapon: 'sword', skills: {
    Q: { name: 'Hieb', short: 'Hieb', type: 'strike', dmg: 2.5, cd: 5, mana: 15, lvl: 1, fx: { slow: [0.6, 1.5] } },
    W: { name: 'Schlachtruf', short: 'Ruf', type: 'heal', heal: 25, healLvl: 5, r: 64, cd: 12, mana: 25, lvl: 1 },
    E: { name: 'Ansturm', short: 'Sturm', type: 'dash', dmg: 1.5, r: 96, cd: 8, mana: 20, lvl: 1, fx: { stun: 0.8 } },
    R: { name: 'Wirbelwind', short: 'Wirbel', type: 'spin', dmg: 0.6, r: 24, time: 2, tick: 0.25, cd: 30, mana: 40, lvl: 6 } } },
  hunter: { name: 'Jäger', hp: 95, dmg: 10, range: 64, cd: 1.0, mana: 70, weapon: 'bow', shot: 15, skills: {
    Q: { name: 'Gezielter Schuss', short: 'Schuss', type: 'strike', dmg: 3, cd: 6, mana: 15, lvl: 1, fx: { slow: [0.7, 2] } },
    W: { name: 'Verband', short: 'Verband', type: 'heal', heal: 20, healLvl: 5, r: 48, cd: 12, mana: 20, lvl: 1 },
    E: { name: 'Rückzug', short: 'Rückzug', type: 'blink', away: true, dist: 64, cd: 8, mana: 15, lvl: 1, emp: 1.6 },
    R: { name: 'Pfeilhagel', short: 'Hagel', type: 'rain', dmg: 0.8, r: 32, time: 2, tick: 0.25, cd: 30, mana: 40, lvl: 6, fx: { slow: [0.6, 1] } } } },
  mage: { name: 'Magier', hp: 80, dmg: 12, range: 56, cd: 1.3, mana: 100, weapon: 'staff', shot: 13, skills: {
    Q: { name: 'Feuerball', short: 'Feuer', type: 'strike', dmg: 3, cd: 5, mana: 20, lvl: 1, shot: 9, fx: { burn: [1.2, 3] } },
    W: { name: 'Frostnova', short: 'Frost', type: 'nova', dmg: 1, r: 36, freeze: 2.5, cd: 14, mana: 25, lvl: 1 },
    E: { name: 'Blinzeln', short: 'Blinzeln', type: 'blink', dist: 64, cd: 9, mana: 15, lvl: 1 },
    R: { name: 'Meteor', short: 'Meteor', type: 'rain', dmg: 1.4, r: 36, time: 1.5, tick: 0.3, delay: 0.6, cd: 35, mana: 50, lvl: 6, fx: { slow: [0.5, 1] } } } },
  // KL4: vierte Klasse aus dem Kugel-Test – ruft Begleiter (Logik der Begleiter in spells.js)
  summoner: { name: 'Beschwörer', hp: 85, dmg: 9, range: 64, cd: 1.3, mana: 110, weapon: 'staff', shot: 13, skills: {
    Q: { name: 'Seelenblitz', short: 'Blitz', type: 'strike', dmg: 2.6, cd: 5, mana: 18, lvl: 1, shot: 12, petHeal: 30 },
    W: { name: 'Irrlichter', short: 'Lichter', type: 'summon', pet: 'wisp', n: 2, max: 4, life: 20, cd: 14, mana: 30, lvl: 1 },
    E: { name: 'Platztausch', short: 'Tausch', type: 'swap', cd: 10, mana: 15, lvl: 1 },
    R: { name: 'Seelengolem', short: 'Golem', type: 'summon', pet: 'sgolem', n: 1, max: 1, life: 25, cd: 45, mana: 60, lvl: 6 } } },
};
const skillsOf = h => CLASSES[h.cls].skills;
const heroView = () => following();               // herangezoomt = Held-Ansicht, herausgezoomt = Strategie (ZA1)
const BASEK = { hp: 1, dmg: 1, mana: 1, speed: 1 };   // diese vier zählt heroStats schon über bonus()
const mod = (h, k) => ((h.mods && h.mods[k]) || 0) + (BASEK[k] ? 0 : bonus(h, k));    // Boni aus Rasse und Talenten (E2, E3) und aus Gegenständen (IT1: Krit, Lebensraub, Rüstung …)
hero.cls = 'warrior'; hero2.cls = 'hunter';
// Werte eines Helden aus Klasse, Level, Ausrüstung und Boni neu berechnen. Leben bleibt anteilig.
function heroStats(h) {
  const C = CLASSES[h.cls], l = h.lvl - 1, f = h.maxHp ? h.hp / h.maxHp : 1, m = k => mod(h, k);
  h.maxHp = Math.round((C.hp + PER_LVL.hp * l + bonus(h, 'hp') + m('hp')) * (1 + m('hpPct') / 100));
  h.dmg = (C.dmg + PER_LVL.dmg * l + bonus(h, 'dmg') + m('dmg')) * (1 + m('dmgPct') / 100);
  h.maxMana = Math.round((C.mana + PER_LVL.mana * l + bonus(h, 'mana')) * (1 + m('manaPct') / 100));
  h.mana = Math.min(h.mana ?? h.maxMana, h.maxMana);
  h.range = C.range + m('range');
  h.acd = C.cd * (1 - m('acdPct') / 100);
  h.crit = m('crit'); h.leech = m('leech'); h.regen = MANA_REGEN + m('regen');
  h.armor = 20 + 2 * l + m('armor'); h.mr = 20 + l + m('mr');                    // SB1: Grundwerte wachsen mit dem Level
  h.leth = m('leth'); h.apenPct = m('apenPct'); h.mpen = m('mpen'); h.ten = Math.min(TEN_MAX, m('ten'));
  h.magic = h.cls === 'mage' || h.cls === 'summoner';                            // Magier und Beschwörer machen magischen Schaden
  h.baseSpeed = (STATS.hero.speed + bonus(h, 'speed') + m('speed')) * (1 + m('speedPct') / 100);
  if (!h.dash) h.speed = h.baseSpeed;
  if (h.hp > 0) h.hp = Math.round(h.maxHp * f);
  h.model = heroModel(h);
}
// 3D-Figur des Helden (wird mit dem Editor E2 erweitert).
function heroModel(h) { return typeof lookModel === 'function' && h.look ? lookModel(h) : Object.assign({}, MODEL.hero, { weapon: CLASSES[h.cls].weapon }); }
// Schaden würfeln: Vielfaches, Talent-Bonus der Fähigkeit (qPct …), kritischer Treffer = doppelt.
function roll(h, mult, key) {
  const crit = Math.random() * 100 < h.crit;
  return [Math.max(1, Math.round(h.dmg * mult * (1 + (key ? mod(h, key.toLowerCase() + 'Pct') : 0) / 100) * (crit ? 1.75 : 1))), crit];   // SB1: Krit = 175 %
}
// Angriff eines Helden: Nahkampf trifft sofort, Fernkampf schießt ein Geschoss.
function heroAttack(h, t, mult = 1, key = null, c = null, fx = null) {
  if (h.emp) { mult *= h.emp; h.emp = 0; }            // KP1: nach „Rückzug“ trifft der nächste Angriff stärker
  const [d, crit] = roll(h, mult, key);
  if (h.range > 30) shots.push({ x: h.x, y: h.y, h: 10, t, dmg: d, src: h, crit, c: c || CLASSES[h.cls].shot, fx });
  else { hit(t, d, h, crit); applyFx(t, fx, h); }
}
// ST1: Zusatz-Wirkung einer Fähigkeit auf einen Gegner. fx = { slow: [Faktor, s], stun: s, burn: [Vielfaches des Schadens, s] }
function applyFx(t, fx, src) {
  if (!fx || !t || !t.enemy || t.hp <= 0 || t.building) return;
  if (fx.slow) { t.slowK = fx.slow[0]; t.slowT = Math.max(t.slowT || 0, ccT(t, fx.slow[1])); }
  if (fx.stun) { t.frozen = Math.max(t.frozen || 0, ccT(t, fx.stun)); floats.push({ x: t.x, y: t.y, h: 30, t: 0.8, txt: 'betäubt', c: 15 }); }
  if (fx.burn) t.burn = { t: fx.burn[1], dps: fx.burn[0] * src.dmg / fx.burn[1], src, tick: 0.5 };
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
  n = Math.round(n * (1 + mod(h, 'xpPct') / 100));   // Mensch: mehr Erfahrung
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

// ---------- Fähigkeiten Q W E R (F1, je Klasse seit E1) ----------
const KEYS = ['Q', 'W', 'E', 'R'];
const rings = [];                     // Effekt-Ringe auf dem Boden {x, y, r, t}
for (const h of heroes) h.cds = { Q: 0, W: 0, E: 0, R: 0 };
const nearestFoe = (h, r) => { let b = null, bd = r; for (const e of enemies) { const d = dist(e, h); if (e.hp > 0 && d <= bd) { b = e; bd = d; } } return b; };
const foeIn = (h, r) => h.target && h.target.enemy && h.target.hp > 0 && dist(h, h.target) <= r ? h.target : nearestFoe(h, r);
function say(h, txt) { floats.push({ x: h.x, y: h.y, h: 30, t: 0.9, txt, c: 10 }); }
// Blickrichtung des Helden (3D: Drehung der Figur, 2D: links/rechts).
const facing = h => h.rd ?? (h.face > 0 ? 0 : Math.PI);
// ZF1: aim = {a: Winkel in der Welt, f: 0..1 Zugweite} – gezielt statt automatisch.
const LINE_R = 9;                                   // so nah muss ein Gegner an der Flugbahn sein
function lineFoe(h, a, len) {                       // erster Gegner auf einer geraden Linie vor dem Held
  let best = null, bd = len + 1; const c = Math.cos(a), s = Math.sin(a);
  for (const e of enemies) if (e.hp > 0) { const dx = e.x - h.x, dy = e.y - h.y, along = dx * c + dy * s, side = Math.abs(-dx * s + dy * c); if (along > -4 && along < bd && side < LINE_R) { best = e; bd = along; } }
  return best;
}
function cast(k, h = sel, aim = null) {
  const S = skillsOf(h)[k];
  if (h.hp <= 0) return;
  if (h.lvl < S.lvl) return say(h, 'ab Level ' + S.lvl);
  if (h.cds[k] > 0) return;
  if (h.mana < S.mana) return say(h, 'Kein Mana');
  if (S.type === 'strike' && aim) {                   // ZF1: gezielt – Geschoss fliegt gerade, Nahkampf trifft vorne
    const [d, crit] = roll(h, S.dmg, k);
    if (h.range > 30) shots.push({ x: h.x, y: h.y, h: 10, t: { x: h.x + Math.cos(aim.a) * 99, y: h.y + Math.sin(aim.a) * 99, hp: 1 }, line: { a: aim.a, left: h.range + 50 }, dmg: d, src: h, crit, c: S.shot || CLASSES[h.cls].shot, fx: S.fx });
    else { const t = lineFoe(h, aim.a, 30); if (t) { hit(t, d, h, crit); applyFx(t, S.fx, h); h.target = t; } else say(h, 'Daneben'); }
    h.rd = aim.a; h.swing = 0.25;
  } else if (S.type === 'strike') {                   // starker Schlag / Schuss aufs Ziel
    const t = foeIn(h, h.range + 6);
    if (!t) return say(h, 'Kein Ziel');
    heroAttack(h, t, S.dmg, k, S.shot, S.fx); h.swing = 0.25; h.target = t;
  }
  if (S.type === 'summon' && !summonPet(h, S)) return;   // KL4: Begleiter rufen (spells.js)
  if (S.type === 'swap' && !swapPet(h)) return say(h, 'Kein Begleiter');
  if (S.petHeal) healPets(h, S.petHeal);
  if (S.type === 'heal') {                            // heilt Helden in der Nähe
    const n = Math.round((S.heal + S.healLvl * h.lvl) * (1 + mod(h, 'healPct') / 100));
    for (const o of heroes) if (o.hp > 0 && dist(o, h) <= S.r) {
      o.hp = Math.min(o.maxHp, o.hp + n);
      floats.push({ x: o.x, y: o.y, h: 26, t: 0.9, txt: '+' + n, c: 11 });
    }
    rings.push({ x: h.x, y: h.y, r: S.r, t: 0.5, c: 11 });
  }
  if (S.type === 'dash' && aim) {                     // ZF1: Ansturm in Zugrichtung, trifft den ersten Gegner im Weg
    let bx = h.x, by = h.y;
    for (let d = 4; d <= S.r; d += 4) { const x = h.x + Math.cos(aim.a) * d, y = h.y + Math.sin(aim.a) * d; if (!free(x, y)) break; bx = x; by = y; }
    h.target = null; h.tx = bx; h.ty = by; h.pathKey = null; h.speed = h.baseSpeed * 4; h.dashLine = 0.8; h.rd = aim.a;
  } else if (S.type === 'dash') {                     // Sprung zum Gegner
    const t = foeIn(h, S.r);
    if (!t) return say(h, 'Kein Ziel');
    h.target = t; h.dash = t; h.speed = h.baseSpeed * 4; h.cool = 0;
  }
  if (S.type === 'spin') { h.spin = S.time; h.spinTick = 0; }
  if (S.type === 'nova') {                            // Schaden rundum und einfrieren
    for (const e of enemies) if (e.hp > 0 && dist(e, h) <= S.r) {
      const [d, crit] = roll(h, S.dmg, k); hit(e, d, h, crit);
      e.frozen = S.freeze * (1 + mod(h, 'freezePct') / 100);
    }
    rings.push({ x: h.x, y: h.y, r: S.r, t: 0.5, c: 13 }, { x: h.x, y: h.y, r: S.r * 0.6, t: 0.4, c: 15 });
  }
  if (S.type === 'blink') {                           // Sprung: nach vorn bzw. weg vom nächsten Gegner
    const f = nearestFoe(h, 120);
    let a = aim ? aim.a : S.away ? (f ? Math.atan2(h.y - f.y, h.x - f.x) : facing(h) + Math.PI) : facing(h);
    let bx = h.x, by = h.y;
    for (let d = 4; d <= S.dist; d += 4) { const x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d; if (!free(x, y)) break; bx = x; by = y; }
    rings.push({ x: h.x, y: h.y, r: 10, t: 0.4, c: 13 }, { x: bx, y: by, r: 10, t: 0.4, c: 13 });
    h.x = bx; h.y = by; h.tx = h.ty = null; h.pathKey = null; if (S.away) h.target = null; if (S.emp) h.emp = S.emp;
  }
  if (S.type === 'rain') {                            // Flächenschaden auf Ziel / vor dem Held
    const t = aim ? null : foeIn(h, 120), a = aim ? aim.a : facing(h), r = aim ? 20 + 100 * aim.f : 40;
    const x = t ? t.x : h.x + Math.cos(a) * r, y = t ? t.y : h.y + Math.sin(a) * r;
    h.rain = { x, y, S, k, t: S.time + (S.delay || 0), tick: S.delay || 0 };
    rings.push({ x, y, r: S.r, t: (S.delay || 0) + 0.3, c: 6 });
  }
  h.mana -= S.mana; h.cds[k] = S.cd * 100 / (100 + mod(h, 'cdPct'));   // SB1: Zaubertempo wie Ability Haste
  sfx('swing');
}
function updateSkills(h, dt) {
  for (const k of KEYS) h.cds[k] = Math.max(0, h.cds[k] - dt);
  if (h.hp <= 0) { h.dash = null; h.spin = 0; h.rain = null; return; }
  h.mana = Math.min(h.maxMana, h.mana + h.regen * dt);
  if (h.dash) {                                    // Ansturm: schnell hin, Treffer bei Ankunft
    const t = h.dash;
    if (t.hp <= 0 || !h.target) { h.dash = null; h.speed = h.baseSpeed; }
    else if (dist(h, t) <= h.range) {
      const [d, crit] = roll(h, skillsOf(h).E.dmg, 'E'); hit(t, d, h, crit); applyFx(t, skillsOf(h).E.fx, h); h.swing = 0.25;
      h.dash = null; h.speed = h.baseSpeed;
    }
  }
  if (h.dashLine > 0) {                            // gezielter Ansturm: erster Gegner in Reichweite wird getroffen
    h.dashLine -= dt;
    const e = enemies.find(e => e.hp > 0 && dist(e, h) < 12);
    if (e) { const [d, crit] = roll(h, skillsOf(h).E.dmg, 'E'); hit(e, d, h, crit); applyFx(e, skillsOf(h).E.fx, h); h.swing = 0.25; h.target = e; h.dashLine = 0; h.tx = h.ty = null; }
    if (h.dashLine <= 0 || h.tx === null) { h.dashLine = 0; h.speed = h.baseSpeed; }
  }
  if (h.spin > 0) {                                // Wirbelwind: regelmäßig Schaden rundum
    const S = skillsOf(h).R;
    h.spin -= dt; h.spinTick -= dt;
    if (h.spinTick <= 0) {
      h.spinTick = S.tick;
      for (const e of enemies) if (e.hp > 0 && dist(e, h) <= S.r) { const [d, crit] = roll(h, S.dmg, 'R'); hit(e, d, h, crit); }
      rings.push({ x: h.x, y: h.y, r: S.r, t: 0.25, c: 15 });
    }
  }
  if (h.rain) {                                    // Pfeilhagel / Meteor: nach kurzer Verzögerung Treffer im Ring
    const R = h.rain;
    R.t -= dt; R.tick -= dt;
    if (R.tick <= 0 && R.t > 0) {
      R.tick = R.S.tick;
      for (const e of enemies) if (e.hp > 0 && Math.hypot(e.x - R.x, e.y - R.y) <= R.S.r) { const [d, crit] = roll(h, R.S.dmg, R.k); hit(e, d, h, crit); applyFx(e, R.S.fx, h); }
      rings.push({ x: R.x, y: R.y, r: R.S.r, t: 0.2, c: h.cls === 'mage' ? 9 : 15 });
    }
    if (R.t <= 0) h.rain = null;
  }
}
// Knöpfe: Bogen um die Ecke unten rechts.
const BTN_R = 26;
const btnPos = i => { const a = Math.PI / 2 * i / 3; return [W - 36 - 110 * Math.cos(a), H - 36 - 110 * Math.sin(a)]; };
const btnAt = (sx, sy) => KEYS.findIndex((k, i) => { const [x, y] = btnPos(i); return Math.hypot(sx - x, sy - y) <= BTN_R + 4; });
function drawSkills() {
  const h = sel;
  KEYS.forEach((k, i) => {
    const [x, y] = btnPos(i), S = skillsOf(h)[k], cd = h.cds[k], locked = h.lvl < S.lvl, poor = h.mana < S.mana;
    g.fillStyle = PAL[0]; g.beginPath(); g.arc(x, y, BTN_R + 2, 0, 7); g.fill();
    g.fillStyle = locked ? PAL[3] : PAL[2]; g.beginPath(); g.arc(x, y, BTN_R, 0, 7); g.fill();
    if (cd > 0) {                                  // Abklingzeit: dunkles Tortenstück
      g.fillStyle = 'rgba(20,12,28,.7)'; g.beginPath(); g.moveTo(x, y);
      g.arc(x, y, BTN_R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, cd / S.cd)); g.fill();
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
  if (charDown(sx, sy)) return true;                // Editor / Knöpfe Held, Talente (char.js)
  if (shopOpen) { shopTap(sx, sy); return true; }   // offener Laden schluckt alle Tipps
  if (questDown(sx, sy)) return true;               // Quest-Fenster / Quest-Anzeige
  if (!heroView()) return false;                    // herausgezoomt: Strategie-Leiste (econ.js)
  const s = slotAt(sx, sy);
  if (s >= 0) { useItem(sel, s); return true; }
  const e = eqAt(sx, sy);
  if (e >= 0) { unequip(sel, EQ[e]); return true; }
  const i = btnAt(sx, sy);
  if (i < 0) return false;
  cast(KEYS[i]);
  return true;
}

// ---------- Gold, Beute, Inventar, Händler (I1) ----------
// TR1: Ausrüstung wirkt nur angelegt (ein Teil je Platz). Rucksack: Tränke antippen = trinken, Ausrüstung antippen = anlegen.
const ITEMS = {
  potion: { name: 'Heiltrank',   info: '+60 Leben',  price: 25,  use: { hp: 60 },   c: 6 },
  ether:  { name: 'Manatrank',   info: '+50 Mana',   price: 20,  use: { mana: 50 }, c: 8 },
  sword:  { name: 'Langschwert', info: '+6 Schaden', price: 120, dmg: 6,   c: 10, slot: 'weapon' },
  armor:  { name: 'Kettenhemd',  info: '+40 Leben',  price: 120, hp: 40,   c: 7, slot: 'armor' },
  boots:  { name: 'Stiefel',     info: '+12 Tempo',  price: 80,  speed: 12, c: 4, slot: 'boots' },
  ring:   { name: 'Manaring',    info: '+30 Mana',   price: 90,  mana: 30, c: 14, slot: 'ring' },
  // IT1: große Gegenstände – werden aus dem einfachen Teil des Platzes gebaut (from), jeder mit eigener Rolle
  blutklinge:   { name: 'Blutklinge',   info: '+14 Schaden, 10 % Lebensraub',      price: 450, dmg: 14, leech: 10, c: 6, slot: 'weapon', from: 'sword' },
  windklinge:   { name: 'Windschneide', info: '+8 Sch., 25 % schneller, 15 % Krit', price: 450, dmg: 8, acdPct: 25, crit: 15, c: 11, slot: 'weapon', from: 'sword' },
  mauerbrecher: { name: 'Mauerbrecher', info: '+10 Sch., +40 % Gebäude, 30 % Durchdr.', price: 420, dmg: 10, siege: 40, apenPct: 30, c: 9, slot: 'weapon', from: 'sword' },
  runenklinge:  { name: 'Runenklinge',  info: '20 Zaubertempo, 15 Magiedurchdringung', price: 420, dmg: 8, mana: 40, cdPct: 20, mpen: 15, c: 13, slot: 'weapon', from: 'sword' },
  schattendolch: { name: 'Schattendolch', info: '+12 Schaden, 15 Durchschlag',         price: 430, dmg: 12, leth: 15, c: 5, slot: 'weapon', from: 'sword' },
  dornenpanzer: { name: 'Dornenpanzer', info: '+90 Leben, 40 Rüstung, 25 % zurück', price: 430, hp: 90, armor: 40, thorns: 25, c: 5, slot: 'armor', from: 'armor' },
  trollherz:    { name: 'Trollherz',    info: '+150 Leben, heilt 1,5 % je s',      price: 450, hp: 150, hpRegen: 1.5, c: 11, slot: 'armor', from: 'armor' },
  geisterrobe:  { name: 'Geisterrobe',  info: '+70 Leben, 40 Magieres., 10 Zaubertempo', price: 400, hp: 70, mana: 60, mr: 40, cdPct: 10, c: 13, slot: 'armor', from: 'armor' },
  eilstiefel:   { name: 'Eilstiefel',   info: '+24 Tempo',                         price: 260, speed: 24, c: 14, slot: 'boots', from: 'boots' },
  eisensohlen:  { name: 'Eisensohlen',  info: '+14 Tempo, 20 Rüstung, 30 % Zähigkeit', price: 300, speed: 14, armor: 20, ten: 30, c: 7, slot: 'boots', from: 'boots' },
  zauberschuhe: { name: 'Zauberschuhe', info: '+14 Tempo, 10 Zaubertempo',          price: 300, speed: 14, cdPct: 10, c: 13, slot: 'boots', from: 'boots' },
  phoenixfeder: { name: 'Phönixfeder',  info: 'steht alle 3 min mit 40 % wieder auf', price: 500, revive: 1, c: 9, slot: 'ring', from: 'ring' },
  blutrubin:    { name: 'Blutrubin',    info: '+4 Schaden, 20 % Krit',             price: 400, dmg: 4, crit: 20, c: 6, slot: 'ring', from: 'ring' },
  quellstein:   { name: 'Quellstein',   info: '+60 Mana, +4 Mana je s',            price: 350, mana: 60, regen: 4, c: 8, slot: 'ring', from: 'ring' },
};
const DROP = 0.25;                                   // Chance auf eine Truhe pro besiegtem Gegner
const DROPS = ['potion', 'potion', 'ether', 'sword', 'armor', 'boots', 'ring'];
const LOOT_TIME = 120;                               // Sekunden, bis eine Truhe verschwindet
const INV = 6;                                       // Rucksack-Plätze pro Held
const EQ = ['weapon', 'armor', 'boots', 'ring'];    // Ausrüstungsplätze (TR1)
const EQ_NAME = { weapon: 'Waffe', armor: 'Rüstung', boots: 'Schuhe', ring: 'Schmuck' };
let gold = 0;
const loot = [];                                     // Truhen am Boden {x, y, id, t}
for (const h of heroes) { h.inv = []; h.eq = {}; }
function give(h, id) {
  const sl = ITEMS[id].slot;
  if (sl && !h.eq[sl]) h.eq[sl] = id;                // freier Platz: gleich anlegen
  else if (h.inv.length >= INV) { if (typeof toStash === 'function' && !ITEMS[id].use && toStash(id)) { saveGear(); floats.push({ x: h.x, y: h.y, h: 30, t: 1.2, txt: ITEMS[id].name + ' → Truhe', c: 14 }); return true; } say(h, 'Rucksack voll'); return false; }   // TR4: voller Rucksack → Ausrüstung geht in die Truhe
  else h.inv.push(id);
  heroStats(h);
  floats.push({ x: h.x, y: h.y, h: 30, t: 1.2, txt: ITEMS[id].name, c: 14 });
  return true;
}
function useItem(h, i) {
  const it = ITEMS[h.inv[i]];
  if (!it) return;
  if (!it.use) {                                    // Ausrüstung: anlegen, Getragenes kommt in den Rucksack
    const old = h.eq[it.slot]; h.eq[it.slot] = h.inv[i];
    if (old) h.inv[i] = old; else h.inv.splice(i, 1);
    heroStats(h); floats.push({ x: h.x, y: h.y, h: 26, t: 0.9, txt: it.name + ' angelegt', c: 14 }); return;
  }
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
const eqPos = i => { const [x, y] = slotPos(0); return [8 + i * (SLOT + 4), y - 34 - SLOT - 8]; };   // Ausrüstungsreihe über den Knöpfen Held/Talente
const eqAt = (sx, sy) => EQ.findIndex((k, i) => { const [x, y] = eqPos(i); return sx >= x && sx < x + SLOT && sy >= y && sy < y + SLOT; });
function unequip(h, sl) {                           // Angelegtes antippen: zurück in den Rucksack
  if (!h.eq[sl]) return;
  if (h.inv.length >= INV) return say(h, 'Rucksack voll');
  h.inv.push(h.eq[sl]); h.eq[sl] = null; heroStats(h);
}
function drawIcon(id, x, y, s) {                    // kleine Symbole per Code
  const it = ITEMS[id], c = x + s / 2, m = y + s / 2;
  g.fillStyle = PAL[it.c]; g.strokeStyle = PAL[it.c]; g.lineWidth = 3;
  if (it.use) { g.fillRect(c - 2, y + 5, 4, 6); g.beginPath(); g.arc(c, m + 4, s / 4, 0, 7); g.fill(); }        // Flasche
  else if (it.slot === 'weapon') { g.beginPath(); g.moveTo(x + 7, y + s - 7); g.lineTo(x + s - 7, y + 7); g.stroke(); g.fillStyle = PAL[9]; g.fillRect(x + 8, y + s - 14, 7, 3); }
  else if (it.slot === 'armor') { g.fillRect(c - 7, y + 8, 14, s - 14); g.fillRect(c - 11, y + 8, 22, 6); }
  else if (it.slot === 'boots') { g.fillRect(c - 5, y + 7, 7, s - 14); g.fillRect(c - 5, y + s - 12, 14, 5); }
  else { g.beginPath(); g.arc(c, m, s / 4, 0, 7); g.stroke(); }                                                // Ring
  if (it.from) { g.fillStyle = PAL[14]; g.fillRect(x + s - 8, y + 3, 5, 5); }                                    // IT1: gelbe Ecke = großer Gegenstand
}
function drawItems() {
  const h = sel;
  // Gold oben in der Mitte
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 15px monospace';
  if (typeof drawRes === 'function') drawRes();       // Holz, Gold, Nahrung, Einheiten (econ.js)
  else {
    g.fillStyle = PAL[0]; g.fillRect(W / 2 - 46, 8, 92, 24);
    g.fillStyle = PAL[14]; g.beginPath(); g.arc(W / 2 - 30, 20, 6, 0, 7); g.fill();
    g.fillText(gold, W / 2 + 6, 21);
  }
  if (heroView()) for (let i = 0; i < INV; i++) {   // Inventar nur in der Held-Ansicht (ZA1)
    const [x, y] = slotPos(i);
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y - 1, SLOT + 2, SLOT + 2);
    g.fillStyle = PAL[2]; g.fillRect(x, y, SLOT, SLOT);
    if (h.inv[i]) drawIcon(h.inv[i], x, y, SLOT);
  }
  g.globalAlpha = 1;
  if (heroView()) EQ.forEach((k, i) => {            // angelegte Ausrüstung (goldener Rahmen)
    const [x, y] = eqPos(i);
    g.fillStyle = PAL[14]; g.fillRect(x - 1, y - 1, SLOT + 2, SLOT + 2);
    g.fillStyle = PAL[2]; g.fillRect(x, y, SLOT, SLOT);
    if (h.eq[k]) drawIcon(h.eq[k], x, y, SLOT);
    else { g.fillStyle = PAL[10]; g.font = '7px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(EQ_NAME[k], x + SLOT / 2, y + SLOT / 2); }
  });
  if (R3) {                                         // Name über dem Händler
    const [sx, sy] = toScreen(merchant.x, merchant.y, 30 * USC);
    g.font = '11px monospace'; if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText('Händler', sx + 1, sy + 1); g.fillStyle = PAL[14]; g.fillText('Händler', sx, sy); }
  }
}
const SHOP_W = 290, ROW = 38, SHOP_ROWS = 6, TAB_H = 30;
// IT1: Laden mit Reitern je Platz; große Gegenstände kosten weniger, wenn das einfache Teil schon da ist (es wird verbaut).
const SHOP_TABS = [['Tränke', null], ['Waffe', 'weapon'], ['Rüstung', 'armor'], ['Schuhe', 'boots'], ['Schmuck', 'ring']];
let shopTab = 0;
const shopList = () => SHOP.filter(id => (ITEMS[id].slot || null) === SHOP_TABS[shopTab][1]);
const hasPart = (h, id) => Object.values(h.eq).includes(id) || h.inv.includes(id) || (typeof stash !== 'undefined' && stash.includes(id));
const itemCost = (h, id) => { const it = ITEMS[id]; return it.price - (it.from && hasPart(h, it.from) ? ITEMS[it.from].price : 0); };
function takePart(h, id) {                           // verbautes Teil entfernen: erst angelegt, dann Rucksack, dann Truhe
  const sl = ITEMS[id].slot; let j;
  if (h.eq[sl] === id) h.eq[sl] = null;
  else if ((j = h.inv.indexOf(id)) >= 0) h.inv.splice(j, 1);
  else if (typeof stash !== 'undefined' && (j = stash.indexOf(id)) >= 0) stash.splice(j, 1);
}
function buyItem(h, id) {
  const it = ITEMS[id], c = itemCost(h, id);
  if (gold < c) return say(h, 'Zu wenig Gold');
  const part = it.from && hasPart(h, it.from);
  if (!part && !it.use && it.slot && h.eq[it.slot] && h.inv.length >= INV && typeof toStash !== 'function') return say(h, 'Rucksack voll');
  if (part) takePart(h, it.from);
  if (give(h, id)) { gold -= c; sfx('win'); if (typeof saveGear === 'function') saveGear(); }
  else if (part) give(h, it.from);
}
const shopBox = () => { const h = 44 + TAB_H + SHOP_ROWS * ROW + 48, w = Math.min(SHOP_W, W - 8); return [(W - w) / 2, (H - h) / 2, w, h]; };
function drawShop() {
  const [x, y, w, hh] = shopBox(), tw = (w - 16) / SHOP_TABS.length;
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, hh + 4);
  g.fillStyle = PAL[2]; g.fillRect(x, y, w, hh);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = PAL[15]; g.font = 'bold 16px monospace'; g.fillText('Händler · ' + Math.floor(gold) + ' Gold', x + w / 2, y + 22);
  SHOP_TABS.forEach((t, i) => { g.fillStyle = PAL[i === shopTab ? 3 : 1]; g.fillRect(x + 8 + i * tw, y + 40, tw - 2, TAB_H - 4);
    g.fillStyle = PAL[i === shopTab ? 15 : 10]; g.font = '11px monospace'; g.fillText(t[0], x + 8 + i * tw + tw / 2 - 1, y + 40 + TAB_H / 2 - 1); });
  shopList().forEach((id, i) => {
    const it = ITEMS[id], ry = y + 44 + TAB_H + i * ROW, c = itemCost(sel, id), ok = gold >= c;
    g.fillStyle = PAL[3]; g.fillRect(x + 8, ry, w - 16, ROW - 4);
    drawIcon(id, x + 10, ry + 1, ROW - 6);
    g.textAlign = 'left'; g.fillStyle = PAL[15]; g.font = '13px monospace'; g.fillText(it.name, x + 48, ry + 11);
    g.fillStyle = PAL[10]; g.font = '10px monospace'; g.fillText(it.info, x + 48, ry + 25);
    g.textAlign = 'right'; g.fillStyle = PAL[ok ? (c < it.price ? 11 : 14) : 6]; g.font = 'bold 13px monospace'; g.fillText(c, x + w - 14, ry + 11);
  });
  g.textAlign = 'center'; g.fillStyle = PAL[3]; g.fillRect(x + w / 2 - 60, y + hh - 40, 120, 30);
  g.fillStyle = PAL[15]; g.font = '14px monospace'; g.fillText('Schließen', x + w / 2, y + hh - 25);
}
function shopTap(sx, sy) {
  const [x, y, w, hh] = shopBox();
  if (sx < x || sx > x + w || sy < y || sy > y + hh || sy > y + hh - 44) { shopOpen = false; return; }   // außerhalb / Schließen
  if (sy >= y + 38 && sy < y + 40 + TAB_H) { const t = Math.floor((sx - x - 8) / ((w - 16) / SHOP_TABS.length)); if (t >= 0 && t < SHOP_TABS.length) shopTab = t; return; }
  const i = Math.floor((sy - y - 44 - TAB_H) / ROW), L = shopList();
  if (i < 0 || i >= L.length) return;
  buyItem(sel, L[i]);
}

// ---------- Speichern (P1) ----------
// Gespeichert werden Level, Erfahrung, Inventar je Held und das Gold (alle 2 s und beim Verlassen).
const SAVE_KEY = 'fantasy-save-1';
let saveT = 0;
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, gold, heroes: heroes.map(h => ({ lvl: h.lvl, xp: h.xp, inv: h.inv, eq: h.eq, cls: h.cls })) })); } catch (e) {}
}
function loadGame() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {}
  if (!d || d.v !== 1) return;
  gold = d.gold | 0;
  d.heroes.forEach((o, i) => {
    const h = heroes[i]; if (!h) return;
    h.lvl = Math.min(LVL_MAX, Math.max(1, o.lvl | 0)); h.xp = o.xp | 0;
    if (CLASSES[o.cls]) h.cls = o.cls;
    h.inv = (o.inv || []).filter(id => ITEMS[id]);
    h.eq = {};
    for (const k of EQ) if (o.eq && ITEMS[o.eq[k]] && ITEMS[o.eq[k]].slot === k) h.eq[k] = o.eq[k];
    if (!o.eq) for (let j = 0; j < h.inv.length; j++) { const sl = ITEMS[h.inv[j]].slot; if (sl && !h.eq[sl]) { h.eq[sl] = h.inv[j]; h.inv.splice(j--, 1); } }   // alter Spielstand: je Platz das erste Teil anlegen
    h.over = h.inv.splice(INV);                     // mehr als 6 übrig: kommt in die Truhe (gear.js)
    heroStats(h); h.hp = h.maxHp; h.mana = h.maxMana;
  });
}
// Löscht alle Spielstände (Held und Kapitel); die Steuerungs-Wahl bleibt.
function resetSave() {
  for (const n of ['saveGame', 'saveQuest', 'saveChar', 'saveEcon', 'saveArmy', 'saveGear']) if (typeof window[n] === 'function') window[n] = () => {};   // nichts mehr schreiben, bevor die Seite neu lädt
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
  updateChar(dt);
  if ((saveT -= dt) <= 0) { saveT = 2; saveGame(); }
  if (sel.wantShop && sel.tx === null) { sel.wantShop = false; if (dist(sel, merchant) <= SHOP_R + 8) shopOpen = true; }
  if (shopOpen && dist(sel, merchant) > SHOP_R + 20 && !(typeof shopPost === 'function' && shopPost())) shopOpen = false;   // IT1: auch im Außenposten offen
}
// 3D-Effekte: Lichtsäule beim Level-Aufstieg.
function rpgMesh(m) {
  const t = performance.now() / 1000;
  figOrMesh(m, merchant, [9, 1]);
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
    const [sx, sy, k] = toScreen(h.x, h.y, MODEL.hero.hp + figLift(h)), w = Math.round(14 * k), bh = Math.max(2, Math.round(2 * k));
    const x = Math.round(sx - w / 2), y = Math.round(sy) + bh + 1;
    g.fillStyle = PAL[0]; g.fillRect(x - 1, y, w + 2, Math.max(2, bh >> 1) + 1);
    g.fillStyle = PAL[8]; g.fillRect(x, y, Math.round(w * h.mana / h.maxMana), Math.max(2, bh >> 1));
  }
  if (heroView()) drawSkills();                     // Held-Leiste nur herangezoomt (ZA1)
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
