// Fantasy – NG7: Bäume per Code im Stil der Warcraft-3-Wälder (Vorbild nur Stil und Polycount, keine fremden Modelle).
// Jede Baumart gibt es einmal als Geometrie; gl3.js stellt sie mit Instancing tausendfach in die Welt (Lage, Größe, Drehung, Farbe je Baum).
// Einheiten wie die Welt: eine Kachel = 16, y = oben. Fuß des Baums bei (0, 0, 0).
'use strict';

const TREE3 = (() => {
  const C = c => new THREE.Color(c);
  const h3 = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

  function Geo() {
    const G = { P: [], C: [], I: [] };
    G.v = (x, y, z, c) => { G.P.push(x, y, z); G.C.push(c.r, c.g, c.b); return G.P.length / 3 - 1; };
    G.t = (a, b, c) => G.I.push(a, b, c);
    // Röhre (Stamm, Ast): Ringe [[x,y,z], r], Farbe je Ring.
    G.tube = (R, sides, cols, capTop) => {
      const rings = [];
      for (let i = 0; i < R.length; i++) {
        const [p, r] = R[i], ring = [];
        const q = R[Math.min(i + 1, R.length - 1)][0], o = R[Math.max(i - 1, 0)][0];
        const d = new THREE.Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
        const ref = Math.abs(d.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
        const u = new THREE.Vector3().crossVectors(d, ref).normalize(), w = new THREE.Vector3().crossVectors(u, d).normalize();
        for (let s = 0; s < sides; s++) {
          const a = s / sides * Math.PI * 2, j = 1 + (h3(i, s, sides) - 0.5) * 0.25;
          ring.push(G.v(p[0] + (u.x * Math.cos(a) + w.x * Math.sin(a)) * r * j, p[1] + (u.y * Math.cos(a) + w.y * Math.sin(a)) * r * j, p[2] + (u.z * Math.cos(a) + w.z * Math.sin(a)) * r * j, cols[i]));
        }
        rings.push(ring);
      }
      for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < sides; s++) {
        const a0 = rings[i][s], a1 = rings[i][(s + 1) % sides], b0 = rings[i + 1][s], b1 = rings[i + 1][(s + 1) % sides];
        G.t(a0, b0, a1); G.t(a1, b0, b1);
      }
      if (capTop) { const e = R[R.length - 1][0], m = G.v(e[0], e[1], e[2], cols[cols.length - 1]); const r = rings[rings.length - 1]; for (let s = 0; s < sides; s++) G.t(r[s], m, r[(s + 1) % sides]); }
    };
    return G;
  }
  function done(G) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(G.P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(G.C, 3));
    g.setIndex(G.I); g.computeVertexNormals(); g.computeBoundingSphere();
    g.userData.tris = G.I.length / 3;
    return g;
  }

  const BARK = C(0x4e3420), BARK2 = C(0x6e4c30);
  function trunk(G, H, r0, seed) {
    const R = [], cols = [];
    for (let i = 0; i <= 4; i++) {
      const t = i / 4, y = H * t, lean = Math.sin(seed + t * 2) * 0.4 * t;
      R.push([[lean, y, lean * 0.5], (i === 0 ? r0 * 1.45 : r0 * (1 - t * 0.6))]);
      cols.push(BARK.clone().lerp(BARK2, t * 0.7));
    }
    G.tube(R, 6, cols, true);
  }

  // Tanne: hängende, gezackte Zweig-Etagen (wie die Lordaeron-Tannen), oben schmal.
  function pine(n, H, Rmax, seed) {
    const G = Geo();
    trunk(G, H * 0.5, 1.15, seed);
    const tip = C(0x7aa848), mid = C(0x3f7a30), deep = C(0x1e3a1c), top = C(0x5c9440);
    const base = H * 0.22;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1 || 1);
      const th = (H - base) / n * 1.55;                                    // Etagen überlappen
      const yTop = base + (H - base) * (i + 1) / n + (i === n - 1 ? th * 0.35 : 0);
      const R = Rmax * (1 - f * 0.72), m = 7, rot = h3(seed, i, 3) * 6.28;
      const lightK = 0.85 + f * 0.25;
      const T = G.v(0, yTop, 0, top.clone().multiplyScalar(lightK));
      const r1 = [], o = [], u = [];
      for (let j = 0; j < m; j++) {
        const a = rot + j / m * Math.PI * 2;
        r1.push(G.v(Math.cos(a) * R * 0.5, yTop - th * 0.38, Math.sin(a) * R * 0.5, mid.clone().lerp(tip, 0.35).multiplyScalar(lightK)));
      }
      for (let j = 0; j < 2 * m; j++) {
        const a = rot + j / (2 * m) * Math.PI * 2, tipP = j % 2 === 0, jj = 1 + (h3(seed, i, j) - 0.5) * 0.25;
        const rr = (tipP ? R : R * 0.7) * jj, yy = yTop - th * (tipP ? 1.0 : 0.78) - (tipP ? th * 0.12 * h3(i, j, seed) : 0);
        o.push(G.v(Math.cos(a) * rr, yy, Math.sin(a) * rr, (tipP ? tip : mid).clone().multiplyScalar(lightK * (0.9 + 0.2 * h3(j, i, 7)))));
      }
      for (let j = 0; j < m; j++) {
        const a = rot + (j + 0.5) / m * Math.PI * 2;
        u.push(G.v(Math.cos(a) * R * 0.3, yTop - th * 0.72, Math.sin(a) * R * 0.3, deep));
      }
      const U = G.v(0, yTop - th * 0.6, 0, deep);
      for (let j = 0; j < m; j++) {
        const j1 = (j + 1) % m;
        G.t(T, r1[j1], r1[j]);                                             // Spitze -> innerer Ring
        G.t(r1[j], r1[j1], o[2 * j + 1]); G.t(r1[j], o[2 * j + 1], o[2 * j]); G.t(r1[j1], o[(2 * j + 2) % (2 * m)], o[2 * j + 1]);   // innerer Ring -> Zacken
        G.t(o[2 * j], o[2 * j + 1], u[j]); G.t(o[2 * j + 1], o[(2 * j + 2) % (2 * m)], u[j]); G.t(o[(2 * j + 2) % (2 * m)], u[j1], u[j]);   // Unterseite (dunkel)
        G.t(u[j], u[j1], U);
      }
    }
    return done(G);
  }

  // Laubbaum: Stamm mit zwei Ästen, Krone aus beulenden Kugeln (oben hell, unten dunkel).
  function oak(H, seed) {
    const G = Geo();
    trunk(G, H * 0.55, 1.4, seed);
    for (const [ax, az] of [[1, 0.3], [-0.8, -0.5]]) G.tube([[[0, H * 0.38, 0], 0.8], [[ax * 4, H * 0.58, az * 4], 0.45], [[ax * 5.5, H * 0.66, az * 5.5], 0.2]], 5, [BARK, BARK2, BARK2], false);
    const light = C(0x78a844), dark = C(0x1f3a1c), midC = C(0x3e7a2c);
    const blobs = [[0, H * 0.8, 0, 7.5], [4.2, H * 0.64, 2.2, 5.6], [-3.8, H * 0.62, -2.6, 5.8], [0.4, H * 0.64, -4.4, 5.2]];
    blobs.forEach(([cx, cy, cz, r], b) => {
      const su = 8, sv = 5, rows = [];
      for (let jv = 0; jv <= sv; jv++) {
        const ph = jv / sv * Math.PI, row = [];
        for (let iu = 0; iu < su; iu++) {
          const th = iu / su * Math.PI * 2 + b, k = 1 + (h3(b, jv, iu) - 0.5) * 0.22;
          const x = Math.sin(ph) * Math.cos(th) * r * k, y = Math.cos(ph) * r * 0.8 * k, z = Math.sin(ph) * Math.sin(th) * r * k;
          const up = (Math.cos(ph) + 1) / 2;                               // 1 oben, 0 unten
          const c = dark.clone().lerp(midC, Math.min(1, up * 1.6)).lerp(light, Math.max(0, up - 0.55) * 2).multiplyScalar(0.9 + 0.2 * h3(iu, jv, b + 9));
          row.push(G.v(cx + x, cy + y, cz + z, c));
          if (jv === 0 || jv === sv) break;                                // Pole: ein Punkt
        }
        rows.push(row);
      }
      for (let jv = 0; jv < sv; jv++) for (let iu = 0; iu < su; iu++) {
        const A = rows[jv], B = rows[jv + 1], i1 = (iu + 1) % su;
        const a0 = A[A.length === 1 ? 0 : iu], a1 = A[A.length === 1 ? 0 : i1], b0 = B[B.length === 1 ? 0 : iu], b1 = B[B.length === 1 ? 0 : i1];
        if (A.length > 1) G.t(a0, a1, b0);
        if (B.length > 1) G.t(a1, b1, b0);
      }
    });
    return done(G);
  }

  // Toter Baum: krummer grauer Stamm, kahle Äste.
  function dead(H, seed) {
    const G = Geo(), c0 = C(0x4a4038), c1 = C(0x7a7064);
    const R = [], cols = [];
    for (let i = 0; i <= 5; i++) { const t = i / 5; R.push([[Math.sin(seed + t * 3) * 1.4 * t, H * t, Math.cos(seed * 2 + t * 2) * 1.0 * t], i === 0 ? 1.7 : 1.15 * (1 - t * 0.8)]); cols.push(c0.clone().lerp(c1, t)); }
    G.tube(R, 6, cols, true);
    for (let b = 0; b < 4; b++) {
      const t = 0.45 + b * 0.13, a = seed + b * 2.3, y = H * t, l = H * (0.32 - b * 0.04);
      const s = R[Math.round(t * 5)][0];
      G.tube([[[s[0], y, s[2]], 0.55], [[s[0] + Math.cos(a) * l * 0.55, y + l * 0.35, s[2] + Math.sin(a) * l * 0.55], 0.3], [[s[0] + Math.cos(a + 0.4) * l, y + l * 0.45, s[2] + Math.sin(a + 0.4) * l], 0.06]], 5, [c0, c1, c1], false);
    }
    return done(G);
  }

  // BM1: einfache Formen für die Fernsicht (gleiche Farben, wenige Dreiecke).
  function pineLo(n, H, Rmax, seed) {
    const G = Geo(), tip = C(0x6c9c42), mid = C(0x2f6428), top = C(0x5c9440), base = H * 0.2;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1 || 1), y1 = base + (H - base) * (i + 1) / n + (i === n - 1 ? 2 : 0), y0 = base + (H - base) * i / n - 2.5, R = Rmax * (1 - f * 0.62), m = 6, rot = h3(seed, i, 5) * 6.28;
      const Tp = G.v(0, y1, 0, top.clone().multiplyScalar(0.9 + f * 0.25)), ring = [];
      for (let j = 0; j < m; j++) { const a = rot + j / m * Math.PI * 2, rr = R * (j % 2 ? 0.78 : 1); ring.push(G.v(Math.cos(a) * rr, y0, Math.sin(a) * rr, (j % 2 ? mid : tip).clone().multiplyScalar(0.8 + f * 0.25))); }
      for (let j = 0; j < m; j++) G.t(Tp, ring[(j + 1) % m], ring[j]);
    }
    return done(G);
  }
  function oakLo(H, seed) {
    const G = Geo(), light = C(0x78a844), dark = C(0x24421e), midC = C(0x3e7a2c), m = 6, cy = H * 0.7, R = 8.5;
    const Tp = G.v(0, cy + R * 0.75, 0, midC.clone().lerp(light, 0.7)), Bt = G.v(0, cy - R * 0.6, 0, dark), r1 = [], r2 = [];
    for (let j = 0; j < m; j++) { const a = seed + j / m * Math.PI * 2, k = 1 + (h3(seed, j, 2) - 0.5) * 0.3;
      r1.push(G.v(Math.cos(a) * R * 0.8 * k, cy + R * 0.35, Math.sin(a) * R * 0.8 * k, midC.clone().lerp(light, 0.45))); r2.push(G.v(Math.cos(a + 0.5) * R * k, cy - R * 0.2, Math.sin(a + 0.5) * R * k, dark.clone().lerp(midC, 0.6))); }
    for (let j = 0; j < m; j++) { const j1 = (j + 1) % m; G.t(Tp, r1[j1], r1[j]); G.t(r1[j], r1[j1], r2[j]); G.t(r1[j1], r2[j1], r2[j]); }
    return done(G);
  }
  function deadLo(H) { const G = Geo(), c0 = C(0x4a4038), c1 = C(0x7a7064);
    G.tube([[[0, 0, 0], 1.6], [[0.8, H * 0.6, 0.4], 0.8], [[1.6, H, -0.6], 0.2]], 4, [c0, c1, c1], true);
    G.tube([[[0.6, H * 0.5, 0.3], 0.5], [[-4, H * 0.75, 2.5], 0.15]], 3, [c0, c1], false);
    return done(G); }
  let kinds = null, kindsLo = null;
  function geosLo() { return kindsLo || (kindsLo = [pineLo(2, 30, 9.5, 1.3), pineLo(3, 34, 8, 2.7), oakLo(24, 0.7), deadLo(20), pineLo(2, 21, 11, 4.1), oakLo(30, 2.3)]); }
  // Arten: 0 Tanne (4 Etagen), 1 Tanne (5 Etagen, schlanker), 2 Laubbaum, 3 toter Baum.
  function geos() {
    return kinds || (kinds = [pine(4, 30, 9, 1.3), pine(5, 34, 7.6, 2.7), oak(24, 0.7), dead(20, 1.9), pine(3, 21, 10.5, 4.1), oak(30, 2.3)]);   // BM1: 4 = junge breite Tanne, 5 = hoher Laubbaum
  }
  return { geos, geosLo };
})();
