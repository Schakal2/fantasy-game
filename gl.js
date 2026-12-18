// Fantasy – 3D-Ansicht (Stufe 1b). Eigener Mini-Renderer mit WebGL 1, kein Framework.
// Welt: x = Welt-x, z = Welt-y (Karte), y = Höhe. Einheit = Welt-Pixel (1 Kachel = 16).
'use strict';

// Palette als RGB-Zahlen (aus PAL in game.js, keine eigenen Farben).
const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255);
// Licht: zu jeder Palettenfarbe eine hellere und eine dunklere Palettenfarbe.
const LIGHT = { 0: 1, 1: 6, 2: 8, 3: 7, 4: 9, 5: 11, 6: 9, 7: 10, 8: 13, 9: 14, 10: 15, 11: 11, 12: 15, 13: 15, 14: 15, 15: 15 };
const DARK  = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 1, 5: 0, 6: 1, 7: 3, 8: 2, 9: 4, 10: 7, 11: 5, 12: 9, 13: 8, 14: 9, 15: 10 };
const SUN = (() => { const l = [-0.45, 0.75, 0.5], n = Math.hypot(...l); return l.map(v => v / n); })();

// Dreiecke sammeln: je Ecke x, y, z, r, g, b.
function Mesh() { this.a = []; }
Mesh.prototype.tri = function (p, q, r, col, flat) {
  if (!flat) {           // Flächen-Normale -> hell / mittel / dunkel
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    const d = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2];
    col = d > 0.7 ? LIGHT[col] : d > 0.3 ? col : DARK[col];
  }
  const c = rgbOf(PAL[col]);
  for (const k of [p, q, r]) this.a.push(k[0], k[1], k[2], c[0], c[1], c[2]);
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

  const world = gl.createBuffer(), dyn = gl.createBuffer();
  let worldN = 0;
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
    // Welt-Mesh einmal hochladen.
    setWorld(mesh) { bind(world); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.a), gl.STATIC_DRAW); worldN = mesh.a.length / 6; },
    resize() { canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); },
    draw(mesh) {
      setCam();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uM, false, view);
      bind(world); gl.drawArrays(gl.TRIANGLES, 0, worldN);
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

// ---------- Welt-Mesh aus der Karte ----------
const WATER_H = -4;            // Wasser liegt tiefer als Land
function buildWorld() {
  const m = new Mesh();
  const S = 4000;              // großes Meer rund um die Karte, kein schwarzer Rand
  m.quad([-S, WATER_H, -S], [-S, WATER_H, S], [S, WATER_H, S], [S, WATER_H, -S], 2, true);
  const isWater = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || map[y * MW + x] === WATER;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = map[y * MW + x];
    if (t === WATER) continue;
    const x0 = x * T, x1 = x0 + T, z0 = y * T, z1 = z0 + T;
    const top = [11, 5, 2, 7][t];
    m.quad([x0, 0, z0], [x0, 0, z1], [x1, 0, z1], [x1, 0, z0], top, true);
    // Sprenkel (4x4 Teilfelder), damit Gras nicht glatt wirkt.
    if (t === GRASS) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const n = hash2(x * 4 + i, y * 4 + j, SEED + 3);
      if (n > 0.1 && n < 0.985) continue;
      const a = x0 + i * 4, b = z0 + j * 4;
      m.quad([a, 0.05, b], [a, 0.05, b + 4], [a + 4, 0.05, b + 4], [a + 4, 0.05, b], n < 0.1 ? 5 : 14, true);
    }
    // Ufer: senkrechte Kante zum Wasser.
    if (isWater(x, y + 1)) m.quad([x0, 0, z1], [x0, WATER_H, z1], [x1, WATER_H, z1], [x1, 0, z1], 4, false);
    if (isWater(x, y - 1)) m.quad([x1, 0, z0], [x1, WATER_H, z0], [x0, WATER_H, z0], [x0, 0, z0], 4, false);
    if (isWater(x - 1, y)) m.quad([x0, 0, z0], [x0, WATER_H, z0], [x0, WATER_H, z1], [x0, 0, z1], 4, false);
    if (isWater(x + 1, y)) m.quad([x1, 0, z1], [x1, WATER_H, z1], [x1, WATER_H, z0], [x1, 0, z0], 4, false);
  }
  // Bäume (2 pro Waldkachel) und Felsen (gestufte Blöcke).
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = map[y * MW + x], x0 = x * T, z0 = y * T, r = k => hash2(x, y, SEED + k);
    if (t === FOREST) {
      const v = (r(7) * 3) | 0;
      for (const [cx, cz] of [[x0 + 4 + v, z0 + 5], [x0 + 11 - v, z0 + 11]]) {
        const s = 0.8 + 0.4 * hash2(cx, cz, SEED + 5), w = hash2(cz, cx, SEED + 6) * 2;
        m.box(cx - 1, 0, cz - 1, cx + 1, 6 * s, cz + 1, 4);                    // Stamm
        m.cone(cx, cz, 6 * s, 4 * s, 15 * s, 5, w, 5);                        // Krone unten
        m.cone(cx, cz, 4.5 * s, 10 * s, 21 * s, 5, w + 0.6, 5);               // Krone oben
      }
    }
    if (t === ROCK) {
      const h = 6 + r(8) * 8;
      m.box(x0 + 0.5, 0, z0 + 0.5, x0 + T - 0.5, h, z0 + T - 0.5, 7);
      if (r(9) > 0.4) m.box(x0 + 3 + r(10) * 3, h, z0 + 3 + r(11) * 3, x0 + 10 + r(12) * 3, h + 3 + r(13) * 5, z0 + 10 + r(14) * 3, 7);
    }
  }
  return m;
}
