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
];

function makeTextures() {
  const N = TEX_N, NT = TER_FN.length, ND = DET_FN.length;
  const ter = new Uint8Array(N * N * 4 * NT), det = new Uint8Array(N * N * 4 * ND);
  for (let l = 0; l < NT; l++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = TER_FN[l](x / N, y / N), o = ((l * N + y) * N + x) * 4;
    ter[o] = c[0]; ter[o + 1] = c[1]; ter[o + 2] = c[2]; ter[o + 3] = 255;
  }
  for (let l = 0; l < ND; l++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = clamp01(DET_FN[l](x / N, y / N)) * 255, o = ((l * N + y) * N + x) * 4;
    det[o] = det[o + 1] = det[o + 2] = v; det[o + 3] = 255;
  }
  const mk = (data, n, srgb) => {
    const t = new THREE.DataArrayTexture(data, N, N, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    return t;
  };
  return { ter: mk(ter, NT, true), det: mk(det, ND, false) };
}
