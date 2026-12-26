import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildCasioF91W } from './buildCasioF91W.js';
import { createBatteryTexture, createFrostedMicroTexture } from './textures.js';
import {
  createDynamicLcdController,
  createDigitalFaceplateTexture,
  createAnalogDialTexture,
  createDiverBezelTexture,
  createCalculatorKeypadTexture,
  createWs1500LiveController,
  createWs1500ArmorTextTexture,
  createTacticalArmorTextTexture,
  createAq800StrangerDialTexture,
  createAq800LowerPanelTexture,
  createLtpV007TankDialTexture,
  createAq240EmeraldDialTexture,
  createA158FaceplateTexture,
  createStrapPbrTextures,
  createGenericCasebackTexture,
  createWatchClaspTexture,
} from './dialTextures.js';
import { getDedicatedDialTexture } from './dedicatedDials.js';

const gltfLoader = new GLTFLoader();

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function easeOutBackSoft(t) {
  const c1 = 1.05;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/**
 * Sculpted 3D Metallic Watch Hands (Dauphine/Baton beveled profile + lume strip)
 */
function buildAnalogHands(parent, { radius, handColor, accentColor, centerY = 0, z = 0.30, twoHandsOnly = false, slim = false }) {
  const matHand = new THREE.MeshStandardMaterial({
    color: handColor || '#f2f2f2',
    metalness: 0.88,
    roughness: 0.18,
  });
  const matLume = new THREE.MeshStandardMaterial({
    color: '#f0fdf4',
    emissive: '#34d399',
    emissiveIntensity: 0.0,
    roughness: 0.35,
  });
  const matSec = new THREE.MeshStandardMaterial({
    color: accentColor || '#e11d48',
    metalness: 0.78,
    roughness: 0.22,
  });

  const pivot = new THREE.Group();
  pivot.position.set(0, centerY, z);
  parent.add(pivot);

  const wScale = slim ? 0.58 : 1.0;

  // Tapered Hour hand
  const hourGroup = new THREE.Group();
  const hLen = radius * (slim ? 0.62 : 0.54);
  const hShape = new THREE.Shape();
  hShape.moveTo(-0.065 * wScale, -0.10);
  hShape.lineTo(0.065 * wScale, -0.10);
  hShape.lineTo(0.036 * wScale, hLen);
  hShape.lineTo(0, hLen + 0.08);
  hShape.lineTo(-0.036 * wScale, hLen);
  hShape.closePath();
  const hGeo = new THREE.ExtrudeGeometry(hShape, { depth: 0.020, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2 });
  const hMesh = new THREE.Mesh(hGeo, matHand);
  hMesh.castShadow = true;
  const hLume = new THREE.Mesh(new THREE.BoxGeometry(0.034 * wScale, hLen * 0.56, 0.032), matLume);
  hLume.position.set(0, hLen * 0.52, 0.012);
  hourGroup.add(hMesh, hLume);
  pivot.add(hourGroup);

  // Tapered Minute hand
  const minGroup = new THREE.Group();
  minGroup.position.z = 0.040;
  const mLen = radius * (slim ? 0.88 : 0.79);
  const mShape = new THREE.Shape();
  mShape.moveTo(-0.050 * wScale, -0.12);
  mShape.lineTo(0.050 * wScale, -0.12);
  mShape.lineTo(0.026 * wScale, mLen);
  mShape.lineTo(0, mLen + 0.09);
  mShape.lineTo(-0.026 * wScale, mLen);
  mShape.closePath();
  const mGeo = new THREE.ExtrudeGeometry(mShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2 });
  const mMesh = new THREE.Mesh(mGeo, matHand);
  mMesh.castShadow = true;
  const mLume = new THREE.Mesh(new THREE.BoxGeometry(0.026 * wScale, mLen * 0.58, 0.028), matLume);
  mLume.position.set(0, mLen * 0.54, 0.010);
  minGroup.add(mMesh, mLume);
  pivot.add(minGroup);

  // Sleek Second hand with counterweight (omitted on 2-hand ana-digi like AQ-800!)
  const secGroup = new THREE.Group();
  secGroup.position.z = 0.080;
  if (!twoHandsOnly) {
    const sLen = radius * 0.87;
    const sNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.022, sLen + 0.28, 0.016), matSec);
    sNeedle.position.y = sLen * 0.42 - 0.10;
    const sCounter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.02, 16).rotateX(Math.PI / 2),
      matSec
    );
    sCounter.position.y = -0.18;
    secGroup.add(sNeedle, sCounter);
    pivot.add(secGroup);
  }

  // Polished center pinion cap
  const capR = slim ? 0.064 : 0.088;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(capR, capR * 1.15, 0.11, 24).rotateX(Math.PI / 2),
    matHand
  );
  cap.position.z = 0.046;
  pivot.add(cap);

  return {
    pivot,
    setLume(v) {
      matLume.emissiveIntensity = v * 2.2;
    },
    update(now, smoothSweep = false) {
      const ms = now.getMilliseconds();
      const s = now.getSeconds() + (smoothSweep ? ms / 1000 : 0);
      const m = now.getMinutes() + s / 60;
      const h = (now.getHours() % 12) + m / 60;
      hourGroup.rotation.z = -(h / 12) * Math.PI * 2;
      minGroup.rotation.z = -(m / 60) * Math.PI * 2;
      secGroup.rotation.z = -(s / 60) * Math.PI * 2;
    },
  };
}

/**
 * Loads the real Blender 5.2 exported .glb model for any of the 40 Casio watches,
 * binds crisp live LCD / analog dial / diver bezel / caseback textures,
 * attaches real-time moving 3D hands, and wires Exploded View + clickable 3D pushers!
 */
export async function loadWatchBySpec(spec) {
  // Hero F-91W keeps its ultra-detailed interactive Module 593 + Frost/Steel switcher
  // (unless overridden by a custom uploaded GLB or custom CRUD colors!)
  if (spec.archetype === 'f91w_hero' && !spec.glbUrl && !spec.customColors) {
    const f91 = buildCasioF91W();
    return {
      root: f91.root,
      pushers: f91.pushers,
      calloutAnchors: f91.calloutAnchors,
      setExplodeProgress: f91.setExplodeProgress,
      setLedGlow: f91.setLedGlow,
      setVariant: f91.setVariant,
      setStrapType: f91.setStrapType,
      isHeroF91W: true,
      updateTime(params) {
        f91.lcd.update(params);
        f91.setLedGlow(params.lightIntensity || 0);
      },
      dispose() {
        disposeGroup(f91.root);
      },
    };
  }

  // Load custom uploaded GLB, cloned baseModelId GLB, or default watch ID GLB
  const basePath = spec.glbUrl
    ? spec.glbUrl
    : `/models/casio/${spec.baseModelId || spec.id}.glb`;
  const url = `${basePath}${basePath.includes('?') ? '&' : '?'}t=${Date.now()}`;
  const gltf = await gltfLoader.loadAsync(url);

  const root = new THREE.Group();
  const glbRoot = gltf.scene;
  root.add(glbRoot);

  // Auto-normalize arbitrary external uploaded .glb models so they fit the stage nicely
  if (spec.glbUrl) {
    const rawBox = new THREE.Box3().setFromObject(glbRoot);
    const rawSize = new THREE.Vector3();
    const rawCenter = new THREE.Vector3();
    rawBox.getSize(rawSize);
    rawBox.getCenter(rawCenter);
    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
    if (maxDim > 0 && (maxDim > 10 || maxDim < 1.5)) {
      const s = 5.2 / maxDim;
      glbRoot.scale.multiplyScalar(s);
      glbRoot.position.sub(rawCenter.multiplyScalar(s));
    }
  }

  // Track original materials & dynamic customizer materials for universal Case/Strap finish switcher
  const origMats = new Map();
  const dynamicMats = new Set();
  const caseMeshes = [];
  const strapMeshes = [];
  const claspMeshes = [];
  const CASE_NAMES = new Set([
    'Case', 'Bezel', 'BezelLower', 'Lugs', 'CrownGuards',
    'Ring_Shank', 'Ring_ShoulderRibs', 'ScrewRings', 'ScrewSlots',
  ]);
  const STRAP_NAMES = new Set([
    'Strap_Body', 'Strap_Keeper', 'Strap_Details',
    'Strap_Links_Brushed', 'Strap_Links_Polished', 'Strap_Links_Groove',
  ]);
  const CLASP_NAMES = new Set([
    'Clasp_Cover', 'Clasp_Blade', 'Clasp_Flanges', 'Clasp_Buckle', 'Strap_Buckle',
  ]);

  // Locate named Blender parts inside the exported GLB
  const parts = {};
  const pushers = {};
  glbRoot.traverse((obj) => {
    if (obj.name) {
      parts[obj.name] = obj;
    }
    if (obj.isMesh) {
      const isGlass = obj.name === 'Crystal';
      obj.castShadow = !isGlass;
      obj.receiveShadow = !isGlass;

      // Upgrade Crystal material to crystal-clear optical watch glass
      if (isGlass) {
        obj.material = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.14,
          roughness: 0.03,
          metalness: 0.06,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 1.8,
          depthWrite: false,
        });
      }
      // Apply authentic procedural PBR surface texture (croco leather, woven field nylon, matte resin grain)
      if (obj.name === 'Strap_Body' && spec.strapStyle) {
        const { mapTex, bumpTex } = createStrapPbrTextures(spec.strapStyle, spec.strapColor);
        const isCroco = spec.strapStyle === 'croco_leather';
        const isCloth = spec.strapStyle === 'field_cloth';
        const isLeather = spec.strapStyle === 'smooth_leather' || isCroco;
        obj.material = new THREE.MeshStandardMaterial({
          map: mapTex,
          bumpMap: bumpTex,
          bumpScale: isCroco ? 0.045 : isCloth ? 0.032 : isLeather ? 0.016 : 0.018,
          roughness: isCroco ? 0.28 : isCloth ? 0.88 : isLeather ? 0.56 : 0.88,
          metalness: isCroco ? 0.08 : isLeather ? 0.02 : 0.0,
        });
      }

      // Live Admin CRUD color override for cloned/edited watches
      if (spec.customColors && obj.material && !isGlass) {
        const isCasePart = obj.name === 'Case' || obj.name === 'Bezel' || obj.name === 'Lugs' || obj.name === 'CrownGuards';
        const isStrapPart =
          obj.name === 'Strap_Keeper' ||
          obj.name === 'Strap_Links_Brushed' ||
          obj.name === 'Strap_Links_Polished' ||
          obj.name === 'Ring_Shank' ||
          obj.name === 'Clasp_Cover';
        if (isCasePart && spec.caseColor) {
          obj.material = obj.material.clone();
          obj.material.color = new THREE.Color(spec.caseColor);
        } else if (isStrapPart && spec.strapColor) {
          obj.material = obj.material.clone();
          obj.material.color = new THREE.Color(spec.strapColor);
        }
      }

      // Register meshes for universal live Case Finish & Strap Material preview
      if (!isGlass) {
        if (CASE_NAMES.has(obj.name)) {
          caseMeshes.push(obj);
          origMats.set(obj.uuid, obj.material);
        } else if (STRAP_NAMES.has(obj.name)) {
          strapMeshes.push(obj);
          origMats.set(obj.uuid, obj.material);
        } else if (CLASP_NAMES.has(obj.name)) {
          claspMeshes.push(obj);
          origMats.set(obj.uuid, obj.material);
        }
      }
    }
    // Register clickable 3D pushers / crown
    if (obj.name && obj.name.startsWith('Pusher_')) {
      const id = obj.name.replace('Pusher_', '');
      const box = new THREE.Box3().setFromObject(obj);
      const center = new THREE.Vector3();
      box.getCenter(center);
      obj.userData.baseX = obj.position.x;
      obj.userData.dir = center.x >= 0 ? 1 : -1;
      obj.userData.pusherId = id;
      obj.traverse((c) => {
        c.userData.pusherId = id;
      });
      pushers[id] = obj;
    }
  });

  // --- BIND HIGH-DPI DYNAMIC TEXTURES ONTO BLENDER UV-MAPPED PLANES ---
  const arch = spec.archetype;
  const isAnalog = arch === 'round_analog' || arch === 'tank_analog' || arch === 'tactical_round_analog';
  const isAnaDigi = arch === 'anadigi_rect' || arch === 'cushion_anadigi' || arch === 'round_anadigi' || arch === 'tactical_round_anadigi' || arch === 'aq800_stranger';
  const isRect = arch === 'tank_analog' || arch === 'anadigi_rect' || arch === 'cushion_anadigi' || arch === 'aq800_stranger';

  let lcdCtrl = null;
  let matLcd = null;
  let handsCtrl = null;
  let handsAnchor = null;

  // 1. DialPlane texture (Dedicated 1:1 Hero Dials OR Dynamic Custom Colorable Dial)
  if (parts.DialPlane && parts.DialPlane.isMesh) {
    const dedicatedTex = spec.customColors ? null : getDedicatedDialTexture(spec);
    const tex =
      !spec.customColors && arch === 'aq800_stranger'
        ? createAq800StrangerDialTexture()
        : !spec.customColors && spec.id === 'ltp-v007l-7b1udf'
        ? createLtpV007TankDialTexture()
        : !spec.customColors && spec.id === 'aq-240e-3adf'
        ? createAq240EmeraldDialTexture()
        : !spec.customColors && spec.id === 'a158wa-1df'
        ? createA158FaceplateTexture()
        : dedicatedTex
        ? dedicatedTex
        : isAnalog || isAnaDigi
        ? createAnalogDialTexture(spec, { rect: isRect, anaDigi: isAnaDigi })
        : createDigitalFaceplateTexture(spec);
    tex.flipY = false;
    parts.DialPlane.material = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.30,
      metalness: isAnalog || isAnaDigi ? 0.16 : 0.12,
    });
  }

  // 1b. Dedicated Lower Control Panel for #01 AQ-800EST
  if (parts.LowerPanelPlane && parts.LowerPanelPlane.isMesh) {
    const lpTex = createAq800LowerPanelTexture();
    parts.LowerPanelPlane.material = new THREE.MeshStandardMaterial({
      map: lpTex,
      roughness: 0.25,
      metalness: 0.14,
    });
  }

  // 2. LcdPlane live canvas texture
  if (parts.LcdPlane && parts.LcdPlane.isMesh) {
    const isStrip = isAnaDigi || arch === 'calculator_watch';
    lcdCtrl =
      arch === 'ws1500_tactical'
        ? createWs1500LiveController(spec)
        : createDynamicLcdController(spec, { strip: isStrip });
    lcdCtrl.texture.flipY = false;
    matLcd = new THREE.MeshStandardMaterial({
      map: lcdCtrl.texture,
      emissiveMap: lcdCtrl.texture,
      emissive: new THREE.Color(spec.ledColor || '#4ade80'),
      emissiveIntensity: 0,
      roughness: 0.20,
      metalness: 0.04,
    });
    parts.LcdPlane.material = matLcd;
  }

  // 3. Calculator Keypad texture (CA-53WPC Pac-Man — UV-mapped over 16 3D keys!)
  if (parts.KeypadPlane && parts.KeypadPlane.isMesh) {
    const padTex = createCalculatorKeypadTexture(spec);
    padTex.flipY = false;
    parts.KeypadPlane.material = new THREE.MeshStandardMaterial({
      map: padTex,
      roughness: 0.42,
      metalness: 0.08,
    });
  }

  // 4. Diver / Aviation / WS-1500H / Tactical Round Armor Bezel Insert texture
  if (parts.BezelInsert && parts.BezelInsert.isMesh) {
    if (arch === 'ws1500_tactical') {
      const armorTex = createWs1500ArmorTextTexture();
      parts.BezelInsert.castShadow = false;
      parts.BezelInsert.receiveShadow = false;
      parts.BezelInsert.material = new THREE.MeshBasicMaterial({
        map: armorTex,
        transparent: true,
        depthWrite: false,
      });
    } else if (arch.startsWith('tactical_round_')) {
      const isLightCase = spec.caseColor === '#dcd7ca' || spec.caseColor === '#cfd4dc';
      const armorTex = createTacticalArmorTextTexture(
        spec.bezelTopText || 'ILLUMINATOR',
        spec.bezelBotText || 'WR 100M',
        isLightCase
      );
      parts.BezelInsert.castShadow = false;
      parts.BezelInsert.receiveShadow = false;
      parts.BezelInsert.material = new THREE.MeshBasicMaterial({
        map: armorTex,
        transparent: true,
        depthWrite: false,
      });
    } else {
      const bzTex = createDiverBezelTexture(spec);
      bzTex.flipY = false;
      parts.BezelInsert.material = new THREE.MeshStandardMaterial({
        map: bzTex,
        roughness: 0.26,
        metalness: 0.48,
        transparent: false,
      });
    }
  }

  // 5. Transparent Laser-Etched Steel Caseback Engraving (seamless on real 3D Blender steel back!)
  if (parts.Caseback && parts.Caseback.isMesh) {
    const cbTex = createGenericCasebackTexture(spec);
    const cbBox = new THREE.Box3().setFromObject(parts.Caseback);
    const cbSize = new THREE.Vector3();
    const cbCenter = new THREE.Vector3();
    cbBox.getSize(cbSize);
    cbBox.getCenter(cbCenter);
    const cbSide = Math.min(cbSize.x, cbSize.y) * 0.86;
    const cbPlate = new THREE.Mesh(
      arch.startsWith('round') || arch.startsWith('tactical_round') || arch === 'ws1500_tactical'
        ? new THREE.CircleGeometry(cbSide * 0.52, 48)
        : new THREE.PlaneGeometry(cbSize.x * 0.86, cbSize.y * 0.86),
      new THREE.MeshStandardMaterial({
        map: cbTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        metalness: 0.45,
        roughness: 0.35,
      })
    );
    cbPlate.rotation.y = Math.PI;
    cbPlate.position.set(cbCenter.x, cbCenter.y, cbBox.min.z - 0.004);
    parts.Caseback.add(cbPlate);
  }

  // 5b. Engraved Stainless Steel Clasp Overlay (e.g., official '001' Vecna stamp on #01 AQ-800EST, CASIO on steel clasps!)
  if (parts.ClaspFace && parts.ClaspFace.isMesh) {
    const claspTex = createWatchClaspTexture(spec);
    parts.ClaspFace.material = new THREE.MeshStandardMaterial({
      map: claspTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      metalness: 0.45,
      roughness: 0.35,
    });
  }

  // 6. Battery cell label texture (when not automatic rotor)
  const batteryCellMesh = (parts.Battery_Cell && parts.Battery_Cell.isMesh) ? parts.Battery_Cell : (parts.Battery && parts.Battery.isMesh ? parts.Battery : null);
  if (batteryCellMesh && !spec.automaticSweep) {
    batteryCellMesh.material = new THREE.MeshStandardMaterial({
      map: createBatteryTexture(),
      metalness: 0.92,
      roughness: 0.16,
    });
  }

  // 7. Real-time 3D Metallic Hands for Analog & Ana-Digi watches
  if ((isAnalog || isAnaDigi) && parts.DialPlane) {
    const dialBox = new THREE.Box3().setFromObject(parts.DialPlane);
    const dialSize = new THREE.Vector3();
    const dialCenter = new THREE.Vector3();
    dialBox.getSize(dialSize);
    dialBox.getCenter(dialCenter);

    handsAnchor = new THREE.Group();
    handsAnchor.name = 'HandsGroup';
    const handRadius = Math.min(dialSize.x, dialSize.y) * (arch === 'aq800_stranger' ? 0.46 : spec.id === 'aq-240e-3adf' ? 0.42 : 0.44);
    const centerY = arch === 'aq800_stranger' || arch === 'tactical_round_anadigi'
      ? dialCenter.y
      : spec.id === 'aq-240e-3adf'
      ? dialCenter.y + dialSize.y * 0.13
      : isAnaDigi
      ? dialCenter.y + dialSize.y * 0.11
      : dialCenter.y;
    handsCtrl = buildAnalogHands(handsAnchor, {
      radius: handRadius,
      handColor: spec.handColor,
      accentColor: spec.accentColor,
      centerY,
      z: dialBox.max.z + 0.025,
      twoHandsOnly: Boolean(spec.twoHandsOnly),
      slim: arch === 'aq800_stranger' || arch === 'anadigi_rect' || arch === 'cushion_anadigi' || arch === 'tank_analog',
    });
    // Attach inside the Blender root so scale & explode align cleanly
    glbRoot.add(handsAnchor);
  }

  // --- FULL 14-LAYER F-91W-GRADE EXPLODE TEARDOWN ON REAL BLENDER SUB-OBJECTS ---
  const explodeDefs = [
    { obj: parts.Crystal, z: 2.65, phase: [0.0, 0.56] },
    { obj: parts.Bezel, z: 1.75, phase: [0.05, 0.62] },
    { obj: parts.BezelLower, z: 1.75, phase: [0.05, 0.62] },
    { obj: parts.ScrewRings, z: 1.75, phase: [0.05, 0.62] },
    { obj: parts.ScrewSlots, z: 1.75, phase: [0.05, 0.62] },
    { obj: parts.BezelInsert, z: 1.82, phase: [0.05, 0.62] },
    { obj: handsAnchor, z: 1.38, phase: [0.10, 0.66] },
    { obj: parts.DialPlane, z: 1.24, phase: [0.10, 0.66] },
    { obj: parts.LowerPanelPlane, z: 1.24, phase: [0.10, 0.66] },
    { obj: parts.LcdPlane, z: 1.28, phase: [0.10, 0.66] },
    { obj: parts.ZebraStrips, z: 1.02, phase: [0.14, 0.70] },
    { obj: parts.Keypad_3DKeys, z: 1.24, phase: [0.10, 0.66] },
    { obj: parts.KeypadPlane, z: 1.24, phase: [0.10, 0.66] },
    { obj: parts.Case, z: 0.45, phase: [0.14, 0.72] },
    { obj: parts.CrownGuards, z: 0.45, phase: [0.14, 0.72] },
    { obj: parts.Lugs, z: 0.45, phase: [0.14, 0.72] },
    { obj: parts.SpringBars, z: 0.45, phase: [0.14, 0.72] },
    { obj: parts.Carrier, z: -0.58, phase: [0.20, 0.78] },
    { obj: parts.Movement, z: -1.32, phase: [0.25, 0.84] },
    { obj: parts.Battery, z: -2.05, phase: [0.28, 0.88] },
    { obj: parts.Gasket, z: -2.62, phase: [0.18, 0.76] },
    { obj: parts.Caseback, z: -3.22, phase: [0.10, 0.68] },
    { obj: parts.Caseback_Lip, z: -3.22, phase: [0.10, 0.68] },
    { obj: parts.Screws, z: -3.95, phase: [0.0, 0.54] },
    { obj: parts.Strap, z: -0.45, phase: [0.18, 0.82] },
    { obj: parts.Clasp, z: -1.55, phase: [0.08, 0.68] },
  ]
    .filter((d) => Boolean(d.obj))
    .map((d) => ({
      ...d,
      baseZ: d.obj.position.z,
    }));

  function setExplodeProgress(progress) {
    const p = clamp01(progress);
    for (const layer of explodeDefs) {
      const [start, end] = layer.phase;
      const localT = clamp01((p - start) / (end - start));
      const eased = localT === 0 || localT === 1 ? localT : easeOutBackSoft(localT);
      layer.obj.position.z = layer.baseZ + layer.z * eased;
    }
  }

  function setLedGlow(intensity) {
    if (matLcd) matLcd.emissiveIntensity = intensity * 0.92;
    if (handsCtrl) handsCtrl.setLume(intensity);
  }

  function updateTime(params) {
    if (lcdCtrl) lcdCtrl.update(params);
    if (handsCtrl) handsCtrl.update(params.now || new Date(), Boolean(spec.automaticSweep));
    setLedGlow(params.lightIntensity || 0);
  }

  const calloutAnchors = [
    parts.Crystal && { num: '01', label: 'DOMED CRYSTAL LENS', obj: parts.Crystal, local: new THREE.Vector3(1.45, 0.85, 0.25) },
    (parts.DialPlane || parts.LcdPlane) && {
      num: '02',
      label: handsCtrl && lcdCtrl ? 'HYBRID ANA-DIGI DIAL' : handsCtrl ? '3D HANDS & DIAL' : 'LIVE LCD MODULE',
      obj: parts.DialPlane || parts.LcdPlane,
      local: new THREE.Vector3(-1.45, 0.35, 0.15),
    },
    parts.Case && { num: '03', label: `${spec.series} BLENDER CASE`, obj: parts.Case, local: new THREE.Vector3(1.70, 1.05, 0.05) },
    parts.Movement && { num: '04', label: spec.module, obj: parts.Movement, local: new THREE.Vector3(-1.45, -0.55, 0.0) },
    parts.Battery && {
      num: '05',
      label: spec.automaticSweep ? 'AUTOMATIC WINDING ROTOR' : spec.battery.toUpperCase(),
      obj: parts.Battery,
      local: new THREE.Vector3(1.25, -0.25, 0.0),
    },
    parts.Caseback && { num: '06', label: 'ENGRAVED STEEL CASEBACK', obj: parts.Caseback, local: new THREE.Vector3(-1.55, -0.95, 0.0) },
  ].filter(Boolean);

  let activeCaseFinish = 'original';
  let activeStrapFinish = 'original';

  function trackMat(m) {
    dynamicMats.add(m);
    return m;
  }

  function setCaseFinish(mode = 'original') {
    activeCaseFinish = mode;
    if (mode === 'original') {
      for (const m of caseMeshes) {
        if (origMats.has(m.uuid)) m.material = origMats.get(m.uuid);
      }
      return;
    }

    let matPrimary;
    let matAccent;
    if (mode === 'steel') {
      matPrimary = trackMat(new THREE.MeshStandardMaterial({
        color: '#d8dce3',
        metalness: 0.94,
        roughness: 0.16,
        envMapIntensity: 1.35,
      }));
      matAccent = trackMat(new THREE.MeshStandardMaterial({
        color: '#c2c8d1',
        metalness: 0.92,
        roughness: 0.26,
        envMapIntensity: 1.2,
      }));
    } else if (mode === 'gold') {
      matPrimary = trackMat(new THREE.MeshStandardMaterial({
        color: '#d8b44c',
        metalness: 0.93,
        roughness: 0.19,
        envMapIntensity: 1.35,
      }));
      matAccent = trackMat(new THREE.MeshStandardMaterial({
        color: '#c29b36',
        metalness: 0.90,
        roughness: 0.28,
        envMapIntensity: 1.2,
      }));
    } else if (mode === 'stealth') {
      matPrimary = trackMat(new THREE.MeshStandardMaterial({
        color: '#1b1e24',
        metalness: 0.36,
        roughness: 0.50,
        envMapIntensity: 0.9,
      }));
      matAccent = trackMat(new THREE.MeshStandardMaterial({
        color: '#292d36',
        metalness: 0.45,
        roughness: 0.42,
        envMapIntensity: 0.95,
      }));
    } else if (mode === 'frost') {
      const frostBump = createFrostedMicroTexture();
      matPrimary = trackMat(new THREE.MeshPhysicalMaterial({
        color: '#eaedf3',
        roughness: 0.30,
        metalness: 0.02,
        transmission: 0.60,
        ior: 1.49,
        thickness: 0.85,
        bumpMap: frostBump,
        bumpScale: 0.008,
        clearcoat: 0.25,
        clearcoatRoughness: 0.28,
        transparent: true,
        opacity: 0.96,
      }));
      matAccent = matPrimary;
    }

    for (const m of caseMeshes) {
      const isSecondary = m.name === 'ScrewRings' || m.name === 'ScrewSlots' || m.name === 'BezelLower';
      m.material = isSecondary ? matAccent : matPrimary;
    }
  }

  function setStrapFinish(mode = 'original') {
    activeStrapFinish = mode;
    if (mode === 'original') {
      for (const m of strapMeshes) {
        if (origMats.has(m.uuid)) m.material = origMats.get(m.uuid);
      }
      for (const m of claspMeshes) {
        if (origMats.has(m.uuid)) m.material = origMats.get(m.uuid);
      }
      return;
    }

    let matMain;
    let matPolished;
    let matGroove;
    let matClasp;

    if (mode === 'steel') {
      const isGoldCase = activeCaseFinish === 'gold';
      matMain = trackMat(new THREE.MeshStandardMaterial({
        color: isGoldCase ? '#d2ae4a' : '#cfd4dc',
        metalness: 0.93,
        roughness: 0.24,
        envMapIntensity: 1.3,
      }));
      matPolished = trackMat(new THREE.MeshStandardMaterial({
        color: isGoldCase ? '#e5c668' : '#e4e8ee',
        metalness: 0.96,
        roughness: 0.11,
        envMapIntensity: 1.45,
      }));
      matGroove = trackMat(new THREE.MeshStandardMaterial({
        color: isGoldCase ? '#7d6628' : '#6f7580',
        metalness: 0.72,
        roughness: 0.48,
      }));
      matClasp = matMain;
    } else if (mode === 'leather') {
      const { mapTex, bumpTex } = createStrapPbrTextures('croco_leather', '#4e2f1e');
      matMain = trackMat(new THREE.MeshStandardMaterial({
        map: mapTex,
        bumpMap: bumpTex,
        bumpScale: 0.044,
        roughness: 0.34,
        metalness: 0.06,
      }));
      matPolished = matMain;
      matGroove = trackMat(new THREE.MeshStandardMaterial({
        color: '#2c190f',
        roughness: 0.65,
        metalness: 0.02,
      }));
      matClasp = trackMat(new THREE.MeshStandardMaterial({
        color: activeCaseFinish === 'gold' ? '#d8b44c' : '#d4d8df',
        metalness: 0.92,
        roughness: 0.18,
      }));
    } else if (mode === 'jelly') {
      const frostBump = createFrostedMicroTexture();
      matMain = trackMat(new THREE.MeshPhysicalMaterial({
        color: '#e6eaf1',
        roughness: 0.34,
        metalness: 0.02,
        transmission: 0.66,
        ior: 1.46,
        thickness: 0.55,
        bumpMap: frostBump,
        bumpScale: 0.01,
        clearcoat: 0.22,
        clearcoatRoughness: 0.30,
        transparent: true,
        opacity: 0.95,
      }));
      matPolished = matMain;
      matGroove = trackMat(new THREE.MeshPhysicalMaterial({
        color: '#cfd6e0',
        roughness: 0.42,
        transmission: 0.45,
        transparent: true,
        opacity: 0.92,
      }));
      matClasp = trackMat(new THREE.MeshStandardMaterial({
        color: '#d4d8df',
        metalness: 0.92,
        roughness: 0.20,
      }));
    } else if (mode === 'resin') {
      const { mapTex, bumpTex } = createStrapPbrTextures('resin', '#1b1d22');
      matMain = trackMat(new THREE.MeshStandardMaterial({
        map: mapTex,
        bumpMap: bumpTex,
        bumpScale: 0.020,
        roughness: 0.84,
        metalness: 0.02,
      }));
      matPolished = matMain;
      matGroove = trackMat(new THREE.MeshStandardMaterial({
        color: '#111317',
        roughness: 0.90,
        metalness: 0.02,
      }));
      matClasp = trackMat(new THREE.MeshStandardMaterial({
        color: '#262930',
        metalness: 0.50,
        roughness: 0.42,
      }));
    }

    for (const m of strapMeshes) {
      if (m.name === 'Strap_Links_Polished') m.material = matPolished;
      else if (m.name === 'Strap_Links_Groove') m.material = matGroove;
      else m.material = matMain;
    }
    for (const m of claspMeshes) {
      m.material = matClasp;
    }
  }

  return {
    root,
    pushers,
    calloutAnchors,
    hasStrap: strapMeshes.length > 0,
    setCaseFinish,
    setStrapFinish,
    setExplodeProgress,
    setLedGlow,
    updateTime,
    dispose() {
      for (const m of dynamicMats) {
        if (m.map) m.map.dispose();
        if (m.bumpMap) m.bumpMap.dispose();
        m.dispose();
      }
      dynamicMats.clear();
      disposeGroup(root);
    },
  };
}

function disposeGroup(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.map) m.map.dispose();
        if (m.emissiveMap) m.emissiveMap.dispose();
        if (m.bumpMap) m.bumpMap.dispose();
        m.dispose();
      }
    }
  });
}
