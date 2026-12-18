// Fantasy – ZF1 Fähigkeiten zielen: Knopf ziehen = Richtung, loslassen = auslösen; kurz tippen = automatisch.
// PC: Taste Q/W/E/R zielt zur Maus. Wird nach rpg.js und char.js geladen.
const AIM_MIN = 14, AIM_MAX = 70;                 // Pixel: ab hier gilt Ziehen; volle Zugweite
const AIMED = { strike: 1, dash: 1, blink: 1, rain: 1 };   // Fähigkeiten mit Richtung (Heilen, Nova, Wirbel wirken rundum)
let aimSt = null;                                  // {k, id, x0, y0, x, y}
let downAt = null, mouse = null, kbCast = false;
const _castZ = cast;
const cv0 = document.getElementById('c');
cv0.addEventListener('pointerdown', e => { downAt = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; }, true);   // vor game.js
window.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY];
  if (aimSt && e.pointerId === aimSt.id) { aimSt.x = e.clientX; aimSt.y = e.clientY; }
});
window.addEventListener('pointerup', e => {
  if (!aimSt || e.pointerId !== aimSt.id) return;
  const A = aimSt; aimSt = null;
  _castZ(A.k, sel, aimOf(A));
});
window.addEventListener('pointercancel', e => { if (aimSt && e.pointerId === aimSt.id) aimSt = null; });
window.addEventListener('keydown', () => { kbCast = true; }, true);
window.addEventListener('keyup', () => { kbCast = false; }, true);
// Bildschirm-Zug → Richtung in der Welt (Kamera-Neigung berücksichtigt)
function aimOf(A) {
  const dx = A.x - A.x0, dy = A.y - A.y0, len = Math.hypot(dx, dy);
  if (len < AIM_MIN) return null;                  // kurz getippt: wie bisher automatisch
  const [hx, hy] = toScreen(sel.x, sel.y, 0), [wx, wy] = toWorld(hx + dx / len * 40, hy + dy / len * 40);
  return { a: Math.atan2(wy - sel.y, wx - sel.x), f: Math.min(1, len / AIM_MAX) };
}
cast = function (k, h = sel, aim = null) {
  const S = skillsOf(h)[k];
  if (h === sel && !aim && S && AIMED[S.type]) {
    if (downAt && performance.now() - downAt.t < 50 && btnAt(downAt.x, downAt.y) === KEYS.indexOf(k)) {   // Finger auf dem Knopf: Zielen beginnt
      if (h.hp <= 0 || h.lvl < S.lvl || h.cds[k] > 0 || h.mana < S.mana) return _castZ(k, h);           // gesperrt: Hinweis wie bisher
      aimSt = { k, id: downAt.id, x0: downAt.x, y0: downAt.y, x: downAt.x, y: downAt.y }; downAt = null;
      return;
    }
    if (kbCast && mouse) {                         // PC-Taste: zur Maus zielen
      const [wx, wy] = toWorld(mouse[0], mouse[1]), d = Math.hypot(wx - h.x, wy - h.y);
      if (d > 4) return _castZ(k, h, { a: Math.atan2(wy - h.y, wx - h.x), f: Math.min(1, Math.max(0, (d - 20) / 100)) });
    }
  }
  return _castZ(k, h, aim);
};
// Ziel-Anzeige: Linie bzw. Kreis am Boden, solange der Finger zieht
HOOKS.ui.push(() => {
  if (!aimSt) return;
  const A = aimOf(aimSt), S = skillsOf(sel)[aimSt.k];
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!A) { const [x, y] = btnPos(KEYS.indexOf(aimSt.k)); g.strokeStyle = PAL[15]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, AIM_MIN + BTN_R, 0, 7); g.stroke(); return; }
  const len = S.type === 'strike' ? (sel.range > 30 ? sel.range + 50 : 30) : S.type === 'dash' ? S.r : S.type === 'blink' ? S.dist : 20 + 100 * A.f;
  const ex = sel.x + Math.cos(A.a) * len, ey = sel.y + Math.sin(A.a) * len;
  const [sx, sy] = toScreen(sel.x, sel.y, 1), [tx, ty] = toScreen(ex, ey, 1);
  g.globalAlpha = 0.75; g.strokeStyle = PAL[S.type === 'rain' ? 6 : 15]; g.lineWidth = Math.max(3, 2 * LINE_R * cam.zoom * 0.6);
  if (S.type === 'rain') {
    g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(tx, ty); g.stroke();
    const [rx] = toScreen(ex + S.r, ey, 1); g.beginPath(); g.ellipse(tx, ty, Math.abs(rx - tx), Math.abs(rx - tx) * 0.6, 0, 0, 7); g.stroke();
  } else { g.beginPath(); g.moveTo(sx, sy); g.lineTo(tx, ty); g.stroke(); }
  g.globalAlpha = 1;
});
