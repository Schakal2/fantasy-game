// Fantasy – NG3b: eigene Figuren per Code im Stil von Warcraft 3 (1.000–3.000 Dreiecke, gemalt wirkende Schattierung).
// Skelett: gleiche Knochen-Namen und Ruhe-Drehungen wie die Quaternius-Figuren (CC0), damit fig/anims.json weiterläuft.
// Nur die Knochen-LÄNGEN sind eigene (WC3-Proportionen). Ruhe-Pose: T-Pose, Blick nach +Z, links = +X, Meter, y oben.
'use strict';

const FIGGEN = (() => {
  const SK = {Bone: [null, [0,0,0,1], [0,0,0,1]], Body: ['Bone', [0,0,0,1], [0,0,0,1]], Hips: ['Body', [-0.050769,-0,-0,0.99871], [-0.050769,0,-0,0.99871]], Abdomen: ['Hips', [0.090893,0,0,0.995861], [0.040217,1e-06,0,0.999191]], Torso: ['Abdomen', [-0.00684,-1e-06,-0,0.999977], [0.033382,-0,-0,0.999443]], Neck: ['Torso', [-0.033382,1e-06,-0,0.999443], [-0,0,0,1]], Head: ['Neck', [0,-0.000275,-0,1], [-0,-0.000275,0,1]], Head_end: ['Head', [-0,-0,0,1], [-0,-0.000275,0,1]], Shoulder_L: ['Torso', [-0.030448,-0.013682,-0.40968,0.911619], [1e-06,1e-06,-0.409908,0.912127]], UpperArm_L: ['Shoulder_L', [-0.272488,-0.675926,-0.228487,0.645498], [-0.525611,-0.504835,-0.473004,0.495118]], LowerArm_L: ['UpperArm_L', [-0.013498,0.03233,-0.035893,0.998741], [-0.498221,-0.500673,-0.513987,0.486744]], Fist_L: ['LowerArm_L', [0.012538,0.018195,-0.006543,0.999734], [-0.479358,-0.501388,-0.519824,0.498608]], Fist_L_end: ['Fist_L', [-0,0,0,1], [-0.479358,-0.501388,-0.519824,0.498608]], Shoulder_R: ['Torso', [-0.030448,0.013683,0.40968,0.911618], [1e-06,-1e-06,0.409908,0.912127]], UpperArm_R: ['Shoulder_R', [-0.272488,0.675926,0.228487,0.645498], [-0.525611,0.504834,0.473004,0.495118]], LowerArm_R: ['UpperArm_R', [-0.013498,-0.03233,0.035893,0.998741], [-0.498221,0.500673,0.513987,0.486744]], Fist_R: ['LowerArm_R', [0.012538,-0.018195,0.006543,0.999734], [-0.479358,0.501388,0.519824,0.498608]], Fist_R_end: ['Fist_R', [-0,-0,-0,1], [-0.479358,0.501388,0.519824,0.498608]], UpperLeg_L: ['Body', [0.998635,0.009796,-0.000817,0.051298], [0.998635,0.009796,-0.000817,0.051298]], LowerLeg_L: ['UpperLeg_L', [0.103327,0.001323,0.00974,0.994599], [0.998638,-0,-4e-06,-0.05217]], LowerLeg_L_end: ['LowerLeg_L', [0,0,-0,1], [0.998638,-0,-4e-06,-0.05217]], UpperLeg_R: ['Body', [0.998635,-0.009796,0.000818,0.051298], [0.998635,-0.009796,0.000817,0.051298]], LowerLeg_R: ['UpperLeg_R', [0.103327,-0.001323,-0.00974,0.994599], [0.998638,0,4e-06,-0.05217]], LowerLeg_R_end: ['LowerLeg_R', [0,-0,-0,1], [0.998638,0,4e-06,-0.05217]], Foot_L: ['Bone', [4e-06,-0.702952,-0.711237,4e-06], [4e-06,-0.702952,-0.711237,4e-06]], Foot_L_end: ['Foot_L', [-0,-7e-06,0,1], [-1e-06,-0.702952,-0.711237,-0]], Foot_R: ['Bone', [1.5e-05,-0.702952,-0.711237,1.5e-05], [1.5e-05,-0.702952,-0.711237,1.5e-05]], Foot_R_end: ['Foot_R', [-0,-7e-06,0,1], [1e-05,-0.702952,-0.711237,1e-05]], PoleTarget_L: ['Bone', [0,0,0,1], [0,0,0,1]], PoleTarget_L_end: ['PoleTarget_L', [0,0,0,1], [0,0,0,1]], PoleTarget_R: ['Bone', [0,-1e-06,0,1], [0,-0,0,1]], PoleTarget_R_end: ['PoleTarget_R', [0,-0,0,1], [0,-0,0,1]]};
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- Proportionen ----------
  // Gelenk-Positionen (linke Seite, rechte wird gespiegelt). p = Grund-Proportionen, je Typ angepasst.
  function joints(o) {
    const leg = o.leg || 1, h = o.hip || 1.3 * leg, tw = o.torsoW || 1, sh = o.shoulderW || 1, hn = o.hunch || 0;
    const ch = h + 0.5 * (o.torsoL || 1);                            // Brust-Ansatz
    const J = {
      Bone: [0, 0, 0], Body: [0, h, 0], Hips: [0, h - 0.02, 0], Abdomen: [0, h + 0.2, 0], Torso: [0, ch - 0.05, hn * 0.3],
      Neck: [0, ch + 0.42, hn * 0.9], Head: [0, ch + 0.54, hn * 1.0], Head_end: [0, ch + 0.95, hn * 1.0],
      Shoulder_L: [0.14 * tw, ch + 0.34, hn * 0.6], UpperArm_L: [0.44 * sh, ch + 0.36, hn * 0.6], LowerArm_L: [0.44 * sh + 0.46, ch + 0.36, hn * 0.6],
      Fist_L: [0.44 * sh + 0.86, ch + 0.36, hn * 0.6], Fist_L_end: [0.44 * sh + 1.08, ch + 0.36, hn * 0.6],
      UpperLeg_L: [0.19 * (o.hipW || 1), h - 0.06, 0], LowerLeg_L: [0.2 * (o.hipW || 1), 0.12 + (h - 0.18) * 0.5, 0.02], LowerLeg_L_end: [0.21 * (o.hipW || 1), 0.12, 0],
      Foot_L: [0.21 * (o.hipW || 1), 0.12, 0], Foot_L_end: [0.21 * (o.hipW || 1), 0.08, 0.32],
    };
    for (const k of Object.keys(J)) if (k.endsWith('_L') || k.includes('_L_')) { const p = J[k]; J[k.replace('_L', '_R')] = [-p[0], p[1], p[2]]; }
    return J;
  }

  // ---------- Skelett ----------
  const qv = a => new THREE.Quaternion(a[0], a[1], a[2], a[3]);
  function skeleton(J) {
    const bones = {}, list = [];
    const par = n => n.startsWith('Foot_') && !n.endsWith('_end') ? 'LowerLeg_' + n[5] : SK[n][0];   // Füße hängen am Unterschenkel (wie in anims.json)
    const wr = n => n.startsWith('Foot_') && !n.endsWith('_end') ? qv(SK[n][2]) : qv(SK[n][2]);
    for (const n of Object.keys(SK)) {
      if (n.startsWith('PoleTarget') || !J[n]) continue;
      const b = new THREE.Bone(); b.name = n;
      const p = par(n), P = p && bones[p];
      if (P) {
        const pw = wr(p), d = V3(...J[n]).sub(V3(...J[p])).applyQuaternion(pw.clone().invert());
        b.position.copy(d);
        b.quaternion.copy(pw.clone().invert().multiply(wr(n)));
        P.add(b);
      } else { b.position.set(...J[n]); b.quaternion.copy(wr(n)); }
      bones[n] = b; list.push(b);
    }
    return { bones, list };
  }

  // ---------- Geometrie-Bausteine (Ruhe-Pose, Welt-Koordinaten) ----------
  function Geo(boneIdx) {
    const G = { P: [], C: [], T: [], J: [], W: [], I: [], M: [], K: [], bi: boneIdx, metal: false, kind: 0 };
    const col = c => (c instanceof THREE.Color ? c : new THREE.Color(c));
    // Ecke: Position, Farbe, Teamfarbe (0/1), Knochen (ein Name oder [[Name, Gewicht], …]).
    G.v = (p, c, tint, bone) => {
      G.P.push(p.x, p.y, p.z); G.C.push(c.r, c.g, c.b, 0); G.T.push(tint ? 1 : 0); G.M.push(G.metal ? 1 : 0); G.K.push(G.kind);
      const bw = Array.isArray(bone) ? bone : [[bone, 1]];
      for (let k = 0; k < 4; k++) { const e = bw[k]; G.J.push(e ? G.bi[e[0]] : 0); G.W.push(e ? e[1] : 0); }
      return G.P.length / 3 - 1;
    };
    G.tri = (a, b, c) => G.I.push(a, b, c);
    // Loft: Ringe mit eigenem Mittelpunkt und elliptischem Querschnitt, Rahmen aus der Richtung erster->letzter Ring.
    // bone: Name, [[Name, Gewicht], …] oder Funktion (t, p) -> eines davon. Ring: [[x,y,z], rx, rz].
    G.loft = (R, sides, bone, c, o = {}) => {
      c = col(c);
      const a = V3(...R[0][0]), b = V3(...R[R.length - 1][0]);
      const d = o.dir ? V3(...o.dir).normalize() : b.clone().sub(a).normalize(), ref = Math.abs(d.y) > 0.9 ? V3(0, 0, 1) : V3(0, 1, 0);
      const u = V3().crossVectors(d, ref).normalize(), w = V3().crossVectors(u, d).normalize();
      const n = R.length, rings = [];
      const bw = (t, p) => typeof bone === 'function' ? bone(t, p) : bone;
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0 : i / (n - 1), ctr = V3(...R[i][0]), rx = R[i][1], rz = R[i][2], ring = [];
        for (let s = 0; s < sides; s++) {
          const ang = (s / sides) * Math.PI * 2 + (o.rot || 0);
          const p = ctr.clone().addScaledVector(u, Math.cos(ang) * rx).addScaledVector(w, Math.sin(ang) * rz);
          ring.push(G.v(p, o.cf ? col(o.cf(t, ang, p)) : c, o.tint, bw(t, p)));
        }
        rings.push(ring);
      }
      for (let i = 0; i < n - 1; i++) for (let s = 0; s < sides; s++) {
        const a0 = rings[i][s], a1 = rings[i][(s + 1) % sides], b0 = rings[i + 1][s], b1 = rings[i + 1][(s + 1) % sides];
        G.tri(a0, b0, a1); G.tri(a1, b0, b1);
      }
      const cap = (ring, ctr, end) => {
        const m = G.v(ctr, c, o.tint, bw(end ? 1 : 0, ctr));
        for (let s = 0; s < sides; s++) end ? G.tri(m, ring[(s + 1) % sides], ring[s]) : G.tri(m, ring[s], ring[(s + 1) % sides]);
      };
      if (o.capA !== false) cap(rings[0], a, false);
      if (o.capB !== false) cap(rings[n - 1], b, true);
    };
    // Röhre von a nach b, Ringe gleichmäßig verteilt; rs = [[rx, rz], …].
    G.tube = (a, b, rs, sides, bone, c, o = {}) => {
      const A = V3(...a), B = V3(...b), n = rs.length;
      G.loft(rs.map((r, i) => [A.clone().lerp(B, n === 1 ? 0 : i / (n - 1)).toArray(), r[0], r[1]]), sides, bone, c, o);
    };
    // Ellipsoid (optional nur obere Hälfte), gedreht um y (rotY).
    G.ball = (ctr, r, bone, c, o = {}) => {
      c = col(c); ctr = V3(...ctr);
      const su = o.su || 8, sv = o.sv || 5, top = o.half ? 0.5 : 1, idx = [];
      for (let j = 0; j <= sv; j++) {
        const ph = (j / sv) * Math.PI * top, row = [];
        for (let i = 0; i < su; i++) {
          const th = (i / su) * Math.PI * 2;
          let x = Math.sin(ph) * Math.cos(th) * r[0], y = Math.cos(ph) * r[1], z = Math.sin(ph) * Math.sin(th) * r[2];
          if (o.rotY) { const cs = Math.cos(o.rotY), sn = Math.sin(o.rotY); [x, z] = [x * cs - z * sn, x * sn + z * cs]; }
          if (o.rotZ) { const cs = Math.cos(o.rotZ), sn = Math.sin(o.rotZ); [x, y] = [x * cs - y * sn, x * sn + y * cs]; }
          row.push(G.v(V3(x, y, z).add(ctr), o.cf ? col(o.cf(x, y, z)) : c, o.tint, bone));
        }
        idx.push(row);
      }
      for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
        const a0 = idx[j][i], a1 = idx[j][(i + 1) % su], b0 = idx[j + 1][i], b1 = idx[j + 1][(i + 1) % su];
        G.tri(a0, a1, b0); G.tri(a1, b1, b0);
      }
      if (o.half) { const m = G.v(ctr, c, o.tint, bone); const r0 = idx[sv]; for (let i = 0; i < su; i++) G.tri(m, r0[i], r0[(i + 1) % su]); }
    };
    // Kegel (Hauer, Hörner, Ohren, Stacheln): Grundfläche bei a, Spitze bei b.
    G.cone = (a, b, r, bone, c, sides = 5) => G.tube(a, b, [[r, r], [0.001, 0.001]], sides, bone, c, { capB: false });
    // Kiste mit Verjüngung (oben/unten), Mitte, Größe.
    G.box = (ctr, size, bone, c, o = {}) => G.tube([ctr[0], ctr[1] - size[1] / 2, ctr[2]], [ctr[0], ctr[1] + size[1] / 2, ctr[2]],
      [[size[0] / 2 * Math.SQRT2 * (o.bot || 1), size[2] / 2 * Math.SQRT2 * (o.bot || 1)], [size[0] / 2 * Math.SQRT2 * (o.topS || 1), size[2] / 2 * Math.SQRT2 * (o.topS || 1)]], 4, bone, c, { rot: Math.PI / 4, tint: o.tint });
    return G;
  }

  // Gemalt wirkende Schattierung: oben heller, unten dunkler, Metall mit Glanz (wie handgemalte WC3-Texturen).
  function paint(g, metalMask) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array;
    let lo = Infinity, hi = -Infinity; for (let i = 1; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); }
    for (let i = 0, v = 0; v < P.length / 3; v++, i += 4) {
      const ny = N[v * 3 + 1], hgt = (P[v * 3 + 1] - lo) / (hi - lo + 1e-6);
      const n = Math.sin(P[v * 3] * 37.1 + P[v * 3 + 1] * 13.7 + P[v * 3 + 2] * 21.3) * 0.5 + 0.5;   // leichte Pinsel-Unruhe
      let k = 0.72 + 0.32 * (ny * 0.5 + 0.5) + 0.12 * (hgt - 0.5) + 0.07 * (n - 0.5);
      if (metalMask[v]) k += ny > 0.55 ? 0.35 : ny < -0.3 ? -0.15 : 0;
      C[i] *= k; C[i + 1] *= k; C[i + 2] *= k;
    }
  }

  // CT1/CT2: Material-Art je Ecke für die Code-Texturen (alle Typen): 0 ohne, 1 Platte, 2 Schuppen/Kette, 3 Leder, 4 Stoff, 5 Haut, 6 Robe,
  // 7 Fell, 8 Knochen/Horn, 9 Holz, 10 Ork-Haut (Muskeln), 11 Haar/Bart. Ebene in tex3.js FIG_FN = Art − 1.
  // Bestimmt über die Grundfarbe der Ecke (vor der Schattierung), damit kein Bauteil einzeln umgebaut werden muss; G.kind (G.K) geht vor.
  function matKinds(G, T, skin, metal, trim, race) {
    const n = G.T.length, out = new Float32Array(n);
    if (typeof CODETEX === 'undefined' || !CODETEX) return out;
    const SK = race === 'orc' || race === 'goblin' || race === 'troll' || race === 'ghoul' ? 10 : 5, robe = T.robeC || COL.robe;
    const ref = [[metal, 1], [COL.metal, 1], [COL.gold, 1], [trim, 1], [COL.dark, T.skirt === 'mail' ? 2 : 1], [robe, 6], [COL.leather, 3], [COL.leatherD, 3], [COL.boot, 3],
      [COL.wood, 9], [COL.fur, 7], [COL.bone, 8], [COL.cloth, 4], [COL.cloth2, 4], [0x5a4a38, 4], [0x4a3a30, 4], [0xe8d070, 11], [0x6a3a1a, 11], [0x8a4a1c, 11], [0x8a8478, 11], [0xc04030, 11],
      [skin, SK], [lerpC(skin, 0x000000, 0.08), SK], [lerpC(skin, 0x000000, 0.1), SK]].map(([c, k]) => [new THREE.Color(c), k]);
    for (let v = 0; v < n; v++) {
      if (G.K[v]) { out[v] = G.K[v]; continue; }
      const r = G.C[v * 4], g = G.C[v * 4 + 1], b = G.C[v * 4 + 2];
      let best = 0, bd = 0.004;
      for (const [c, k] of ref) { const d = (c.r - r) ** 2 + (c.g - g) ** 2 + (c.b - b) ** 2; if (d < bd) { bd = d; best = k; } }
      out[v] = best || (G.T[v] ? 4 : 0);
    }
    return out;
  }

  // ---------- Farben ----------
  const COL = {
    metal: 0x9ba4ae, dark: 0x3a3c44, gold: 0xd9a43c, leather: 0x6a4428, leatherD: 0x4a2e1c, boot: 0x3e2a1c, cloth: 0xb03a36,
    cloth2: 0x3c5a2c, robe: 0x40389a, wood: 0x6a4a2a, eye: 0x1a1210, white: 0xe8e0d0, fur: 0x8a7458, bone: 0xe6dcc0,
  };
  const SKIN = { human: 0xe2a882, dwarf: 0xd99a78, elf: 0xf2bf98, orc: 0x6e9a3c, goblin: 0x86a845, ghoul: 0x8e9c84, troll: 0x5f8f96 };

  // ---------- Typen ----------
  // p: Proportionen; torso/arms/legs: Material-Art; Rest: Ausrüstung.
  const TYPES = {
    knight:  { p: { shoulderW: 1.1, torsoW: 1.08 }, torso: 'plate', arms: 'plate', legs: 'plate', pauld: 'plate', skirt: 'mail', tabard: true, head: 'helm', belt: true },
    captain: { p: { shoulderW: 1.15, torsoW: 1.12 }, torso: 'plate', arms: 'plate', legs: 'plate', pauld: 'plate', skirt: 'mail', tabard: true, head: 'helm', plume: true, gold: true, belt: true },
    mage:    { p: { shoulderW: 0.92, torsoW: 0.95 }, torso: 'robe', arms: 'robe', legs: 'cloth', pauld: 'mantle', skirt: 'robe', head: 'hood', belt: true },
    witch:   { p: { shoulderW: 0.9, torsoW: 0.92 }, torso: 'robe', arms: 'robe', legs: 'cloth', pauld: 'mantle', skirt: 'robe', head: 'witch', belt: true, robeC: 0x4a2a5a },
    ranger:  { p: { shoulderW: 0.98 }, torso: 'leather', arms: 'leather', legs: 'cloth', pauld: 'leather', skirt: 'tunic', head: 'hood', quiver: true, belt: true },
    dwarf:   { p: { leg: 0.66, torsoW: 1.3, shoulderW: 1.12, torsoL: 0.92, hipW: 1.15 }, torso: 'plate', arms: 'plate', legs: 'plate', pauld: 'plate', skirt: 'mail', tabard: true, head: 'horned', beard: true, belt: true },
    orc:     { p: { hunch: 0.2, shoulderW: 1.25, torsoW: 1.28, hipW: 1.1 }, torso: 'skin', arms: 'skin', legs: 'cloth', pauld: 'spike', skirt: 'loin', head: null, jaw: true, tusks: true, belt: true, bracer: true },
    orcchief:{ p: { hunch: 0.2, shoulderW: 1.35, torsoW: 1.32, hipW: 1.1 }, torso: 'skin', arms: 'skin', legs: 'plate', pauld: 'spike', skirt: 'loin', head: 'grukk', jaw: true, tusks: true, belt: true, bracer: true, big: true },
    goblin:  { p: { leg: 0.82, hunch: 0.14, shoulderW: 0.9, torsoW: 0.88 }, torso: 'leather', arms: 'skin', legs: 'cloth', pauld: null, skirt: 'loin', head: 'cap', ears: 'gob', nose: true, belt: true },
    worker:  { p: {}, torso: 'cloth', arms: 'sleeve', legs: 'cloth', pauld: null, skirt: 'tunic', head: 'cap', belt: true },
    merchant:{ p: { torsoW: 1.08 }, torso: 'robe', arms: 'robe', legs: 'cloth', pauld: 'mantle', skirt: 'robe', head: 'hat', beard: true, belt: true, robeC: 0x6a4a2a },
    ghoul:   { p: { hunch: 0.38, shoulderW: 0.95, torsoW: 0.9 }, torso: 'skin', arms: 'skin', legs: 'skin', pauld: null, skirt: 'loin', head: null, jaw: true, claws: true },
    troll:   { p: { hunch: 0.3, leg: 1.1, shoulderW: 1.1, torsoW: 1.05 }, torso: 'skin', arms: 'skin', legs: 'skin', pauld: 'leather', skirt: 'loin', head: 'mohawk', jaw: true, tusks: true, ears: 'gob', bracer: true },
  };

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerpC = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

  // spec: { type, race, head?, beard?, ears? } -> { root, bodyY, capeY }
  function build(spec) {
    const T = Object.assign({}, TYPES[spec.type] || TYPES.knight);
    for (const k of ['head', 'beard', 'ears']) if (spec[k] !== undefined) T[k] = spec[k];
    const race = spec.race || 'human', skin = new THREE.Color(SKIN[race] || SKIN.human);
    const J = joints(T.p), { bones, list } = skeleton(J);
    const bi = {}; list.forEach((b, i) => { bi[b.name] = i; });
    const G = Geo(bi);
    const j = n => J[n], h = J.Body[1], ch = h + 0.5 * (T.p.torsoL || 1), hn = T.p.hunch || 0;
    const metal = T.gold ? COL.gold : COL.metal, trim = T.gold ? 0xf0d070 : COL.gold;
    const S = [['L', 1], ['R', -1]];
    const M = (on, f) => { G.metal = on; f(); G.metal = false; };

    // Gewichte
    const torsoBW = (t, p) => {
      const y = p.y;
      if (y < h + 0.05) return 'Hips';
      if (y < h + 0.3) { const a = (y - h - 0.05) / 0.25; return [['Hips', 1 - a], ['Abdomen', a]]; }
      if (y < ch + 0.05) { const a = (y - h - 0.3) / (ch - h - 0.25); return [['Abdomen', 1 - a], ['Torso', a]]; }
      return 'Torso';
    };
    const skirtBW = k => (t, p) => {
      const sd = p.x >= 0 ? 'L' : 'R', a = clamp(Math.abs(p.x) / 0.22, 0, 1) * clamp((h - p.y) / 0.55, 0, 1) * k;
      return a < 0.01 ? 'Hips' : [['Hips', 1 - a], ['UpperLeg_' + sd, a]];
    };

    // --- Rumpf ---
    const tw = T.p.torsoW || 1, tz = hn * 0.3;
    const torsoC = { plate: metal, leather: COL.leather, skin, cloth: COL.cloth, robe: T.robeC || COL.robe }[T.torso];
    const torsoTint = T.torso === 'cloth' || T.torso === 'robe' || T.torso === 'leather';
    const zc = y => tz * clamp((y - h) / (ch - h), 0, 1.4);             // Buckel: Oberkörper nach vorn
    const ringsT = [
      [h - 0.08, 0.26, 0.2], [h + 0.12, 0.24, 0.19], [h + 0.34, 0.3, 0.22], [ch + 0.04, 0.39, 0.27],
      [ch + 0.26, 0.42, 0.27], [ch + 0.4, 0.34, 0.21], [ch + 0.48, 0.15, 0.13],
    ].map(([y, rx, rz]) => [[0, y, zc(y) + (y > ch - 0.1 && y < ch + 0.35 ? 0.03 : 0)], rx * tw, rz * (0.9 + 0.1 * tw)]);
    M(T.torso === 'plate', () => G.loft(ringsT, 12, torsoBW, torsoC, { tint: torsoTint && T.torso !== 'leather' ? 1 : (T.torso === 'leather' ? 1 : 0) }));
    if (T.torso === 'plate') {                                          // Brustplatten-Kante (Gold) und Bauchgurt
      G.loft([[[0, ch + 0.02, zc(ch) + 0.03], 0.4 * tw, 0.28], [[0, ch + 0.06, zc(ch) + 0.03], 0.41 * tw, 0.29]], 12, 'Torso', trim, { capA: false, capB: false });
    }
    if (T.torso === 'skin') {                                           // Brustmuskeln andeuten + Lederriemen quer
      for (const [, s] of S) G.ball([0.15 * s * tw, ch + 0.16, zc(ch) + 0.2], [0.17 * tw, 0.13, 0.08], 'Torso', skin, { su: 7, sv: 4 });
      G.loft([[[0.3 * tw, ch + 0.38, zc(ch)], 0.05, 0.3], [[-0.3 * tw, h + 0.2, zc(h)], 0.05, 0.26]], 6, torsoBW, COL.leatherD, { dir: [-0.5, -0.8, 0] });
    }
    // Hals
    G.tube([0, ch + 0.38, hn * 0.8], [0, ch + 0.62, hn * 0.95], [[0.1, 0.1], [0.09, 0.09]], 7, [['Neck', 0.6], ['Torso', 0.4]], skin, { capA: false, capB: false });

    // Gürtel + Schnalle
    if (T.belt) {
      G.loft([[[0, h + 0.02, 0], 0.28 * tw, 0.215], [[0, h + 0.13, 0], 0.27 * tw, 0.21]], 12, 'Hips', COL.leatherD, { capA: false, capB: false });
      M(true, () => G.box([0, h + 0.075, 0.21], [0.12, 0.1, 0.04], 'Hips', trim));
    }

    // Rock / Robe / Lendenschurz
    const skirtC = T.skirt === 'mail' ? COL.dark : T.skirt === 'robe' ? (T.robeC || COL.robe) : T.skirt === 'tunic' ? (T.torso === 'leather' ? COL.cloth2 : COL.cloth) : COL.leather;
    if (T.skirt === 'mail' || T.skirt === 'tunic') {
      const bot = T.skirt === 'mail' ? h - 0.38 : h - 0.32;
      M(T.skirt === 'mail', () => G.loft([[[0, h + 0.04, 0], 0.27 * tw, 0.21], [[0, h - 0.15, 0], 0.32 * tw, 0.25], [[0, bot, 0], 0.36 * tw, 0.28]], 12, skirtBW(0.75), skirtC, { capA: false, capB: false, tint: T.skirt === 'tunic' ? 1 : 0 }));
    }
    if (T.skirt === 'robe') {
      const R = [[h + 0.06, 0.27, 0.21], [h - 0.25, 0.36, 0.3], [h * 0.45, 0.47, 0.4], [0.05, 0.56, 0.48]].map(([y, rx, rz]) => [[0, y, 0], rx * tw, rz * tw]);
      G.loft(R, 14, skirtBW(0.55), skirtC, { capA: false, tint: 1 });
      G.loft([[[0, 0.03, 0], 0.575 * tw, 0.495 * tw], [[0, 0.12, 0], 0.55 * tw, 0.47 * tw]], 14, skirtBW(0.55), trim, { capA: false, capB: false });
      G.box([0, h - 0.35, 0.33 * tw], [0.16, 0.7, 0.04], skirtBW(0.3), trim);   // Goldstreifen vorn
    }
    if (T.skirt === 'loin') {
      G.kind = SKIN[race] && race !== 'human' && race !== 'elf' && race !== 'dwarf' ? 7 : 0;     // CT2: Fell-Schurz bei Orks, Trollen, Goblins, Ghulen
      for (const z of [1, -1]) G.loft([[[0, h + 0.02, 0.2 * z], 0.15, 0.03], [[0, h - 0.45, 0.24 * z], 0.17, 0.03]], 4, (t, p) => [['Hips', 1 - t * 0.4], ['UpperLeg_L', t * 0.2], ['UpperLeg_R', t * 0.2]], skirtC, { tint: 1, rot: Math.PI / 4 });
      G.loft([[[0, h + 0.05, 0], 0.27 * tw, 0.21], [[0, h - 0.12, 0], 0.29 * tw, 0.23]], 10, 'Hips', COL.leather, { capA: false, capB: false });
      G.kind = 0;
    }
    if (T.tabard) {                                                     // Wappenrock vorn und hinten (Teamfarbe)
      for (const z of [1, -1]) G.loft([[[0, ch + 0.0, (0.25 * z + zc(ch)) * tw], 0.17 * tw, 0.02], [[0, h - 0.5, 0.29 * z * tw], 0.19 * tw, 0.02]], 4,
        (t, p) => p.y > h + 0.05 ? torsoBW(t, p) : [['Hips', 1 - t * 0.5], ['UpperLeg_L', t * 0.25], ['UpperLeg_R', t * 0.25]], COL.cloth, { tint: 1, rot: Math.PI / 4 });
    }

    // --- Kopf ---
    const hc = [0, j('Head')[1] + 0.19, hn + 0.02], hr = race === 'dwarf' ? [0.2, 0.21, 0.21] : [0.185, 0.22, 0.2];
    const hb = 'Head', bigJaw = T.jaw;
    G.ball(hc, hr, hb, skin, { su: 12, sv: 8 });
    // Gesicht: Augen, Brauen, Nase
    for (const [, s] of S) {
      G.ball([0.07 * s, hc[1] + 0.02, hc[2] + hr[2] * 0.9], [0.032, 0.026, 0.02], hb, T.torso === 'skin' && race !== 'human' ? 0xd04020 : COL.eye, { su: 5, sv: 3 });
      G.box([0.075 * s, hc[1] + 0.065, hc[2] + hr[2] * 0.92], [0.09, 0.025, 0.04], hb, bigJaw ? 0x2a2418 : lerpC(skin, 0x3a2414, 0.6));
    }
    if (T.nose) G.cone([0, hc[1] - 0.01, hc[2] + hr[2] * 0.9], [0, hc[1] - 0.05, hc[2] + hr[2] + 0.16], 0.045, hb, skin, 5);
    else G.cone([0, hc[1] + 0.01, hc[2] + hr[2] * 0.92], [0, hc[1] - 0.04, hc[2] + hr[2] + 0.05], 0.035, hb, lerpC(skin, 0x000000, 0.1), 4);
    if (bigJaw) {                                                       // Ork-/Troll-Kiefer und Hauer
      G.ball([0, hc[1] - 0.12, hc[2] + 0.05], [hr[0] * 1.05, 0.11, hr[2] * 1.0], hb, lerpC(skin, 0x000000, 0.08), { su: 9, sv: 5 });
      if (T.tusks) for (const [, s] of S) G.cone([0.08 * s, hc[1] - 0.12, hc[2] + hr[2] * 0.85], [0.11 * s, hc[1] + 0.02, hc[2] + hr[2] + 0.06], 0.03, hb, COL.bone, 5);
    }
    if (T.ears === 'elf' || (race === 'elf' && T.ears !== null)) for (const [, s] of S) G.cone([hr[0] * 0.9 * s, hc[1] + 0.01, hc[2] - 0.02], [(hr[0] + 0.22) * s, hc[1] + 0.12, hc[2] - 0.08], 0.05, hb, skin, 4);
    if (T.ears === 'gob') for (const [, s] of S) G.cone([hr[0] * 0.9 * s, hc[1] + 0.02, hc[2]], [(hr[0] + 0.3) * s, hc[1] + 0.06, hc[2] - 0.05], 0.08, hb, skin, 4);
    if (T.beard) {
      const bc = race === 'dwarf' ? 0x8a4a1c : 0x8a8478;
      G.ball([0, hc[1] - 0.12, hc[2] + 0.06], [hr[0] * 1.0, 0.13, hr[2] * 0.9], hb, bc, { su: 9, sv: 5 });
      G.cone([0, hc[1] - 0.14, hc[2] + 0.13], [0, hc[1] - (race === 'dwarf' ? 0.62 : 0.42), hc[2] + 0.2], race === 'dwarf' ? 0.17 : 0.12, hb, bc, 7);
    }
    const hd = T.head;
    const domeR = [hr[0] * 1.17, hr[1] * 0.98, hr[2] * 1.16];
    if (hd === 'helm' || hd === 'horned' || hd === 'grukk') {
      M(true, () => {
        G.ball([hc[0], hc[1] + 0.02, hc[2] - 0.01], domeR, hb, hd === 'grukk' ? COL.dark : metal, { half: true, su: 12, sv: 4 });
        G.loft([[[hc[0], hc[1] - 0.02, hc[2] - 0.01], domeR[0] * 1.06, domeR[2] * 1.06], [[hc[0], hc[1] + 0.05, hc[2] - 0.01], domeR[0] * 1.04, domeR[2] * 1.04]], 12, hb, trim, { capA: false, capB: false });
        if (hd === 'helm') {
          G.box([0, hc[1] - 0.02, hc[2] + domeR[2] * 1.02], [0.05, 0.16, 0.04], hb, metal);           // Nasenschutz
          for (const [, s] of S) G.box([domeR[0] * 0.92 * s, hc[1] - 0.1, hc[2] + 0.02], [0.04, 0.17, 0.16], hb, metal);   // Wangenschutz
          G.box([0, hc[1] + domeR[1] * 0.8, hc[2] - 0.02], [0.05, 0.12, domeR[2] * 1.8], hb, T.plume ? COL.cloth : trim, { tint: T.plume ? 1 : 0 });
          if (T.plume) G.cone([0, hc[1] + domeR[1] * 0.85, hc[2] - 0.05], [0, hc[1] + domeR[1] + 0.25, hc[2] - 0.35], 0.07, hb, COL.cloth, 6);
        }
        if (hd === 'horned' || hd === 'grukk') for (const [, s] of S) {
          const b = [domeR[0] * 0.85 * s, hc[1] + 0.08, hc[2]], m = [(domeR[0] + 0.2) * s, hc[1] + 0.16, hc[2] + 0.02], e = [(domeR[0] + 0.28) * s, hc[1] + 0.42, hc[2] + 0.06];
          G.tube(b, m, [[0.065, 0.065], [0.05, 0.05]], 6, hb, COL.bone, { capA: false, capB: false });
          G.cone(m, e, 0.05, hb, COL.bone, 6);
        }
      });
    }
    if (hd === 'hood') {
      const hcC = T.torso === 'leather' ? COL.cloth2 : (T.robeC || COL.robe);
      G.ball([hc[0], hc[1] + 0.03, hc[2] - 0.02], [hr[0] * 1.25, hr[1] * 1.08, hr[2] * 1.25], hb, hcC, { half: true, su: 12, sv: 4, tint: 1 });
      G.loft([[[0, hc[1] + 0.03, hc[2] - 0.05], hr[0] * 1.25, hr[2] * 1.1], [[0, hc[1] - 0.2, hc[2] - 0.12], hr[0] * 1.2, hr[2] * 0.9], [[0, ch + 0.4, zc(ch) - 0.1], 0.3 * tw, 0.18]], 10,
        (t) => t < 0.5 ? hb : [['Head', 1 - t], ['Torso', t]], hcC, { capA: false, capB: false, tint: 1, cf: (t, ang) => Math.sin(ang) > 0.55 && t < 0.6 ? lerpC(hcC, 0x000000, 0.7) : hcC });
    }
    if (hd === 'hair') {
      const hcC = race === 'elf' ? 0xe8d070 : 0x6a3a1a;
      G.ball([hc[0], hc[1] + 0.03, hc[2] - 0.03], [hr[0] * 1.1, hr[1] * 1.02, hr[2] * 1.12], hb, hcC, { half: true, su: 12, sv: 4 });
      G.loft([[[0, hc[1] + 0.04, hc[2] - 0.08], hr[0] * 1.05, 0.12], [[0, ch + 0.3, zc(ch) - 0.2], hr[0] * 1.2, 0.07]], 8, (t) => t < 0.5 ? hb : [['Head', 0.4], ['Torso', 0.6]], hcC, { capB: true });
    }
    if (hd === 'witch' || hd === 'hat') {
      const c = hd === 'witch' ? (T.robeC || COL.robe) : COL.leather;
      G.loft([[[0, hc[1] + 0.07, hc[2] - 0.01], 0.42, 0.42], [[0, hc[1] + 0.11, hc[2] - 0.01], 0.4, 0.4]], 14, hb, c, {});
      if (hd === 'witch') G.loft([[[0, hc[1] + 0.1, hc[2]], 0.2, 0.2], [[0, hc[1] + 0.38, hc[2] - 0.06], 0.13, 0.13], [[0, hc[1] + 0.68, hc[2] - 0.22], 0.01, 0.01]], 9, hb, c, { tint: 1, capB: false, dir: [0, 1, 0] });
      else G.ball([0, hc[1] + 0.1, hc[2]], [0.2, 0.17, 0.2], hb, c, { half: true, su: 10, sv: 3, tint: 1 });
    }
    if (hd === 'cap') G.ball([hc[0], hc[1] + 0.04, hc[2] - 0.02], [hr[0] * 1.14, hr[1] * 0.9, hr[2] * 1.14], hb, COL.leather, { half: true, su: 10, sv: 3, tint: T.type === 'worker' ? 0 : 0 });
    if (hd === 'mohawk') G.box([0, hc[1] + hr[1] * 0.95, hc[2] - 0.04], [0.06, 0.18, 0.36], hb, 0xc04030);

    // --- Arme ---
    const armC = { plate: metal, leather: COL.leather, skin, robe: T.robeC || COL.robe, sleeve: COL.cloth }[T.arms];
    for (const [sd, s] of S) {
      const ua = j('UpperArm_' + sd), la = j('LowerArm_' + sd), fi = j('Fist_' + sd), fe = j('Fist_' + sd + '_end');
      const thick = T.big ? 1.15 : (T.torso === 'skin' && hn > 0.1 && T.type !== 'ghoul') ? 1.2 : T.type === 'ghoul' ? 0.75 : 1;
      M(T.arms === 'plate', () => G.tube(ua, la, [[0.11 * thick, 0.11 * thick], [0.1 * thick, 0.1 * thick], [0.095 * thick, 0.09 * thick]], 8, 'UpperArm_' + sd, armC, { capA: false, tint: T.arms === 'robe' || T.arms === 'sleeve' ? 1 : 0 }));
      if (T.arms === 'skin' && thick > 1) G.ball([ua[0] + 0.2 * s, ua[1] + 0.03, ua[2]], [0.15, 0.12 * thick, 0.12 * thick], 'UpperArm_' + sd, skin, { su: 7, sv: 4 });   // Bizeps
      const lc = T.arms === 'sleeve' ? skin : armC, len = fi[0] - la[0];
      if (T.arms === 'robe') G.tube(la, [fi[0] - 0.04 * s, fi[1], fi[2]], [[0.1, 0.1], [0.14, 0.13], [0.2, 0.18]], 9, 'LowerArm_' + sd, armC, { capB: false, tint: 1 });
      else M(T.arms === 'plate', () => G.tube(la, fi, [[0.09 * thick, 0.09 * thick], [0.1 * thick, 0.1 * thick], [0.085 * thick, 0.085 * thick]], 8, 'LowerArm_' + sd, lc, {}));
      if (T.arms === 'plate' || T.bracer || T.arms === 'leather') {     // Stulpe (breit, wie WC3)
        const bc = T.arms === 'plate' ? metal : COL.leather;
        M(T.arms === 'plate', () => G.tube([la[0] + len * 0.45, la[1], la[2]], [fi[0] - 0.02 * s, fi[1], fi[2]], [[0.11 * thick, 0.11 * thick], [0.16 * thick, 0.15 * thick]], 9, 'LowerArm_' + sd, bc, {}));
        G.tube([fi[0] - 0.05 * s, fi[1], fi[2]], [fi[0] - 0.01 * s, fi[1], fi[2]], [[0.165 * thick, 0.155 * thick], [0.165 * thick, 0.155 * thick]], 9, 'LowerArm_' + sd, trim, { capA: false, capB: false });
      }
      const fc = T.arms === 'plate' ? metal : T.claws || T.arms === 'skin' || T.arms === 'sleeve' || T.arms === 'robe' ? skin : COL.leatherD;
      M(T.arms === 'plate', () => G.ball([(fi[0] + fe[0]) / 2, fi[1] - 0.01, fi[2] + 0.01], [0.13 * thick, 0.12 * thick, 0.125 * thick], 'Fist_' + sd, fc, { su: 9, sv: 6 }));
      if (T.claws) for (const dz of [-0.06, 0, 0.06]) G.cone([fe[0], fi[1] - 0.02, fi[2] + dz], [fe[0] + 0.16 * s, fi[1] - 0.06, fi[2] + dz], 0.025, 'Fist_' + sd, COL.bone, 4);
    }
    // Schultern
    if (T.pauld) for (const [sd, s] of S) {
      const ua = j('UpperArm_' + sd), bw = [['Shoulder_' + sd, 0.45], ['UpperArm_' + sd, 0.55]];
      if (T.pauld === 'plate' || T.pauld === 'spike') {
        const big = T.pauld === 'spike' ? 1.15 : 1;
        const c = [ua[0] + 0.05 * s, ua[1] + 0.04, ua[2]], r = [0.27 * big, 0.21 * big, 0.27 * big];
        M(true, () => {
          G.ball(c, r, bw, T.pauld === 'spike' ? COL.dark : metal, { half: true, su: 12, sv: 4, rotZ: -0.38 * s });
          G.loft([[[c[0], c[1] - 0.01, c[2]], r[0] * 1.02, r[2] * 1.02], [[c[0], c[1] + 0.04, c[2]], r[0] * 1.04, r[2] * 1.04]], 12, bw, trim, { capA: false, capB: false, dir: [Math.sin(-0.38 * s) * -1, Math.cos(0.38), 0] });
          if (T.pauld === 'spike') for (const [dx, dz] of [[0.02, 0], [0.12, 0.1], [0.12, -0.1]]) {
            const b = [c[0] + dx * s, c[1] + r[1] * 0.75, c[2] + dz];
            G.cone(b, [b[0] + 0.12 * s, b[1] + 0.3, b[2] + dz * 0.5], 0.06, bw, COL.bone, 5);
          }
        });
      } else if (T.pauld === 'leather') {
        G.ball([ua[0] + 0.03 * s, ua[1] + 0.03, ua[2]], [0.2, 0.15, 0.2], bw, COL.leather, { half: true, su: 10, sv: 3, rotZ: -0.4 * s });
      } else if (T.pauld === 'mantle') {
        G.ball([ua[0] - 0.08 * s, ua[1] + 0.02, ua[2]], [0.22, 0.14, 0.22], bw, T.robeC || COL.robe, { half: true, su: 10, sv: 3, rotZ: -0.3 * s, tint: 1 });
      }
    }
    if (T.pauld === 'mantle' && T.torso === 'robe') G.loft([[[0, ch + 0.45, zc(ch)], 0.2, 0.16], [[0, ch + 0.33, zc(ch)], 0.4 * tw, 0.29]], 12, 'Torso', trim, { capA: false, capB: false });   // Kragen

    // --- Beine ---
    const legC = { plate: metal, cloth: T.type === 'worker' ? 0x5a4a38 : 0x4a3a30, skin }[T.legs];
    for (const [sd, s] of S) {
      const ul = j('UpperLeg_' + sd), ll = j('LowerLeg_' + sd), le = j('LowerLeg_' + sd + '_end');
      const th = T.type === 'ghoul' ? 0.75 : T.big ? 1.15 : 1;
      M(T.legs === 'plate', () => G.tube(ul, ll, [[0.155 * th, 0.16 * th], [0.14 * th, 0.14 * th], [0.115 * th, 0.12 * th]], 9, 'UpperLeg_' + sd, legC, { capA: false }));
      if (T.legs === 'plate') M(true, () => G.ball([ll[0], ll[1] + 0.02, ll[2] + 0.07], [0.12, 0.13, 0.1], 'LowerLeg_' + sd, metal, { half: true, su: 8, sv: 3, rotZ: 0 }));
      // Unterschenkel mit Stiefel (Stulpe), unten breiter Fuß
      const bootC = T.legs === 'plate' ? metal : T.legs === 'skin' ? skin : COL.boot;
      const cuffY = ll[1] - (ll[1] - le[1]) * 0.32;
      G.tube(ll, [ll[0], cuffY, ll[2]], [[0.115 * th, 0.12 * th], [0.12 * th, 0.12 * th]], 9, 'LowerLeg_' + sd, T.legs === 'plate' ? metal : legC, { capA: false, capB: false });
      M(T.legs === 'plate', () => G.loft([[[le[0], cuffY + 0.04, ll[2]], 0.165 * th, 0.165 * th], [[le[0], cuffY - 0.08, ll[2]], 0.13 * th, 0.135 * th], [[le[0], le[1] + 0.06, le[2] + 0.01], 0.12 * th, 0.125 * th]],
        9, 'LowerLeg_' + sd, bootC, { capB: false }));
      if (T.legs !== 'skin') G.loft([[[le[0], cuffY + 0.06, ll[2]], 0.17 * th, 0.17 * th], [[le[0], cuffY + 0.02, ll[2]], 0.17 * th, 0.17 * th]], 9, 'LowerLeg_' + sd, T.legs === 'plate' ? trim : COL.leatherD, { capA: false, capB: false });
      // Fuß: Ferse -> Zehe (groß, wie WC3)
      const fz = T.legs === 'skin' ? 0.3 : 0.36, fw = T.type === 'dwarf' ? 1.15 : th;
      M(T.legs === 'plate', () => G.loft([[[le[0], 0.08, le[2] - 0.1], 0.1 * fw, 0.08], [[le[0], 0.085, le[2] + 0.08], 0.12 * fw, 0.085], [[le[0], 0.06, le[2] + fz], 0.1 * fw, 0.06]], 8, 'Foot_' + sd, bootC, {}));
    }

    // Köcher (Waldläufer)
    if (T.quiver) {
      G.tube([0.1, ch - 0.15, zc(ch) - 0.3], [-0.16, ch + 0.45, zc(ch) - 0.34], [[0.08, 0.08], [0.09, 0.09]], 7, 'Torso', COL.leather, { capB: false });
      for (const dx of [-0.03, 0.02, 0.06]) G.cone([-0.16 + dx, ch + 0.44, zc(ch) - 0.34], [-0.2 + dx, ch + 0.62, zc(ch) - 0.36], 0.04, 'Torso', COL.white, 3);
    }

    // --- Mesh ---
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(G.P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(G.C, 4));
    g.setAttribute('tint', new THREE.Float32BufferAttribute(G.T, 1));
    g.setAttribute('mt', new THREE.Float32BufferAttribute(matKinds(G, T, skin, metal, trim, race), 1));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(G.J, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(G.W, 4));
    g.setIndex(G.I);
    g.computeVertexNormals();
    paint(g, G.M);
    g.computeBoundingSphere();
    const root = new THREE.Group();
    root.add(bones.Bone);
    root.updateMatrixWorld(true);
    const sk = new THREE.Skeleton(list);
    const sm = new THREE.SkinnedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    sm.name = 'FIGMESH'; root.add(sm); sm.bind(sk);
    return { root, bodyY: h, capeY: ch + 0.36, capeZ: zc(ch) - 0.3, tris: G.I.length / 3, shoulderY: ch + 0.36 };
  }

  return { build, TYPES, joints };
})();
