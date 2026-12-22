// Fantasy – NG1: 3D-Ansicht mit three.js (lib/three.min.js, MIT). Gleiche Schnittstelle wie initGL in gl.js:
// setWorld, setChunk, resize, draw(mesh, vr, lo), toWorld, project, setCam, stats.
// Neu: volle Auflösung (kein Pixel-Look), Sonne mit echten Schatten, weiches Licht, Dunst.
'use strict';

// ---------- GT1 Gelände-Höhen: eine Höhe je Kachelmitte, dazwischen weich gemischt. Ohne 3D bleibt alles flach (HG = null). ----------
let HG = null, HG_T = null, HG_TEX = null;
const HG_MAX = 56, HG_STEP = 14;                        // höchste Höhe; Höhe einer Gelände-Stufe (etwa eine halbe Figur)
function hAt(x, z) {
  if (!HG) return 0;
  const fx = Math.max(0, Math.min(MW - 1.001, x / T - 0.5)), fz = Math.max(0, Math.min(MH - 1.001, z / T - 0.5)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * MW + i;
  return (HG[k] * (1 - u) + HG[k + 1] * u) * (1 - v) + (HG[k + MW] * (1 - u) + HG[k + MW + 1] * u) * v;
}
const HG_LOW = 12, WATER_Y = -1.3;                       // WA1: Seegrund bis 12 unter null, Wasserspiegel knapp unter dem Ufer
function hgSync(k0, k1) { for (let k = k0; k < k1; k++) HG_T[k] = Math.max(0, Math.min(255, Math.round((HG[k] + HG_LOW) / (HG_MAX + HG_LOW) * 255))); if (HG_TEX) HG_TEX.needsUpdate = true; }
function buildHeights() {
  const N = MW * MH, h = new Float32Array(N), dw = new Float32Array(N).fill(99);
  // Abstand zum Wasser (in Kacheln), zwei Durchläufe
  for (let i = 0; i < N; i++) if (map[i] === WATER) dw[i] = 0;
  const rel = (i, x, y, dx, dy, c) => { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < MW && b < MH && dw[b * MW + a] + c < dw[i]) dw[i] = dw[b * MW + a] + c; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x; rel(i, x, y, -1, 0, 1); rel(i, x, y, 0, -1, 1); rel(i, x, y, -1, -1, 1.4); rel(i, x, y, 1, -1, 1.4); }
  for (let y = MH - 1; y >= 0; y--) for (let x = MW - 1; x >= 0; x--) { const i = y * MW + x; rel(i, x, y, 1, 0, 1); rel(i, x, y, 0, 1, 1); rel(i, x, y, 1, 1, 1.4); rel(i, x, y, -1, 1, 1.4); }
  const hs = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b; };
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x, d = dw[i];
    const n = vn(x / 30, y / 30) * 0.62 + vn(x / 13 + 7.3, y / 13 + 3.1) * 0.38, v = Math.max(0, n * 4.6 - 1.1), f = v - Math.floor(v);
    const terr = Math.min(3, Math.floor(v) + ss(0.41, 0.59, f));        // Stufen mit kurzen Rampen dazwischen
    h[i] = 6 * ss(0.5, 4.5, d) + terr * HG_STEP * ss(2.5, 7, d) + (map[i] === ROCK ? 5 : 0);   // Ufer fällt zum Wasser ab; Fels ragt etwas heraus
  }
  for (let pass = 0; pass < 2; pass++) { const o = h.slice();           // zweimal glätten
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const i = y * MW + x; h[i] = (o[i] * 4 + (o[i - 1] + o[i + 1] + o[i - MW] + o[i + MW]) * 2 + o[i - MW - 1] + o[i - MW + 1] + o[i + MW - 1] + o[i + MW + 1]) / 16; } }
  { const dl = new Float32Array(N).fill(99);                           // WA1: Abstand zum Land → der Grund fällt vom Ufer weg ab (flaches Ufer statt Kante)
    for (let i = 0; i < N; i++) if (map[i] !== WATER) dl[i] = 0;
    const rl = (i, x, y, dx, dy, c) => { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < MW && b < MH && dl[b * MW + a] + c < dl[i]) dl[i] = dl[b * MW + a] + c; };
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x; rl(i, x, y, -1, 0, 1); rl(i, x, y, 0, -1, 1); rl(i, x, y, -1, -1, 1.4); rl(i, x, y, 1, -1, 1.4); }
    for (let y = MH - 1; y >= 0; y--) for (let x = MW - 1; x >= 0; x--) { const i = y * MW + x; rl(i, x, y, 1, 0, 1); rl(i, x, y, 0, 1, 1); rl(i, x, y, 1, 1, 1.4); rl(i, x, y, -1, 1, 1.4); }
    for (let i = 0; i < N; i++) if (dw[i] === 0) h[i] = -Math.min(HG_LOW - 1, 2.2 + 2.6 * Math.min(dl[i], 9));
    const o = h.slice();                                                // Uferlinie runden: nur am Wasser noch einmal glätten
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const i = y * MW + x; if (dw[i] > 1.5 && dl[i] > 1.5) continue; if (map[i] === FORD) continue;
      h[i] = (o[i] * 4 + (o[i - 1] + o[i + 1] + o[i - MW] + o[i + MW]) * 2 + o[i - MW - 1] + o[i - MW + 1] + o[i + MW - 1] + o[i + MW + 1]) / 16; }
    for (let i = 0; i < N; i++) if (map[i] !== WATER && h[i] < 0.4) h[i] = 0.4; }   // Land bleibt trocken
  HG = h; HG_T = new Uint8Array(N); hgSync(0, N);
}
function flatAt(x, z, r) {                              // Bauplatz einebnen: innen die Höhe der Mitte, außen 3 Kacheln Übergang
  if (!HG) return;
  const c = hAt(x, z), R = r + 3 * T, x0 = Math.max(0, Math.floor((x - R) / T)), x1 = Math.min(MW - 1, Math.ceil((x + R) / T)), y0 = Math.max(0, Math.floor((z - R) / T)), y1 = Math.min(MH - 1, Math.ceil((z + R) / T));
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const k = j * MW + i; if (map[k] === WATER) continue;
    const d = Math.hypot((i + 0.5) * T - x, (j + 0.5) * T - z), t = Math.max(0, Math.min(1, (R - d) / (3 * T))), w = t * t * (3 - 2 * t); HG[k] += (c - HG[k]) * w; }
  hgSync(y0 * MW, (y1 + 1) * MW);
}

function initGL3(canvas) {
  if (!window.THREE) return null;
  let rd;
  try { rd = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  if (!rd.getContext()) return null;
  LIT3 = true;
  const phone = Math.min(screen.width, screen.height) < 600;
  rd.shadowMap.enabled = true;
  rd.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const SKY = new THREE.Color(0x9fb8c8);                 // Dunst-Farbe (leicht bläulich, wie Warcraft 3 von oben)
  scene.background = SKY;
  scene.fog = new THREE.Fog(SKY, 500, 2000);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000);

  // Licht: Himmel/Boden-Licht (kühle Schatten, warmer Boden) + warme Sonne mit Schatten.
  const hemi = new THREE.HemisphereLight(0xbcd2ff, 0x5a4a30, 1.15);   // FA1 stellt Farben weiter unten nach
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffeccc, 2.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.6;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 3000;
  scene.add(sun); scene.add(sun.target);
  const SUND = new THREE.Vector3(-0.62, 0.72, -0.3).normalize();   // Richtung zur Sonne: von West-Nordwest, Schatten fallen sichtbar nach rechts unten

  // NG2: Texturen (tex3.js), Kachelkarte als Textur (Kachelart je Texel), gemeinsame Uniforms.
  const TX = makeTextures();
  // GT3: Bodenkarte für den Shader = Kachelart, Wege auf Boden als eigene Schicht 10 (Erde).
  const RMAP = new Uint8Array(MW * MH), FL = new Uint8Array(16); for (const f of FLOOR) FL[f] = 1;
  const syncMap = () => { for (let i = 0; i < MW * MH; i++) { const t = map[i]; RMAP[i] = PAVE[i] && (FL[t] || t === 7) ? 10 + PAVE[i] : ROAD[i] && FL[t] ? 10 : t; } mapTex.needsUpdate = true; };
  const mapTex = new THREE.DataTexture(RMAP, MW, MH, THREE.RedFormat, THREE.UnsignedByteType);
  mapTex.magFilter = mapTex.minFilter = THREE.NearestFilter; mapTex.generateMipmaps = false; syncMap();
  buildHeights();
  HG_TEX = new THREE.DataTexture(HG_T, MW, MH, THREE.RedFormat, THREE.UnsignedByteType);
  HG_TEX.magFilter = HG_TEX.minFilter = THREE.LinearFilter; HG_TEX.generateMipmaps = false; HG_TEX.needsUpdate = true;
  const UNI = { uT: { value: 0 }, uDet: { value: TX.det }, uTer: { value: TX.ter }, uMap: { value: mapTex }, uMS: { value: new THREE.Vector2(MW, MH) }, uH: { value: HG_TEX } };
  const GLSL_H = `uniform sampler2D uH; uniform vec2 uMS;\n float hgt(vec2 p) { return texture(uH, p / (uMS * 16.0)).r * ${HG_MAX + HG_LOW}.0 - ${HG_LOW}.0; }\n`;   // GT1: Höhe aus der Höhenkarte (im Eckpunkt-Shader)
  const H_OBJ = ' transformed.y += hgt(position.xz);', H_INST = '\n#ifdef USE_INSTANCING\n transformed += inverse(mat3(instanceMatrix)) * vec3(0.0, hgt(instanceMatrix[3].xz), 0.0);\n#endif\n';
  const depthMat = inst => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });   // Schatten werfen von der richtigen Höhe
    d.onBeforeCompile = sh => { sh.uniforms.uH = UNI.uH; sh.uniforms.uMS = UNI.uMS; sh.vertexShader = GLSL_H + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (inst ? H_INST : H_OBJ)); };
    d.customProgramCacheKey = () => 'dep' + inst; return d; };
  const depO = depthMat(false), depI = depthMat(true);
  const GLSL_TILE = `uniform sampler2D uMap; uniform vec2 uMS;
    int tileAt(ivec2 i) { if (i.x < 0 || i.y < 0 || i.x >= int(uMS.x) || i.y >= int(uMS.y)) return 2; return int(texelFetch(uMap, i, 0).r * 255.0 + 0.5); }\n`;
  const hook = (m, key, fn) => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, UNI); fn(sh); }; m.customProgramCacheKey = () => key; return m; };
  // Gegenstände: Muster je Textur-Art (Attribut tl), dreiachsig nach Weltlage; wind = Laub wiegt sich.
  const CT = typeof CODETEX !== 'undefined' && CODETEX;
  // FA1 Farbabgleich (gemessen an LoL-Bildern): Boden ruhiger, weniger bunt, Gras olivgrün statt reingrün; Bäume dunkler und kühler; kühle Schatten. Schalter: localStorage fantasy-grade = off.
  let GR = true; try { GR = localStorage.getItem('fantasy-grade') !== 'off'; } catch (e) {}
  if (!GR) { const v = document.getElementById('vg'); if (v) v.style.display = 'none'; }
  const G_TB = GR ? ', 1.1' : '';                         // Boden-Textur eine Stufe weicher lesen = weniger Unruhe im Kleinen
  const G_TER = GR ? ' { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 0.72); diffuseColor.rgb = vec3(c.r * 0.90 + 0.20 * c.g, c.g * 0.94 + 0.10 * c.r, c.b * 0.92 + 0.03 * c.g) * 1.04; }' : '';
  const G_TREE = GR ? ' { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(l), c, 0.70) * vec3(0.93, 0.86, 0.70); }' : '';
  const objMat = wind => hook(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'obj' + wind, sh => {
    sh.vertexShader = GLSL_H + 'attribute float tl; varying float vTl; varying vec3 vWp; varying vec3 vWn; uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vTl = tl; vWn = objectNormal;' + (wind ? ' if (tl > 4.5 && tl < 5.5) { float h = max(position.y - 3.0, 0.0); transformed.x += sin(uT * 1.6 + position.x * 0.07 + position.z * 0.05) * 0.035 * h; transformed.z += cos(uT * 1.3 + position.x * 0.05) * 0.025 * h; }' : '') + ' vWp = position;' + H_OBJ);
    sh.fragmentShader = 'uniform sampler2DArray uDet; varying float vTl; varying vec3 vWp; varying vec3 vWn;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      { float L = floor(vTl + 0.5); if (L > 0.5) { vec3 w = abs(vWn); vec2 uv = w.y > max(w.x, w.z) ? vWp.xz : (w.x > w.z ? vWp.zy : vWp.xy);
        ${CT ? 'if (L < 5.5) L += 15.0;' : ''}                                              // CT2: gemalte Fassungen von Holz, Fels, Mauer, Ziegel, Laub (Ebenen 16–20)
        if (L > 7.5) {                                                                   // CT1/CT2: WC3-Stil – fest gemalte Farben (Alpha = Anteil Eckenfarbe), harter Kontrast, gemalter Schatten unten
          bool roof = abs(L - 9.0) < 0.5 || abs(L - 12.0) < 0.5 || abs(L - 14.0) < 0.5 || abs(L - 19.0) < 0.5;
          if (roof && w.y > 0.25 && w.y < 0.97) uv = vec2(w.x > w.z ? vWp.z : vWp.x, vWp.y * 2.0);   // Dach: Reihen laufen waagrecht ums Dach (v = Höhe)
          vec4 d = texture(uDet, vec3(uv / 32.0, L));
          diffuseColor.rgb = mix(pow(d.rgb, vec3(2.2)), diffuseColor.rgb * (0.2 + 1.55 * d.r), d.a);
          diffuseColor.rgb *= w.y > 0.6 ? 1.15 : mix(0.45, 1.0, smoothstep(0.0, 7.0, vWp.y));
        } else diffuseColor.rgb *= 0.45 + 1.1 * texture(uDet, vec3(uv / 16.0, L)).r; } }`);
  });
  if (GR) { hemi.color.set(0xa6bcf0); hemi.groundColor.set(0x4a4c58); hemi.intensity = 1.2; sun.intensity = 2.45; sun.color.set(0xffe4bb); }   // kühle Schatten, warmes Licht, weniger grelle Lichter
  const mat = objMat(false), matW = objMat(true);
  // Boden: je Pixel die 4 nächsten Kacheln mischen (verrauschte Grenze), Wasser-Nachbarn = Strand (Ebene 2). Wasserkacheln: durchsichtig.
  const terMat = hook(new THREE.MeshLambertMaterial({ color: 0xffffff }), 'ter', sh => {
    sh.vertexShader = GLSL_H + 'varying vec3 vWp; varying float vSl; varying float vHh; varying float vCv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position;' + H_OBJ)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      { float e = 8.0, hc = hgt(position.xz), a = hgt(position.xz + vec2(e, 0.0)), b = hgt(position.xz - vec2(e, 0.0)), c = hgt(position.xz + vec2(0.0, e)), d = hgt(position.xz - vec2(0.0, e));
        objectNormal = normalize(vec3(b - a, 2.0 * e, d - c)); vSl = 1.0 - objectNormal.y; vHh = hc;
        float e2 = 20.0; vCv = hgt(position.xz + vec2(e2, 0.0)) + hgt(position.xz - vec2(e2, 0.0)) + hgt(position.xz + vec2(0.0, e2)) + hgt(position.xz - vec2(0.0, e2)) - 4.0 * hc; }`);
    sh.fragmentShader = 'uniform sampler2DArray uTer; uniform sampler2DArray uDet; uniform float uT; varying vec3 vWp; varying float vSl; varying float vHh; varying float vCv;\n' + GLSL_TILE + sh.fragmentShader.replace('#include <color_fragment>',
      `vec2 p = vWp.xz / 16.0;
      float nz = texture(uDet, vec3(vWp.xz / 90.0, 7.0)).r - 0.5 + (texture(uDet, vec3(vWp.xz / 23.0, 6.0)).r - 0.5) * 0.6;
      vec2 q = p - 0.5 + nz * 0.9; ivec2 i = ivec2(floor(q)); vec2 f = smoothstep(${CT ? (GR ? '0.26, 0.74' : '0.36, 0.64') : '0.25, 0.75'}, fract(q)); vec2 uv = vWp.xz / 32.0;
      int t00 = tileAt(i), t10 = tileAt(i + ivec2(1, 0)), t01 = tileAt(i + ivec2(0, 1)), t11 = tileAt(i + ivec2(1, 1));
      vec3 tc;
      if (t00 == t10 && t00 == t01 && t00 == t11) { tc = texture(uTer, vec3(uv, float(t00))${G_TB}).rgb;   // meist: alle gleich, nur einmal lesen
        ${CT ? `float mz = texture(uDet, vec3(vWp.xz / 137.0, 6.0)).r;                                // CT2: zwei Maßstäbe fleckenweise mischen – bricht das sichtbare Raster der Kachel
        if (mz > 0.5) tc = mix(tc, texture(uTer, vec3(uv * 0.62 + vec2(0.37, 0.71), float(t00))${G_TB}).rgb, smoothstep(0.5, 0.53, mz));` : ''} }
      else tc = mix(mix(texture(uTer, vec3(uv, float(t00))${G_TB}).rgb, texture(uTer, vec3(uv, float(t10))${G_TB}).rgb, f.x),
                    mix(texture(uTer, vec3(uv, float(t01))${G_TB}).rgb, texture(uTer, vec3(uv, float(t11))${G_TB}).rgb, f.x), f.y);
      ${CT ? `{ float rd = mix(mix(float(t00 == 10), float(t10 == 10), f.x), mix(float(t01 == 10), float(t11 == 10), f.x), f.y);   // CT2: Wege mit dunkler, gemalter Kante
        float ed = 4.0 * rd * (1.0 - rd); tc *= 1.0 - ${GR ? '0.3' : '0.5'} * ed * ed;
        float pv = smoothstep(0.5, 0.56, texture(uDet, vec3(vWp.xz / 103.0 + 0.31, 7.0)).r) * smoothstep(0.55, 0.9, rd);   // WP1: Reste alter Pflasterung auf den Wegen
        if (pv > 0.01) tc = mix(tc, texture(uTer, vec3(uv, 11.0)${G_TB}).rgb * vec3(1.0, 0.98, 0.94), pv); }` : ''}
      float gEm = 0.0; vec3 gCol = vec3(0.0);                                                              // SP1: Stadtpflaster – leuchtende Rinnen im Rautennetz (blau = eigen, rot = Ork)
      { float po = mix(mix(float(t00 == 11), float(t10 == 11), f.x), mix(float(t01 == 11), float(t11 == 11), f.x), f.y);
        float pk = mix(mix(float(t00 == 12), float(t10 == 12), f.x), mix(float(t01 == 12), float(t11 == 12), f.x), f.y), pw = max(po, pk);
        if (pw > 0.5) { vec2 r = vec2(vWp.x + vWp.z, vWp.x - vWp.z) / 136.0; vec2 gd = abs(fract(r) - 0.5); float d = min(gd.x, gd.y);
          float ln = smoothstep(0.0085, 0.0035, d), gr = smoothstep(0.022, 0.011, d) * (1.0 - ln), nd = smoothstep(0.05, 0.036, max(gd.x, gd.y)) * (1.0 - smoothstep(0.03, 0.018, max(gd.x, gd.y)) * 0.6);
          tc *= 1.0 - 0.55 * gr; tc = mix(tc, tc * 0.45, max(ln, nd));
          gCol = po > pk ? vec3(0.16, 0.62, 1.0) : vec3(1.0, 0.24, 0.05);
          gEm = (ln * 0.6 + nd * 0.8) * (0.75 + 0.25 * sin(uT * 1.7 + r.x * 6.0 + r.y * 4.0)) * smoothstep(0.5, 0.9, pw); } }
      diffuseColor.rgb = tc * (0.9 + 0.45 * (texture(uDet, vec3(vWp.xz / 211.0, 7.0)).r - 0.5) * 2.0 + nz * 0.25);   // großflächige Helligkeit gegen sichtbare Wiederholung
      { float st = smoothstep(0.02, 0.09, vSl + nz * 0.012);                                      // GT1: Hänge sind dunkler Fels mit Schichten, so liest man die Stufen
        float band = 0.75 + 0.5 * texture(uDet, vec3(vWp.x / 37.0 + vWp.z / 53.0, vHh / 9.0, 6.0)).r;   // waagrechte Gesteinsschichten (nach Höhe)
        diffuseColor.rgb *= 0.84 + 0.34 * vHh / ${HG_MAX}.0;
        diffuseColor.rgb *= 1.0 - clamp(vCv * 0.055, -0.3, 0.42);                                    // Fuß des Hangs dunkel, Oberkante hell                                         // oben heller, unten am Wasser satter
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.075, 0.058, 0.043) * band * (0.7 + 0.8 * texture(uDet, vec3(vWp.xz / 19.0, 7.0)).r), st * 0.9); }
      { float dp = ${WATER_Y.toFixed(1)} - vHh; if (dp > 0.0) diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.62, 0.66), smoothstep(0.0, 5.0, dp)); else diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(1.6, 0.0, -dp); }   // WA1: nasser Rand, Grund schimmert grünlich
      ${G_TER}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += gCol * gEm;');
  });
  // Wasser: Wellen (bewegte Normale), Glanz der Sonne, Himmelsfarbe in den Wellen, Schaum am Ufer.
  const waterMat = hook(new THREE.MeshPhongMaterial({ color: 0x1c5c8c, specular: 0x2c3c4c, shininess: 140, transparent: true, depthWrite: false }), 'water', sh => {   // WA1: durchsichtig, Tiefe aus der Höhenkarte
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position;');
    sh.fragmentShader = 'uniform sampler2DArray uDet; uniform float uT; varying vec3 vWp;\n' + GLSL_H + sh.fragmentShader.replace('#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
      { vec2 w = vWp.xz; float t = uT;
        float dp = ${WATER_Y.toFixed(1)} - hgt(w);                                                     // Wassertiefe an dieser Stelle
        if (w.x < 0.0 || w.y < 0.0 || w.x > uMS.x * 16.0 || w.y > uMS.y * 16.0) dp = 12.0;
        if (dp < 0.0) discard;
        float n1 = texture(uDet, vec3(w / 61.0 + vec2(t * 0.021, t * 0.013), 7.0)).r, n2 = texture(uDet, vec3(w / 37.0 - vec2(t * 0.017, -t * 0.024), 7.0)).r;
        vec2 g = vec2(cos(w.x * 0.09 + t * 1.3 + n1 * 5.0) * 0.5 + cos(w.x * 0.05 - w.y * 0.07 + t * 0.9) * 0.6 + cos((w.x + w.y) * 0.21 + t * 2.1 + n2 * 4.0) * 0.3,
                      cos(w.y * 0.08 + t * 1.1 + n2 * 5.0) * 0.5 + cos(w.y * 0.06 + w.x * 0.04 + t * 0.7) * 0.6 + cos((w.y - w.x) * 0.19 + t * 1.9 + n1 * 4.0) * 0.3);
        float calm = smoothstep(0.0, 4.0, dp);
        vec3 nW = normalize(vec3(-g.x * 0.2 * calm, 1.0, -g.y * 0.2 * calm));
        normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        vec3 shallow = vec3(0.07, 0.40, 0.42), mid = vec3(0.035, 0.21, 0.38), deep = vec3(0.018, 0.08, 0.22);
        vec3 col = mix(mix(shallow, mid, smoothstep(0.2, 2.4, dp)), deep, smoothstep(2.0, 7.0, dp));
        col = mix(col, vec3(0.42, 0.62, 0.78), clamp((1.0 - nW.y) * 7.0, 0.0, 0.35));              // Himmel in den Wellenflanken
        float ca = abs(n1 - n2); col += vec3(0.35, 0.5, 0.42) * smoothstep(0.05, 0.0, ca) * smoothstep(5.0, 0.6, dp) * 0.3;   // Lichtnetz im flachen Wasser
        float fl = smoothstep(1.3, 0.15, dp), wv = 0.5 + 0.5 * sin(dp * 5.5 - t * 1.7 + n1 * 9.0);     // Schaum: Saum am Ufer und eine wandernde Welle
        float fo = clamp(smoothstep(0.3, 0.0, dp) * 0.7 + fl * smoothstep(0.55, 0.95, wv) * (0.4 + 0.6 * n2), 0.0, 1.0);
        col = mix(col, vec3(0.86, 0.94, 0.98), fo * 0.7);
        diffuseColor.rgb = col;
        diffuseColor.a = clamp(max(mix(0.55, 0.96, smoothstep(0.1, 4.0, dp)), fo * 0.9) * smoothstep(0.0, 0.18, dp), 0.0, 1.0); }`);
  });
  // Mesh (gl.js) -> Geometrie: a = x,y,z,r,g,b je Ecke, n = Normale je Ecke.
  const geom = (m, g) => {
    g = g || new THREE.BufferGeometry();
    const ib = new THREE.InterleavedBuffer(new Float32Array(m.a), 6);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0));
    g.setAttribute('color', new THREE.InterleavedBufferAttribute(ib, 3, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(m.n), 3));
    g.setAttribute('tl', new THREE.BufferAttribute(new Float32Array(m.t), 1));
    g.computeBoundingSphere();
    return g;
  };
  const obj = (m, cast, mt) => { const o = new THREE.Mesh(geom(m), mt || mat); o.castShadow = cast; o.receiveShadow = true; o.matrixAutoUpdate = false; o.customDepthMaterial = depO; o.frustumCulled = false; scene.add(o); return o; };

  // NG7: Bäume (tree3.js) mit Instancing: je Kartenstück und Baumart ein InstancedMesh. Wind: Krone wiegt sich, Phase je Baum.
  const treeMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  treeMat.onBeforeCompile = sh => {
    sh.uniforms.uT = UNI.uT; sh.uniforms.uH = UNI.uH; sh.uniforms.uMS = UNI.uMS;
    sh.vertexShader = GLSL_H + 'uniform float uT; varying float vTy;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vTy = position.y;
      #ifdef USE_INSTANCING
      { vec2 ip = instanceMatrix[3].xz; float h = max(position.y - 9.0, 0.0);
        transformed.x += sin(uT * 1.5 + ip.x * 0.07 + ip.y * 0.05) * 0.022 * h; transformed.z += cos(uT * 1.2 + ip.x * 0.05) * 0.016 * h; }
      #endif` + H_INST);
    sh.fragmentShader = 'varying float vTy;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.72, 1.3, smoothstep(2.0, 27.0, vTy));' + (GR ? G_TREE : ''));   // BM1: unten dunkel (Schatten im Wald), Wipfel hell
    if (CT) {                                                         // CT2: gemalte Büschel (Ebene 20) auf dem Laub, Bretter-Maserung (16) auf der Rinde, kräftigerer Kontrast
      sh.uniforms.uDet = UNI.uDet;
      sh.vertexShader = 'varying vec3 vTp; varying vec3 vTn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTp = position; vTn = normal;');
      sh.fragmentShader = 'uniform sampler2DArray uDet; varying vec3 vTp; varying vec3 vTn;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { bool bark = diffuseColor.r > diffuseColor.g; vec3 w = abs(vTn);
          vec2 uv = bark ? vec2(vTp.x + vTp.z, vTp.y) / 9.0 : (w.y > 0.75 ? vTp.xz : vec2(vTp.x + vTp.z, vTp.y * 1.4)) / 20.0;
          diffuseColor.rgb *= 0.42 + 1.25 * texture(uDet, vec3(uv, bark ? 16.0 : 20.0)).r; }`);
    }
  };
  treeMat.customProgramCacheKey = () => 'tree' + GR;
  const TM = new THREE.Matrix4(), TQ = new THREE.Quaternion(), TE = new THREE.Euler(), TP = new THREE.Vector3(), TS = new THREE.Vector3(), TC = new THREE.Color();
  function treeGroup(list, lo) {
    const grp = new THREE.Group(); grp.matrixAutoUpdate = false;
    if (!list || !list.length || typeof TREE3 === 'undefined') return grp;
    const G = lo ? TREE3.geosLo() : TREE3.geos(), B = new Map();
    for (const t of list) { const key = t[4] + ':' + ((t[0] / (8 * T)) | 0) + ':' + ((t[1] / (8 * T)) | 0); (B.get(key) || B.set(key, []).get(key)).push(t); }   // Blöcke von 8×8 Kacheln: Unsichtbares fällt weg
    for (const L of B.values()) {
      const k = L[0][4];
      const im = new THREE.InstancedMesh(G[k], treeMat, L.length);
      L.forEach((t, i) => {
        const [x, z, s, rot, , r] = t, sq = 0.9 + 0.2 * r;
        TE.set((r - 0.5) * 0.12, rot, (r * 7 % 1 - 0.5) * 0.12); TQ.setFromEuler(TE);
        TM.compose(TP.set(x, 0, z), TQ, TS.set(s * sq, s * (1.05 - 0.15 * r), s * sq)); im.setMatrixAt(i, TM);
        const pn = t[6] == null ? 0.5 : t[6], br = 0.78 + 0.4 * (r * 3 % 1);                              // BM1: Farbe wandert in Flecken (warm ↔ kühl), dazu hell/dunkel je Baum
        TC.setRGB(br * (0.84 + 0.26 * pn), br * (0.95 + 0.06 * pn), br * (1.04 - 0.3 * pn)); im.setColorAt(i, TC);
      });
      im.castShadow = true; im.receiveShadow = true; im.customDepthMaterial = depI; im.computeBoundingSphere(); im.boundingSphere.radius += HG_MAX;
      grp.add(im);
    }
    scene.add(grp);
    return grp;
  }
  const dropTrees = grp => { if (grp) { scene.remove(grp); for (const o of grp.children) o.dispose(); } };

  let sea = null, chunks = [], mapTick = 0;
  // Bewegliches (Figuren, Gebäude, Pfeile): ein Puffer, der nur wächst; jedes Bild neu befüllt.
  let cap = 0, dynIB = null, dynN = null, dynT = null;
  const dynG = new THREE.BufferGeometry();
  const dyn = new THREE.Mesh(dynG, mat);
  dyn.castShadow = dyn.receiveShadow = true; dyn.frustumCulled = false; dyn.matrixAutoUpdate = false; dyn.customDepthMaterial = depO;
  scene.add(dyn);
  function fillDyn(m) {
    const nv = m.a.length / 6;
    if (nv > cap) {
      cap = Math.max(nv, cap * 2, 4096);
      dynIB = new THREE.InterleavedBuffer(new Float32Array(cap * 6), 6); dynIB.setUsage(THREE.DynamicDrawUsage);
      dynN = new THREE.BufferAttribute(new Float32Array(cap * 3), 3); dynN.setUsage(THREE.DynamicDrawUsage);
      dynG.setAttribute('position', new THREE.InterleavedBufferAttribute(dynIB, 3, 0));
      dynG.setAttribute('color', new THREE.InterleavedBufferAttribute(dynIB, 3, 3));
      dynG.setAttribute('normal', dynN);
      dynT = new THREE.BufferAttribute(new Float32Array(cap), 1); dynT.setUsage(THREE.DynamicDrawUsage); dynG.setAttribute('tl', dynT);
    }
    if (!nv) { dynG.setDrawRange(0, 0); return; }
    dynIB.array.set(m.a); dynIB.clearUpdateRanges(); dynIB.addUpdateRange(0, nv * 6); dynIB.needsUpdate = true;
    dynN.array.set(m.n); dynN.clearUpdateRanges(); dynN.addUpdateRange(0, nv * 3); dynN.needsUpdate = true;
    dynT.array.set(m.t); dynT.clearUpdateRanges(); dynT.addUpdateRange(0, nv); dynT.needsUpdate = true;
    dynG.setDrawRange(0, nv);
  }

  // Kamera wie in gl.js: schaut schräg von Süden auf (cam.x, 0, cam.y); gleiche Mathe für Tippen (toWorld/project).
  const PITCH = 55 * Math.PI / 180, TANH = Math.tan(15 * Math.PI / 180);
  const CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const R = [1, 0, 0], U = [0, CP, -SP], F = [0, -SP, -CP];
  let E = [0, 0, 0], D = 100, camH = 0, campsFlat = false;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function setCam() {
    D = (H / 2) / (cam.zoom * TANH);
    E = [cam.x - F[0] * D, camH - F[1] * D, cam.y - F[2] * D];
  }

  // Automatische Qualität: alle 2 s Bildrate prüfen; unter 48 FPS erst Auflösung senken (bis 1x), dann einfache Schatten, dann unter 1x.
  // NG3c: Schatten schaltet die Automatik nie mehr ab (früher unter 30 FPS, für immer gemerkt). An/aus nur noch im Zahnrad-Menü.
  const Q = { pr: 2, shadow: 2, fps: 60, on: true };   // shadow: 2 = weich, 1 = einfach; on = Schatten an (Spieler-Wahl)
  try { const q = JSON.parse(localStorage.getItem('fantasy-q')); if (q) { Q.pr = q.pr; Q.shadow = Math.max(1, q.shadow); } } catch (e) {}   // gemerkte Qualität; altes „0 = aus“ gilt nicht mehr
  try { Q.on = localStorage.getItem('fantasy-shadow') !== 'off'; } catch (e) {}
  if (Q.shadow < 2) rd.shadowMap.type = THREE.PCFShadowMap;
  sun.castShadow = Q.on;
  const saveQ = () => { try { localStorage.setItem('fantasy-q', JSON.stringify({ pr: Q.pr, shadow: Q.shadow })); } catch (e) {} };
  let qT = 0, qN = 0, qLast = 0, qWait = 1, qGood = 0, qDown = false;
  function adapt() {
    const now = performance.now() / 1000, dt = now - qLast; qLast = now;
    if (dt > 0.25 || Q.lock) return;          // Tab war weg / Ladepause / Messung (Q.lock)
    qT += dt; qN++;
    if (qT < 2) return;
    Q.fps = Math.round(qN / qT); qT = qN = 0;
    if (qWait > 0) { qWait--; return; }        // nach dem Start und nach jeder Änderung kurz abwarten
    if (Q.fps >= 58 && !qDown && Q.pr < Math.min(window.devicePixelRatio || 1, 2) && ++qGood >= 3) {   // läuft locker: Auflösung wieder etwas hoch (nur bis zum ersten Absenken)
      qGood = 0; Q.pr = Math.min(Math.min(window.devicePixelRatio || 1, 2), Q.pr + 0.25); rd.setPixelRatio(Q.pr); rd.setSize(W, H, false); saveQ(); return;
    }
    if (Q.fps >= 48) return;
    qDown = true; qGood = 0;
    const dpr = window.devicePixelRatio || 1;
    if (Math.min(dpr, Q.pr) > 1) { Q.pr = Q.fps < 30 ? 1 : Math.max(1, Math.min(dpr, Q.pr) - 0.25); rd.setPixelRatio(Q.pr); rd.setSize(W, H, false); }   // sehr langsam: gleich auf 1x
    else if (Q.shadow === 2) { Q.shadow = 1; rd.shadowMap.type = THREE.PCFShadowMap; mat.needsUpdate = true; }
    else if (Q.pr > 0.5) { Q.pr = Math.max(0.5, Q.pr - 0.25); rd.setPixelRatio(Q.pr); rd.setSize(W, H, false); }   // letzte Stufe: unter 1x
    qWait = 0; saveQ();
  }

  return {
    setWorld(w) {
      if (sea) scene.remove(sea);
      sea = obj(w.sea, false, waterMat); sea.receiveShadow = false; sea.position.y = WATER_Y - WATER_H; sea.updateMatrix(); sea.renderOrder = 2;
      for (const c of chunks) { scene.remove(c.hi); scene.remove(c.lo); scene.remove(c.gr); c.hi.geometry.dispose(); c.lo.geometry.dispose(); dropTrees(c.tr); dropTrees(c.trLo); }
      chunks = w.chunks.map(c => {
        const g = new THREE.BufferGeometry();     // Boden des Kartenstücks: Gitter mit 8 px Maschen, die Höhe setzt der Shader (GT1)
        const ST = 8, nx = Math.round((c.x1 - c.x0) / ST), nz = Math.round((c.z1 - c.z0) / ST), P = new Float32Array((nx + 1) * (nz + 1) * 3), NN = new Float32Array(P.length), ix = [];
        for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = (j * (nx + 1) + i) * 3; P[k] = c.x0 + i * ST; P[k + 2] = c.z0 + j * ST; NN[k + 1] = 1; }
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, b + 1, a, b + 1, a + 1); }
        g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(NN, 3)); g.setIndex(ix);
        g.computeBoundingSphere();
        const gr = new THREE.Mesh(g, terMat); gr.receiveShadow = true; gr.matrixAutoUpdate = false; gr.frustumCulled = false; scene.add(gr);
        return { x0: c.x0, z0: c.z0, x1: c.x1, z1: c.z1, gr, hi: obj(c.hi, true, matW), lo: obj(c.lo, true, matW), tr: treeGroup(c.hi.trees), trLo: treeGroup(c.hi.trees, true) };
      });
    },
    setChunk(i, c) { syncMap(); const o = chunks[i]; o.hi.geometry.dispose(); o.lo.geometry.dispose(); o.hi.geometry = geom(c.hi); o.lo.geometry = geom(c.lo); dropTrees(o.tr); dropTrees(o.trLo); o.tr = treeGroup(c.hi.trees); o.trLo = treeGroup(c.hi.trees, true); },
    syncMap() { mapTick = 59; },                                      // Bodenkarte beim nächsten Bild neu hochladen (Pflaster, Wege)
    stats: { tri: 0, chunks: 0 },
    resize() { rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.pr)); rd.setSize(W, H, false); },
    quality: Q,
    setShadow(on) { Q.on = on; sun.castShadow = on; try { localStorage.setItem('fantasy-shadow', on ? 'on' : 'off'); } catch (e) {} },
    draw(mesh, vr, lo) {
      adapt();
      if (!campsFlat) { try { for (const c of CAMPS) flatAt(c[0], c[1], 9 * T); campsFlat = true; } catch (e) {} }   // Lager stehen eben (CAMPS gibt es erst nach dem Start)
      const th = hAt(cam.x, cam.y); camH += (th - camH) * (Math.abs(th - camH) > 60 ? 1 : 0.12);                    // Kamera folgt der Höhe weich
      setCam();
      camera.aspect = W / H; camera.near = D * 0.05; camera.far = D * 3 + 3000; camera.updateProjectionMatrix();
      camera.position.set(E[0], E[1], E[2]); camera.lookAt(cam.x, camH, cam.y);
      scene.fog.near = D * 1.1; scene.fog.far = D * 2.6 + 400;
      let nc = 0;
      for (const c of chunks) {
        const on = !(vr && (c.x1 < vr[0] || c.x0 > vr[2] || c.z1 < vr[1] || c.z0 > vr[3]));
        c.hi.visible = on && !lo; c.lo.visible = on && lo; c.gr.visible = on; c.tr.visible = on && !lo; c.trLo.visible = on && lo; if (on) nc++;
      }
      // Schatten nur im sichtbaren Bereich, auf Schatten-Pixel eingerastet (kein Flimmern beim Laufen).
      const S = Math.min(900, vr ? Math.max(vr[2] - vr[0], vr[3] - vr[1]) * 0.6 : 400);
      const sc = sun.shadow.camera, tx = 2 * S / sun.shadow.mapSize.x;
      sc.left = sc.bottom = -S; sc.right = sc.top = S; sc.updateProjectionMatrix();
      const cx = vr ? (vr[0] + vr[2]) / 2 : cam.x, cz = vr ? (vr[1] + vr[3]) / 2 : cam.y;
      const sx = Math.round(cx / tx) * tx, sz = Math.round(cz / tx) * tx;
      sun.target.position.set(sx, 0, sz); sun.position.set(sx + SUND.x * 1500, SUND.y * 1500, sz + SUND.z * 1500);
      UNI.uT.value = performance.now() / 1000;
      if (++mapTick % 60 === 0) syncMap();   // Gebäude/Bäume ändern Kacheln: Karte ab und zu neu hochladen
      if (mesh) fillDyn(mesh);
      rd.render(scene, camera);
      this.stats.tri = rd.info.render.triangles; this.stats.chunks = nc;
    },
    toWorld(sx, sy) {
      setCam();
      const x = (sx - W / 2) / (H / 2) * TANH, y = -(sy - H / 2) / (H / 2) * TANH;
      const d = [0, 1, 2].map(i => F[i] + R[i] * x + U[i] * y);
      let hh = camH, px = 0, pz = 0;
      for (let k = 0; k < 6; k++) { const t = (hh - E[1]) / d[1]; px = E[0] + d[0] * t; pz = E[2] + d[2] * t; hh = hAt(px, pz); }   // GT1: Strahl trifft den Hügel, nicht die Null-Ebene
      return [px, pz];
    },
    project(wx, wy, h = 0) {
      const v = [wx - E[0], h + hAt(wx, wy) - E[1], wy - E[2]], z = dot(v, F), k = (H / 2) / (z * TANH);
      return [W / 2 + dot(v, R) * k, H / 2 - dot(v, U) * k, k];
    },
    setCam,
    three: { rd, scene, camera, sun, hemi, mat, TX, dyn, get chunks() { return chunks; }, get sea() { return sea; } },
  };
}
