// Fantasy – 3D-Ansicht (Stufe 1b). Eigener Mini-Renderer mit WebGL 1, kein Framework.
// Welt: x = Welt-x, z = Welt-y (Karte), y = Höhe. Einheit = Welt-Pixel (1 Kachel = 16).
'use strict';

// Palette als RGB-Zahlen (aus PAL in game.js, keine eigenen Farben).
const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255);
// Licht: zu jeder Palettenfarbe eine hellere und eine dunklere Palettenfarbe.
const LIGHT = { 0: 1, 1: 6, 2: 8, 3: 7, 4: 9, 5: 11, 6: 9, 7: 10, 8: 13, 9: 14, 10: 15, 11: 11, 12: 15, 13: 15, 14: 15, 15: 15 };
const DARK  = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 1, 5: 0, 6: 1, 7: 3, 8: 2, 9: 4, 10: 7, 11: 5, 12: 9, 13: 8, 14: 9, 15: 10 };
const RGB = [];               // Palette als RGB, beim ersten Gebrauch umgerechnet (PAL kommt aus game.js)
const SUN = (() => { const l = [-0.45, 0.75, 0.5], n = Math.hypot(...l); return l.map(v => v / n); })();

// Dreiecke sammeln: je Ecke x, y, z, r, g, b.
// NG1: Mit three.js (gl3.js) rechnet echtes Licht: dann Normalen mitschreiben (this.n) und Farben nicht vorab aufhellen.
let LIT3 = false;
const RGBL = [];              // Palette linear (three.js rechnet in linearem Farbraum)
// NG2: Textur-Art je Palettenfarbe (0 = ohne, 1 Holz, 2 Fels, 3 Mauer, 4 Dachziegel, 5 Laub, 6 Erde, 7 Stoff/Putz).
// Mesh.L überschreibt das (z. B. Figuren ohne Textur, Ufer = Erde).
const TEXOF = [0, 4, 0, 2, 1, 5, 4, 2, 0, 1, 0, 5, 3, 4, 0, 7];
function Mesh() { this.a = []; if (LIT3) { this.n = []; this.t = []; } this.L = null; }
Mesh.prototype.tri = function (p, q, r, col, flat) {
  if (LIT3) {
    const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const c = RGBL[col] || (RGBL[col] = rgbOf(PAL[col]).map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))), a = this.a;
    a.push(p[0], p[1], p[2], c[0], c[1], c[2], q[0], q[1], q[2], c[0], c[1], c[2], r[0], r[1], r[2], c[0], c[1], c[2]);
    this.n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    const L = this.L ?? (typeof col === 'number' ? TEXOF[col] : 0); this.t.push(L, L, L);
    return;
  }
  if (!flat) {           // Flächen-Normale -> hell / mittel / dunkel
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    const d = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2];
    col = d > 0.7 ? LIGHT[col] : d > 0.3 ? col : DARK[col];
  }
  const c = RGB[col] || (RGB[col] = rgbOf(PAL[col])), a = this.a;   // Farbe vorberechnet (KA2: schneller)
  a.push(p[0], p[1], p[2], c[0], c[1], c[2], q[0], q[1], q[2], c[0], c[1], c[2], r[0], r[1], r[2], c[0], c[1], c[2]);
};
// Viereck p-q-r-s (gegen den Uhrzeigersinn von außen gesehen).
Mesh.prototype.quad = function (p, q, r, s, col, flat) { this.tri(p, q, r, col, flat); this.tri(p, r, s, col, flat); };

// Quader (ohne Boden), achsenparallel.
Mesh.prototype.box = function (x0, y0, z0, x1, y1, z1, col) {
  this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], col);
  this.quad([x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], col);
  this.quad([x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], col);
  this.quad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], col);
  this.quad([x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], col);
};
// Quader mit eigener Umrechnung je Ecke (für drehbare Körperteile).
Mesh.prototype.tbox = function (x0, y0, z0, x1, y1, z1, col, tf) {
  const P = (x, y, z) => tf([x, y, z]);
  const a = P(x0, y1, z0), b = P(x0, y1, z1), c = P(x1, y1, z1), d = P(x1, y1, z0);
  const e = P(x0, y0, z0), f = P(x0, y0, z1), g = P(x1, y0, z1), h = P(x1, y0, z0);
  this.quad(a, b, c, d, col); this.quad(b, f, g, c, col); this.quad(d, h, e, a, col);
  this.quad(a, e, f, b, col); this.quad(c, g, h, d, col);
};
// Pyramide mit n Ecken (Radius r, Höhe y0..y1, gedreht um w).
Mesh.prototype.cone = function (cx, cz, r, y0, y1, n, w, col) {
  const c = [];
  for (let i = 0; i < n; i++) { const a = w - i * 2 * Math.PI / n; c.push([cx + Math.cos(a) * r, y0, cz + Math.sin(a) * r]); }
  for (let i = 0; i < n; i++) this.tri(c[i], c[(i + 1) % n], [cx, y1, cz], col);
};

function initGL(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec3 p,c;uniform mat4 m;varying vec3 v;void main(){gl_Position=m*vec4(p,1.);v=c;}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const aP = gl.getAttribLocation(pr, 'p'), aC = gl.getAttribLocation(pr, 'c'), uM = gl.getUniformLocation(pr, 'm');
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aC);
  gl.enable(gl.DEPTH_TEST);
  const bg = rgbOf(PAL[2]); gl.clearColor(bg[0], bg[1], bg[2], 1);

  const dyn = gl.createBuffer();
  let sea = null, chunks = [];
  const upload = mesh => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.a), gl.STATIC_DRAW); return { b, n: mesh.a.length / 6 }; };
  const bind = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(aC, 3, gl.FLOAT, false, 24, 12); };

  // Kamera: schaut schräg von Süden (unten am Bildschirm) auf den Punkt (cam.x, 0, cam.y).
  const PITCH = 55 * Math.PI / 180, TANH = Math.tan(15 * Math.PI / 180);   // Neigung, halber Bildwinkel 15°
  const CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const R = [1, 0, 0], U = [0, CP, -SP], F = [0, -SP, -CP];               // rechts, oben, vorwärts
  let E = [0, 0, 0], view = null;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function setCam() {
    // Abstand so, dass am Zielpunkt 1 Welt-Pixel = cam.zoom CSS-Pixel (gleiche Bedeutung wie in 2D).
    const D = (H / 2) / (cam.zoom * TANH);
    E = [cam.x - F[0] * D, -F[1] * D, cam.y - F[2] * D];
    const n = D * 0.05, f = D * 3 + 3000, a = W / H, k = 1 / TANH;
    const P = [k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (n + f) / (n - f), -1, 0, 0, 2 * n * f / (n - f), 0];
    const B = F.map(x => -x);
    const V = [R[0], U[0], B[0], 0, R[1], U[1], B[1], 0, R[2], U[2], B[2], 0, -dot(R, E), -dot(U, E), -dot(B, E), 1];
    view = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0; for (let i = 0; i < 4; i++) s += P[i * 4 + r] * V[c * 4 + i];
      view[c * 4 + r] = s;
    }
  }
  return {
    // Welt einmal hochladen: Meer + Kartenstücke (je fein und grob).
    setWorld(w) { sea = upload(w.sea); chunks = w.chunks.map(c => ({ x0: c.x0, z0: c.z0, x1: c.x1, z1: c.z1, hi: upload(c.hi), lo: upload(c.lo) })); },
    // Ein Kartenstück neu hochladen (Baum gefällt, WK2).
    setChunk(i, c) { const o = chunks[i]; gl.deleteBuffer(o.hi.b); gl.deleteBuffer(o.lo.b); o.hi = upload(c.hi); o.lo = upload(c.lo); },
    stats: { tri: 0, chunks: 0 },
    // Pixel-Look: kurze Bildseite = 320 Pixel, der Browser skaliert scharf hoch (image-rendering: pixelated).
    resize() { const k = PIX / Math.min(W, H); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); },
    // vr = sichtbarer Bodenbereich [x0, z0, x1, z1], lo = grobe Stufe (herausgezoomt)
    draw(mesh, vr, lo) {
      setCam();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uM, false, view);
      bind(sea.b); gl.drawArrays(gl.TRIANGLES, 0, sea.n);
      let tri = 0, nc = 0;
      for (const c of chunks) {
        if (vr && (c.x1 < vr[0] || c.x0 > vr[2] || c.z1 < vr[1] || c.z0 > vr[3])) continue;
        const k = lo ? c.lo : c.hi; bind(k.b); gl.drawArrays(gl.TRIANGLES, 0, k.n); tri += k.n / 3; nc++;
      }
      this.stats.tri = tri; this.stats.chunks = nc;
      if (mesh && mesh.a.length) { bind(dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.a), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, mesh.a.length / 6); }
    },
    // Bildschirmpunkt (CSS-Pixel) -> Bodenpunkt [x, y] der Karte (Strahl trifft Höhe 0).
    toWorld(sx, sy) {
      setCam();
      const x = (sx - W / 2) / (H / 2) * TANH, y = -(sy - H / 2) / (H / 2) * TANH;
      const d = [0, 1, 2].map(i => F[i] + R[i] * x + U[i] * y);
      const t = -E[1] / d[1];
      return [E[0] + d[0] * t, E[2] + d[2] * t];
    },
    // Weltpunkt (Karte x/y, Höhe h) -> Bildschirmpunkt [sx, sy, Pixel pro Welt-Pixel dort].
    project(wx, wy, h = 0) {
      const v = [wx - E[0], h - E[1], wy - E[2]], z = dot(v, F), k = (H / 2) / (z * TANH);
      return [W / 2 + dot(v, R) * k, H / 2 - dot(v, U) * k, k];
    },
    setCam,
  };
}

// ---------- Welt-Mesh aus der Karte (KA2: in Stücken, je zwei Detailstufen) ----------
let PIX = 320;                // Auflösung der 3D-Welt (kurze Seite)
const WATER_H = -4;            // Wasser liegt tiefer als Land
const CH = 24;                 // Kantenlänge eines Kartenstücks in Kacheln
function buildWorld() {
  const sea = new Mesh(), S = 4000, X1 = MW * T + S, Z1 = MH * T + S;   // großes Meer rund um die Karte, kein schwarzer Rand
  sea.quad([-S, WATER_H, -S], [-S, WATER_H, Z1], [X1, WATER_H, Z1], [X1, WATER_H, -S], 2, true);
  const chunks = [];
  for (let cy = 0; cy < MH; cy += CH) for (let cx = 0; cx < MW; cx += CH) {
    const xb = Math.min(MW, cx + CH), yb = Math.min(MH, cy + CH);
    chunks.push({ x0: cx * T, z0: cy * T, x1: xb * T, z1: yb * T, hi: chunkMesh(cx, cy, xb, yb, true), lo: chunkMesh(cx, cy, xb, yb, false) });
  }
  return { sea, chunks };
}
const vn2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash2(i, j, s) * (1 - a) + hash2(i + 1, j, s) * a) * (1 - b) + (hash2(i, j + 1, s) * (1 - a) + hash2(i + 1, j + 1, s) * a) * b; };
function chunkMesh(xa, ya, xb, yb, hi) {
  const m = new Mesh();
  m.trees = [];                                              // NG7: Bäume als [x, z, Größe, Drehung, Art, Neigung] -> gl3.js (Instancing)
  const isWater = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || map[y * MW + x] === WATER;
  for (let y = ya; y < yb; y++) {
    // Boden: gleiche Kacheln einer Zeile zu einem Streifen zusammenfassen (weniger Dreiecke).
    for (let x = xa; x < xb;) {
      const t = map[y * MW + x]; let e = x + 1;
      while (e < xb && map[y * MW + e] === t) e++;
      if (t !== WATER && !LIT3) m.quad([x * T, 0, y * T], [x * T, 0, y * T + T], [e * T, 0, y * T + T], [e * T, 0, y * T], TOP[t], true);   // NG2: mit three.js zeichnet gl3.js den Boden
      x = e;
    }
    for (let x = xa; x < xb; x++) {
      const t = map[y * MW + x];
      if (t === WATER) continue;
      const x0 = x * T, x1 = x0 + T, z0 = y * T, z1 = z0 + T;
      if (hi && !LIT3) {
        // Sprenkel (4x4 Teilfelder), damit der Boden nicht glatt wirkt.
        const SP = { [GRASS]: [3, 0.1, 0.985, 5, 14], [SWAMP]: [4, 0.18, 0.94, 4, 1], [DEAD]: [4, 0.18, 0.94, 4, 1], [FORD]: [4, 0.2, 2, 13, 13], [MOUNT]: [8, 0.1, 0.97, 7, 15], [WASTE]: [8, 0.1, 0.97, 9, 4] }[t];
        if (SP) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
          const n = hash2(x * 4 + i, y * 4 + j, SEED + SP[0]);
          if (n > SP[1] && n < SP[2]) continue;
          const a = x0 + i * 4, b = z0 + j * 4;
          m.quad([a, 0.05, b], [a, 0.05, b + 4], [a + 4, 0.05, b + 4], [a + 4, 0.05, b], n < SP[1] ? SP[3] : SP[4], true);
        }
      }
      // Ufer: senkrechte Kante zum Wasser (nur ohne three.js; mit gl3.js fällt der Grund flach ab, WA1).
      m.L = 6;
      if (!LIT3) {
      if (isWater(x, y + 1)) m.quad([x0, 0, z1], [x0, WATER_H, z1], [x1, WATER_H, z1], [x1, 0, z1], 4, false);
      if (hi && isWater(x, y - 1)) m.quad([x1, 0, z0], [x1, WATER_H, z0], [x0, WATER_H, z0], [x0, 0, z0], 4, false);
      if (hi && isWater(x - 1, y)) m.quad([x0, 0, z0], [x0, WATER_H, z0], [x0, WATER_H, z1], [x0, 0, z1], 4, false);
      if (hi && isWater(x + 1, y)) m.quad([x1, 0, z1], [x1, WATER_H, z1], [x1, WATER_H, z0], [x1, 0, z0], 4, false);
      }
      m.L = null;
      // Bäume und Felsen (grob: ein Baum je Kachel, ein Block je Fels).
      const r = k => hash2(x, y, SEED + k);
      if (!hi && LIT3 && typeof TREE3 !== 'undefined' && (t === FOREST || t === DEAD)) continue;   // BM1: in der Fernsicht stehen dieselben Bäume als einfache Form (gl3.js)
      if (t === FOREST) {
        const v = (r(7) * 3) | 0;
        const one = hi && LIT3 && typeof TREE3 !== 'undefined';     // NG7: ein großer Baum je Kachel (wie WC3), leicht versetzt
        for (const [cx, cz] of one ? [[x0 + 5 + v * 2, z0 + 5 + ((r(8) * 6) | 0)]] : hi ? [[x0 + 4 + v, z0 + 5], [x0 + 11 - v, z0 + 11]] : [[x0 + 8, z0 + 8]]) {
          const s = (hi ? 0.8 : 1.1) + 0.4 * hash2(cx, cz, SEED + 5), w = hash2(cz, cx, SEED + 6) * 2;
          if (hi && LIT3 && typeof TREE3 !== 'undefined') {                   // NG7: WC3-Baum per Code (tree3.js); 15 % Laubbäume, sonst zwei Tannen-Arten
            const k = hash2(cx, cz, SEED + 9), k2 = hash2(cz, cx, SEED + 12);
            const pn = vn2(cx / 150, cz / 150, SEED + 31), sn = vn2(cx / 95, cz / 95, SEED + 32);   // BM1: Haine (Laub) und Altbestand (große Bäume) in Flecken, kein Würfeln je Baum
            const leaf = k < (pn > 0.64 ? 0.72 : pn > 0.54 ? 0.3 : 0.05);
            const kind = leaf ? (k2 < 0.5 ? 2 : 5) : k2 < 0.2 ? 4 : k2 < 0.62 ? 0 : 1;
            m.trees.push([cx, cz, (0.74 + 0.72 * sn) * (0.88 + 0.3 * hash2(cx, cz, SEED + 5)), w * 3.1, kind, hash2(cz, cx, SEED + 10), pn]);
            continue;
          }
          if (hi && LIT3) {                                   // NG2: Tanne in drei Stufen, Stamm, sechseckig
            m.box(cx - 0.9, 0, cz - 0.9, cx + 0.9, 7 * s, cz + 0.9, 4);
            m.cone(cx, cz, 6.4 * s, 3.5 * s, 12 * s, 7, w, 5); m.cone(cx, cz, 5 * s, 8 * s, 17 * s, 7, w + 0.5, 5); m.cone(cx, cz, 3.4 * s, 13 * s, 22 * s, 6, w + 1, 5);
            continue;
          }
          if (hi) { m.box(cx - 1, 0, cz - 1, cx + 1, 6 * s, cz + 1, 4); m.cone(cx, cz, 4.5 * s, 10 * s, 21 * s, 5, w + 0.6, 5); }
          m.cone(cx, cz, 6 * s, 4 * s, 15 * s, hi ? 5 : 4, w, 5);
        }
      }
      if (t === DEAD) {                                                        // toter Baum: Stamm + zwei schräge Äste
        const cx = x0 + 6 + r(7) * 4, cz = z0 + 6 + r(15) * 4, s = 0.8 + 0.5 * r(16), a = r(17) * 3;
        if (hi && LIT3 && typeof TREE3 !== 'undefined') { m.trees.push([cx, cz, s, a * 2.1, 3, r(18)]); continue; }   // NG7
        m.box(cx - 0.8, 0, cz - 0.8, cx + 0.8, 13 * s, cz + 0.8, 4);
        if (hi) {
          m.tbox(-0.5, 0, -0.5, 0.5, 6 * s, 0.5, 4, q => { const c = Math.cos(a), sn = Math.sin(a), yy = q[1] * 0.8 + 7 * s, xx = q[0] + q[1] * 0.6; return [cx + xx * c - q[2] * sn, yy, cz + xx * sn + q[2] * c]; });
          m.tbox(-0.5, 0, -0.5, 0.5, 5 * s, 0.5, 3, q => { const c = Math.cos(a + 2.5), sn = Math.sin(a + 2.5), yy = q[1] * 0.8 + 9 * s, xx = q[0] + q[1] * 0.6; return [cx + xx * c - q[2] * sn, yy, cz + xx * sn + q[2] * c]; });
        }
      }
      if (t === ROCK && LIT3) {                                                 // FE1: Fels als schiefer, sich verjüngender Brocken; Höhe in Zügen (Grate), Nachbarn greifen ineinander
        const hn = vn2(x / 4.3, y / 4.3, SEED + 41), h = 7 + 22 * hn * hn + r(8) * 5, cx = x0 + 8 + (r(9) - 0.5) * 4, cz = z0 + 8 + (r(10) - 0.5) * 4;
        const rock = (cx, cz, R, h, k) => { const a = r(k) * 1.57, c = Math.cos(a), sn = Math.sin(a), sh = 0.42 + 0.3 * r(k + 1), ox = (r(k + 2) - 0.5) * R * 0.6, oz = (r(k + 3) - 0.5) * R * 0.6, tl = (r(k + 4) - 0.5) * 0.5;
          m.tbox(-R, 0, -R, R, h, R, 7, q => { const up = q[1] > 0, kx = up ? sh : 1, X = q[0] * kx, Z = q[2] * kx; return [cx + X * c - Z * sn + (up ? ox : 0), q[1] + (up ? q[0] * tl : 0), cz + X * sn + Z * c + (up ? oz : 0)]; }); };
        rock(cx, cz, 10.5, h, 20);
        if (hi && r(11) > 0.35) rock(x0 + 3 + r(12) * 10, z0 + 3 + r(13) * 10, 4 + r(14) * 3, h * (0.35 + 0.4 * r(15)), 30);
        continue;
      }
      if (t === ROCK) {
        const h = 6 + r(8) * 8;
        m.box(x0 + 0.5, 0, z0 + 0.5, x0 + T - 0.5, h, z0 + T - 0.5, 7);
        if (hi && r(9) > 0.4) m.box(x0 + 3 + r(10) * 3, h, z0 + 3 + r(11) * 3, x0 + 10 + r(12) * 3, h + 3 + r(13) * 5, z0 + 10 + r(14) * 3, 7);
      }
    }
  }
  return m;
}

// ---------- Figuren aus Klötzen ----------
// Lokale Achsen: x = vorwärts, y = oben, z = seitwärts. Drehung um die Hochachse = Blickrichtung.
const MODEL = {
  hero:   { s: 1.25, skin: 12, hat: 10, body: 'X', legs: 'Y', arms: 'X', blade: 15, grip: 9, weapon: 'sword', hp: 24 },
  orc:    { s: 1.45, skin: 11, hat: null, body: 4, legs: 1, arms: 11, blade: 10, grip: 4, weapon: 'axe', tusks: 1, hp: 26 },
  goblin: { s: 1.0, skin: 11, hat: 5, body: 1, legs: 4, arms: 11, blade: 4, grip: 4, weapon: 'bow', hp: 21 },
  troll:  { s: 2.0, skin: 13, hat: null, body: 8, legs: 2, arms: 13, blade: 4, grip: 4, weapon: 'club', tusks: 1, hp: 36 },
  wolf:   { s: 1.1, fur: 7, dark: 3, hp: 16 },
  spider: { s: 1.2, fur: 1, dark: 0, hp: 12 },
  ghoul:  { s: 1.5, skin: 10, hat: null, body: 3, legs: 0, arms: 10, blade: 7, grip: 4, weapon: 'club', hp: 27 },
  golem:  { s: 2.3, skin: 7, hat: 3, body: 7, legs: 3, arms: 7, blade: 3, grip: 3, weapon: 'club', hp: 42 },
  frostwolf:   { s: 1.3, fur: 15, dark: 10, hp: 18 },
  warg:        { s: 1.45, fur: 1, dark: 0, hp: 20 },
  bergtroll:   { s: 2.3, skin: 10, hat: null, body: 3, legs: 2, arms: 10, blade: 7, grip: 4, weapon: 'club', tusks: 1, hp: 40 },
  steingolem:  { s: 2.6, skin: 10, hat: 15, body: 10, legs: 7, arms: 10, blade: 7, grip: 7, weapon: 'club', hp: 46 },
  orkkrieger:  { s: 1.65, skin: 11, hat: 3, body: 0, legs: 1, arms: 11, blade: 15, grip: 4, weapon: 'axe', tusks: 1, hp: 29 },
  orkschuetze: { s: 1.25, skin: 11, hat: 1, body: 3, legs: 1, arms: 11, blade: 4, grip: 4, weapon: 'bow', tusks: 1, hp: 24 },
  chief:   { s: 2.2, skin: 11, hat: 6, body: 1, legs: 0, arms: 11, blade: 10, grip: 4, weapon: 'axe', tusks: 1, hp: 40 },
  captain: { s: 1.35, skin: 12, hat: 10, body: 9, legs: 3, arms: 9, blade: 15, grip: 4, weapon: 'sword', hp: 28 },
  scout:    { s: 1.15, skin: 12, hat: 5, body: 5, legs: 4, arms: 5, blade: 4, grip: 4, weapon: 'bow', hp: 24 },
  witch:    { s: 1.7, skin: 11, hat: 1, body: 1, legs: 0, arms: 11, blade: 4, grip: 4, weapon: 'staff', orb: 11, hp: 32 },
  ilsa:     { s: 1.2, skin: 12, hat: 8, body: 8, legs: 2, arms: 8, blade: 4, grip: 4, weapon: 'bow', hp: 25 },
  soldier:  { s: 1.1, skin: 12, hat: 7, body: 8, legs: 2, arms: 8, blade: 15, grip: 4, weapon: 'sword', hp: 22 },
  archer:   { s: 1.05, skin: 12, hat: 5, body: 5, legs: 4, arms: 5, blade: 4, grip: 4, weapon: 'bow', hp: 21 },
  worker:   { s: 1.0, skin: 12, hat: 9, body: 4, legs: 3, arms: 12, blade: 7, grip: 4, weapon: 'axe', hp: 20 },
  merchant: { s: 1.2, skin: 12, hat: 9, body: 2, legs: 2, arms: 2, blade: 4, grip: 4, weapon: 'none', hp: 26 },
};
let UNIT_LO = false;          // grobe Figuren (game.js setzt es beim Herauszoomen)
function unitMesh(m, u, tc) { m.L = 0; unitMesh0(m, u, tc); m.L = null; }   // NG2: Figuren ohne Textur
function unitMesh0(m, u, tc) {
  // Blickrichtung weich nachführen: Laufrichtung, sonst Richtung zum Ziel / Angreifer.
  const mx = u.x - (u.px ?? u.x), my = u.y - (u.py ?? u.y); u.px = u.x; u.py = u.y;
  let want = u.rd ?? (u.face > 0 ? 0 : Math.PI);
  const foe = u.target || (u.enemy && heroes.find(h => h.hp > 0 && Math.hypot(h.x - u.x, h.y - u.y) <= u.st.range));
  if (Math.hypot(mx, my) > 0.05) want = Math.atan2(my, mx);
  else if (foe && Math.hypot(foe.x - u.x, foe.y - u.y) <= u.st.range + 1) want = Math.atan2(foe.y - u.y, foe.x - u.x);
  let d = want - (u.rd ?? want); d = Math.atan2(Math.sin(d), Math.cos(d));
  u.rd = u.spin > 0 ? (u.rd ?? 0) + 0.6 : (u.rd ?? want) + d * 0.25;   // Wirbelwind: dreht sich schnell
  const M = u.model || MODEL[u.kind || 'hero'], S = M.s * USC, ca = Math.cos(u.rd), sa = Math.sin(u.rd);
  const lunge = u.swing > 0 ? 2.5 : 0;
  const col = c => u.flash > 0 ? 15 : u.frozen > 0 ? 13 : c === 'X' ? tc[0] : c === 'Y' ? tc[1] : c;   // Treffer: alles weiß
  const SW = S * (M.wide || 1), SY = S * (M.sy || 1);                                  // Rasse: breiter / größer
  const place = q => { const x = (q[0] + lunge) * SW, z = q[2] * SW; return [u.x + x * ca - z * sa, q[1] * SY, u.y + x * sa + z * ca]; };
  const rot = (px, py, t) => q => { const dx = q[0] - px, dy = q[1] - py, c = Math.cos(t), s = Math.sin(t); return place([px + dx * c - dy * s, py + dx * s + dy * c, q[2]]); };
  // Schatten
  const sh = [];
  for (let i = 0; i < 8; i++) { const a = -i * Math.PI / 4; sh.push([u.x + Math.cos(a) * 3.2 * S, 0.1, u.y + Math.sin(a) * 2.4 * S]); }
  for (let i = 1; i < 7; i++) m.tri(sh[0], sh[i], sh[i + 1], 0, true);
  if (UNIT_LO) {                                                              // KA2: herausgezoomt nur grobe Figur (Körper + Kopf)
    const b = M.fur != null ? M.fur : col(M.body), hd = M.fur != null ? M.fur : M.skin;
    if (M.fur != null) { m.tbox(-4.5, 0, -2, 4.5, 7.5, 2, col(b), place); m.tbox(3.5, 4, -1.8, 7.5, 9, 1.8, col(hd), place); return; }
    m.tbox(-1.6, 0, -3, 1.6, 11, 3, b, place); m.tbox(-2, 11, -2, 2, 15, 2, col(hd), place);
    return;
  }
  const step = u.moving ? Math.sin(u.anim * 12) * 0.6 : 0;
  if (u.kind === 'cannon') {                                                  // Kanone: Rohr auf zwei Rädern
    for (const z of [-3, 3]) m.tbox(-2.5, 0, z - 0.8, 2.5, 5, z + 0.8, col(4), place);
    m.tbox(-3, 3, -2.2, 3, 5, 2.2, col(4), place);
    m.tbox(-4, 4.5, -1.5, 6 + (u.swing > 0 ? -1.5 : 0), 7.5, 1.5, col(3), place); m.tbox(5.5, 4.8, -1.2, 6.2, 7.2, 1.2, col(0), place);
    return;
  }
  if (u.kind === 'spider') {                                                  // Moorspinne: flacher Körper, 8 Beine
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) {
      const lx = -3 + i * 2, k = (i % 2 ? 1 : -1) * sd;
      m.tbox(lx - 0.5, 0, sd > 0 ? 1.5 : -6, lx + 0.5, 3.5, sd > 0 ? 6 : -1.5, col(M.dark), rot(lx, 3, step * k));
    }
    m.tbox(-5, 2.5, -2.5, 1, 6.5, 2.5, col(M.fur), place);                     // Hinterleib
    m.tbox(1, 2.5, -1.8, 4.5, 5.5, 1.8, col(M.fur), place);                    // Kopf
    m.tbox(-4, 6.5, -1, -1, 7, 1, col(11), place);                             // grüner Streifen (giftig)
    m.tbox(4.2, 4.2, -1.2, 4.8, 5, -0.4, col(6), place); m.tbox(4.2, 4.2, 0.4, 4.8, 5, 1.2, col(6), place);
    return;
  }
  if (M.fur && u.kind !== 'spider') {                                       // Wolf (auch Frostwolf, Warg): vier Beine, Schnauze, Schwanz
    for (const [lx, lz, k] of [[3, 1, 1], [3, -2, -1], [-3, 1, -1], [-3, -2, 1]]) m.tbox(lx - 0.8, 0, lz, lx + 0.8, 4, lz + 1, col(M.dark), rot(lx, 4, step * k));
    m.tbox(-4.5, 3.5, -2, 4.5, 7.5, 2, col(M.fur), place);
    m.tbox(3.5, 5.5, -1.8, 7.5, 9.5, 1.8, col(M.fur), place);
    m.tbox(7.5, 5.5, -1, 10, 7.5, 1, col(M.dark), place);
    m.tbox(4.5, 9.5, -1.6, 5.5, 11, -0.6, col(M.dark), place); m.tbox(4.5, 9.5, 0.6, 5.5, 11, 1.6, col(M.dark), place);
    m.tbox(6.8, 8, -1.2, 7.6, 8.8, -0.4, col(6), place); m.tbox(6.8, 8, 0.4, 7.6, 8.8, 1.2, col(6), place);   // rote Augen
    m.tbox(-7.5, 5.5, -0.6, -4.5, 7, 0.6, col(M.fur), rot(-4.5, 6.5, 0.4 + step * 0.3));
    if (M.rider) {                                                            // Wolfsreiter: Ork auf dem Rücken mit Axt
      m.tbox(-1.5, 7.5, -2, 1.5, 12.5, 2, col(1), place); m.tbox(-1.6, 12.5, -1.6, 1.6, 15.5, 1.6, col(M.rider), place);
      m.tbox(1.4, 13.2, -1.1, 2, 13.8, -0.5, col(15), place); m.tbox(1.4, 13.2, 0.5, 2, 13.8, 1.1, col(15), place);
      const w = rot(0, 11, u.swing > 0 ? 1.4 : 0.3);
      m.tbox(-0.3, 5, 2.2, 0.5, 13, 3, col(4), w); m.tbox(-2, 5, 2.1, 1.5, 7.5, 3.1, col(10), w);
    }
    return;
  }
  m.tbox(-1, 0, 0.4, 1, 5, 2.4, col(M.legs), rot(0, 5, step));             // Beine
  m.tbox(-1, 0, -2.4, 1, 5, -0.4, col(M.legs), rot(0, 5, -step));
  m.tbox(-1.6, 5, -3, 1.6, 11, 3, col(M.body), place);                       // Körper
  m.tbox(-1.7, 5, -3.1, 1.7, 6, 3.1, col(4), place);                         // Gürtel
  if (u.carry) m.tbox(-3.4, 7, -1.6, -1.6, 10.5, 1.6, col(u.carry.res === 'gold' ? 14 : 4), place);   // Arbeiter trägt Holz/Gold
  m.tbox(-2, 11, -2, 2, 15, 2, col(M.skin), place);                          // Kopf
  m.tbox(2, 13, -1.2, 2.2, 14, -0.4, col(0), place);                         // Augen
  m.tbox(2, 13, 0.4, 2.2, 14, 1.2, col(0), place);
  if (M.hat != null) m.tbox(-2.3, 14, -2.3, 2.3, 16.5, 2.3, col(M.hat), place);     // Helm (Gegner, Figuren im Lager)
  // Held: Kopf nach Wahl im Editor
  if (M.head === 'helm') { m.tbox(-2.3, 14, -2.3, 2.3, 16.5, 2.3, col(10), place); m.tbox(2, 12.3, -0.3, 2.6, 14.5, 0.3, col(10), place); }
  if (M.head === 'hair') { m.tbox(-2.2, 14.6, -2.2, 2.2, 15.8, 2.2, col(M.hairC), place); m.tbox(-2.4, 11, -2.2, -1.2, 15.8, 2.2, col(M.hairC), place); }
  if (M.head === 'hood') {
    m.tbox(-2.6, 15, -2.6, 2.4, 17, 2.6, col('Y'), place); m.tbox(-2.6, 10.5, -2.6, -1.4, 17, 2.6, col('Y'), place);
    m.tbox(-1.4, 11, -2.6, 2.4, 17, -2.1, col('Y'), place); m.tbox(-1.4, 11, 2.1, 2.4, 17, 2.6, col('Y'), place);
  }
  if (M.head === 'grukk') { m.tbox(-2.4, 14, -2.4, 2.4, 17, 2.4, col(6), place); m.tbox(-0.6, 15.5, -4, 0.6, 19, -2.4, col(15), place); m.tbox(-0.6, 15.5, 2.4, 0.6, 19, 4, col(15), place); }
  if (M.beard) m.tbox(1.8, 10, -1.7, 2.6, 13, 1.7, col(M.hairC), place);                       // Bart
  if (M.ears) { m.tbox(-0.6, 13, -3, 0.6, 15.8, -2, col(M.skin), place); m.tbox(-0.6, 13, 2, 0.6, 15.8, 3, col(M.skin), place); }   // Elfenohren
  if (M.tusks) { m.tbox(1.6, 11, -1.4, 2.6, 12, -0.8, col(15), place); m.tbox(1.6, 11, 0.8, 2.6, 12, 1.4, col(15), place); }   // Hauer
  // Sichtbare Ausrüstung (E4): Schulterplatten, Stiefel
  if (M.shoulders) { m.tbox(-1.8, 10, -4.8, 1.8, 12, -2.4, col(7), place); m.tbox(-1.8, 10, 2.4, 1.8, 12, 4.8, col(7), place); }
  if (M.boots) { m.tbox(-1.3, 0, 0.2, 1.7, 2, 2.6, col(4), rot(0, 5, step)); m.tbox(-1.3, 0, -2.6, 1.7, 2, -0.2, col(4), rot(0, 5, -step)); }
  const arm = u.swing > 0 ? 1.4 : 0.3 + step * 0.5;                         // Schwertarm schwingt beim Schlag nach vorn
  m.tbox(-1, 6, -4.4, 1, 11, -3, col(M.arms), rot(0, 10.5, -step * 0.8));    // linker Arm
  m.tbox(-1, 6, 3, 1, 11, 4.4, col(M.arms), rot(0, 10.5, arm));              // rechter Arm
  m.tbox(-0.5, 6, 3.3, 0.5, 8, 4.1, col(M.grip), rot(0, 10.5, arm));         // Griff
  const w = rot(0, 10.5, arm);
  if (M.glow) M.blade = M.orb = Math.sin(performance.now() / 150) > 0 ? 13 : 15;   // Langschwert: Waffe leuchtet
  if (M.weapon === 'axe') m.tbox(-0.3, 1, 3.3, 0.5, 8, 4.1, col(M.grip), w), m.tbox(-2.5, 0, 3.2, 1.5, 3, 4.2, col(M.blade), w);
  if (M.weapon === 'sword') m.tbox(-0.4, -2, 3.4, 0.4, 6, 4, col(M.blade), w);
  if (M.weapon === 'club') m.tbox(-1, -1, 3, 1.4, 8, 4.6, col(M.blade), w);
  if (M.weapon === 'staff') m.tbox(-0.4, -3, 3.4, 0.4, 14, 4, col(4), rot(0, 10.5, arm * 0.4)), m.tbox(-1.2, 13, 2.9, 1.2, 15.5, 4.5, col(M.orb || 13), rot(0, 10.5, arm * 0.4));
  if (M.weapon === 'spear') m.tbox(-0.3, -4, 3.4, 0.3, 14, 4, col(4), w), m.tbox(-0.6, 14, 3.3, 0.6, 17, 4.1, col(M.blade), w);
  if (M.weapon === 'bow') m.tbox(1, 2, 3.4, 1.8, 12, 4.2, col(M.blade), rot(0, 10.5, 1.2)), m.tbox(1.8, 6, 3.6, 2.2, 8, 4, col(15), rot(0, 10.5, 1.2));
}
// Lagerfeuer: Holzscheite und flackernde Flamme (t = Zeit in s).
function campMesh(m, x, z, t) {
  m.tbox(-5, 0, -1, 5, 2, 1, 4, q => [x + q[0] * 0.7 - q[2] * 0.7, q[1], z + q[0] * 0.7 + q[2] * 0.7]);
  m.tbox(-5, 0, -1, 5, 2, 1, 4, q => [x + q[0] * 0.7 + q[2] * 0.7, q[1], z - q[0] * 0.7 + q[2] * 0.7]);
  for (let i = 0; i < 6; i++) {                                     // Steinkreis
    const a = i * Math.PI / 3;
    m.box(x + Math.cos(a) * 7 - 1.5, 0, z + Math.sin(a) * 7 - 1.5, x + Math.cos(a) * 7 + 1.5, 2, z + Math.sin(a) * 7 + 1.5, 3);
  }
  const f = 1 + 0.25 * Math.sin(t * 13) + 0.15 * Math.sin(t * 7.3);
  m.cone(x, z, 3.5, 1.5, 1.5 + 8 * f, 5, t * 2, 9);
  m.cone(x, z, 2, 2, 2 + 11 * f, 4, -t * 3, 14);
}
// Pfeil (kurzer Stab in Flugrichtung).
function arrowMesh(m, a) {
  const d = Math.atan2(a.t.y - a.y, a.t.x - a.x), c = Math.cos(d), s = Math.sin(d);
  m.tbox(-3, -0.4, -0.4, 3, 0.4, 0.4, a.c || 15, q => [a.x + q[0] * c - q[2] * s, a.h + q[1], a.y + q[0] * s + q[2] * c]);
}
