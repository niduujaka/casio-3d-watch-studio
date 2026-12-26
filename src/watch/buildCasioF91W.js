import * as THREE from 'three';
import {
  createFaceplateTexture,
  createLiveLcdController,
  createBatteryTexture,
  createCasebackTexture,
  createClaspTexture,
  createFrostedMicroTexture,
} from './textures.js';

/**
 * Authentic Sculpted Casio F-91W Single-Piece Outer Case Silhouette
 * Includes tapered angled hooded lugs & sleek integrated side pusher shrouds
 * Matches official 33.2mm W x 38.2mm H Casio F-91W/F-91WS-8 blueprint!
 */
function makeSculptedF91WSilhouette(scale = 1.0) {
  const s = new THREE.Shape();
  const pts = [
    // Top narrow lug edge -> tapered right lug shoulder
    [-0.98, 1.91],
    [0.98, 1.91],
    [1.10, 1.56],
    [1.32, 1.38],
    // Upper-right chamfer
    [1.64, 0.96],
    // Smooth right side down to integrated bottom-right pusher guard
    [1.64, -0.34],
    [1.76, -0.44],
    [1.76, -0.76],
    [1.64, -0.84],
    // Lower-right chamfer -> tapered bottom lug
    [1.64, -0.96],
    [1.32, -1.38],
    [1.10, -1.56],
    [0.98, -1.91],
    [-0.98, -1.91],
    [-1.10, -1.56],
    [-1.32, -1.38],
    // Lower-left chamfer -> integrated bottom-left pusher guard
    [-1.64, -0.96],
    [-1.64, -0.84],
    [-1.76, -0.76],
    [-1.76, -0.44],
    [-1.64, -0.34],
    // Integrated top-left pusher guard
    [-1.64, 0.34],
    [-1.76, 0.44],
    [-1.76, 0.76],
    [-1.64, 0.84],
    // Upper-left chamfer -> top lug
    [-1.64, 0.96],
    [-1.32, 1.38],
    [-1.10, 1.56],
  ];

  s.moveTo(pts[0][0] * scale, pts[0][1] * scale);
  for (let i = 1; i < pts.length; i++) {
    s.lineTo(pts[i][0] * scale, pts[i][1] * scale);
  }
  s.closePath();
  return s;
}

function makeOctagonShape(w, h, chamfer) {
  const hw = w / 2;
  const hh = h / 2;
  const c = chamfer;
  const s = new THREE.Shape();
  s.moveTo(-hw + c, -hh);
  s.lineTo(hw - c, -hh);
  s.lineTo(hw, -hh + c);
  s.lineTo(hw, hh - c);
  s.lineTo(hw - c, hh);
  s.lineTo(-hw + c, hh);
  s.lineTo(-hw, hh - c);
  s.lineTo(-hw, -hh + c);
  s.closePath();
  return s;
}

function makeOctagonPath(w, h, chamfer) {
  const hw = w / 2;
  const hh = h / 2;
  const c = chamfer;
  const p = new THREE.Path();
  p.moveTo(-hw + c, -hh);
  p.lineTo(hw - c, -hh);
  p.lineTo(hw, -hh + c);
  p.lineTo(hw, hh - c);
  p.lineTo(hw - c, hh);
  p.lineTo(-hw + c, hh);
  p.lineTo(-hw, hh - c);
  p.lineTo(-hw, -hh + c);
  p.closePath();
  return p;
}

function makeOctagonExtrude(w, h, chamfer, depth, bevel = 0.03) {
  const shape = makeOctagonShape(w, h, chamfer);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

function makeOctagonFrame(w, h, chamfer, thickness, depth, bevel = 0.015) {
  const outer = makeOctagonShape(w, h, chamfer);
  const hole = makeOctagonPath(
    w - thickness * 2,
    h - thickness * 2,
    Math.max(0.05, chamfer - thickness * 0.85)
  );
  outer.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutBackSoft(t) {
  const c1 = 0.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/**
 * Build the sculpted Casio F-91WS-8 / F-91W Silver with instant dual-variant switching!
 */
export function buildCasioF91W() {
  const root = new THREE.Group();
  root.name = 'Casio_F91W_Dual';

  const microTex = createFrostedMicroTexture();

  // --- VARIANT MATERIALS ---
  // 1) F-91WS-8 Frosted Metallic Silver Resin Case (matches Cycles photoreal look cleanly in WebGL!)
  const matFrostCase = new THREE.MeshPhysicalMaterial({
    color: 0xbcc3cc,
    metalness: 0.56,
    roughness: 0.30,
    roughnessMap: microTex,
    bumpMap: microTex,
    bumpScale: 0.003,
    clearcoat: 0.42,
    clearcoatRoughness: 0.24,
  });

  const matJellyStrap = new THREE.MeshPhysicalMaterial({
    color: 0xc8d0da,
    metalness: 0.08,
    roughness: 0.16,
    transparent: true,
    opacity: 0.66,
    clearcoat: 0.92,
    clearcoatRoughness: 0.10,
    reflectivity: 0.9,
  });

  const matJellyRecess = new THREE.MeshPhysicalMaterial({
    color: 0x86909d,
    metalness: 0.12,
    roughness: 0.30,
    transparent: true,
    opacity: 0.78,
    clearcoat: 0.55,
  });

  // 2) F-91W Silver Mirror Chrome + Brushed Steel Chain
  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xe6e9ef,
    metalness: 0.98,
    roughness: 0.11,
  });

  const matBrushed = new THREE.MeshStandardMaterial({
    color: 0xc9ced6,
    metalness: 0.94,
    roughness: 0.27,
    bumpMap: microTex,
    bumpScale: 0.002,
  });

  const matDarkMetal = new THREE.MeshStandardMaterial({
    color: 0x454d58,
    metalness: 0.9,
    roughness: 0.34,
  });

  const matCrystal = new THREE.MeshPhysicalMaterial({
    color: 0xf8fbff,
    roughness: 0.03,
    metalness: 0.0,
    transparent: true,
    opacity: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 0.98,
    depthWrite: false,
  });

  const faceTexFrost = createFaceplateTexture('frost');
  const faceTexChrome = createFaceplateTexture('chrome');
  const matFaceplate = new THREE.MeshStandardMaterial({
    map: faceTexFrost,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.26,
    metalness: 0.22,
  });

  const lcd = createLiveLcdController();
  const matLcd = new THREE.MeshStandardMaterial({
    map: lcd.texture,
    roughness: 0.28,
    metalness: 0.08,
    emissive: new THREE.Color(0x18e05a),
    emissiveMap: lcd.texture,
    emissiveIntensity: 0.0,
  });

  const matResinWhite = new THREE.MeshStandardMaterial({ color: 0xf0efe9, roughness: 0.52 });
  const matPcbGreen = new THREE.MeshStandardMaterial({ color: 0x0f5c2e, roughness: 0.34, metalness: 0.12 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.95, roughness: 0.20 });
  const matCopper = new THREE.MeshStandardMaterial({ color: 0xc26a32, metalness: 0.9, roughness: 0.28 });
  const matEpoxy = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.16, metalness: 0.05 });
  const matLed = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: new THREE.Color(0x22c55e),
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const matZebra = new THREE.MeshStandardMaterial({ color: 0xd97387, roughness: 0.72 });
  const matRubber = new THREE.MeshStandardMaterial({ color: 0x16171b, roughness: 0.84 });
  const matBatteryTop = new THREE.MeshStandardMaterial({
    map: createBatteryTexture(),
    metalness: 0.88,
    roughness: 0.20,
  });
  const matCasebackFace = new THREE.MeshStandardMaterial({
    map: createCasebackTexture(),
    metalness: 0.88,
    roughness: 0.30,
  });
  const matClaspFace = new THREE.MeshStandardMaterial({
    map: createClaspTexture(),
    metalness: 0.88,
    roughness: 0.26,
  });

  const addShadow = (m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // Layer registry for smooth Disney staggered explode
  const layers = [];
  function createLayer(name, offset, phase) {
    const group = new THREE.Group();
    group.name = name;
    root.add(group);
    layers.push({ group, offset: new THREE.Vector3(...offset), phase });
    return group;
  }

  // Case meshes that swap material between 'frost' and 'chrome'
  const caseShellMeshes = [];

  // ==========================================================
  // 01. FLUSH BEVELED ACRYLIC CRYSTAL (large sleek proportion!)
  // ==========================================================
  const grpCrystal = createLayer('01_Crystal', [0, 0, 2.75], [0.0, 0.58]);
  const crystalMesh = new THREE.Mesh(
    makeOctagonExtrude(2.86, 2.40, 0.36, 0.045, 0.014),
    matCrystal
  );
  crystalMesh.position.z = 0.455;
  grpCrystal.add(crystalMesh);

  // ==========================================================
  // 02. PRINTED FACEPLATE MASK (large airy official Casio ratio)
  // ==========================================================
  const grpFace = createLayer('02_Faceplate', [0, 0, 1.95], [0.06, 0.64]);
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.84, 2.38), matFaceplate);
  faceMesh.position.z = 0.418;
  grpFace.add(faceMesh);

  // ==========================================================
  // 03. SCULPTED SINGLE-PIECE F-91W CASE BODY + STEPPED BEZEL
  // ==========================================================
  const grpCase = createLayer('03_Case', [0, 0, 0.72], [0.12, 0.72]);

  // Main sculpted silhouette with central hollow chamber for Module 593
  const mainShape = makeSculptedF91WSilhouette(1.0);
  mainShape.holes.push(makeOctagonPath(2.74, 2.30, 0.35));
  const mainBodyGeo = new THREE.ExtrudeGeometry(mainShape, {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.06,
    bevelSegments: 5,
  });
  mainBodyGeo.center();
  const mainBody = addShadow(new THREE.Mesh(mainBodyGeo, matFrostCase));
  mainBody.position.z = 0.02;
  grpCase.add(mainBody);
  caseShellMeshes.push(mainBody);

  // Sleek stepped upper bezel rim (thin, authentic F-91W profile!)
  const upperRim = addShadow(
    new THREE.Mesh(makeOctagonFrame(3.16, 2.70, 0.44, 0.16, 0.12, 0.032), matFrostCase)
  );
  upperRim.position.z = 0.35;
  grpCase.add(upperRim);
  caseShellMeshes.push(upperRim);

  // Authentic stepped horizontal lug groove lines (visible right below/above bezel in Casio photo!)
  const ridgeGeo = new THREE.BoxGeometry(2.14, 0.09, 0.18);
  const ridgeTop = addShadow(new THREE.Mesh(ridgeGeo, matFrostCase));
  ridgeTop.position.set(0, 1.50, 0.24);
  const ridgeBot = addShadow(new THREE.Mesh(ridgeGeo, matFrostCase));
  ridgeBot.position.set(0, -1.50, 0.24);
  grpCase.add(ridgeTop, ridgeBot);
  caseShellMeshes.push(ridgeTop, ridgeBot);

  // Spring bars tucked cleanly inside tapered lugs
  const barGeo = new THREE.CylinderGeometry(0.042, 0.042, 1.82, 16);
  barGeo.rotateZ(Math.PI / 2);
  const barTop = new THREE.Mesh(barGeo, matDarkMetal);
  barTop.position.set(0, 1.78, -0.05);
  const barBot = new THREE.Mesh(barGeo, matDarkMetal);
  barBot.position.set(0, -1.78, -0.05);
  grpCase.add(barTop, barBot);

  // ==========================================================
  // 04. THREE INTERACTIVE STAINLESS STEEL PUSHERS
  // ==========================================================
  const grpPushers = createLayer('04_Pushers', [0, 0, 0.72], [0.15, 0.75]);
  const pushers = {};

  for (const spec of [
    { id: 'LIGHT', x: -1.86, y: 0.60, dir: -1 },
    { id: 'MODE', x: -1.86, y: -0.60, dir: -1 },
    { id: 'START', x: 1.86, y: -0.60, dir: 1 },
  ]) {
    const pGroup = new THREE.Group();
    pGroup.position.set(spec.x, spec.y, 0.0);
    pGroup.userData = { pusherId: spec.id, baseX: spec.x, dir: spec.dir };

    // Rounded pill-head stainless pusher cap
    const capGeo = new THREE.CylinderGeometry(0.11, 0.115, 0.14, 24);
    capGeo.rotateZ(Math.PI / 2);
    const cap = addShadow(new THREE.Mesh(capGeo, matChrome));
    cap.userData = { pusherId: spec.id };

    const stemGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.28, 16);
    stemGeo.rotateZ(Math.PI / 2);
    const stem = new THREE.Mesh(stemGeo, matDarkMetal);
    stem.position.x = -spec.dir * 0.17;
    stem.userData = { pusherId: spec.id };

    pGroup.add(cap, stem);
    grpPushers.add(pGroup);
    pushers[spec.id] = pGroup;
  }

  // ==========================================================
  // 05. RECESSED LIVE TN-LCD + PINK ZEBRA ELASTOMER STRIPS
  // ==========================================================
  const grpLcd = createLayer('05_LCD', [0, 0, 1.18], [0.18, 0.78]);
  const lcdBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.10, 0.07), matDarkMetal));
  lcdBody.position.set(0, 0.0, 0.34);
  grpLcd.add(lcdBody);

  const lcdScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.06, 1.04), matLcd);
  lcdScreen.position.set(0, 0.0, 0.382);
  grpLcd.add(lcdScreen);

  const zebraGeo = new THREE.BoxGeometry(1.84, 0.10, 0.14);
  const zTop = addShadow(new THREE.Mesh(zebraGeo, matZebra));
  zTop.position.set(0, 0.56, 0.22);
  const zBot = addShadow(new THREE.Mesh(zebraGeo, matZebra));
  zBot.position.set(0, -0.56, 0.22);
  grpLcd.add(zTop, zBot);

  // ==========================================================
  // 06. MODULE 593 WHITE RESIN CARRIER + GREEN LED + QUARTZ
  // ==========================================================
  const grpCarrier = createLayer('06_Carrier', [0, 0, -0.58], [0.22, 0.82]);
  const carrierBody = addShadow(
    new THREE.Mesh(makeOctagonExtrude(2.58, 2.24, 0.28, 0.20, 0.02), matResinWhite)
  );
  carrierBody.position.z = 0.07;
  grpCarrier.add(carrierBody);

  const ledMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.12), matLed);
  ledMesh.position.set(-1.04, 0.02, 0.20);
  grpCarrier.add(ledMesh);

  const qGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.48, 20);
  qGeo.rotateZ(Math.PI / 2);
  const quartz = addShadow(new THREE.Mesh(qGeo, matChrome));
  quartz.position.set(0.84, 0.52, 0.19);
  grpCarrier.add(quartz);

  // ==========================================================
  // 07. MODULE 593 GREEN PCB + COB IC + GOLD PADS
  // ==========================================================
  const grpPcb = createLayer('07_PCB', [0, 0, -1.32], [0.26, 0.86]);
  const pcbBoard = addShadow(
    new THREE.Mesh(makeOctagonExtrude(2.46, 2.14, 0.26, 0.07, 0.008), matPcbGreen)
  );
  pcbBoard.position.z = -0.09;
  grpPcb.add(pcbBoard);

  const cobGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.08, 28);
  cobGeo.rotateX(Math.PI / 2);
  const cob = new THREE.Mesh(cobGeo, matEpoxy);
  cob.position.set(-0.50, -0.18, -0.14);
  grpPcb.add(cob);

  const padGeo = new THREE.BoxGeometry(0.14, 0.20, 0.02);
  for (let i = -2; i <= 2; i++) {
    const px = i * 0.36;
    const pT = new THREE.Mesh(padGeo, matGold);
    pT.position.set(px, 0.78, -0.045);
    const pB = new THREE.Mesh(padGeo, matGold);
    pB.position.set(px, -0.78, -0.045);
    grpPcb.add(pT, pB);
  }

  const coilGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.08, 24);
  coilGeo.rotateX(Math.PI / 2);
  const coil = new THREE.Mesh(coilGeo, matCopper);
  coil.position.set(-0.60, 0.40, -0.14);
  grpPcb.add(coil);

  // ==========================================================
  // 08. CR2016 LITHIUM COIN CELL
  // ==========================================================
  const grpBattery = createLayer('08_Battery', [0, 0, -2.05], [0.28, 0.90]);
  const battGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.13, 48);
  battGeo.rotateX(Math.PI / 2);
  const batt = addShadow(new THREE.Mesh(battGeo, [matChrome, matBatteryTop, matBatteryTop]));
  batt.position.set(0.30, -0.04, -0.23);
  grpBattery.add(batt);

  const clipBar = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.24, 0.03), matBrushed));
  clipBar.position.set(0.30, -0.04, -0.31);
  grpBattery.add(clipBar);

  // ==========================================================
  // 09. RUBBER WATER-RESIST O-RING GASKET
  // ==========================================================
  const grpGasket = createLayer('09_Gasket', [0, 0, -2.62], [0.16, 0.76]);
  const gasket = new THREE.Mesh(makeOctagonFrame(2.86, 2.52, 0.38, 0.06, 0.045, 0.01), matRubber);
  gasket.position.z = -0.33;
  grpGasket.add(gasket);

  // ==========================================================
  // 10. BRUSHED STAINLESS STEEL CASEBACK
  // ==========================================================
  const grpCaseback = createLayer('10_Caseback', [0, 0, -3.25], [0.08, 0.66]);
  const backBody = addShadow(
    new THREE.Mesh(makeOctagonExtrude(2.96, 2.62, 0.42, 0.08, 0.015), matBrushed)
  );
  backBody.position.z = -0.38;
  grpCaseback.add(backBody);

  const backLabel = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 2.26), matCasebackFace);
  backLabel.position.z = -0.438;
  backLabel.rotation.y = Math.PI;
  grpCaseback.add(backLabel);

  // ==========================================================
  // 11. FOUR CORNER PHILLIPS SCREWS
  // ==========================================================
  const grpScrews = createLayer('11_Screws', [0, 0, -4.08], [0.0, 0.52]);
  const screwHeadGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.06, 18);
  screwHeadGeo.rotateX(Math.PI / 2);
  const screwShaftGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.15, 14);
  screwShaftGeo.rotateX(Math.PI / 2);
  for (const [sx, sy] of [
    [-1.12, 0.98],
    [1.12, 0.98],
    [-1.12, -0.98],
    [1.12, -0.98],
  ]) {
    const sg = new THREE.Group();
    sg.position.set(sx, sy, -0.44);
    sg.add(new THREE.Mesh(screwHeadGeo, matChrome));
    const shaft = new THREE.Mesh(screwShaftGeo, matDarkMetal);
    shaft.position.z = 0.08;
    sg.add(shaft);
    grpScrews.add(sg);
  }

  // ==========================================================
  // 12, 13 & 14. DUAL SWITCHABLE STRAPS (Frost Jelly Resin OR Steel Chain)
  // ==========================================================
  const grpStrapTop = createLayer('12_StrapTop', [0, 0.92, 0.15], [0.14, 0.74]);
  const grpStrapBot = createLayer('13_StrapBot', [0, -0.92, 0.15], [0.14, 0.74]);
  const grpClasp = createLayer('14_Clasp', [0, 0, -1.65], [0.08, 0.68]);

  const CLASP_Z = -5.15;
  const CLASP_HALF = 0.78;

  // Sub-groups so we can toggle Frost Jelly <-> Steel Chain cleanly in 1 click!
  const jellyTop = new THREE.Group();
  const jellyBot = new THREE.Group();
  const jellyBuckle = new THREE.Group();
  const steelTop = new THREE.Group();
  const steelBot = new THREE.Group();
  const steelClasp = new THREE.Group();

  grpStrapTop.add(jellyTop, steelTop);
  grpStrapBot.add(jellyBot, steelBot);
  grpClasp.add(jellyBuckle, steelClasp);

  function getStrapCurve(dir) {
    return new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, dir * 1.78, -0.05),
      new THREE.Vector3(0, dir * 3.10, -0.14),
      new THREE.Vector3(0, dir * 3.00, CLASP_Z + 0.10),
      new THREE.Vector3(0, dir * (CLASP_HALF - 0.04), CLASP_Z)
    );
  }

  function makeFrameBasis(p0, p1) {
    const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
    const tangent = new THREE.Vector3().subVectors(p1, p0);
    const len = tangent.length();
    tangent.normalize();
    const outward = new THREE.Vector3(0, mid.y, mid.z - CLASP_Z * 0.48).normalize();
    const xAxis = new THREE.Vector3(1, 0, 0);
    const yAxis = tangent.clone();
    const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
    if (zAxis.dot(outward) < 0) {
      yAxis.negate();
      zAxis.negate();
    }
    return { mid, len, rotMat: new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis) };
  }

  // --- A) CONTINUOUS SILKY-SMOOTH CASIO F-91WS-8 TRANSLUCENT JELLY STRAP ---
  function createSmoothStrapRibbon(curve, steps = 64) {
    const pts = curve.getSpacedPoints(steps);
    // Rounded 8-point cross-section profile (smooth beveled strap edges, zero boxy seams!)
    const prof = [
      [-0.5, -0.35],
      [-0.44, -0.5],
      [0.44, -0.5],
      [0.5, -0.35],
      [0.5, 0.35],
      [0.44, 0.5],
      [-0.44, 0.5],
      [-0.5, 0.35],
    ];
    const P = prof.length;
    const positions = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = pts[i];
      const pPrev = pts[Math.max(0, i - 1)];
      const pNext = pts[Math.min(steps, i + 1)];
      const tangent = new THREE.Vector3().subVectors(pNext, pPrev).normalize();
      const outward = new THREE.Vector3(0, p.y, p.z - CLASP_Z * 0.48).normalize();
      const xAxis = new THREE.Vector3(1, 0, 0);
      const zAxis = new THREE.Vector3().crossVectors(xAxis, tangent).normalize();
      if (zAxis.dot(outward) < 0) zAxis.negate();

      // Authentic smooth Casio taper (20.4mm near lugs -> 15.8mm at buckle)
      const flare = Math.exp(-t * 9.0) * 0.24;
      const w = 1.82 - t * 0.24 + flare;
      const thick = 0.165 + Math.exp(-t * 7.0) * 0.075;

      for (let k = 0; k < P; k++) {
        const vx = p.x + prof[k][0] * w;
        const vy = p.y + zAxis.y * (prof[k][1] * thick);
        const vz = p.z + zAxis.z * (prof[k][1] * thick);
        positions.push(vx, vy, vz);
      }
    }

    for (let i = 0; i < steps; i++) {
      const a = i * P;
      const b = (i + 1) * P;
      for (let k = 0; k < P; k++) {
        const nk = (k + 1) % P;
        indices.push(a + k, a + nk, b + nk);
        indices.push(a + k, b + nk, b + k);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildJellyResinSide(parent, dir) {
    const curve = getStrapCurve(dir);

    // 1. Single seamless continuous curved translucent jelly ribbon!
    const ribbon = addShadow(new THREE.Mesh(createSmoothStrapRibbon(curve, 64), matJellyStrap));
    parent.add(ribbon);

    // 2. Molded accordion ribs + recessed slots ONLY on the first 5 lug steps
    const segs = 26;
    const pts = curve.getSpacedPoints(segs);
    for (let i = 1; i <= 5; i++) {
      const { mid, len, rotMat } = makeFrameBasis(pts[i], pts[i + 1]);
      const t = i / (segs - 1);
      const w = 1.98 - t * 0.35;
      const thick = 0.22;

      const ribGroup = new THREE.Group();
      ribGroup.position.copy(mid);
      ribGroup.quaternion.setFromRotationMatrix(rotMat);

      const rib = addShadow(
        new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, len * 0.44, thick * 1.18), matJellyStrap)
      );
      rib.position.z = 0.032;
      ribGroup.add(rib);

      const slotGeo = new THREE.BoxGeometry(w * 0.23, len * 0.20, 0.035);
      const sL = new THREE.Mesh(slotGeo, matJellyRecess);
      sL.position.set(-w * 0.21, 0, thick * 0.62);
      const sR = new THREE.Mesh(slotGeo, matJellyRecess);
      sR.position.set(w * 0.21, 0, thick * 0.62);
      ribGroup.add(sL, sR);

      parent.add(ribGroup);
    }

    // 3. Subtle recessed buckle adjustment holes on bottom strap
    if (dir === -1) {
      for (let i = 10; i <= 21; i += 2) {
        const { mid, rotMat } = makeFrameBasis(pts[i], pts[i + 1]);
        const hGroup = new THREE.Group();
        hGroup.position.copy(mid);
        hGroup.quaternion.setFromRotationMatrix(rotMat);
        const hole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.18), matJellyRecess);
        hGroup.add(hole);
        parent.add(hGroup);
      }
    }

    // 4. Smooth translucent strap keeper loop on top half
    if (dir === 1) {
      const kIdx = 18;
      const { mid, rotMat } = makeFrameBasis(pts[kIdx], pts[kIdx + 1]);
      const keeper = new THREE.Group();
      keeper.position.copy(mid);
      keeper.quaternion.setFromRotationMatrix(rotMat);
      const loopFrame = addShadow(
        new THREE.Mesh(makeOctagonFrame(1.76, 0.44, 0.08, 0.10, 0.34, 0.02), matJellyStrap)
      );
      loopFrame.rotation.x = Math.PI / 2;
      keeper.add(loopFrame);
      parent.add(keeper);
    }
  }

  buildJellyResinSide(jellyTop, 1);
  buildJellyResinSide(jellyBot, -1);

  // Translucent silver resin pin-buckle at back
  const buckleFrame = addShadow(
    new THREE.Mesh(makeOctagonFrame(1.86, 1.56, 0.18, 0.22, 0.22, 0.03), matFrostCase)
  );
  buckleFrame.position.set(0, 0, CLASP_Z - 0.04);
  const buckleTang = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.38, 0.09), matChrome));
  buckleTang.position.set(0, 0, CLASP_Z - 0.02);
  const bucklePin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.72, 14).rotateZ(Math.PI / 2),
    matChrome
  );
  bucklePin.position.set(0, CLASP_HALF - 0.1, CLASP_Z);
  jellyBuckle.add(buckleFrame, buckleTang, bucklePin);

  // --- B) STAINLESS STEEL 3-ROW FOLDED-LINK BRACELET + CASIO FOLDING CLASP ---
  function buildSteelChainSide(parent, dir) {
    const curve = getStrapCurve(dir);
    const linkCount = 13;
    const pts = curve.getSpacedPoints(linkCount);

    const endLink = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.34, 0.28), matBrushed));
    endLink.position.set(0, dir * 1.80, -0.05);
    parent.add(endLink);

    for (let i = 0; i < linkCount; i++) {
      const { mid, len, rotMat } = makeFrameBasis(pts[i], pts[i + 1]);
      const t = i / (linkCount - 1);
      const totalW = 1.88 - t * 0.36;
      const linkLen = len * 0.92;
      const linkThick = 0.20;
      const outerW = totalW * 0.305;
      const midW = totalW * 0.31;
      const gap = 0.034;

      const linkGroup = new THREE.Group();
      linkGroup.position.copy(mid);
      linkGroup.quaternion.setFromRotationMatrix(rotMat);

      const outerGeo = new THREE.BoxGeometry(outerW, linkLen, linkThick);
      const leftLink = addShadow(new THREE.Mesh(outerGeo, matBrushed));
      leftLink.position.x = -(midW / 2 + gap + outerW / 2);
      const rightLink = addShadow(new THREE.Mesh(outerGeo, matBrushed));
      rightLink.position.x = midW / 2 + gap + outerW / 2;

      const midLink = addShadow(
        new THREE.Mesh(new THREE.BoxGeometry(midW, linkLen * 0.95, linkThick * 1.12), matChrome)
      );
      midLink.position.z = 0.015;

      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, totalW * 0.94, 10).rotateZ(Math.PI / 2),
        matDarkMetal
      );
      pin.position.y = -linkLen * 0.5;

      linkGroup.add(leftLink, rightLink, midLink, pin);
      parent.add(linkGroup);
    }
  }

  buildSteelChainSide(steelTop, 1);
  buildSteelChainSide(steelBot, -1);

  const claspCover = addShadow(
    new THREE.Mesh(new THREE.BoxGeometry(1.60, CLASP_HALF * 2 + 0.16, 0.26), matBrushed)
  );
  claspCover.position.set(0, 0, CLASP_Z - 0.05);
  const claspFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.50, CLASP_HALF * 2 + 0.06),
    matClaspFace
  );
  claspFace.position.set(0, 0, CLASP_Z - 0.185);
  claspFace.rotation.y = Math.PI;
  const flangeGeo = new THREE.BoxGeometry(0.07, CLASP_HALF * 2 + 0.16, 0.32);
  const flangeL = addShadow(new THREE.Mesh(flangeGeo, matChrome));
  flangeL.position.set(-0.80, 0, CLASP_Z - 0.01);
  const flangeR = addShadow(new THREE.Mesh(flangeGeo, matChrome));
  flangeR.position.set(0.80, 0, CLASP_Z - 0.01);
  const innerBlade = addShadow(
    new THREE.Mesh(new THREE.BoxGeometry(1.40, CLASP_HALF * 1.75, 0.08), matDarkMetal)
  );
  innerBlade.position.set(0, 0, CLASP_Z + 0.11);
  steelClasp.add(claspCover, claspFace, flangeL, flangeR, innerBlade);

  // --- VARIANT & STRAP SWITCHERS ---
  const matBlackResin = new THREE.MeshStandardMaterial({
    color: 0x1b1d21,
    metalness: 0.04,
    roughness: 0.62,
  });
  const matBlackRecess = new THREE.MeshStandardMaterial({
    color: 0x0f1013,
    metalness: 0.02,
    roughness: 0.78,
  });

  function applyResinMaterial(isBlack) {
    for (const grp of [jellyTop, jellyBot, jellyBuckle]) {
      grp.traverse((obj) => {
        if (!obj.isMesh) return;
        if (obj.material === matJellyStrap || obj.material === matBlackResin) {
          obj.material = isBlack ? matBlackResin : matJellyStrap;
        } else if (obj.material === matJellyRecess || obj.material === matBlackRecess) {
          obj.material = isBlack ? matBlackRecess : matJellyRecess;
        }
      });
    }
  }

  function setStrapType(strap) {
    const isSteel = strap === 'steel';
    const isResin = strap === 'resin';
    jellyTop.visible = !isSteel;
    jellyBot.visible = !isSteel;
    jellyBuckle.visible = !isSteel;

    steelTop.visible = isSteel;
    steelBot.visible = isSteel;
    steelClasp.visible = isSteel;

    if (!isSteel) {
      applyResinMaterial(isResin);
    }
  }

  function setVariant(variant) {
    const isFrost = variant === 'frost';
    const isResinEdition = variant === 'resin';
    for (const m of caseShellMeshes) {
      m.material = isFrost || isResinEdition ? matFrostCase : matChrome;
    }
    matFaceplate.map = isFrost ? faceTexFrost : faceTexChrome;
    matFaceplate.metalness = isFrost ? 0.22 : 0.08;
    matFaceplate.needsUpdate = true;
    setStrapType(isResinEdition ? 'resin' : isFrost ? 'jelly' : 'steel');
  }

  // Default to the official #03 F-91WM-7ADF (Metallic Silver Case + Black Resin Strap)!
  setVariant('resin');

  // --- EXPLODE EVALUATOR ---
  function setExplodeProgress(progress) {
    const p = clamp01(progress);
    for (const layer of layers) {
      const [start, end] = layer.phase;
      const localT = clamp01((p - start) / (end - start));
      const eased = localT === 0 || localT === 1 ? localT : easeOutBackSoft(localT);
      layer.group.position.copy(layer.offset).multiplyScalar(eased);
    }
  }

  const calloutAnchors = [
    { num: '01', label: 'ACRYLIC CRYSTAL & MASK', obj: grpCrystal, local: new THREE.Vector3(1.55, 0.85, 0.45) },
    { num: '02', label: 'TN-LCD & ZEBRA STRIPS', obj: grpLcd, local: new THREE.Vector3(-1.45, 0.35, 0.35) },
    { num: '03', label: 'SCULPTED F-91W CASE', obj: grpCase, local: new THREE.Vector3(1.75, 1.05, 0.15) },
    { num: '04', label: 'MODULE 593 PCB · 32.768kHz', obj: grpPcb, local: new THREE.Vector3(-1.45, -0.55, -0.1) },
    { num: '05', label: 'CR2016 LITHIUM 3V CELL', obj: grpBattery, local: new THREE.Vector3(1.25, -0.25, -0.25) },
    { num: '06', label: 'STEEL CASEBACK & SCREWS', obj: grpCaseback, local: new THREE.Vector3(-1.55, -0.95, -0.42) },
  ];

  function setLedGlow(intensity) {
    matLcd.emissiveIntensity = intensity * 0.85;
    matLed.emissiveIntensity = 0.35 + intensity * 4.5;
  }

  return {
    root,
    lcd,
    pushers,
    calloutAnchors,
    setExplodeProgress,
    setLedGlow,
    setVariant,
    setStrapType,
  };
}
