// Fantasy – Stufe 2a: Kapitel 1 wie WoW (Questgeber, Quest-Kette, Anzeige, Boss, Minikarte).
// Wird nach rpg.js geladen.
'use strict';

// ---------- Figuren mit Aufträgen ----------
const npc = (kind, x, y, name) => ({ kind, x, y, name, hp: 1, maxHp: 1, face: 1, swing: 0, anim: 0, rd: Math.PI / 2, st: { range: 0 } });
const captain = npc('captain', CAMP[0] + 22, CAMP[1] - 6, 'Hauptmann');
// Späher: auf Gras ca. 15 Kacheln vom Lager entfernt, Richtung Grukks Lager (FX4: im Wald gibt es keine Ork-Lager mehr).
const scout = (() => {
  const [fx, fy] = farthest(CAMP, GRASS, 0), far = { x: fx, y: fy };
  const a = Math.atan2(far.y - CAMP[1], far.x - CAMP[0]);
  const [x, y] = findTile(GRASS, Math.round((CAMP[0] + Math.cos(a) * 15 * T) / T), Math.round((CAMP[1] + Math.sin(a) * 15 * T) / T));
  return npc('scout', x, y, 'Späher Rokk');
})();
const ilsa = npc('ilsa', CAMP2[0] + 22, CAMP2[1] - 6, 'Jägerin Ilsa');   // Sumpflager (Kapitel 2)
const NPCS = [captain, scout, ilsa];
const NPC_R = 40;                       // so nah muss man stehen, um zu reden

// ---------- Quest-Kette Kapitel 1 ----------
// type: kill = Gegner besiegen, collect = Beute sammeln, bring = Botschaft zu einer Figur bringen
const QUESTS = [
  { title: 'Wolfsplage', giver: captain, back: captain, type: 'kill', kind: 'wolf', need: 4, label: 'Wölfe',
    text: 'Kapitel 1 – Schatten über dem Lager.\n\nSeit Tagen schleichen Wölfe um unser Feuer. Bevor wir uns um Größeres kümmern: Erlegt 4 Wölfe.',
    done: 'Gut gemacht! Doch die Wölfe waren nur der Anfang …', xp: 60, gold: 20 },
  { title: 'Goblin-Bögen', giver: captain, back: captain, type: 'collect', kind: 'goblin', need: 3, label: 'Goblin-Bögen', chance: 0.6,
    text: 'Goblins schießen auf unsere Leute. Bringt mir 3 ihrer Bögen, damit wir sehen, wer sie bewaffnet.',
    done: 'Orkisches Holz! Die Goblins arbeiten für die Orks. Nehmt diesen Trank.', xp: 100, gold: 30, reward: 'potion' },
  { title: 'Botschaft an den Späher', giver: captain, back: scout, type: 'bring', need: 1, label: 'Zum Späher',
    text: 'Unser Späher Rokk beobachtet die Orks. Bringt ihm diese Botschaft. Er steht dort, wo die Minikarte den gelben Punkt zeigt.',
    done: 'Eine Botschaft vom Hauptmann? Gut. Ich habe schlimme Neuigkeiten …', xp: 120, gold: 10 },
  { title: 'Der Orkhäuptling', giver: scout, back: captain, type: 'kill', kind: 'chief', need: 1, label: 'Grukk',
    text: 'Der Orkhäuptling Grukk sammelt die Stämme, ganz weit draußen (roter Punkt auf der Minikarte). Besiegt ihn! Vorsicht: Bevor er stampft, erscheint ein roter Ring – raus da! Kehrt danach zum Hauptmann zurück.',
    done: 'Grukk ist gefallen! Das Lager ist sicher. Ihr seid wahre Helden.', xp: 300, gold: 100, reward: 'sword', last: 'Kapitel 1 abgeschlossen', onAccept: () => spawnBoss() },
  // ---------- Kapitel 2 – Nebel über Morrak (WE4) ----------
  { title: 'Über die Furt', giver: captain, back: ilsa, type: 'bring', need: 1, label: 'Zum Sumpflager',
    text: 'Kapitel 2 – Nebel über Morrak.\n\nGrukks Krieger sind nach Osten geflohen, in den Sumpf. Seitdem steigt dort grüner Nebel auf. Geht über die Furt zum Sumpflager und meldet euch bei Jägerin Ilsa.',
    done: 'Der Hauptmann schickt euch? Gut, ich kann jede Hilfe brauchen. Hier im Sumpf ist etwas Böses erwacht.', xp: 200, gold: 20 },
  { title: 'Spinnenbrut', giver: ilsa, back: ilsa, type: 'kill', kind: 'spider', need: 5, label: 'Moorspinnen',
    text: 'Die Moorspinnen sind giftig – wer gebissen wird, verliert eine Weile Leben. Am Lagerfeuer heilt das Gift. Erlegt 5 Spinnen.',
    done: 'Weniger Spinnen, weniger Gift. Nehmt diesen Trank.', xp: 350, gold: 40, reward: 'potion' },
  { title: 'Knochenstaub', giver: ilsa, back: ilsa, type: 'collect', kind: 'ghoul', need: 3, label: 'Knochenstaub', chance: 0.6,
    text: 'Die Toten stehen auf und wandern als Moorleichen umher. Bringt mir 3 Beutel ihres Knochenstaubs – ich will wissen, wer sie ruft.',
    done: 'Hexenkraut im Staub … Es ist Vesra, die Moorhexe. Sie weckt die Toten und lockt Grukks Orks zu sich.', xp: 450, gold: 50, reward: 'ether' },
  { title: 'Die Moorhexe', giver: ilsa, back: ilsa, type: 'kill', kind: 'witch', need: 1, label: 'Vesra',
    text: 'Vesra haust tief im Sumpf (roter Punkt auf der Minikarte). Sie wirft grüne Giftkreise auf den Boden – bleibt nicht darin stehen! Besiegt sie und kehrt zu mir zurück.',
    done: 'Der Nebel lichtet sich. Ihr habt den Sumpf befreit – Elderhain wird von euch erzählen.', xp: 900, gold: 200, reward: 'ring', last: 'Kapitel 2 abgeschlossen', onAccept: () => spawnWitch() },
];
const CH1_LEN = 4;                            // Quests von Kapitel 1 (E5: Weiß und Grukks Helm danach)
const Q = { i: 0, st: 'avail', prog: 0 };    // aktuelle Quest, Zustand: avail / active / ready / done
const cur = () => QUESTS[Q.i];
let dialog = null;                            // offenes Fenster {title, text, btn, act}

function talk(n) {
  const q = cur();
  if (!q) return openDialog(n.name, 'Danke, Held. Kapitel 2 ist geschafft – mehr Abenteuer folgen.', 'OK');
  if (Q.st === 'avail' && q.giver === n) return openDialog(q.title, q.text, 'Annehmen', accept);
  if (Q.st === 'ready' && q.back === n) return openDialog(q.title, q.done + '\n\nBelohnung: ' + rewardText(q), 'Abgeben', turnIn);
  if (Q.st === 'active' && q.giver === n) return openDialog(q.title, q.text, 'OK');
  openDialog(n.name, n === scout ? 'Pst! Die Orks dürfen mich nicht hören.' : n === ilsa ? 'Passt auf, wo ihr hintretet.' : 'Haltet die Augen offen.', 'OK');
}
const rewardText = q => [q.xp + ' EP', q.gold ? q.gold + ' Gold' : '', q.reward ? ITEMS[q.reward].name : ''].filter(Boolean).join(', ');
function accept() {
  Q.st = cur().type === 'bring' ? 'ready' : 'active'; Q.prog = 0;
  if (cur().onAccept) cur().onAccept();
  sfx('win');
}
function turnIn() {
  const q = cur();
  for (const h of heroes) gainXp(h, q.xp);
  gold += q.gold;
  if (q.reward) give(sel, q.reward);
  Q.i++; Q.prog = 0; Q.st = 'avail';
  if (q.last) showBanner(q.last);
  sfx('win');
}
// Fortschritt durch besiegte Gegner (wird von onKill in rpg.js aufgerufen).
function questKill(e) {
  const q = cur();
  if (!q || Q.st !== 'active' || e.kind !== q.kind) return;
  if (e.kind === 'chief') { e.respawn = Infinity; bossDead = true; }   // Boss kommt nicht wieder
  if (e.kind === 'witch') { e.respawn = Infinity; witchDead = true; }
  if (q.type === 'collect' && Math.random() > q.chance) return;
  Q.prog++;
  floats.push({ x: e.x, y: e.y, h: 40, t: 1.4, txt: q.label + ' ' + Q.prog + '/' + q.need, c: 14 });
  if (Q.prog >= q.need) { Q.st = 'ready'; sfx('win'); }
}

// ---------- Kapitel-Boss (B1) ----------
STATS.chief = { hp: 900, speed: 36, dmg: 25, range: 20, cd: 1.3, xp: 0, gold: 50 };   // Erfahrung gibt es über die Quest
SPR_COL.chief = [11, 6];
const SLAM = { every: 6, warn: 1, r: 32, dmg: 30 };     // alle 6 s stampfen, 1 s Vorwarnung, Ring-Radius, Schaden
// Am weitesten von einem Lager entfernte erreichbare Kachel eines Typs im Gebiet z (Breitensuche, Warteschlange mit Zeiger).
function farthest(camp, type, z, extra) {
  const seen = new Uint8Array(MW * MH), s = tileKey(camp[0], camp[1]), todo = new Int32Array(MW * MH); let qa = 0, qb = 0; todo[qb++] = s; seen[s] = 1;
  let best = s, bd = 0;
  while (qa < qb) {
    const c = todo[qa++], cx = c % MW, cy = c / MW | 0, d = Math.hypot(cx * T + 8 - camp[0], cy * T + 8 - camp[1]);
    if (map[c] === type && zoneT(cx, cy) === z && d > bd && walkT(cx + 1, cy) && walkT(cx - 1, cy) && (!extra || walkT(cx, cy + 1))) { bd = d; best = c; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + dy) * MW + cx + dx; if (walkT(cx + dx, cy + dy) && !seen[n]) { seen[n] = 1; todo[qb++] = n; } }
  }
  return [(best % MW) * T + 8, (best / MW | 0) * T + 8];
}
// Bossplatz: die vom Lager am weitesten entfernte erreichbare Graskachel im Wald.
const BOSS_POS = farthest(CAMP, GRASS, 0);
let boss = null, bossDead = false;
function spawnBoss() {
  if (boss || bossDead) return;
  boss = makeEnemy('chief', ...BOSS_POS); boss.name = 'Grukk';
  enemies.push(boss);
}
function updateBoss(dt) {
  const b = boss;
  if (!b || b.hp <= 0) return;
  if (!b.target && !b.warn) { b.slamT = SLAM.every; return; }
  b.slamT = (b.slamT ?? SLAM.every) - dt;
  if (!b.warn && b.slamT <= SLAM.warn) {               // Vorwarnung: roter Ring, Boss bleibt stehen
    b.warn = [b.x, b.y]; b.speed = 0;
    rings.push({ x: b.x, y: b.y, r: SLAM.r, t: SLAM.warn, c: 6 });
    rings.push({ x: b.x, y: b.y, r: SLAM.r * 0.6, t: SLAM.warn, c: 9 });
  }
  if (b.slamT <= 0) {                                  // Stampfen: Schaden im Ring
    for (const h of heroes) if (h.hp > 0 && Math.hypot(h.x - b.warn[0], h.y - b.warn[1]) <= SLAM.r) hit(h, SLAM.dmg, b);
    rings.push({ x: b.warn[0], y: b.warn[1], r: SLAM.r + 6, t: 0.3, c: 15 });
    b.slamT = SLAM.every; b.warn = null; b.speed = b.st.speed; b.swing = 0.3;
    sfx('lose');
  }
}

// ---------- Boss Kapitel 2: Moorhexe Vesra (WE4) ----------
STATS.witch = { hp: 1800, speed: 34, dmg: 26, range: 60, cd: 1.5, xp: 0, gold: 0 };   // Fernkampf; Belohnung über die Quest
SPR_COL.witch = [11, 1];
const POOL = { every: 7, warn: 1.2, r: 26, time: 5, dps: 14 };   // Giftkreis: alle 7 s, 1,2 s Vorwarnung, 5 s lang 14 Schaden/s
const WITCH_POS = farthest(CAMP2, SWAMP, 1, true);   // vom Sumpflager am weitesten entfernte erreichbare Sumpfkachel
let witch = null, witchDead = false;
const pools = [];                              // liegende Giftkreise {x, y, t, warn}
function spawnWitch() {
  if (witch || witchDead) return;
  witch = makeEnemy('witch', ...WITCH_POS); witch.name = 'Vesra';
  enemies.push(witch);
}
function updateWitch(dt) {
  for (let i = pools.length - 1; i >= 0; i--) {
    const p = pools[i];
    if (p.warn > 0) { p.warn -= dt; continue; }
    p.t -= dt; p.tick = (p.tick || 0) + dt;
    if (p.tick >= 0.5) { p.tick -= 0.5; for (const h of heroes) if (h.hp > 0 && Math.hypot(h.x - p.x, h.y - p.y) <= POOL.r) hit(h, POOL.dps / 2, null); }
    if (p.t <= 0) pools.splice(i, 1);
  }
  const b = witch;
  if (!b || b.hp <= 0) return;
  if (!b.target) { b.poolT = POOL.every; return; }
  if ((b.poolT = (b.poolT ?? POOL.every) - dt) <= 0) {   // Giftkreis unter einen Helden in der Nähe
    const hs = heroes.filter(h => h.hp > 0 && dist(h, b) < 160), h = hs[(Math.random() * hs.length) | 0];
    if (h) { pools.push({ x: h.x, y: h.y, t: POOL.time, warn: POOL.warn }); rings.push({ x: h.x, y: h.y, r: POOL.r, t: POOL.warn, c: 11 }); }
    b.poolT = POOL.every; b.swing = 0.3;
  }
}
// Giftkreise im 3D-Boden: grüne Fläche (blinkt in der Vorwarnzeit nur als Ring).
function poolMesh(m) {
  for (const p of pools) if (p.warn <= 0) {
    const n = 10, c = (performance.now() / 200 | 0) % 2 ? 11 : 5;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; m.tri([p.x, 0.2, p.y], [p.x + Math.cos(a) * POOL.r, 0.2, p.y + Math.sin(a) * POOL.r], [p.x + Math.cos(b) * POOL.r, 0.2, p.y + Math.sin(b) * POOL.r], c, true); }
  }
}

// ---------- Fenster ----------
function openDialog(title, text, btn, act) { dialog = { title, text, btn, act }; }
const DLG_W = 280;
function wrap(text, w) {                       // Text in Zeilen umbrechen
  g.font = '13px monospace';
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const t = line ? line + ' ' + word : word;
      if (g.measureText(t).width > w && line) { out.push(line); line = word; } else line = t;
    }
    out.push(line);
  }
  return out;
}
const dlgBox = () => { const n = wrap(dialog.text, DLG_W - 28).length, h = 50 + n * 17 + 56; return [(W - DLG_W) / 2, (H - h) / 2, DLG_W, h]; };
function drawDialog() {
  if (!dialog) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [x, y, w, h] = dlgBox(), lines = wrap(dialog.text, w - 28);
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle = PAL[2]; g.fillRect(x, y, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL[14]; g.font = 'bold 16px monospace';
  g.fillText(dialog.title, x + w / 2, y + 22);
  g.textAlign = 'left'; g.fillStyle = PAL[15]; g.font = '13px monospace';
  lines.forEach((l, i) => g.fillText(l, x + 14, y + 50 + i * 17));
  g.textAlign = 'center'; g.fillStyle = PAL[dialog.act ? 11 : 3]; g.fillRect(x + w / 2 - 60, y + h - 42, 120, 30);
  g.fillStyle = dialog.act ? PAL[0] : PAL[15]; g.font = 'bold 14px monospace'; g.fillText(dialog.btn, x + w / 2, y + h - 27);
}
function dialogTap(sx, sy) {
  const [x, y, w, h] = dlgBox();
  if (sx >= x + w / 2 - 60 && sx < x + w / 2 + 60 && sy >= y + h - 42 && sy < y + h - 12 && dialog.act) dialog.act();
  dialog = null;                              // jeder Tipp schließt das Fenster
}

// ---------- Quest-Log (WE5) ----------
const CHAPTERS = [{ name: 'Kapitel 1 – Schatten über dem Lager', from: 0 }, { name: 'Kapitel 2 – Nebel über Morrak', from: CH1_LEN }];
let logWin = null;                            // {i} = gewählte Quest
const logBox = () => { const w = Math.min(W - 16, 380), h = Math.min(H - 16, 520); return [(W - w) / 2, (H - h) / 2, w, h]; };
function logRows() {                          // Zeilen: Kapitel-Überschrift oder Quest (nur bis zur aktuellen)
  const rows = [];
  for (const [c, ch] of CHAPTERS.entries()) {
    if (Q.i < ch.from) break;
    rows.push({ head: ch.name });
    const end = CHAPTERS[c + 1] ? CHAPTERS[c + 1].from : QUESTS.length;
    for (let i = ch.from; i < end && i <= Q.i; i++) rows.push({ i });
  }
  return rows;
}
function drawLog() {
  if (!logWin) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [x, y, w, h] = logBox();
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle = PAL[2]; g.fillRect(x, y, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL[14]; g.font = 'bold 15px monospace';
  g.fillText('Quest-Log', x + w / 2, y + 18);
  g.textAlign = 'left';
  logRows().forEach((r, k) => {
    const ry = y + 44 + k * 22;
    if (r.head) { g.fillStyle = PAL[10]; g.font = 'bold 12px monospace'; g.fillText(r.head, x + 10, ry); return; }
    const q = QUESTS[r.i], done = r.i < Q.i, sel = logWin.i === r.i;
    if (sel) { g.fillStyle = PAL[1]; g.fillRect(x + 6, ry - 10, w - 12, 20); }
    g.fillStyle = PAL[done ? 11 : 14]; g.font = '13px monospace';
    g.fillText((done ? '✓ ' : '► ') + q.title + (done ? '' : Q.st === 'active' ? '  ' + Q.prog + '/' + q.need : Q.st === 'ready' ? '  fertig' : ''), x + 16, ry);
  });
  const q = QUESTS[logWin.i];
  if (q) {                                    // Geschichte der gewählten Quest
    const ty = y + 44 + logRows().length * 22 + 6, lines = wrap(q.text + (logWin.i < Q.i ? '\n\n' + q.done : ''), w - 28);
    g.fillStyle = PAL[15]; g.font = '13px monospace';
    lines.slice(0, Math.max(0, Math.floor((y + h - 54 - ty) / 17))).forEach((l, i) => g.fillText(l, x + 14, ty + 8 + i * 17));
  }
  g.textAlign = 'center'; g.fillStyle = PAL[11]; g.fillRect(x + w / 2 - 60, y + h - 42, 120, 30);
  g.fillStyle = PAL[0]; g.font = 'bold 14px monospace'; g.fillText('Schließen', x + w / 2, y + h - 27);
}
function openLog() { logWin = { i: Math.min(Q.i, QUESTS.length - 1) }; }
function logTap(sx, sy) {
  const [x, y, w, h] = logBox();
  if (sy >= y + h - 42 && sy < y + h - 12 && sx >= x + w / 2 - 60 && sx < x + w / 2 + 60) { logWin = null; return; }
  const k = Math.round((sy - y - 44) / 22), r = logRows()[k];
  if (r && r.i !== undefined) logWin.i = r.i;
}

// ---------- Anzeige oben: Auftrag und Fortschritt (Q2) ----------
const trackBox = () => [W / 2 - 100, 36, 200, 22];
function trackText() {
  const q = cur();
  if (!q) return 'Kapitel 2 geschafft';
  if (Q.st === 'avail') return '! ' + q.giver.name;
  if (Q.st === 'ready') return '? ' + q.title + ' → ' + q.back.name;
  return q.title + ' ' + Q.prog + '/' + q.need;
}
function drawTrack() {
  const [x, y, w, h] = trackBox();
  g.font = '12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const t = trackText(), tw = Math.min(W - 120, g.measureText(t).width + 16);
  g.fillStyle = 'rgba(20,12,28,.7)'; g.fillRect(W / 2 - tw / 2, y, tw, h);
  g.fillStyle = PAL[Q.st === 'ready' ? 14 : 15]; g.fillText(t, W / 2, y + h / 2 + 1);
}
const inTrack = (sx, sy) => { const [x, y, w, h] = trackBox(); return sx >= x && sx < x + w && sy >= y && sy < y + h; };

// ---------- Haken (von rpg.js / game.js aufgerufen) ----------
let banner = 0, bannerTxt = '', bannerSub = '';   // große Einblendung (Kapitel geschafft, Gebietsname), Dauer in s
function showBanner(t, sub = '', d = 4) { banner = d; bannerTxt = t; bannerSub = sub; }
// Gebiete (WE2, KA1): Wald, Sumpf, Gebirge, Ödland. Name erscheint beim Betreten.
const ZONES = [{ name: 'Wald von Elderhain', lv: 'Level 1–5' }, { name: 'Sumpf von Morrak', lv: 'Level 5–10' },
  { name: 'Gebirge von Khazrim', lv: 'Level 10–15' }, { name: 'Ödland von Gor', lv: 'Level 10–15' }];   // KA1
const zoneOf = u => zoneT(Math.floor(u.x / T), Math.floor(u.y / T));
function updateZones() {
  for (const h of heroes) {
    if (h.hp <= 0) continue;
    const z = zoneOf(h);
    if (h.zone !== undefined && z !== h.zone && h === sel) showBanner(ZONES[z].name, ZONES[z].lv, 3);
    h.zone = z;
  }
}
const npcAt = (n, wx, wy) => Math.abs(wx - n.x) < 10 && wy > n.y - 22 && wy < n.y + 5;
function questCommand(wx, wy) {
  const n = NPCS.find(n => npcAt(n, wx, wy));
  if (!n) return false;
  if (dist(sel, n) <= NPC_R) talk(n);
  else { sel.target = null; sel.tx = n.x; sel.ty = n.y + 8; sel.pathKey = null; sel.wantNpc = n; }
  return true;
}
function questDown(sx, sy) {
  if (dialog) { dialogTap(sx, sy); return true; }
  if (inMinimap(sx, sy)) { minimapTap(sx, sy); return true; }
  if (inTrack(sx, sy)) { const q = cur(); if (q) openDialog(q.title, q.text, 'OK'); return true; }
  return false;
}
function updateQuest(dt) {
  if (sel.wantNpc && sel.tx === null) { const n = sel.wantNpc; sel.wantNpc = null; if (dist(sel, n) <= NPC_R + 8) talk(n); }
  banner = Math.max(0, banner - dt);
  updateZones();
  if ((qSaveT -= dt) <= 0) { qSaveT = 2; saveQuest(); }
  updateBoss(dt);
  updateWitch(dt);
}
function questMesh(m) { for (const n of NPCS) figOrMesh(m, n, [9, 1]); poolMesh(m); }
function drawQuest() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (R3) for (const n of NPCS) {             // Name und ! / ? über den Figuren
    const [sx, sy] = toScreen(n.x, n.y, 30 * USC), q = cur();
    const mark = q && Q.st === 'avail' && q.giver === n ? '!' : q && Q.st === 'ready' && q.back === n ? '?' : '';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '11px monospace'; if (hudFree(sx, sy)) { g.fillStyle = PAL[0]; g.fillText(n.name, sx + 1, sy + 1); g.fillStyle = PAL[15]; g.fillText(n.name, sx, sy); }
    if (mark) { g.font = 'bold 26px monospace'; g.fillStyle = PAL[0]; g.fillText(mark, sx + 2, sy - 20); g.fillStyle = PAL[14]; g.fillText(mark, sx, sy - 22); }
  }
  drawTrack();
  drawMinimap();
  if (banner > 0) {
    g.globalAlpha = Math.min(1, banner); g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = Math.round(Math.min(W / (bannerTxt.length * 0.62), Math.min(W, H) / 13));
    g.font = 'bold ' + fs + 'px monospace';
    g.fillStyle = PAL[0]; g.fillText(bannerTxt, W / 2 + 2, H / 3 + 2);
    g.fillStyle = PAL[14]; g.fillText(bannerTxt, W / 2, H / 3);
    if (bannerSub) { let fb = Math.round(fs * 0.6); g.font = fb + 'px monospace'; const bw = g.measureText(bannerSub).width; if (bw > W - 16) { fb = Math.max(9, Math.floor(fb * (W - 16) / bw)); g.font = fb + 'px monospace'; } g.fillStyle = PAL[0]; g.fillText(bannerSub, W / 2 + 1, H / 3 + fs + 1); g.fillStyle = PAL[15]; g.fillText(bannerSub, W / 2, H / 3 + fs); }
    g.globalAlpha = 1;
  }
}

// ---------- Minikarte (M1) ----------
const MM = 128;                                         // Breite in CSS-Pixeln (große Karte: etwas größer)
const mmPos = () => [W - 8 - MM, 16 + 2 * GEAR + 8];    // unter Zahnrad und Ton-Knopf
const mmImg = (() => {                                  // Kachelfarben einmal vorgemalt
  const c = document.createElement('canvas'); c.width = MW; c.height = MH;
  const q = c.getContext('2d');
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x; q.fillStyle = ROAD[i] && FLOOR.includes(map[i]) ? '#b08a58' : PAL[TOP[map[i]]]; q.fillRect(x, y, 1, 1); }   // GT3: Wege hell
  return c;
})();
const MMH = MM * MH / MW;                               // Höhe der Minikarte (Welt ist breiter als hoch)
const inMinimap = (sx, sy) => { const [x, y] = mmPos(); return sx >= x && sx < x + MM && sy >= y && sy < y + MMH; };
function questTarget() {
  const q = cur();
  if (!q) return null;
  if (Q.st === 'avail') return q.giver;
  if (Q.st === 'ready') return q.back;
  return q.kind === 'chief' ? boss : q.kind === 'witch' ? witch : null;
}
function drawMinimap() {
  const [x, y] = mmPos(), k = MM / (MW * T), blink = (performance.now() / 300 | 0) % 2;
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, MM + 4, MMH + 4);
  g.imageSmoothingEnabled = false; g.drawImage(mmImg, x, y, MM, MMH);
  const dot = (wx, wy, c, s) => { g.fillStyle = PAL[c]; g.fillRect(Math.round(x + wx * k - s / 2), Math.round(y + wy * k - s / 2), s, s); };
  // Sichtbereich der Kamera (Ecken des Bildschirms auf dem Boden)
  g.globalAlpha = 0.6; g.strokeStyle = PAL[15]; g.lineWidth = 1; g.beginPath();
  [[0, 0], [W, 0], [W, H], [0, H]].forEach(([sx, sy], i) => { const [wx, wy] = toWorld(sx, sy); const px = Math.max(x, Math.min(x + MM, x + wx * k)), py = Math.max(y, Math.min(y + MMH, y + wy * k)); i ? g.lineTo(px, py) : g.moveTo(px, py); });
  g.closePath(); g.stroke(); g.globalAlpha = 1;
  for (const c of CAMPS) dot(c[0], c[1], 9, 5);
  if (typeof nodes !== 'undefined') for (const n of nodes) dot(n.x, n.y, NODE_T[n.res].c, 3);   // Vorkommen (WK2)
  for (const b of structures) dot(b.x, b.y, 11, 4);                  // eigene Gebäude (econ.js)
  for (const b of foeStructs) dot(b.x, b.y, 1, 6);                   // Ork-Festung (army.js)
  for (const e of enemies) if (e.hp > 0) { const war = e.minion || e.ohero || e.raider, big = e === boss || e === witch;   // MK1: Wildtiere klein und dunkel, Kriegs-Gegner rot
    dot(e.x, e.y, war || big ? 6 : 4, big ? 6 : e.ohero ? 4 : war ? 2 : 1); }
  const t = questTarget();
  if (t && blink) dot(t.x, t.y, t === boss || t === witch ? 6 : 14, 7);
  for (const h of heroes) if (h.hp > 0) { dot(h.x, h.y, 0, 6); dot(h.x, h.y, h.tc[0], 4); }
}
// Tipp auf die Minikarte: herausgezoomt springt die Kamera dorthin, herangezoomt läuft der gewählte Held hin.
function minimapTap(sx, sy) {
  const [x, y] = mmPos(), k = MM / (MW * T), wx = (sx - x) / k, wy = (sy - y) / k;
  if (!following()) { cam.x = wx; cam.y = wy; clampCam(); return; }
  if (sel.hp <= 0) return;
  sel.target = null; sel.tx = wx; sel.ty = wy; sel.pathKey = null; sel.wantNpc = null;
  marker = { x: wx, y: wy, t: 0.6 };
}

// ---------- Quest-Fortschritt speichern (Q3) ----------
const QSAVE = 'fantasy-quest-1';
let qSaveT = 0;
function saveQuest() { try { localStorage.setItem(QSAVE, JSON.stringify({ v: 1, i: Q.i, st: Q.st, prog: Q.prog, bossDead, witchDead })); } catch (e) {} }
(function loadQuest() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(QSAVE)); } catch (e) {}
  if (!d || d.v !== 1) return;
  Q.i = Math.max(0, Math.min(QUESTS.length, d.i | 0)); Q.prog = d.prog | 0; bossDead = !!d.bossDead; witchDead = !!d.witchDead;
  Q.st = ['avail', 'active', 'ready'].includes(d.st) ? d.st : 'avail';
  if (cur() && cur().kind === 'chief' && Q.st === 'active') spawnBoss();   // Boss-Quest läuft noch: Grukk wieder hinstellen
  if (cur() && cur().kind === 'witch' && Q.st === 'active') spawnWitch();   // Kapitel 2: Vesra wieder hinstellen
})();
window.addEventListener('pagehide', () => saveQuest());
