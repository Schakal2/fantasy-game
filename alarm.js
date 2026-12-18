// Fantasy – AW1 Angriffs-Warnung: Warnton, roter Rand, Knopf „⚔ Zum Angriff“, Arbeiter fliehen.
// Wird nach races.js geladen und hängt sich in hit() und updateWorker() ein.
SFX.alarm = [1, 0, 600, .01, .15, .25, 1, 1, 0, 0, -200, .12, .1];   // zweitoniger Warnruf
const ALARM_HOLD = 8;        // so lange (s) nach dem letzten Treffer bleibt die Warnung
const ALARM_QUIET = 15;      // neuer Warnton frühestens nach so vielen Sekunden Ruhe
const FLEE_T = 6;            // so lange (s) fliehen Arbeiter nach einem Treffer
const alarm = { t: 0, x: 0, y: 0, foe: null, quiet: 0 };

const _hitAW = hit;
hit = function (t, dmg, src, crit) {
  const before = t.hp;
  _hitAW(t, dmg, src, crit);
  if (!src || !src.enemy || before <= 0) return;
  const isB = structures.includes(t), isW = t.kind === 'worker' && allies.includes(t);
  if (!isB && !isW) return;                  // Helden und Truppen im Kampf lösen keinen Alarm aus
  if (alarm.quiet <= 0) { sfx('alarm'); floats.push({ x: t.x, y: t.y, h: 34, t: 1.5, txt: 'Angriff!', c: 6 }); }
  alarm.t = ALARM_HOLD; alarm.quiet = ALARM_QUIET; alarm.x = t.x; alarm.y = t.y; alarm.foe = src;
  if (isW) for (const u of allies) if (u.kind === 'worker' && u.hp > 0 && dist(u, t) < 70) u.flee = FLEE_T;   // Nachbarn fliehen mit
};

const _updWorkerAW = updateWorker;
updateWorker = function (u, dt) {
  if (u.flee > 0) {                          // Flucht zum Haupthaus, Auftrag bleibt gespeichert
    u.flee -= dt;
    const hall = hallNear(u);
    if (hall) goTo(u, hall.x, hall.y + hall.r + 6);
    if (u.flee <= 0) { u.tx = u.ty = null; if (u.job && u.job.ph === 'work') u.job.ph = 'go'; }   // danach weiterarbeiten
    return;
  }
  _updWorkerAW(u, dt);
};

HOOKS.update.push(dt => {
  alarm.quiet -= dt;
  if (alarm.t > 0) { alarm.t -= dt; if (alarm.foe && alarm.foe.hp > 0) { alarm.x = alarm.foe.x; alarm.y = alarm.foe.y; } }
});

function alarmGo() {                         // Kamera hin, Helden und Armee zum Angreifer
  const foe = alarm.foe && alarm.foe.hp > 0 ? alarm.foe : null;
  if (following()) cam.zoom = (zMin() + zDef()) / 2 - 0.001;   // herausgezoomt, damit man die Lage sieht
  cam.x = alarm.x; cam.y = alarm.y; cam.fly = 0; clampCam();
  for (const h of heroes) if (h.hp > 0 && !h.dead) { if (foe) h.target = foe; else { h.target = null; h.tx = alarm.x; h.ty = alarm.y; } }
  const army = allies.filter(u => u.kind !== 'worker' && u.hp > 0);
  if (army.length) orderUnits(army, alarm.x, alarm.y);
  if (foe) for (const u of army) u.target = foe;
  pick = army.length ? { units: army } : null; buildMenu = false;
  marker = { x: alarm.x, y: alarm.y, t: 0.8, foe: !!foe };
  alarm.t = Math.min(alarm.t, 2);            // Knopf verschwindet bald, Warnton bleibt ruhig
}
const alarmRect = () => { const w = 168, h = 34; return [W / 2 - w / 2, 40, w, h]; };
HOOKS.ui.push(() => {
  if (alarm.t <= 0) return;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const a = 0.35 + 0.25 * Math.sin(performance.now() / 150), e = 10;   // pulsierender roter Rand
  g.fillStyle = 'rgba(208,70,72,' + a.toFixed(2) + ')';
  g.fillRect(0, 0, W, e); g.fillRect(0, H - e, W, e); g.fillRect(0, 0, e, H); g.fillRect(W - e, 0, e, H);
  if (inView(alarm.x, alarm.y, 20)) ring(alarm.x, alarm.y, 10 + 4 * Math.sin(performance.now() / 120), 6);   // Ort markieren
  const [x, y, w, h] = alarmRect();
  g.fillStyle = PAL[0]; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = PAL[6]; g.fillRect(x, y, w, h);
  g.fillStyle = PAL[15]; g.font = 'bold 14px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('⚔ Zum Angriff', x + w / 2, y + h / 2 + 1);
  if (!inView(alarm.x, alarm.y, -20)) {      // Pfeil zum Ort, wenn er nicht im Bild ist
    const [sx, sy] = toScreen(alarm.x, alarm.y, 0), ang = Math.atan2(sy - H / 2, sx - W / 2);
    const px = W / 2 + Math.cos(ang) * (W / 2 - 28), py = H / 2 + Math.sin(ang) * (H / 2 - 28);
    g.save(); g.translate(px, py); g.rotate(ang); g.fillStyle = PAL[6];
    g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -9); g.lineTo(-8, 9); g.fill(); g.restore();
  }
});
HOOKS.down.unshift((sx, sy) => {             // vor allen anderen Knöpfen prüfen
  if (alarm.t <= 0 || !inBox(sx, sy, alarmRect())) return false;
  alarmGo(); return true;
});
