// Fantasy – PR1 Proportionen: Schalter zwischen Warcraft 3 (große Figuren, nahe Kamera) und LoL
// (kleinere Figuren, mehr Umgebung im Bild, Gebäude wirken größer). Wird nach alarm.js geladen.
const PROPS = {
  wc3: { name: 'WC3', usc: 1, view: 10, pix: 320 },
  lol: { name: 'LoL', usc: 0.7, view: 13, pix: 384 },   // feinere Auflösung, damit kleine Figuren lesbar bleiben
};
const MODEL_HP = {};                            // ursprüngliche Höhen (für Lebensbalken, Markierungen, Tippflächen)
for (const k in MODEL) MODEL_HP[k] = MODEL[k].hp;
let propMode = 'wc3';
function setProp(id) {
  const P = PROPS[id] || PROPS.wc3, old = zDef();
  propMode = PROPS[id] ? id : 'wc3';
  USC = P.usc; VIEW_TILES = P.view; PIX = P.pix;
  for (const k in MODEL) if (MODEL_HP[k] != null) MODEL[k].hp = Math.round(MODEL_HP[k] * P.usc);
  for (const h of heroes) if (h.model && MODEL_HP.hero != null) h.model.hp = MODEL.hero.hp;
  cam.zoom *= zDef() / old; lastDef = zDef(); clampCam();   // Zoom-Stufe bleibt gleich, nur der Maßstab ändert sich
  if (R3) R3.resize();
  try { localStorage.setItem('fantasy-prop', propMode); } catch (e) {}
  propItem[0] = 'Proportionen: ' + P.name;
}
const propItem = ['Proportionen: WC3', () => setProp(propMode === 'wc3' ? 'lol' : 'wc3')];
MENU_EXTRA.unshift(propItem);
try { setProp(localStorage.getItem('fantasy-prop') || 'wc3'); } catch (e) {}
// NG3c: Schatten selbst an/aus (nur three.js-Ansicht).
const shadowItem = ['Schatten: an', () => { if (!R3 || !R3.setShadow) return; R3.setShadow(!R3.quality.on); shadowItem[0] = 'Schatten: ' + (R3.quality.on ? 'an' : 'aus'); }];
if (typeof R3 !== 'undefined' && R3 && R3.setShadow) { shadowItem[0] = 'Schatten: ' + (R3.quality.on ? 'an' : 'aus'); MENU_EXTRA.splice(1, 0, shadowItem); }
