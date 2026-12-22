// Fantasy – NG2: Texturen per Code (keine Bilddateien). Werden beim Start einmal erzeugt.
// TER: Boden-Farbtexturen, Ebene = Kachelart (0 Gras, 1 Waldboden, 2 Sand/Strand, 3 Fels, 4 Sumpf, 5 tote Erde,
//      6 Furt-Kiesel, 7 Gebäudeboden, 8 Bergboden, 9 Ödland). DET: Grau-Muster für Gegenstände (TEXOF in gl.js).
'use strict';

const TEX_N = 128, TEX_N2 = 256;
// Kachelbares Wertrauschen: Gitter mit Periode p, glatt interpoliert.
function hashT(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, p, s, py) {
  py = py || p;
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const m = k => ((k % p) + p) % p, n = k => ((k % py) + py) % py;
  const a = hashT(m(xi), n(yi), s), b = hashT(m(xi + 1), n(yi), s), c = hashT(m(xi), n(yi + 1), s), d = hashT(m(xi + 1), n(yi + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// fbm über ganze Textur (x, y in 0..1), oct Oktaven ab Frequenz f.
function tfbm(x, y, f, oct, s) { let r = 0, a = 0.5, n = 0; for (let i = 0; i < oct; i++) { r += a * vnoise(x * f, y * f, f, s + i); n += a; a *= 0.5; f *= 2; } return r / n; }
const ridge = (x, y, f, s) => 1 - Math.abs(vnoise(x * f, y * f, f, s) * 2 - 1);   // Linien bei 1 (Risse, Adern)
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Boden: liefert [r, g, b] (0..255, sRGB) für Punkt (x, y) in 0..1.
const TER_FN = [
  (x, y) => { const n = tfbm(x, y, 8, 4, 1), b = vnoise(x * 64, y * 64, 64, 2), c = mixc([62, 112, 36], [104, 156, 54], n); return b > 0.8 ? mixc(c, [128, 176, 64], 0.6) : b < 0.15 ? mixc(c, [40, 80, 28], 0.6) : c; },          // Gras
  (x, y) => { const n = tfbm(x, y, 8, 4, 3), b = vnoise(x * 48, y * 48, 48, 4); let c = mixc([34, 62, 28], [62, 92, 40], n); if (b > 0.78) c = mixc(c, [98, 74, 42], 0.7); return c; },                   // Waldboden mit Nadeln
  (x, y) => { const n = tfbm(x, y, 8, 3, 5), g = hashT(x * TEX_N | 0, y * TEX_N | 0, 6); return mixc(mixc([186, 164, 112], [222, 204, 150], n), [150, 130, 90], g > 0.9 ? 0.5 : 0); },                         // Sand
  (x, y) => { const n = tfbm(x, y, 4, 5, 7), r = ridge(x, y, 8, 8); return mixc(mixc([96, 94, 90], [150, 146, 138], n), [50, 48, 46], r > 0.94 ? 0.8 : 0); },                                                  // Fels
  (x, y) => { const n = tfbm(x, y, 4, 4, 9), w = tfbm(x, y, 4, 3, 10); return w > 0.6 ? mixc([38, 52, 48], [58, 72, 62], n) : mixc([56, 64, 34], [84, 86, 44], n); },                                           // Sumpf mit Pfützen
  (x, y) => { const n = tfbm(x, y, 4, 4, 11), r = ridge(x, y, 8, 12); return mixc(mixc([82, 72, 58], [118, 104, 82], n), [60, 52, 44], r > 0.95 ? 0.7 : 0); },                                               // tote Erde
  (x, y) => { const n = tfbm(x, y, 16, 3, 13), s = vnoise(x * 32, y * 32, 32, 14); return mixc(mixc([92, 112, 122], [140, 156, 160], n), [176, 180, 176], s > 0.7 ? 0.6 : 0); },                             // Furt: nasse Kiesel
  (x, y) => { const n = tfbm(x, y, 4, 4, 15), g = hashT(x * TEX_N | 0, y * TEX_N | 0, 16); return mixc(mixc([104, 80, 54], [140, 112, 76], n), [80, 60, 40], g > 0.92 ? 0.6 : 0); },                         // Gebäudeboden
  (x, y) => { const n = tfbm(x, y, 8, 4, 17), s = vnoise(x * 24, y * 24, 24, 18); return mixc(mixc([112, 104, 92], [150, 142, 128], n), s > 0.72 ? [168, 164, 156] : [86, 80, 72], s > 0.72 || s < 0.2 ? 0.5 : 0); },   // Bergboden, Geröll
  (x, y) => { const n = tfbm(x, y, 4, 4, 19), r = ridge(x, y, 6, 20); return mixc(mixc([150, 98, 68], [188, 136, 96], n), [92, 56, 40], r > 0.93 ? 0.85 : 0); },                                             // Ödland mit Rissen
  (x, y) => { const n = tfbm(x, y, 8, 4, 41), s = vnoise(x * 40, y * 40, 40, 42), g = hashT(x * TEX_N | 0, y * TEX_N | 0, 43);   // 10: Weg (GT3) – festgetretene Erde, Kiesel, Fahrspuren
    let c = mixc([112, 86, 58], [146, 116, 80], n); if (s > 0.74) c = mixc(c, [168, 152, 124], 0.6); if (g > 0.93) c = mixc(c, [70, 54, 38], 0.6); return c; },
  (x, y) => { const k = cellT(x, y, 3, 211), e = k[1]; if (e < 0.03) return [52, 48, 44]; const n = tfbm(x, y, 4, 3, 212); return mixc([128, 120, 104], [156, 148, 128], n); },   // 11: Pflaster eigener Platz (SP1)
  (x, y) => { const k = cellT(x, y, 3, 221), e = k[1]; if (e < 0.03) return [14, 10, 10]; const n = tfbm(x, y, 4, 3, 222); return mixc([50, 44, 46], [74, 64, 64], n); },          // 12: Pflaster Ork-Platz
];
// CT2: gemalt wirkende Böden (nur bei CODETEX): wenige feste Töne, klare Flecken, Büschel und Steine statt Rauschen. Gleiche Ebenen wie TER_FN.
// Büschel/Tupfer: Zellen (p je Kachel); +1 = heller Pinselstrich (Fächer nach oben), −1 = Schatten darunter, 0 = nichts. dens = Anteil der Zellen.
function dab(x, y, p, s, dens) {
  const c = cellT(x, y, p, s); if (c[2] > dens) return 0;
  const ax = Math.abs(c[3]), yy = c[4];
  if (yy < 0.06 && yy > -0.36 + 0.1 * Math.abs(Math.sin(c[3] * 24)) && ax < 0.05 + (0.06 - yy) * 0.5) return c[2] < dens * 0.3 ? 2 : 1;
  return yy >= 0.06 && yy < 0.2 && ax < 0.24 ? -1 : 0;
}
// Stein im Boden: [Fuge?, Licht (+1 oben links, −1 unten rechts, 0 Fläche), Zufall]
function stone(x, y, p, s, r) {
  const c = cellT(x, y, p, s), d = c[0];
  if (d > r) return null;
  return [d > r - 0.07, d > r - 0.2 ? ((-c[3] - c[4]) > 0 ? 1 : -1) : 0, c[2]];
}
const crack = (x, y, p, s, w) => cellT(x + (vnoise(x * 6, y * 6, 6, s + 5) - 0.5) * 0.06, y, p, s)[1] < w;
const plate3 = (x, y, f, s, a, b, c) => { const n = tfbm(x, y, f, 2, s); return n > 0.57 ? c : n > 0.43 ? b : a; };   // drei Flächen-Töne
const TER_FN2 = [
  (x, y) => { let c = plate3(x, y, 3, 101, [34, 74, 30], [44, 90, 32], [56, 106, 36]);                                      // Gras
    const k = cellT(x, y, 4, 105); if (k[2] > 0.8 && k[0] < 0.36) c = [30, 66, 28];
    const d = dab(x, y, 8, 102, 0.3); if (d === 2) c = [96, 146, 48]; else if (d === 1) c = [70, 122, 40]; else if (d < 0) c = [32, 70, 30];   // BR1: weniger und blassere Büschel
    return c; },
  (x, y) => { let c = plate3(x, y, 3, 111, [24, 44, 24], [32, 56, 28], [42, 66, 30]);                                       // Waldboden: dunkel, Laub, Moos
    const k = cellT(x, y, 7, 112); if (k[2] > 0.6 && k[0] < 0.36) c = k[4] < -0.1 ? [104, 78, 40] : [72, 52, 30];
    const d = dab(x, y, 8, 113, 0.3); if (d > 0) c = [66, 98, 38]; else if (d < 0) c = [18, 34, 20];
    return c; },
  (x, y) => { let c = plate3(x, y, 3, 121, [186, 162, 106], [204, 180, 122], [220, 198, 142]);                              // Sand: Rippel, Kiesel
    const r = pm(y * 10 + (vnoise(x * 4, y * 4, 4, 122) - 0.5) * 2.2); if (r < 0.12) c = [160, 136, 88]; else if (r < 0.22) c = [234, 214, 160];
    const st = stone(x, y, 6, 123, 0.16); if (st && st[2] < 0.2) c = st[0] ? [110, 92, 64] : st[1] > 0 ? [230, 222, 200] : [168, 156, 136];
    return c; },
  (x, y) => { const k = cellT(x, y, 5, 131), e = k[1];                                                                     // Fels: Platten, Risse
    if (e < 0.04) return [30, 28, 32];
    let c = pick3(k[2], [84, 82, 82], [102, 98, 94], [70, 70, 74]);
    if (e < 0.13) c = (-k[3] - k[4]) > 0 ? [156, 150, 138] : [54, 52, 56];
    return c; },
  (x, y) => { let c = plate3(x, y, 3, 141, [40, 50, 28], [52, 62, 32], [64, 72, 36]);                                       // Sumpf: Tümpel mit hellem Rand
    const w = tfbm(x, y, 3, 2, 142); if (w > 0.64) c = w < 0.662 ? [98, 110, 70] : w > 0.7 ? [18, 32, 34] : [26, 44, 42];
    else { const d = dab(x, y, 8, 143, 0.35); if (d > 0) c = [96, 112, 44]; else if (d < 0) c = [26, 34, 22]; }
    return c; },
  (x, y) => { let c = plate3(x, y, 3, 151, [58, 50, 42], [72, 62, 50], [86, 74, 58]);                                       // tote Erde: Risse
    const k = cellT(x + (vnoise(x * 6, y * 6, 6, 152) - 0.5) * 0.05, y, 5, 153); if (k[1] < 0.035) c = [30, 26, 24]; else if (k[1] < 0.09 && (-k[3] - k[4]) > 0) c = [116, 102, 80];
    return c; },
  (x, y) => { const k = cellT(x, y, 9, 161), d = k[0];                                                                     // Furt: runde Kiesel
    if (d > 0.4) return [40, 58, 72];
    if (d > 0.33) return [58, 78, 92];
    const c = pick3(k[2], [118, 134, 142], [146, 158, 160], [98, 112, 126]);
    return d > 0.2 && (-k[3] - k[4]) > 0.1 ? [196, 204, 200] : c; },
  (x, y) => { let c = plate3(x, y, 3, 171, [84, 62, 42], [98, 74, 50], [112, 86, 58]);                                      // Gebäudeboden: festgetretene Erde
    const st = stone(x, y, 6, 172, 0.2); if (st && st[2] < 0.3) c = st[0] ? [52, 38, 28] : st[1] > 0 ? [168, 150, 120] : [124, 108, 86];
    return c; },
  (x, y) => { let c = plate3(x, y, 3, 181, [92, 86, 78], [108, 102, 92], [124, 116, 104]);                                  // Bergboden: Geröll
    const st = stone(x, y, 7, 182, 0.3); if (st && st[2] < 0.6) c = st[0] ? [44, 42, 44] : st[1] > 0 ? [182, 176, 164] : st[1] < 0 ? [78, 74, 72] : [134, 128, 118];
    return c; },
  (x, y) => { let c = plate3(x, y, 3, 191, [124, 72, 48], [144, 88, 58], [164, 104, 68]);                                   // Ödland: rote Erde, tiefe Risse
    const k = cellT(x + (vnoise(x * 5, y * 5, 5, 192) - 0.5) * 0.07, y, 4, 193); if (k[1] < 0.04) c = [58, 30, 26]; else if (k[1] < 0.1) c = (-k[3] - k[4]) > 0 ? [204, 140, 92] : [100, 56, 40];
    return c; },
  (x, y) => { let c = plate3(x, y, 3, 201, [98, 74, 48], [114, 88, 56], [130, 102, 66]);                                    // 10: Weg – Erde mit eingetretenen Steinen
    const st = stone(x, y, 4, 202, 0.3); if (st && st[2] < 0.09) c = st[0] ? [70, 52, 36] : st[1] > 0 ? [158, 144, 118] : st[1] < 0 ? [102, 88, 68] : [136, 122, 98];   // BR1: wenige, größere, blassere Steine
    else { const k = cellT(x, y, 7, 203); if (k[2] > 0.88 && k[0] < 0.2) c = [88, 66, 44]; }
    return c; },
  (x, y) => { const k = cellT(x + (vnoise(x * 4, y * 4, 4, 213) - 0.5) * 0.05, y, 3, 211), e = k[1];                              // 11: Pflaster eigener Platz (SP1) – große helle Platten, wenig Fuge
    if (e < 0.022) return [58, 52, 46];
    let c = pick3(k[2], [132, 124, 108], [146, 138, 120], [120, 114, 102]);
    if (e < 0.075) c = (-k[3] - k[4]) > 0 ? [176, 168, 148] : [98, 92, 82];                                                      // Lichtkante oben links, Schatten unten rechts
    else if (tfbm(x, y, 5, 2, 214) > 0.66) c = [112, 116, 98];                                                                   // etwas Moos auf der Fläche
    return c; },
  (x, y) => { const k = cellT(x + (vnoise(x * 4, y * 4, 4, 223) - 0.5) * 0.07, y, 3, 221), e = k[1];                              // 12: Pflaster Ork-Platz – dunkler Basalt, breite schwarze Fugen
    if (e < 0.035) return [12, 8, 8];
    let c = pick3(k[2], [56, 48, 50], [68, 58, 58], [46, 40, 44]);
    if (e < 0.09) c = (-k[3] - k[4]) > 0 ? [104, 88, 80] : [30, 24, 26];
    else if (tfbm(x, y, 5, 2, 224) > 0.68) c = [74, 46, 40];                                                                     // Rost/Asche
    return c; },
];
// Muster für Gegenstände: Grauwert 0..1 (0,5 = Farbe unverändert).
const DET_FN = [
  () => 0.5,                                                                                                                         // ohne
  (x, y) => { const pl = (x * 8) % 1; const g = vnoise(x * 8, y * 2, 8, 21, 2) * 0.5 + vnoise(x * 64, y * 4, 64, 22, 4) * 0.5; return pl < 0.06 ? 0.15 : 0.35 + g * 0.35; },   // Holz: Bretter mit Maserung
  (x, y) => { const n = tfbm(x, y, 4, 5, 23), r = ridge(x, y, 8, 24); return r > 0.94 ? 0.15 : 0.3 + n * 0.45; },                  // Fels
  (x, y) => { const row = Math.floor(y * 8), bx = (x * 4 + (row % 2) * 0.5) % 1, by = (y * 8) % 1; const n = tfbm(x, y, 16, 2, 25);
    return bx < 0.05 || by < 0.1 ? 0.72 : 0.32 + n * 0.3 + hashT(Math.floor(x * 4 + (row % 2) * 0.5), row, 26) * 0.15; },           // Mauerwerk
  (x, y) => { const row = Math.floor(y * 10), fx = (x * 8 + (row % 2) * 0.5) % 1, fy = (y * 10) % 1; return 0.25 + 0.5 * (1 - fy) * (0.6 + 0.4 * Math.sin(fx * Math.PI)) + (fx < 0.05 ? -0.15 : 0); },   // Dachziegel
  (x, y) => { const n = tfbm(x, y, 8, 3, 27), b = vnoise(x * 32, y * 32, 32, 28); return clamp01(0.25 + n * 0.4 + (b > 0.65 ? 0.25 : b < 0.3 ? -0.15 : 0)); },   // Laub/Nadeln
  (x, y) => 0.3 + tfbm(x, y, 8, 4, 29) * 0.4,                                                                                        // Erde
  (x, y) => 0.42 + tfbm(x, y, 16, 3, 30) * 0.16,                                                                                     // Stoff / Putz
  // CT1: gemalt wirkende Muster im WC3-Stil (dunkle Fugen, helle Kanten, wenige Töne). Liefern [Wert, Holz-Maske] – Maske 1 = Balken (braun).
  (x, y) => houseWall(x, y),                                                                                                          // 8: Haupthaus-Wand (unten Stein, oben Fachwerk)
  (x, y) => roofShingle(x, y),                                                                                                        // 9: Dachschindeln
  // CT2: weitere gemalte Ebenen. Zahl = Helligkeit (Farbe der Ecke bleibt), [r, g, b] = fest gemalte Farbe, [r, g, b, a] = Anteil a Eckenfarbe.
  (x, y) => stoneWall(x, y),                                                                                                          // 10: Steinmauer (große Quader)
  (x, y) => plankWall(x, y),                                                                                                          // 11: Holzbohlen mit Eisenbändern
  (x, y) => thatch(x, y),                                                                                                             // 12: Strohdach
  (x, y) => orcWall(x, y),                                                                                                            // 13: Ork-Palisade (dunkle Stämme, Knochen-Bindung)
  (x, y) => orcRoof(x, y),                                                                                                            // 14: Ork-Dach (vernähte Felle)
  (x, y) => fieldRows(x, y),                                                                                                          // 15: Acker (Furchen)
  (x, y) => paintWood(x, y),                                                                                                          // 16: Holz (ersetzt Ebene 1 bei CODETEX)
  (x, y) => paintRock(x, y),                                                                                                          // 17: Fels (ersetzt 2)
  (x, y) => paintBrick(x, y),                                                                                                         // 18: Mauerwerk (ersetzt 3)
  (x, y) => roofShingle(x, y),                                                                                                        // 19: Dachziegel (ersetzt 4)
  (x, y) => paintLeaf(x, y),                                                                                                          // 20: Laub (ersetzt 5)
];
// CT1: Ein-/Ausschalter (Menü), damit man vorher/nachher vergleichen kann.
const CODETEX = (() => { try { return localStorage.getItem('fantasy-codetex') !== '0'; } catch (e) { return true; } })();
// CT2: Hilfen für gemalt wirkende Muster.
// Zell-Rauschen (kachelbar, p Zellen je Kachel): [Abstand zum Zellpunkt, Abstand zur Zellgrenze (0 = Fuge), Zufall der Zelle, dx, dy].
const CELL_TAB = {};                                              // Zellpunkte je (p, py, s) einmal vorberechnet (schneller)
function cellT(x, y, p, s, py) {
  py = py || p; x *= p; y *= py;
  const key = p + ',' + py + ',' + s;
  let tb = CELL_TAB[key];
  if (!tb) { tb = CELL_TAB[key] = new Float32Array(p * py * 3);
    for (let j = 0; j < py; j++) for (let i = 0; i < p; i++) { const o = (j * p + i) * 3; tb[o] = 0.15 + 0.7 * hashT(i, j, s); tb[o + 1] = 0.15 + 0.7 * hashT(i, j, s + 1); tb[o + 2] = hashT(i, j, s + 2); } }
  const xi = Math.floor(x), yi = Math.floor(y);
  let d1 = 99, d2 = 99, id = 0, ox = 0, oy = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cy = yi + j, o = ((((cy % py) + py) % py) * p + ((cx % p) + p) % p) * 3;
    const dx = x - cx - tb[o], dy = y - cy - tb[o + 1], d = dx * dx + dy * dy;
    if (d < d1) { d2 = d1; d1 = d; id = tb[o + 2]; ox = dx; oy = dy; } else if (d < d2) d2 = d;
  }
  d1 = Math.sqrt(d1);
  return [d1, Math.sqrt(d2) - d1, id, ox, oy];
}
const pick3 = (id, a, b, c) => id < 0.34 ? a : id < 0.67 ? b : c;   // drei feste Töne (wie mit dem Pinsel gesetzt)
// Quader-Reihen: rows Reihen je Kachel, n Steine je Reihe, jede zweite Reihe versetzt. Liefert Helligkeit (Fuge fast schwarz, Oberkante hell).
function ashlar(x, y, rows, n, s) {
  const row = Math.floor(y * rows), fy = (y * rows) % 1, xx = x * n + (row % 2) * 0.5 + hashT(row, 3, s) * 0.3, bx = xx % 1, id = hashT(Math.floor(xx) % n, row, s + 1);
  if (fy < 0.1 || bx < 0.045) return 0.04;                                                           // Fuge
  let v = pick3(id, 0.3, 0.4, 0.48) + (tfbm(x, y, 4, 2, s + 2) - 0.5) * 0.1;
  if (fy > 0.8) v += 0.3; else if (fy < 0.26) v -= 0.12;                                              // Licht an der Oberkante, Schatten unten
  if (bx < 0.13) v += 0.12; else if (bx > 0.92) v -= 0.1;
  if (id > 0.82 && Math.abs((bx - 0.2) * 0.9 - (fy - 0.15)) < 0.035 && fy < 0.75) v = 0.1;            // Riss
  return clamp01(v);
}
const WOOD_D = [46, 26, 14], WOOD_M = [92, 56, 28], WOOD_L = [150, 100, 54], IRON_D = [34, 36, 44], IRON_L = [128, 134, 146];
// Wand: y = Höhe / 32 Welt-Pixel (0 = Boden). Unten Quader, darüber cremefarbener Putz mit dunklem Fachwerk.
function houseWall(x, y) {
  if (y < 0.15) return ashlar(x, y / 0.15 * 0.25, 8, 5, 52);                                          // 2 Reihen Sockel
  if (y < 0.18) return y > 0.17 ? WOOD_L : vnoise(x * 40, y * 4, 40, 53, 4) > 0.5 ? WOOD_M : WOOD_D;   // Schwelle
  const u = (x * 4) % 1, cell = Math.floor(x * 4), fy2 = ((y - 0.18) / 0.22) % 1;
  const dg = Math.abs(((cell % 2) ? u : 1 - u) - fy2 / 0.86);
  const beam = u < 0.08 || fy2 > 0.86 || (dg < 0.06 && fy2 < 0.86);
  if (beam) {
    if (u < 0.02 || (fy2 > 0.955)) return WOOD_L;                                                     // helle Kante
    return vnoise(x * 6, y * 48, 6, 54, 48) > 0.62 ? WOOD_D : WOOD_M;
  }
  const edge = Math.min(u - 0.08, 0.86 - fy2, (dg - 0.06) * 0.7);                                     // Putz: dunkler direkt am Balken (gemalter Schatten)
  if (edge < 0.012) return [20, 12, 8];
  const c = cellT(x, y, 6, 55);
  if (edge < 0.05) return [176, 150, 108, 0.2];
  return c[2] > 0.72 && c[0] < 0.4 ? [206, 184, 138, 0.2] : fy2 < 0.3 ? [222, 202, 158, 0.2] : [238, 222, 180, 0.2];
}
// Schindeln: y = Höhe am Dach (oben = größer). Unterkante jeder Reihe hell, darunter Schatten der Reihe.
function roofShingle(x, y) {
  const rows = 10, row = Math.floor(y * rows), fy = (y * rows) % 1, xx = x * 7 + (row % 2) * 0.5, bx = xx % 1, id = hashT(Math.floor(xx) % 7, row, 56);
  const lip = 0.16 + (id - 0.5) * 0.1;                                                                // ungleich lange Schindeln
  if (fy > 1 - 0.13) return 0.05;                                                                    // Schatten unter der Reihe darüber
  if (bx < 0.09) return 0.08;                                                                        // Spalt
  let v = pick3(id, 0.36, 0.46, 0.54) - 0.2 * fy;
  if (fy < lip) v += 0.34; if (bx < 0.16) v += 0.08;
  return clamp01(v);
}
function stoneWall(x, y) { return ashlar(x, y, 8, 4, 71); }
// Bohlen: senkrechte Bretter, schwarze Spalten, helle linke Kante, zwei Eisenbänder mit Nieten.
function plankWall(x, y) {
  const n = 8, bx = (x * n) % 1, id = hashT(Math.floor(x * n), 0, 74), by = y % 0.5;
  if (by > 0.09 && by < 0.15) {                                                                      // Eisenband
    const r = Math.hypot(bx - 0.5, (by - 0.12) / 0.06 * 0.5);
    return r < 0.16 ? IRON_L : by > 0.138 ? IRON_L : by < 0.1 ? [10, 10, 14] : IRON_D;
  }
  if (by <= 0.09 && by > 0.075) return [14, 8, 6];                                                    // Schatten unter dem Band
  if (bx < 0.07) return [14, 8, 6];
  if (bx < 0.17) return WOOD_L;
  const g = vnoise(x * n * 3, y * 5 + id * 7, n * 3, 75, 5), k = cellT(x, y, 4, 76);
  if (k[2] > 0.8 && k[0] < 0.1) return WOOD_D;                                                       // Astloch
  return g > 0.66 ? WOOD_D : pick3(id, WOOD_M, [104, 66, 34], [80, 48, 24]);
}
// Stroh: Lagen mit ausgefranster Unterkante, Halme nach unten.
function thatch(x, y) {
  const rows = 9, st = vnoise(x * 24, 0, 24, 77, 1), yy = y * rows + st * 0.25, row = Math.floor(yy), fy = yy % 1;
  const h = vnoise(x * 32, row * 3.7, 32, 78, 64);                                                    // einzelne Halm-Bündel
  if (fy > 0.9) return [40, 28, 12];                                                                 // Schatten unter der Lage darüber
  if (fy < 0.1) return [208, 178, 98];                                                               // helle Schnittkante
  if (h > 0.66) return [96, 72, 30];
  return h < 0.3 ? [176, 146, 72] : fy > 0.55 ? [118, 92, 40] : [148, 120, 54];
}
// Ork-Palisade: dunkle, rötliche Stämme, schwarze Spalten, Knochen-/Seil-Bindung auf halber Höhe.
function orcWall(x, y) {
  const n = 6, bx = (x * n) % 1, id = hashT(Math.floor(x * n), 1, 79), by = y % 0.5;
  if (by > 0.2 && by < 0.25) return ((x * n * 4 + by * 30) % 1) < 0.5 ? [206, 190, 150] : [120, 104, 76];   // Bindung (gedrehtes Seil)
  if (by <= 0.2 && by > 0.185) return [10, 6, 6];
  if (bx < 0.09) return [8, 4, 4];
  if (bx < 0.2) return [140, 84, 52];                                                                // Lichtkante
  if (bx > 0.86) return [30, 14, 12];
  const g = vnoise(x * n * 2, y * 6 + id * 5, n * 2, 80, 6);
  return g > 0.7 ? [38, 18, 14] : pick3(id, [78, 40, 26], [94, 50, 30], [64, 32, 24]);
}
// Ork-Dach: große Fell-/Lederstücke, schwarze Nähte mit hellen Stichen.
function orcRoof(x, y) {
  const c = cellT(x, y, 3, 81, 4), e = c[1];
  if (e < 0.035) return ((x + y) * 16 % 1) < 0.3 ? [176, 156, 118] : [10, 6, 6];                      // Naht mit Stichen
  if (e < 0.09) return [40, 18, 14];
  let col = pick3(c[2], [124, 58, 36], [96, 44, 30], [72, 50, 34]);
  if (c[4] > 0.12 && e > 0.14) col = mixc(col, [230, 170, 110], 0.3);                                  // Licht oben auf dem Stück
  if (c[2] > 0.67 && vnoise(x * 40, y * 12, 40, 82, 12) > 0.6) col = [46, 30, 22];                    // Fell-Strähnen
  return col;
}
// Acker: Furchen (dunkel) und Reihen (hell) quer zu x.
function fieldRows(x, y) {
  const f = (y * 10) % 1, k = vnoise(x * 10, Math.floor(y * 10), 10, 83, 10);                         // Pflanzen in Reihen: dunkle Lücke, heller Kopf
  if (f < 0.22) return 0.12;
  return f > 0.72 ? (k > 0.5 ? 0.86 : 0.7) : k > 0.6 ? 0.36 : 0.5;
}
function paintWood(x, y) {                                                                           // Bretter (Farbe der Ecke bleibt)
  const n = 8, bx = (x * n) % 1, id = hashT(Math.floor(x * n), 2, 84);
  if (bx < 0.08) return 0.06;
  if (bx < 0.2) return 0.8;
  return vnoise(x * n * 3, y * 5 + id * 9, n * 3, 85, 5) > 0.66 ? 0.26 : pick3(id, 0.4, 0.48, 0.34);
}
function paintRock(x, y) {                                                                           // Fels: große Flächen, schwarze Risse, helle Kanten oben links
  const c = cellT(x, y, 4, 86), e = c[1];
  if (e < 0.04) return 0.05;
  let v = pick3(c[2], 0.34, 0.44, 0.52) + (tfbm(x, y, 4, 2, 87) - 0.5) * 0.12;
  if (e < 0.14) v += (c[4] - c[3]) > 0 ? 0.3 : -0.14;
  return clamp01(v);
}
function paintBrick(x, y) { return ashlar(x, y, 12, 6, 88); }
function paintLeaf(x, y) {                                                                           // Laub: Büschel mit hellem Bogen oben
  const c = cellT(x, y, 7, 89);
  if (c[1] < 0.06) return 0.2;
  return c[4] > 0.1 && c[0] > 0.2 ? 0.78 : c[4] < -0.2 ? 0.3 : pick3(c[2], 0.44, 0.52, 0.38);
}
// CT1/CT2: Muster für Figuren. Ebene = Material-Art − 1 (figgen.js matKinds): 0 Platte, 1 Schuppen/Kette, 2 Leder, 3 Stoff, 4 Haut,
// 5 Robe, 6 Fell, 7 Knochen/Horn, 8 Holz, 9 Ork-Haut (Muskeln, Narben), 10 Haar/Bart. Wert 0,55 ≈ Farbe unverändert.
// Große, klare Formen (Figuren sind im Spiel nur 60–120 px hoch); y = Höhe (oben = größer), Licht kommt von oben.
const pm = v => ((v % 1) + 1) % 1;
const FIG_FN = [
  (x, y) => { const seg = (y * 4) % 1, sh = Math.cos(x * 6.283 * 2) * 0.05;                             // Platte: 4 breite Segmente, schwarze Fuge, harte Lichtkante oben
    return seg < 0.1 ? 0.05 : seg < 0.24 ? 0.3 + sh : seg > 0.8 ? 0.9 : seg > 0.55 ? 0.56 + sh : 0.44 + sh; },
  (x, y) => { const row = Math.floor(y * 6), fy = (y * 6) % 1, fx = (x * 6 + (row % 2) * 0.5) % 1, d = Math.hypot(fx - 0.5, (fy - 0.62) * 0.9);   // Schuppen
    return d > 0.5 ? 0.05 : fy > 0.62 ? 0.74 : d > 0.36 ? 0.26 : 0.42; },
  (x, y) => { const c = cellT(x, y, 5, 64), e = c[1];                                                 // Leder: große Stücke, dunkle Naht, helle Stiche
    if (e < 0.06) return 0.06;
    if (e < 0.13) return pm((x + y) * 14) < 0.4 ? 0.88 : 0.28;
    return c[4] > 0.14 ? 0.68 : c[4] < -0.2 ? 0.3 : pick3(c[2], 0.44, 0.52, 0.38); },
  (x, y) => { const f = pm(x * 6 + (vnoise(x * 3, y * 3, 3, 66) - 0.5) * 0.9);                         // Stoff: 6 Falten je Kachel
    return f < 0.12 ? 0.1 : f < 0.32 ? 0.34 : f < 0.66 ? 0.52 : f < 0.9 ? 0.82 : 0.4; },
  (x, y) => { const n = tfbm(x, y, 2, 2, 67); return n > 0.6 ? 0.64 : n < 0.38 ? 0.46 : 0.56; },       // Haut: zwei, drei weiche Töne
  (x, y) => { const f = pm(x * 4 + (vnoise(x * 2, y * 2, 2, 68) - 0.5) * 0.8);                         // Robe: tiefe, breite Falten
    return f < 0.12 ? 0.06 : f < 0.3 ? 0.3 : f < 0.6 ? 0.52 : f < 0.8 ? 0.8 : f < 0.92 ? 1 : 0.42; },
  (x, y) => { const c = cellT(x, y, 8, 69, 5), e = c[1];                                              // Fell: Zotteln, oben hell, unten dunkel
    if (e < 0.07) return 0.08;
    const st = vnoise(x * 36, y * 3, 36, 70, 3) > 0.7 ? -0.12 : 0;
    return (c[4] > 0.1 ? 0.74 : c[4] < -0.2 ? 0.28 : 0.48) + st; },
  (x, y) => { const r = (y * 5) % 1; return r < 0.14 ? 0.34 : r > 0.7 ? 0.74 : 0.58; },                  // Knochen/Horn: Wachstumsringe
  (x, y) => paintWood(x, y),                                                                          // Holz
  (x, y) => { const c = cellT(x, y, 5, 91), e = c[1], sd = Math.abs(pm((x + y * 0.6) * 2) - 0.5);       // Ork-Haut: Muskelpakete, Falten, Narben
    if (vnoise(x * 2, y * 2, 2, 92) > 0.7) { if (sd < 0.022) return 0.9; if (sd < 0.05) return 0.2; }
    if (e < 0.1) return 0.1;                                                                          // tiefe Falte zwischen den Muskeln
    if (e < 0.24) return c[4] < 0.05 ? 0.28 : 0.46;
    return c[4] > 0.02 && c[0] < 0.42 ? 0.86 : pick3(c[2], 0.52, 0.6, 0.46); },
  (x, y) => { const f = pm(x * 10 + Math.sin(y * 6.283 * 2) * 0.25); return f < 0.2 ? 0.08 : f < 0.45 ? 0.4 : f < 0.75 ? 0.6 : 0.9; },   // Haar/Bart: Strähnen
];
function makeFigTex() {
  const N = CODETEX ? TEX_N2 : TEX_N, NL = FIG_FN.length, d = new Uint8Array(N * N * 4 * NL);
  for (let l = 0; l < NL; l++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = clamp01(FIG_FN[l](x / N, y / N)) * 255, o = ((l * N + y) * N + x) * 4;
    d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
  }
  const t = new THREE.DataArrayTexture(d, N, N, NL);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

function makeTextures() {
  const N = CODETEX ? TEX_N2 : TEX_N, NT = TER_FN.length, ND = DET_FN.length;   // CT2: gemalte Muster in doppelter Auflösung (schärfere Kanten beim Heranzoomen)
  const ter = new Uint8Array(N * N * 4 * NT), det = new Uint8Array(N * N * 4 * ND);
  for (let l = 0; l < NT; l++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = (CODETEX ? TER_FN2 : TER_FN)[l](x / N, y / N), o = ((l * N + y) * N + x) * 4;
    ter[o] = c[0]; ter[o + 1] = c[1]; ter[o + 2] = c[2]; ter[o + 3] = 255;
  }
  for (let l = 0; l < ND; l++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = ((l * N + y) * N + x) * 4, r = (CODETEX ? l >= 1 && l <= 5 : l >= 8) ? 0.5 : DET_FN[l](x / N, y / N);   // nicht gebrauchte Ebenen überspringen (Startzeit)
    if (Array.isArray(r)) { det[o] = r[0]; det[o + 1] = r[1]; det[o + 2] = r[2]; det[o + 3] = (r[3] || 0) * 255; }   // CT2: fest gemalte Farbe (Alpha = Anteil Eckenfarbe)
    else { det[o] = det[o + 1] = det[o + 2] = clamp01(r) * 255; det[o + 3] = 255; }
  }
  const mk = (data, n, srgb) => {
    const t = new THREE.DataArrayTexture(data, N, N, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    return t;
  };
  return { ter: mk(ter, NT, true), det: mk(det, ND, false) };
}
