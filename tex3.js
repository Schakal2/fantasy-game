// Fantasy – NG2: Texturen per Code (keine Bilddateien). Werden beim Start einmal erzeugt.
// TER: Boden-Farbtexturen, Ebene = Kachelart (0 Gras, 1 Waldboden, 2 Sand/Strand, 3 Fels, 4 Sumpf, 5 tote Erde,
//      6 Furt-Kiesel, 7 Gebäudeboden, 8 Bergboden, 9 Ödland). DET: Grau-Muster für Gegenstände (TEXOF in gl.js).
'use strict';

const TEX_N = 128;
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
];
// CT1: Ein-/Ausschalter (Menü), damit man vorher/nachher vergleichen kann.
const CODETEX = (() => { try { return localStorage.getItem('fantasy-codetex') !== '0'; } catch (e) { return true; } })();
// Wand: y = Höhe / 32 Welt-Pixel (0 = Boden). Unten (bis ca. 5 px) Quader mit schwarzen Fugen und hellen Oberkanten, oben Putz mit dunklen Fachwerk-Balken.
function houseWall(x, y) {
  const n = tfbm(x, y, 16, 3, 51);
  if (y < 0.15) {
    const row = Math.floor(y / 0.05), fy = (y / 0.05) % 1, bx = (x * 5 + (row % 2) * 0.5) % 1, id = hashT(Math.floor(x * 5 + (row % 2) * 0.5), row, 52);
    if (fy < 0.12 || bx < 0.035) return 0.06;                                                       // Fuge
    let v = 0.36 + id * 0.18 + n * 0.12;
    if (fy > 0.82) v += 0.28; else if (fy < 0.26) v -= 0.12;                                          // Licht oben, Schatten unten am Stein
    if (bx > 0.93) v -= 0.1; else if (bx < 0.1) v += 0.08;
    return clamp01(v);
  }
  if (y < 0.18) return [0.22 + vnoise(x * 40, y * 4, 40, 53, 4) * 0.25 + (y > 0.17 ? 0.25 : 0), 1];   // Schwelle
  const u = (x * 4) % 1, cell = Math.floor(x * 4), yy = (y - 0.18) / 0.26, fy2 = yy % 1;
  const beam = u < 0.07 || fy2 > 0.93 || (Math.abs(((cell % 2) ? u : 1 - u) - fy2) < 0.045 && fy2 > 0.05 && fy2 < 0.9);
  if (beam) return [0.18 + vnoise(x * 6, y * 64, 6, 54, 64) * 0.3 + (u < 0.02 ? 0.25 : 0), 1];
  const edge = Math.min(u - 0.07, 0.93 - fy2);                                                         // Putz dunkler direkt am Balken (gemalter Schatten)
  return clamp01(0.62 + n * 0.16 - (edge < 0.04 ? 0.22 : 0) - (hashT(x * TEX_N | 0, y * TEX_N | 0, 55) > 0.97 ? 0.15 : 0));
}
function roofShingle(x, y) {
  const row = Math.floor(y * 12), fy = (y * 12) % 1, bx = (x * 7 + (row % 2) * 0.5) % 1, id = hashT(Math.floor(x * 7 + (row % 2) * 0.5), row, 56);
  if (fy < 0.14 || bx < 0.05) return 0.05;                                                           // Spalt
  let v = 0.24 + 0.42 * fy + id * 0.16 + tfbm(x, y, 16, 2, 57) * 0.1;                                    // unten (Spalt) dunkel, Unterkante der nächsten Reihe hell
  if (fy > 0.86) v += 0.18;
  return clamp01(v);
}
// CT1: Muster für Figuren (Krieger). Ebene 0 Platte, 1 Kettenhemd, 2 Leder, 3 Stoff, 4 Haut. Wert 0,55 ≈ Farbe unverändert.
const FIG_FN = [
  (x, y) => { const seg = (y * 6) % 1, n = tfbm(x, y, 4, 3, 61), sc = ridge(x, y * 0.3, 24, 62);       // Platte: Segmente, Kanten, Kratzer, Nieten
    let v = 0.46 + n * 0.16 + vnoise(x * 64, y * 4, 64, 63, 4) * 0.08;
    if (seg < 0.07) v = 0.08; else if (seg < 0.16) v += 0.32; else if (seg > 0.88) v -= 0.16;
    if (sc > 0.97) v += 0.22;
    const rx = (x * 8) % 1; if (seg > 0.2 && seg < 0.32 && Math.hypot(rx - 0.5, (seg - 0.26) * 3) < 0.12) v = 0.9;
    return clamp01(v); },
  (x, y) => { const row = Math.floor(y * 14), fy = (y * 14) % 1, fx = (x * 14 + (row % 2) * 0.5) % 1, d = Math.hypot(fx - 0.5, fy - 0.5);   // Kettenhemd: Ringe
    return d > 0.46 ? 0.04 : d > 0.3 ? 0.62 + (fy < 0.5 ? 0.25 : 0) : 0.12; },
  (x, y) => { const n = tfbm(x, y, 8, 4, 64), g = vnoise(x * 48, y * 48, 48, 65), st = (y * 4) % 1, dash = (x * 24) % 1;   // Leder: Narben, Flecken, Naht
    let v = 0.36 + n * 0.3 + (g > 0.75 ? 0.1 : g < 0.2 ? -0.1 : 0);
    if (st > 0.47 && st < 0.53) v = dash < 0.5 ? 0.82 : 0.12;
    return clamp01(v); },
  (x, y) => { const w = ((x * 64) % 1 < 0.5) !== ((y * 64) % 1 < 0.5) ? 0.06 : -0.06, f = Math.sin(x * 6.283 * 5 + tfbm(x, y, 4, 2, 66) * 4);   // Stoff: Webung, Falten
    return clamp01(0.5 + w + f * 0.18 + (f < -0.8 ? -0.18 : 0)); },
  (x, y) => clamp01(0.5 + (tfbm(x, y, 8, 3, 67) - 0.5) * 0.25),                                      // Haut: leicht fleckig
];
function makeFigTex() {
  const N = TEX_N, NL = FIG_FN.length, d = new Uint8Array(N * N * 4 * NL);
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
  const N = TEX_N, NT = TER_FN.length, ND = DET_FN.length;
  const ter = new Uint8Array(N * N * 4 * NT), det = new Uint8Array(N * N * 4 * ND);
  for (let l = 0; l < NT; l++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = TER_FN[l](x / N, y / N), o = ((l * N + y) * N + x) * 4;
    ter[o] = c[0]; ter[o + 1] = c[1]; ter[o + 2] = c[2]; ter[o + 3] = 255;
  }
  for (let l = 0; l < ND; l++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = DET_FN[l](x / N, y / N), v = clamp01(Array.isArray(r) ? r[0] : r) * 255, o = ((l * N + y) * N + x) * 4;
    det[o] = det[o + 1] = det[o + 2] = v; det[o + 3] = Array.isArray(r) && r[1] ? 0 : 255;          // Alpha 0 = Holz-Maske (CT1)
  }
  const mk = (data, n, srgb) => {
    const t = new THREE.DataArrayTexture(data, N, N, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    return t;
  };
  return { ter: mk(ter, NT, true), det: mk(det, ND, false) };
}
