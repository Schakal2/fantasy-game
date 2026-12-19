// Fantasy – FX9 A-Klick (Angriffsbefehl wie in Warcraft 3 / LoL), damit man kiten kann.
// Knopf „A“ unten links (PC: Taste A), dann auf die Karte tippen:
//  - Gegner nahe am Tipp → der nächste davon wird angegriffen (Finger muss ihn nicht genau treffen)
//  - sonst Angriffs-Laufen: hinlaufen und unterwegs jeden Gegner in Reichweite angreifen, danach weiter.
// Gilt für den gewählten Helden und gewählte Truppen. Ein normaler Tipp beendet den A-Klick.
'use strict';
let aArmed = false;
const A_PICK = 44, A_ACQ = 56, A_R = 22;          // Welt-Pixel: Fang-Radius am Tipp, Suchradius unterwegs; Knopf-Radius (CSS-Pixel)
const aPos = () => [30, H - 200];
const aFoes = () => [...enemies, ...foeStructs].filter(e => e.hp > 0);
function amoveTick(u) {
  const A = u.amove;
  if (!A) return;
  if (u.jx || u.jy) { u.amove = null; return; }                      // Joystick übernimmt
  if (u.target && u.target.hp > 0) { A.go = false; return; }
  u.target = null;
  const r = Math.max(A_ACQ, (u.range || u.st.range) + 8);
  const t = aFoes().filter(e => dist(e, u) - (e.r || 0) <= r).sort((a, b) => dist(a, u) - dist(b, u))[0];
  if (t) { u.target = t; A.go = false; return; }
  if (A.go && u.tx === null) { u.amove = null; return; }             // angekommen (oder Weg versperrt): fertig
  if (u.tx !== A.x || u.ty !== A.y) { u.tx = A.x; u.ty = A.y; u.pathKey = null; }
  A.go = true;
}
function aOrder(wx, wy) {
  const foe = aFoes().filter(e => Math.hypot(e.x - wx, e.y - wy) - (e.r || 0) < A_PICK).sort((a, b) => Math.hypot(a.x - wx, a.y - wy) - Math.hypot(b.x - wx, b.y - wy))[0];
  const units = [...(sel.hp > 0 ? [sel] : []), ...(typeof pick !== 'undefined' && pick && pick.units ? pick.units.filter(isArmy) : [])];
  for (const u of units) { u.amove = { x: wx, y: wy }; u.target = foe || null; if (!foe) { u.tx = wx; u.ty = wy; u.pathKey = null; } if (u.job) u.job = null; }
  marker = foe ? { x: foe.x, y: foe.y, t: 0.6, foe: true } : { x: wx, y: wy, t: 0.6, foe: true };
  sfx('swing');
}
const aShown = () => !menuOpen && (typeof gearWin === 'undefined' || !gearWin);
HOOKS.down.unshift((sx, sy) => {
  if (!aShown()) return false;
  const [x, y] = aPos();
  if (Math.hypot(sx - x, sy - y) > A_R + 4) return false;
  aArmed = !aArmed; return true;
});
HOOKS.cmd.unshift((wx, wy) => { if (!aArmed) return false; aArmed = false; aOrder(wx, wy); return true; });
HOOKS.left.unshift((wx, wy) => { if (!aArmed) return false; aArmed = false; aOrder(wx, wy); return true; });
window.addEventListener('keydown', e => { if (e.key.toUpperCase() === 'A' && !e.repeat && !e.ctrlKey && !e.metaKey) aArmed = true; if (e.key === 'Escape') aArmed = false; });
HOOKS.ui.push(() => {
  if (!aShown()) return;
  const [x, y] = aPos();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.beginPath(); g.arc(x, y, A_R, 0, Math.PI * 2);
  g.fillStyle = aArmed ? PAL[6] : 'rgba(20,12,28,0.75)'; g.fill();
  g.lineWidth = 2; g.strokeStyle = aArmed ? PAL[14] : PAL[6]; g.stroke();
  g.fillStyle = PAL[aArmed ? 15 : 6]; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', x, y + 1);
  if (aArmed) { g.font = '10px monospace'; g.fillStyle = PAL[0]; g.textAlign = 'left'; g.fillText('Ziel tippen', x - A_R + 1, y - A_R - 8 + 1); g.fillStyle = PAL[15]; g.fillText('Ziel tippen', x - A_R, y - A_R - 8); }
});
