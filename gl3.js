// Fantasy – NG1: 3D-Ansicht mit three.js (lib/three.min.js, MIT). Gleiche Schnittstelle wie initGL in gl.js:
// setWorld, setChunk, resize, draw(mesh, vr, lo), toWorld, project, setCam, stats.
// Neu: volle Auflösung (kein Pixel-Look), Sonne mit echten Schatten, weiches Licht, Dunst.
'use strict';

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
  const hemi = new THREE.HemisphereLight(0xbcd2ff, 0x5a4a30, 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffeccc, 2.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.6;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 3000;
  scene.add(sun); scene.add(sun.target);
  const SUND = new THREE.Vector3(-0.62, 0.72, -0.3).normalize();   // Richtung zur Sonne: von West-Nordwest, Schatten fallen sichtbar nach rechts unten

  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // Mesh (gl.js) -> Geometrie: a = x,y,z,r,g,b je Ecke, n = Normale je Ecke.
  const geom = (m, g) => {
    g = g || new THREE.BufferGeometry();
    const ib = new THREE.InterleavedBuffer(new Float32Array(m.a), 6);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0));
    g.setAttribute('color', new THREE.InterleavedBufferAttribute(ib, 3, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(m.n), 3));
    g.computeBoundingSphere();
    return g;
  };
  const obj = (m, cast) => { const o = new THREE.Mesh(geom(m), mat); o.castShadow = cast; o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); return o; };

  let sea = null, chunks = [];
  // Bewegliches (Figuren, Gebäude, Pfeile): ein Puffer, der nur wächst; jedes Bild neu befüllt.
  let cap = 0, dynIB = null, dynN = null;
  const dynG = new THREE.BufferGeometry();
  const dyn = new THREE.Mesh(dynG, mat);
  dyn.castShadow = dyn.receiveShadow = true; dyn.frustumCulled = false; dyn.matrixAutoUpdate = false;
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
    }
    if (!nv) { dynG.setDrawRange(0, 0); return; }
    dynIB.array.set(m.a); dynIB.clearUpdateRanges(); dynIB.addUpdateRange(0, nv * 6); dynIB.needsUpdate = true;
    dynN.array.set(m.n); dynN.clearUpdateRanges(); dynN.addUpdateRange(0, nv * 3); dynN.needsUpdate = true;
    dynG.setDrawRange(0, nv);
  }

  // Kamera wie in gl.js: schaut schräg von Süden auf (cam.x, 0, cam.y); gleiche Mathe für Tippen (toWorld/project).
  const PITCH = 55 * Math.PI / 180, TANH = Math.tan(15 * Math.PI / 180);
  const CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const R = [1, 0, 0], U = [0, CP, -SP], F = [0, -SP, -CP];
  let E = [0, 0, 0], D = 100;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function setCam() {
    D = (H / 2) / (cam.zoom * TANH);
    E = [cam.x - F[0] * D, -F[1] * D, cam.y - F[2] * D];
  }

  // Automatische Qualität: alle 2 s Bildrate prüfen; unter 48 FPS erst Auflösung senken (bis 1x), dann einfache Schatten, dann keine.
  const Q = { pr: 2, shadow: 2, fps: 60 };   // shadow: 2 = weich, 1 = einfach, 0 = aus
  let qT = 0, qN = 0, qLast = 0, qWait = 1;
  function adapt() {
    const now = performance.now() / 1000, dt = now - qLast; qLast = now;
    if (dt > 0.25) return;                     // Tab war weg / Ladepause
    qT += dt; qN++;
    if (qT < 2) return;
    Q.fps = Math.round(qN / qT); qT = qN = 0;
    if (qWait > 0) { qWait--; return; }        // nach dem Start und nach jeder Änderung kurz abwarten
    if (Q.fps >= 48) return;
    const dpr = window.devicePixelRatio || 1;
    if (Math.min(dpr, Q.pr) > 1) { Q.pr = Q.fps < 30 ? 1 : Math.max(1, Math.min(dpr, Q.pr) - 0.25); rd.setPixelRatio(Q.pr); rd.setSize(W, H, false); }   // sehr langsam: gleich auf 1x
    else if (Q.shadow === 2) { Q.shadow = 1; rd.shadowMap.type = THREE.PCFShadowMap; mat.needsUpdate = true; }
    else if (Q.shadow === 1 && Q.fps < 30) { Q.shadow = 0; sun.castShadow = false; mat.needsUpdate = true; }
    qWait = 0;
  }

  return {
    setWorld(w) {
      if (sea) scene.remove(sea);
      sea = obj(w.sea, false); sea.receiveShadow = false;
      for (const c of chunks) { scene.remove(c.hi); scene.remove(c.lo); c.hi.geometry.dispose(); c.lo.geometry.dispose(); }
      chunks = w.chunks.map(c => ({ x0: c.x0, z0: c.z0, x1: c.x1, z1: c.z1, hi: obj(c.hi, true), lo: obj(c.lo, true) }));
    },
    setChunk(i, c) { const o = chunks[i]; o.hi.geometry.dispose(); o.lo.geometry.dispose(); o.hi.geometry = geom(c.hi); o.lo.geometry = geom(c.lo); },
    stats: { tri: 0, chunks: 0 },
    resize() { rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.pr)); rd.setSize(W, H, false); },
    quality: Q,
    draw(mesh, vr, lo) {
      adapt();
      setCam();
      camera.aspect = W / H; camera.near = D * 0.05; camera.far = D * 3 + 3000; camera.updateProjectionMatrix();
      camera.position.set(E[0], E[1], E[2]); camera.lookAt(cam.x, 0, cam.y);
      scene.fog.near = D * 1.1; scene.fog.far = D * 2.6 + 400;
      let nc = 0;
      for (const c of chunks) {
        const on = !(vr && (c.x1 < vr[0] || c.x0 > vr[2] || c.z1 < vr[1] || c.z0 > vr[3]));
        c.hi.visible = on && !lo; c.lo.visible = on && lo; if (on) nc++;
      }
      // Schatten nur im sichtbaren Bereich, auf Schatten-Pixel eingerastet (kein Flimmern beim Laufen).
      const S = Math.min(900, vr ? Math.max(vr[2] - vr[0], vr[3] - vr[1]) * 0.6 : 400);
      const sc = sun.shadow.camera, tx = 2 * S / sun.shadow.mapSize.x;
      sc.left = sc.bottom = -S; sc.right = sc.top = S; sc.updateProjectionMatrix();
      const cx = vr ? (vr[0] + vr[2]) / 2 : cam.x, cz = vr ? (vr[1] + vr[3]) / 2 : cam.y;
      const sx = Math.round(cx / tx) * tx, sz = Math.round(cz / tx) * tx;
      sun.target.position.set(sx, 0, sz); sun.position.set(sx + SUND.x * 1500, SUND.y * 1500, sz + SUND.z * 1500);
      if (mesh) fillDyn(mesh);
      rd.render(scene, camera);
      this.stats.tri = rd.info.render.triangles; this.stats.chunks = nc;
    },
    toWorld(sx, sy) {
      setCam();
      const x = (sx - W / 2) / (H / 2) * TANH, y = -(sy - H / 2) / (H / 2) * TANH;
      const d = [0, 1, 2].map(i => F[i] + R[i] * x + U[i] * y);
      const t = -E[1] / d[1];
      return [E[0] + d[0] * t, E[2] + d[2] * t];
    },
    project(wx, wy, h = 0) {
      const v = [wx - E[0], h - E[1], wy - E[2]], z = dot(v, F), k = (H / 2) / (z * TANH);
      return [W / 2 + dot(v, R) * k, H / 2 - dot(v, U) * k, k];
    },
    setCam,
    three: { rd, scene, camera, sun, hemi, mat },
  };
}
