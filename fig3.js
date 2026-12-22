// Fantasy – NG3/NG3b: animierte Figuren (nur in der three.js-Ansicht).
// Figuren: eigene, per Code gebaut (figgen.js). Waffen: Quaternius „Medieval Weapons“ (CC0), umgewandelt USD -> glb.
// Animationen: „Universal Animation Library“ (Quaternius, CC0), offline auf das Quaternius-Skelett übertragen (fig/anims.json).
// Solange ein Modell lädt, herausgezoomt oder ohne WebGL zeichnet gl.js die bisherige Code-Figur.
'use strict';

const FIG = (() => {
  const F = { on: true, ok: false, lib: {}, wpn: {}, clips: null, inst: new Map(), frame: 0, err: null };
  const DIR = 'fig/';
  const WEAPON = { sword: 'W_Sword', axe: 'W_Axe', bow: 'W_BowWooden', spear: 'W_Spear', club: 'W_HammerSmall', gold: 'W_SwordGolden' };
  const RANGED = { bow: 1, staff: 1 };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // NG3b: eigene Code-Figuren (figgen.js). Name 'code:Typ:Rasse:Kopf:Bart'.
  const CKIND = {
    soldier: ['knight'], archer: ['ranger'], worker: ['worker'], merchant: ['merchant'], captain: ['captain'], siege: ['captain'], scout: ['ranger', 'human', 'hair'],
    ilsa: ['ranger', 'elf', 'hair'], witch: ['witch'], orc: ['orc', 'orc'], orkkrieger: ['orc', 'orc', 'grukk'], orkschuetze: ['orc', 'orc'],
    chief: ['orcchief', 'orc'], goblin: ['goblin', 'goblin'], vgrunt: ['orc', 'orc'], vspear: ['orc', 'orc'], ohero: ['orcchief', 'orc'], ohero2: ['orc', 'orc', 'grukk'], vcannon: ['orc', 'orc'], cmin: ['ranger'],
    ghoul: ['ghoul', 'ghoul'], troll: ['troll', 'troll'], bergtroll: ['troll', 'troll'],
  };
  function modelFor(u) {
    if (u.look && heroes.includes(u)) {
      const r = u.look.race || 'human', c = u.cls || 'warrior';
      let t = c === 'mage' ? 'mage' : c === 'summoner' ? 'witch' : c === 'hunter' ? 'ranger' : 'knight', head = u.look.head || '';
      if (r === 'dwarf' && c !== 'mage') t = 'dwarf';
      if (r === 'orc') t = c === 'mage' ? 'mage' : 'orc';
      if (head === 'helm') head = r === 'dwarf' ? 'horned' : r === 'orc' ? 'grukk' : t === 'mage' ? 'hood' : t === 'witch' ? 'witch' : 'helm';
      return ['code', t, r, head, u.look.beard || r === 'dwarf' ? 1 : 0].join(':');
    }
    const k = CKIND[u.kind || 'hero'];
    if (!k) return !u.kind ? 'code:knight:human::0' : null;
    return ['code', k[0], k[1] || 'human', k[2] || '', ''].join(':');
  }
  // ---------- Laden ----------
  let loader = null;
  function load(name, then) {
    const L = F.lib[name];
    if (L) return L.ready ? L : null;
    if (name.startsWith('code:')) {                          // Code-Figur: sofort gebaut (wenige ms), Animationen auf ihre Hüfthöhe angepasst
      const [, type, race, head, beard] = name.split(':');
      try {
        const B = FIGGEN.build({ type, race, head: head || undefined, beard: beard === '' ? undefined : beard === '1' });
        smooth(B.root.getObjectByName('FIGMESH').geometry);
        return (F.lib[name] = { ready: true, code: true, root: B.root, name, capeY: B.capeY, capeZ: B.capeZ, tris: B.tris, clips: clipsFor(B.bodyY) });
      } catch (e) { F.err = name + ': ' + e.message; return null; }
    }
    F.lib[name] = { ready: false };
    loader = loader || new THREE.GLTFLoader();
    loader.load(DIR + name + '.glb', g => { try { F.lib[name] = prep(g.scene); } catch (e) { F.err = name + ': ' + e.message; } },
      undefined, e => { F.err = name + ': ' + (e && e.message || e); });
    return null;
  }
  function loadClips() {
    fetch(DIR + 'anims.json').then(r => r.json()).then(J => {
      const C = {};
      for (const n in J) {
        const c = J[n], t = []; for (let i = 0; i < c.n; i++) t.push(Math.min(c.d, i / 30));
        const tr = [];
        for (const k in c.t) {
          const b = Uint8Array.from(atob(c.t[k]), x => x.charCodeAt(0)), a = new Int16Array(b.buffer), [bone, ty] = k.split('.');
          tr.push(ty === 'q' ? new THREE.QuaternionKeyframeTrack(bone + '.quaternion', t, Array.from(a, v => v / 32767))
                             : new THREE.VectorKeyframeTrack(bone + '.position', t, Array.from(a, v => v / 1000)));
        }
        C[n] = new THREE.AnimationClip(n, c.d, tr);
      }
      F.clips = C; F.ok = true;
    }).catch(e => { F.err = 'anims: ' + e.message; });
  }

  // Animationen für eine andere Hüfthöhe: nur die Körper-Verschiebung (Body.position) wird mitskaliert.
  const BODY_Y = 1.014, clipCache = {};
  function clipsFor(y) {
    const key = y.toFixed(3);
    if (clipCache[key]) return clipCache[key];
    const C = {}, k = y / BODY_Y;
    for (const n in F.clips) {
      const c = F.clips[n].clone();
      for (const t of c.tracks) if (t.name === 'Body.position') { t.values = t.values.slice(); for (let i = 0; i < t.values.length; i++) t.values[i] *= k; }
      C[n] = c;
    }
    return (clipCache[key] = C);
  }

  // Ein Material für alle Figuren: Farbe je Ecke, Teamfarbe (Attribut tint), Treffer-Weiß, Frost-Blau.
  let FIGTEX = null;
  const figTex = () => FIGTEX || (FIGTEX = typeof makeFigTex === 'function' ? makeFigTex() : null);
  function figMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    const U = { uTeam: { value: new THREE.Color(1, 1, 1) }, uFx: { value: new THREE.Vector3(0, 0, 0) }, uFig: { value: figTex() } };   // uFx: Treffer, Frost, Ausblenden; uFig: CT1-Muster
    m.userData.U = U;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute float tint; attribute float mt; varying float vTint; varying float vMt; varying vec3 vRp; varying vec3 vRn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTint = tint; vMt = mt; vRp = position; vRn = normal;');
      sh.fragmentShader = 'uniform vec3 uTeam; uniform vec3 uFx; uniform sampler2DArray uFig; varying float vTint; varying float vMt; varying vec3 vRp; varying vec3 vRn;\n' + sh.fragmentShader.replace('#include <color_fragment>',
        `#include <color_fragment>
        float tf = 1.0;
        { float L = floor(vMt + 0.5); if (L > 0.5) {                     // CT1: Muster in Ruhe-Pose-Lage (wandert mit dem Körper mit), WC3-Kontrast
          vec3 w = abs(vRn); vec2 uv = w.y > max(w.x, w.z) ? vRp.xz : (w.x > w.z ? vRp.zy : vRp.xy);
          float t = texture(uFig, vec3(uv * 0.9, L - 1.0)).r;
          tf = abs(L - 5.0) < 0.5 ? 0.6 + 0.8 * t : abs(L - 10.0) < 0.5 ? 0.3 + 1.3 * t : 0.18 + 1.5 * t;   // Haut weich, Ork-Haut kräftiger, Rest harter Kontrast
          tf *= mix(0.68, 1.12, smoothstep(-0.7, 0.7, vRn.y));                                             // CT2: gemaltes Licht von oben (Unterseiten dunkel)
          float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
          tf *= 1.0 + 1.1 * rim * rim * rim * step(0.0, vRn.y + 0.35); } }                                  // helle Lichtkante am Umriss
        diffuseColor.rgb = mix(diffuseColor.rgb, uTeam * (0.35 + 0.9 * dot(diffuseColor.rgb, vec3(0.6))), vTint * step(0.0, uTeam.r));
        diffuseColor.rgb *= tf;                                           // CT2: Muster erst nach der Teamfarbe (sonst schluckt sie den Kontrast)
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.8, 1.2), uFx.y * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.6), uFx.x);`);
    };
    m.customProgramCacheKey = () => 'fig';
    return m;
  }

  // Weiche Schattierung (wie WC3-Modelle): Normalen gleicher Positionen mitteln, Kanten über 70° bleiben hart.
  F.SMOOTH = true;
  function smooth(g) {
    if (!F.SMOOTH) return;
    const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, nv = P.length / 3;
    const fn = new Float32Array(nv * 3);                       // Flächen-Normale (nach Fläche gewichtet) je Ecke
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const k of [a, b, c]) { fn[k] += nx; fn[k + 1] += ny; fn[k + 2] += nz; }
    }
    const key = i => Math.round(P[i * 3] * 2000) + ',' + Math.round(P[i * 3 + 1] * 2000) + ',' + Math.round(P[i * 3 + 2] * 2000);
    const groups = new Map();
    for (let i = 0; i < nv; i++) { const k = key(i); (groups.get(k) || groups.set(k, []).get(k)).push(i); }
    const unit = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const COS = Math.cos(70 * Math.PI / 180);
    for (const ids of groups.values()) {
      const own = ids.map(i => unit(fn[i * 3], fn[i * 3 + 1], fn[i * 3 + 2]));
      ids.forEach((i, a) => {
        let x = 0, y = 0, z = 0;
        ids.forEach((j, b) => { if (own[a][0] * own[b][0] + own[a][1] * own[b][1] + own[a][2] * own[b][2] > COS) { x += fn[j * 3]; y += fn[j * 3 + 1]; z += fn[j * 3 + 2]; } });
        const n = unit(x, y, z); N[i * 3] = n[0]; N[i * 3 + 1] = n[1]; N[i * 3 + 2] = n[2];
      });
    }
  }

  // Waffe vorbereiten: alle Teile zu einem Mesh mit Farbe je Ecke (1 Zeichenaufruf).
  function prep(root) {
    const stat = [];
    root.traverse(o => { if (o.isMesh) stat.push(o); });
    root.updateMatrixWorld(true);
    const P = [], N = [], Cc = [], I = []; let base = 0;
    for (const o of stat) {
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, c = o.material.color;
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
      for (let i = 0; i < n; i++) Cc.push(c.r, c.g, c.b);
      for (const k of (g.index ? g.index.array : [...Array(n).keys()])) I.push(k + base);
      base += n;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); mesh.castShadow = true;
    const r = new THREE.Group(); r.add(mesh);
    return { ready: true, root: r, weapon: true };
  }

  // Teil an einen Knochen hängen; Lage im Ruhe-Stand (T-Pose) als Figuren-Raum angegeben.
  function attach(root, boneName, part, dirY, dirZ, pos, k) {
    const bone = root.getObjectByName(boneName);
    root.updateMatrixWorld(true);
    const bq = bone.getWorldQuaternion(new THREE.Quaternion()), bs = bone.getWorldScale(V(0, 0, 0)).x, inv = bq.clone().invert();
    const m = new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(dirY, dirZ).normalize(), dirY, dirZ);
    const want = new THREE.Quaternion().setFromRotationMatrix(m);
    part.quaternion.copy(inv.clone().multiply(want));
    part.scale.setScalar(k / bs);
    const bp = bone.getWorldPosition(V(0, 0, 0)), rs = root.getWorldScale(V(0, 0, 0)).x;
    part.position.copy(pos.clone().multiplyScalar(rs).sub(bp).applyQuaternion(inv).divideScalar(bs));
    bone.add(part);
    return part;
  }

  // Stab (Magier, Hexe): per Code, Kugel leuchtet.
  let staffGeo = null;
  function makeStaff(orbC) {
    staffGeo = staffGeo || { s: new THREE.CylinderGeometry(0.06, 0.08, 3.4, 6), o: new THREE.IcosahedronGeometry(0.26, 0) };
    const g = new THREE.Group();
    const s = new THREE.Mesh(staffGeo.s, new THREE.MeshLambertMaterial({ color: 0x5a3a22 })); s.position.y = 1.2; s.castShadow = true;
    const o = new THREE.Mesh(staffGeo.o, new THREE.MeshLambertMaterial({ color: orbC, emissive: orbC, emissiveIntensity: 0.8 })); o.position.y = 3.0;
    g.add(s, o); g.userData.glow = o.material;
    return g;
  }
  // Umhang: gebogene Fläche, hängt am Oberkörper, weht beim Laufen.
  let capeGeo = null;
  function makeCape(col) {
    if (!capeGeo) {
      capeGeo = new THREE.PlaneGeometry(1.0, 2.15, 8, 8);           // lang bis fast zum Boden, unten breiter (wie Jaina)
      const p = capeGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), t = (1.075 - y) / 2.15;              // t: 0 oben, 1 unten
        p.setXYZ(i, x * (0.95 + 0.6 * t), y - 1.075, -0.1 * Math.cos(x * 2.2) - t * 0.25);
      }
      capeGeo.computeVertexNormals();
    }
    const g = capeGeo.clone(), uv = g.attributes.uv, c = [];  // Goldrand an Seiten und Saum (wie Jainas Umhang)
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i), gold = u < 0.01 || u > 0.99 || v < 0.01; c.push(...(gold ? [0.75, 0.52, 0.12] : [col.r, col.g, col.b])); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    m.castShadow = true;
    const pivot = new THREE.Group(); pivot.add(m);
    return pivot;
  }
  // Leuchtkreis unter Helden (wie Warcraft 3).
  let ringTex = null, ringGeo = null;
  const ringMats = {};
  function ringMat(col) {
    if (ringMats[col]) return ringMats[col];
    if (!ringTex) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      const gr = x.createRadialGradient(64, 64, 10, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.5)'); gr.addColorStop(0.85, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');   // gefüllte Leuchtscheibe wie WC3
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      ringTex = new THREE.CanvasTexture(c); ringGeo = new THREE.PlaneGeometry(1, 1); ringGeo.rotateX(-Math.PI / 2);
    }
    return (ringMats[col] = new THREE.MeshBasicMaterial({ map: ringTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  }
  const palC = i => new THREE.Color(PAL[i] || '#ffffff');

  // ---------- Figur je Einheit ----------
  function make(u, L, tc) {
    const M = u.model || MODEL[u.kind || 'hero'] || {};
    const root = THREE.cloneSkinned(L.root);
    const sm = root.getObjectByName('FIGMESH');
    sm.material = figMat(); sm.castShadow = true; sm.receiveShadow = false; sm.frustumCulled = false;
    const hero = heroes.includes(u) || !!u.ohero;
    const team = !u.enemy || hero;                          // Gegner (außer Helden) behalten ihre Farben
    if (team) sm.material.userData.U.uTeam.value.copy(palC(tc[0])); else sm.material.userData.U.uTeam.value.set(-1, -1, -1);
    const I = { clips: L.clips, u, root, sm, mixer: new THREE.AnimationMixer(root), act: null, cur: '', swing: 0, hero, dead: 0, seen: 0, glow: null, cape: null, ring: null, model: L.name, wkey: '' };
    // Waffe
    const wt = u.kind === 'worker' ? 'axe' : M.weapon;
    I.wkey = wt + (M.glow ? 'g' : '');
    addWeapon(I, wt, M);
    // Held: Umhang, Leuchtkreis, Schulterplatten, Helm
    if (hero) {
      I.cape = attach(root, 'Torso', makeCape(palC(tc[0]).multiplyScalar(0.8)), V(0, 1, 0), V(0, 0, 1), V(0, L.capeY, L.capeZ), 1.1);
      I.ring = new THREE.Mesh(ringGeo || (ringMat(0xffffff), ringGeo), ringMat(PAL[tc[0]] || '#ffffff'));
      R3.three.scene.add(I.ring);
    }
    R3.three.scene.add(root);
    return I;
  }
  // Waffe in die rechte Hand: Richtung im Stand-Pose (Idle) angegeben, Griff in der Faust-Mitte.
  function inHand(root, part, dirY, dirZ, grip, k, clips) {
    const tmp = new THREE.AnimationMixer(root); tmp.clipAction((clips || F.clips).Idle_Loop).play(); tmp.update(0);
    root.updateMatrixWorld(true);
    const f0 = root.getObjectByName('Fist_R').getWorldPosition(V(0, 0, 0)), f1 = root.getObjectByName('Fist_R_end').getWorldPosition(V(0, 0, 0));
    const rs = root.getWorldScale(V(0, 0, 0)).x;
    const c = f0.lerp(f1, 0.5).divideScalar(rs).sub(root.position.clone().divideScalar(rs));
    const d = dirY.clone().normalize();
    attach(root, 'Fist_R', part, d, dirZ.clone().sub(d.clone().multiplyScalar(dirZ.dot(d))).normalize(), c.sub(d.clone().multiplyScalar(grip * k)), k);
    tmp.stopAllAction(); tmp.uncacheRoot(root);
    return part;
  }
  function addWeapon(I, wt, M) {
    if (I.weapon) { I.weapon.parent.remove(I.weapon); I.weapon = null; }
    if (!wt || wt === 'none') return;
    if (wt === 'staff') {
      I.weapon = inHand(I.root, makeStaff(palC(M.orb || 13)), V(0, 1, 0.12), V(0, 0, 1), 0.6, 1.25, I.clips);
      I.glow = I.weapon.userData.glow; return;
    }
    const f = WEAPON[wt === 'sword' && M.glow ? 'gold' : wt], W = f && F.lib[f];
    if (!W || !W.ready) return;
    const w = W.root.clone();
    if (wt === 'bow') I.weapon = inHand(I.root, w, V(0, 1, 0.15), V(1, 0, 0), 0, 0.55, I.clips);
    else if (wt === 'spear') I.weapon = inHand(I.root, w, V(0, 0.3, 1), V(1, 0, 0), 1.0, 0.36, I.clips);
    else if (wt === 'club' || wt === 'axe') I.weapon = inHand(I.root, w, V(0, 0.35, 1), V(1, 0, 0), wt === 'club' ? -0.5 : -1.2, wt === 'club' ? 0.62 : 0.65, I.clips);
    else I.weapon = inHand(I.root, w, V(0, -0.35, 1), V(1, 0, 0), 0, 0.5, I.clips);
    if (M.glow) w.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xffa020); o.material.emissiveIntensity = 0.4; I.glow = o.material; } });
  }

  function play(I, name, once, fade = 0.15, ts = 1) {
    const C = I.clips[name]; if (!C) return;
    if (I.cur === name && !once) { I.act.timeScale = ts; return; }
    const a = I.mixer.clipAction(C);
    a.reset(); a.timeScale = ts;
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!once;
    if (I.act && I.act !== a) I.act.crossFadeTo(a, fade, false);
    a.play(); I.act = a; I.cur = name; I.once = once;
  }

  // Jedes Bild: Figur für u zeichnen; false = (noch) kein Modell -> gl.js zeichnet die Code-Figur.
  F.draw = function (u, tc0) {
    if (!F.on || !F.clips || typeof R3 === 'undefined' || !R3 || !R3.three) return false;
    if (F.err) return false;
    const name = modelFor(u); if (!name) return false;
    const L = load(name); if (!L) return false;
    const M = u.model || MODEL[u.kind || 'hero'] || {};
    const wt = u.kind === 'worker' ? 'axe' : M.weapon, wf = WEAPON[wt === 'sword' && M.glow ? 'gold' : wt];
    if (wf && !load(wf)) return false;                     // Waffe noch nicht da: kurz Code-Figur
    let I = F.inst.get(u);
    const tc = u.tc || tc0 || [9, 1];
    if (I && (I.model !== name || I.tcKey !== String(tc))) { drop(I); I = null; }
    if (!I) { I = make(u, L, tc); I.tcKey = String(tc); F.inst.set(u, I); }
    if (I.wkey !== wt + (M.glow ? 'g' : '')) { I.wkey = wt + (M.glow ? 'g' : ''); I.glow = null; addWeapon(I, wt, M); }
    I.seen = F.frame; I.dead = 0;
    pose(I, u, M);
    return true;
  };
  function pose(I, u, M) {
    // Blickrichtung: wie gl.js (u.rd weich nachgeführt)
    const mx = u.x - (u.px ?? u.x), my = u.y - (u.py ?? u.y); u.px = u.x; u.py = u.y;
    const sp = Math.hypot(mx, my);
    let want = u.rd ?? (u.face > 0 ? 0 : Math.PI);
    const foe = u.target;
    if (sp > 0.05) want = Math.atan2(my, mx);
    else if (foe && foe.hp > 0) want = Math.atan2(foe.y - u.y, foe.x - u.x);
    let d = want - (u.rd ?? want); d = Math.atan2(Math.sin(d), Math.cos(d));
    u.rd = u.spin > 0 ? (u.rd ?? 0) + 0.6 : (u.rd ?? want) + d * 0.25;
    const k = 6.4 * (M.s || 1) * USC;
    I.root.scale.setScalar(k);                              // Code-Figuren bringen ihre Proportionen selbst mit (sy/wide gelten nur für gl.js)
    I.root.position.set(u.x, hAt(u.x, u.y), u.y);
    I.root.rotation.set(0, Math.PI / 2 - u.rd, 0);
    I.root.visible = true;
    // Animation wählen
    const ranged = RANGED[M.weapon] || (u.st && u.st.range > 30);
    if ((u.swing || 0) > I.swing + 0.01 || (u.spin > 0 && I.cur !== 'Sword_Attack')) {
      play(I, u.kind === 'worker' ? 'Sword_Attack' : ranged ? 'Spell_Simple_Shoot' : M.weapon === 'none' ? 'Punch_Jab' : 'Sword_Attack', true, 0.08, ranged ? 1.4 : 1.6);
    } else if (!(I.once && I.act && I.act.isRunning())) {
      if (u.moving || sp > 0.05) { const fast = (u.st && u.st.speed || 40) > 44; play(I, fast ? 'Jog_Fwd_Loop' : 'Walk_Loop', false, 0.15, fast ? 0.9 : 1.1); }
      else play(I, 'Idle_Loop', false, 0.25);
    }
    I.swing = u.swing || 0;
    const U = I.sm.material.userData.U;
    U.uFx.value.set(u.flash > 0 ? 0.7 : 0, u.frozen > 0 ? 1 : 0, 0);
    I.mixer.timeScale = u.frozen > 0 ? 0.15 : 1;
    if (I.glow) I.glow.emissiveIntensity = 0.5 + 0.4 * Math.sin(performance.now() / 150);
    if (I.cape) I.cape.rotation.x = -(0.12 + Math.min(1, sp / 1.2) * 0.55 + Math.sin(performance.now() / 260 + u.x) * 0.04);
    if (I.ring) { const r = 15 * (M.s || 1) * USC; I.ring.visible = true; I.ring.position.set(u.x, 0.4 + hAt(u.x, u.y), u.y); I.ring.scale.set(r, 1, r); I.ring.material.opacity = 0.75 + 0.25 * Math.sin(performance.now() / 400); }
    I.lx = u.x; I.ly = u.y;
  }
  function drop(I) {
    R3.three.scene.remove(I.root); if (I.ring) R3.three.scene.remove(I.ring);
    I.sm.material.dispose(); F.inst.delete(I.u);
  }
  // Nach allen Einheiten: Gestorbene spielen die Sterbe-Animation (2,5 s), Unsichtbare werden versteckt, Zeit läuft weiter.
  let last = 0;
  F.end = function () {
    const now = performance.now() / 1000, dt = Math.min(0.1, last ? now - last : 0); last = now;
    for (const I of F.inst.values()) {
      if (I.seen !== F.frame) {
        if (I.u.hp <= 0 && I.dead === 0 && I.seen === F.frame - 1 && F.on) { I.dead = now; play(I, 'Death01', true, 0.1, 1.3); if (I.ring) I.ring.visible = false; }
        if (I.dead && now - I.dead < 2.6) { I.root.visible = true; I.sm.material.userData.U.uFx.value.z = 0; }
        else { I.root.visible = false; if (I.ring) I.ring.visible = false; if (!I.dead && I.u.hp <= 0 || now - (I.dead || now) > 2.6) { if (F.frame - I.seen > 600) drop(I); } }
        if (!I.root.visible) continue;
      }
      I.mixer.update(dt);
    }
    F.frame++;
  };
  F.lift = u => { const I = F.inst.get(u); return I && I.root.visible && !I.dead ? 5 * USC : 0; };
  F.hideAll = function () { for (const I of F.inst.values()) { I.root.visible = false; if (I.ring) I.ring.visible = false; } };
  F.count = () => { let n = 0; for (const I of F.inst.values()) if (I.root.visible) n++; return n; };
  F.start = function () { if (window.THREE && THREE.GLTFLoader && THREE.cloneSkinned) loadClips(); };
  return F;
})();
FIG.start();
