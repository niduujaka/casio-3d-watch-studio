import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import { CASIO_CATALOG } from './data/casio40.js';
import {
  isSupabaseMode,
  getAdminUser,
  onAdminAuthChange,
  signInAdmin,
  signOutAdmin,
  fetchWatches,
  createWatch,
  updateWatch,
  deleteWatch,
  resetWatches,
  uploadAssetFile,
} from './api.js';
import { loadWatchBySpec } from './watch/watchFactory.js';
import { playCasioBeep } from './watch/sound.js';

// --- DOM REFS ---
const appEl = document.getElementById('app');
const canvas = document.getElementById('webgl');
const calloutsEl = document.getElementById('callouts');
const drawerBackdrop = document.getElementById('drawer-backdrop');
const topModule = document.getElementById('top-module');
const rankCounter = document.getElementById('rank-counter');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnDrawer = document.getElementById('btn-drawer');
const btnDrawerClose = document.getElementById('btn-drawer-close');
const catalogDrawer = document.getElementById('catalog-drawer');
const catalogList = document.getElementById('catalog-list');
const searchInput = document.getElementById('search-input');
const filterPills = document.querySelectorAll('.fpill');
const filteredCountEl = document.getElementById('filtered-count');
const totalCountEl = document.getElementById('total-count');
const drawerModeEyebrow = document.getElementById('drawer-mode-eyebrow');
const btnDrawerLabel = document.getElementById('btn-drawer-label');
const btnResetDb = document.getElementById('btn-reset-db');
const mobileTabBtns = document.querySelectorAll('.mtab');
const mtabFinish = document.getElementById('mtab-finish');
const btnMobileOrbit = document.getElementById('btn-mobile-orbit');

// CRUD & Auth DOM Refs
const btnAdminAuth = document.getElementById('btn-admin-auth');
const btnAdminAuthLabel = document.getElementById('btn-admin-auth-label');
const authModal = document.getElementById('auth-modal');
const btnAuthClose = document.getElementById('btn-auth-close');
const authForm = document.getElementById('auth-form');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const btnAuthSubmit = document.getElementById('btn-auth-submit');

const btnAddWatch = document.getElementById('btn-add-watch');
const btnEditWatch = document.getElementById('btn-edit-watch');
const btnHeroEdit = document.getElementById('btn-hero-edit');
const btnHeroDelete = document.getElementById('btn-hero-delete');
const crudDrawer = document.getElementById('crud-drawer');
const btnCrudClose = document.getElementById('btn-crud-close');
const crudModeEyebrow = document.getElementById('crud-mode-eyebrow');
const crudHeading = document.getElementById('crud-heading');
const crudForm = document.getElementById('crud-form');
const btnCrudPreview = document.getElementById('btn-crud-preview');
const btnCrudDuplicate = document.getElementById('btn-crud-duplicate');
const btnCrudDelete = document.getElementById('btn-crud-delete');
const btnCrudSave = document.getElementById('btn-crud-save');
const toastEl = document.getElementById('toast');

const fName = document.getElementById('f-name');
const fSku = document.getElementById('f-sku');
const fSeries = document.getElementById('f-series');
const fCategory = document.getElementById('f-category');
const fPrice = document.getElementById('f-price');
const fRank = document.getElementById('f-rank');
const fAvailable = document.getElementById('f-available');
const fAvailableLbl = document.getElementById('f-available-lbl');
const fSubtitle = document.getElementById('f-subtitle');
const fBaseModel = document.getElementById('f-base-model');
const fGlbUrl = document.getElementById('f-glb-url');
const fGlbFile = document.getElementById('f-glb-file');
const fImage = document.getElementById('f-image');
const fImageFile = document.getElementById('f-image-file');
const fCustomColors = document.getElementById('f-custom-colors');
const fCaseColor = document.getElementById('f-case-color');
const fDialColor = document.getElementById('f-dial-color');
const fStrapColor = document.getElementById('f-strap-color');
const fAccentColor = document.getElementById('f-accent-color');
const fLcdMode = document.getElementById('f-lcd-mode');
const fDims = document.getElementById('f-dims');
const fWr = document.getElementById('f-wr');
const fBattery = document.getElementById('f-battery');
const fModule = document.getElementById('f-module');
const fUrl = document.getElementById('f-url');

const heroCopy = document.getElementById('hero-copy');
const bottomBar = document.getElementById('bottom-bar');
const watchEyebrow = document.getElementById('watch-eyebrow');
const watchTitle = document.getElementById('watch-title');
const watchSku = document.getElementById('watch-sku');
const watchSubtitle = document.getElementById('watch-subtitle');
const watchThumbWrap = document.getElementById('watch-thumb-wrap');
const watchThumb = document.getElementById('watch-thumb');
const watchPrice = document.getElementById('watch-price');
const watchStock = document.getElementById('watch-stock');
const watchLink = document.getElementById('watch-link');
const specPower = document.getElementById('spec-power');
const specDims = document.getElementById('spec-dims');
const f91wVariantWrap = document.getElementById('f91w-variant-wrap');
const universalVariantWrap = document.getElementById('universal-variant-wrap');
const universalVariantLabel = document.getElementById('universal-variant-label');
const uniStrapGroup = document.getElementById('uni-strap-group');

const btnExplode = document.getElementById('btn-explode');
const btnLight = document.getElementById('btn-light');
const btnMode = document.getElementById('btn-mode');
const btnStart = document.getElementById('btn-start');
const btnSound = document.getElementById('btn-sound');
const btnOrbit = document.getElementById('btn-orbit');
const explodeSlider = document.getElementById('explode-slider');
const explodePct = document.getElementById('explode-pct');
const statusMode = document.getElementById('status-mode');
const camPills = document.querySelectorAll('[data-cam]');
const variantPills = document.querySelectorAll('[data-variant]');
const strapPills = document.querySelectorAll('[data-strap]');
const uniCasePills = document.querySelectorAll('[data-uni-case]');
const uniStrapPills = document.querySelectorAll('[data-uni-strap]');

// --- RENDERER ---
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// --- PURE NEUTRAL HOROLOGY LIGHT-TENT ENVIRONMENT (TRUE WATCH STUDIO GOBOS, ZERO BLUE CAST) ---
const scene = new THREE.Scene();
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x4a4a4a);
const addPanel = (col, w, h, pos, rot) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
  );
  m.position.set(...pos);
  m.rotation.set(...rot);
  envScene.add(m);
};
// Overhead main softbox + neutral side diffusion cards
addPanel(0xffffff, 22, 14, [0, 12, 2], [Math.PI / 2, 0, 0]);
addPanel(0xf2f2f2, 11, 17, [12, 4, 7], [0, -Math.PI / 3, 0]);
addPanel(0xededed, 11, 17, [-12, 4, 7], [0, Math.PI / 3, 0]);
// Front neutral fill card (keeps flat brushed hood & bracelet right at authentic #c4c4c4-#d7d7d7)
addPanel(0xd8d8d8, 15, 10, [0, 2, 14], [0, Math.PI, 0]);
// Real watch-photography charcoal negative-fill flags for crisp chrome bevel contrast!
addPanel(0x1f1f1f, 5, 18, [12, 2, -4], [0, -Math.PI * 0.62, 0]);
addPanel(0x1f1f1f, 5, 18, [-12, 2, -4], [0, Math.PI * 0.62, 0]);
addPanel(0xd4d4d4, 16, 10, [0, 2, -13], [0, 0, 0]);
addPanel(0xbebebe, 26, 26, [0, -10, 0], [-Math.PI / 2, 0, 0]);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(envScene, 0.045).texture;
scene.environmentIntensity = 1.04;

// --- CAMERA & CONTROLS ---
function getResponsiveFov() {
  const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  if (aspect < 0.62) return 52;
  if (aspect < 0.85) return 46;
  return 38;
}

const camera = new THREE.PerspectiveCamera(
  getResponsiveFov(),
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
camera.position.set(5.6, 2.3, 10.6);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 3.6;
controls.maxDistance = 24;
controls.target.set(window.innerWidth <= 820 ? 0 : -0.6, 0.1, -1.6);

// --- LIGHTING (PURE NEUTRAL DAYLIGHT STUDIO) ---
scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 0.96));

const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
keyLight.position.set(7, 10, 8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 30;
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 8;
keyLight.shadow.camera.bottom = -8;
keyLight.shadow.bias = -0.0006;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xf5f5f5, 1.25);
rimLight.position.set(-7, 5, -6);
scene.add(rimLight);

const shadowFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(36, 36),
  new THREE.ShadowMaterial({ opacity: 0.13 })
);
shadowFloor.rotation.x = -Math.PI / 2;
shadowFloor.position.y = -4.25;
shadowFloor.receiveShadow = true;
scene.add(shadowFloor);

const ringGeo = new THREE.RingGeometry(3.2, 3.24, 96);
ringGeo.rotateX(-Math.PI / 2);
const ringMesh = new THREE.Mesh(
  ringGeo,
  new THREE.MeshBasicMaterial({ color: 0x171717, transparent: true, opacity: 0.08 })
);
ringMesh.position.y = -4.24;
scene.add(ringMesh);

// --- WATCH STAGE & ACTIVE INSTANCE ---
const watchStage = new THREE.Group();
scene.add(watchStage);

const MODES = ['TIME', 'ALARM', 'CHRONO'];
const state = {
  activeIdx: 2,
  filter: 'ALL',
  search: '',
  drawerOpen: window.innerWidth > 960,
  mobileTab: 'actions',
  explode: 0,
  isExploded: false,
  autoOrbit: true,
  soundOn: true,
  modeIdx: 0,
  is24h: true,
  alarmOn: true,
  chronoRunning: false,
  chronoMs: 0,
  lightIntensity: 0,
};
state.activeIdx = 0;

function setMobileTab(tab) {
  state.mobileTab = tab;
  if (appEl) appEl.dataset.mobileTab = tab;
  mobileTabBtns.forEach((btn) => {
    const isAct = btn.dataset.mtab === tab;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });
}
setMobileTab(state.mobileTab);

let catalog = [...CASIO_CATALOG];
let apiOnline = false;
let backendMode = 'static';
let adminUser = null;
let crudEditingId = null;
let toastTimer = null;

function syncAdminUi() {
  const canEdit = !isSupabaseMode || Boolean(adminUser);
  btnAddWatch.classList.toggle('hidden', !canEdit);
  btnEditWatch.classList.toggle('hidden', !canEdit);
  btnHeroEdit.classList.toggle('hidden', !canEdit);
  btnHeroDelete.classList.toggle('hidden', !canEdit);
  btnResetDb.classList.toggle('hidden', !canEdit);

  if (isSupabaseMode) {
    btnAdminAuth.classList.remove('hidden');
    btnAdminAuth.classList.toggle('logged-in', Boolean(adminUser));
    btnAdminAuthLabel.textContent = adminUser
      ? (window.innerWidth <= 820 ? 'Admin' : 'Admin ✓')
      : (window.innerWidth <= 820 ? 'Login' : 'Admin Login');
  } else {
    btnAdminAuth.classList.add('hidden');
  }
}

let activeWatch = null;
let loadToken = 0;
let calloutNodes = [];
let pusherMeshes = [];
let lightTween = null;
let explodeTween = null;

function showToast(msg, isError = false) {
  toastEl.textContent = msg;
  toastEl.classList.toggle('error', isError);
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

function populateBaseModelSelect() {
  fBaseModel.innerHTML = '';
  for (const w of CASIO_CATALOG) {
    const opt = document.createElement('option');
    opt.value = w.id;
    opt.textContent = `#${String(w.rank).padStart(2, '0')} ${w.series} — ${w.name}`;
    fBaseModel.appendChild(opt);
  }
}

function formatRp(num) {
  return 'Rp' + Number(num || 0).toLocaleString('id-ID');
}

function rebuildCallouts(anchors) {
  calloutsEl.innerHTML = '';
  calloutNodes = (anchors || []).map((anchor) => {
    const el = document.createElement('div');
    el.className = 'callout';
    el.innerHTML = `<span class="callout-num">${anchor.num}</span><span class="callout-line"></span><span class="callout-name">${anchor.label}</span>`;
    calloutsEl.appendChild(el);
    return { anchor, el, worldPos: new THREE.Vector3() };
  });
}

async function loadSpecOntoStage(spec) {
  const myToken = ++loadToken;
  const nextWatch = await loadWatchBySpec(spec);
  if (myToken !== loadToken) {
    nextWatch.dispose();
    return;
  }
  if (activeWatch) {
    watchStage.remove(activeWatch.root);
    activeWatch.dispose();
  }
  activeWatch = nextWatch;
  activeWatch.root.rotation.set(-0.22, -0.28, 0.06);
  activeWatch.root.position.y = 0.25;
  watchStage.add(activeWatch.root);

  activeWatch.setExplodeProgress(state.explode);
  rebuildCallouts(activeWatch.calloutAnchors);
  pusherMeshes = Object.values(activeWatch.pushers || {});
  const isF91Hero = Boolean(activeWatch.isHeroF91W);
  const hasUniSwitcher = Boolean(!isF91Hero && activeWatch.setCaseFinish);
  f91wVariantWrap.classList.toggle('hidden', !isF91Hero);
  universalVariantWrap.classList.toggle('hidden', !hasUniSwitcher);
  if (mtabFinish) {
    const hasFinishControls = isF91Hero || hasUniSwitcher;
    mtabFinish.classList.toggle('hidden', !hasFinishControls);
    if (!hasFinishControls && state.mobileTab === 'finish') {
      setMobileTab('actions');
    }
  }
  if (hasUniSwitcher) {
    const showStrap = Boolean(activeWatch.hasStrap);
    universalVariantLabel.textContent = showStrap
      ? `${spec.series || 'WATCH'} FINISH & STRAP`
      : `${spec.series || 'WATCH'} FINISH`;
    if (uniStrapGroup) uniStrapGroup.classList.toggle('hidden', !showStrap);
    uniCasePills.forEach((p) => p.classList.toggle('active', p.dataset.uniCase === 'original'));
    uniStrapPills.forEach((p) => {
      p.classList.toggle('hidden', !showStrap);
      p.classList.toggle('active', p.dataset.uniStrap === 'original');
    });
  }
}

async function selectWatch(index, playSound = true) {
  if (!catalog.length) return;
  const safeIdx = ((index % catalog.length) + catalog.length) % catalog.length;
  state.activeIdx = safeIdx;
  const spec = catalog[safeIdx];

  // Immediately update UI copy & highlights so switching feels snappy
  topModule.textContent = spec.module || 'CASIO 3D STUDIO';
  rankCounter.textContent = `${String(safeIdx + 1).padStart(2, '0')} / ${catalog.length}`;
  const modeTag = backendMode === 'supabase' ? 'SUPABASE LIVE' : backendMode === 'sqlite' ? 'SQLITE LIVE' : 'BLENDER 3D';
  watchEyebrow.textContent = `#${String(spec.rank || safeIdx + 1).padStart(2, '0')} · ${(spec.category || 'Watch').toUpperCase()} · ${modeTag}`;
  watchTitle.textContent = spec.name;
  watchSku.textContent = spec.sku;
  watchSubtitle.textContent = spec.subtitle || '';
  if (spec.image) {
    watchThumbWrap?.classList.remove('empty');
    watchThumb.onerror = () => watchThumbWrap?.classList.add('empty');
    watchThumb.src = spec.image;
    watchThumb.alt = spec.sku;
  } else {
    watchThumb.removeAttribute('src');
    watchThumbWrap?.classList.add('empty');
  }
  watchPrice.textContent = formatRp(spec.price);
  watchStock.textContent = spec.available ? 'Tersedia' : 'Stok Habis';
  watchStock.classList.toggle('out', !spec.available);
  watchLink.href = spec.url || '#';

  const batShort = (spec.battery || 'Quartz').split('·')[0].trim();
  const wrShort = (spec.wr || 'WR').replace('Water Resistant', 'WR');
  specPower.textContent = `${batShort} · ${wrShort}`;
  specDims.textContent = spec.dims || '-';

  catalogList.querySelectorAll('.watch-card').forEach((card) => {
    const isAct = Number(card.dataset.idx) === safeIdx;
    card.classList.toggle('active', isAct);
    if (isAct) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  if (playSound) playCasioBeep(state.soundOn, 32, 4150);
  updateStatusText();

  if (crudDrawer.classList.contains('open') && crudEditingId && crudEditingId !== spec.id) {
    openCrudDrawer('edit');
  }

  try {
    await loadSpecOntoStage(spec);
  } catch (err) {
    console.error('[3D LOAD ERROR]', err);
    showToast(`Gagal muat 3D model: ${err.message}`, true);
    return;
  }

  // Tactile entrance animation
  gsap.killTweensOf(watchStage.scale);
  gsap.killTweensOf(watchStage.position);
  watchStage.scale.setScalar(0.90);
  watchStage.position.y = -0.24;
  gsap.to(watchStage.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: 'power3.out' });
  gsap.to(watchStage.position, { y: 0, duration: 0.55, ease: 'power3.out' });
}

// --- RENDER LIVE CATALOG DRAWER ---
function renderCatalogList() {
  const q = state.search.trim().toLowerCase();
  const filtered = catalog.map((item, idx) => ({ item, idx })).filter(({ item }) => {
    if (state.filter === 'STOCK' && !item.available) return false;
    if (state.filter !== 'ALL' && state.filter !== 'STOCK' && item.category !== state.filter) {
      return false;
    }
    if (q) {
      const hay = `${item.sku} ${item.name} ${item.series} ${item.category} ${item.subtitle}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filteredCountEl.textContent = String(filtered.length);
  totalCountEl.textContent = String(catalog.length);
  btnDrawerLabel.textContent = window.innerWidth <= 820 ? `Koleksi (${catalog.length})` : `Koleksi ${catalog.length} Jam`;
  catalogList.innerHTML = '';

  if (filtered.length === 0) {
    catalogList.innerHTML = `<div class="catalog-empty">Tidak ada model jam yang cocok dengan pencarian atau filter ini.</div>`;
    return;
  }

  for (const { item, idx } of filtered) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `watch-card${idx === state.activeIdx ? ' active' : ''}`;
    btn.dataset.idx = String(idx);
    const thumbHtml = `<span class="card-thumb-fallback">${item.series || '3D'}</span>${
      item.image
        ? `<img class="card-thumb" src="${item.image}" alt="${item.sku}" loading="lazy" onerror="this.remove()" />`
        : ''
    }`;
    btn.innerHTML = `
      <div class="card-thumb-wrap">${thumbHtml}</div>
      <div class="card-body">
        <div class="card-top">
          <span class="card-rank">#${String(item.rank).padStart(2, '0')} · ${item.series}</span>
          <span class="card-cat">${item.category}</span>
        </div>
        <div class="card-name">${item.name}</div>
        <div class="card-bottom">
          <span class="card-price">${formatRp(item.price)}</span>
          <span class="stock-dot${item.available ? '' : ' out'}" title="${item.available ? 'Tersedia' : 'Stok Habis'}"></span>
        </div>
      </div>
    `;
    btn.addEventListener('click', () => {
      selectWatch(idx, true);
      if (window.innerWidth <= 820) setDrawerOpen(false);
    });
    catalogList.appendChild(btn);
  }
}

function setDrawerOpen(open) {
  state.drawerOpen = open;
  catalogDrawer.classList.toggle('open', open);
  btnDrawer.classList.toggle('active', open);
  btnDrawer.setAttribute('aria-expanded', String(open));
  const isMobileOverlay = window.innerWidth <= 960;
  drawerBackdrop?.classList.toggle('visible', open && isMobileOverlay);
  heroCopy.classList.toggle('with-drawer', open && !isMobileOverlay);
  bottomBar.classList.toggle('with-drawer', open && !isMobileOverlay);
  // Shift stage gracefully right so watch sits centered in open viewport space on desktop
  const targetX = open && !isMobileOverlay ? 1.05 : 0;
  gsap.to(watchStage.position, { x: targetX, duration: 0.55, ease: 'power3.out' });
}

// --- WATCH INTERACTIVE ACTIONS ---
function updateStatusText() {
  const spec = catalog[state.activeIdx];
  if (!spec) return;
  if (spec.category === 'Analog') {
    statusMode.textContent = spec.automaticSweep ? 'Automatic · 4Hz Sweep' : 'Quartz Analog · Live';
    return;
  }
  const mode = MODES[state.modeIdx];
  if (mode === 'TIME') {
    statusMode.textContent = `Timekeeping · ${state.is24h ? '24H' : '12H'}`;
  } else if (mode === 'ALARM') {
    statusMode.textContent = `Daily Alarm · ${state.alarmOn ? '07:00 ON' : 'OFF'}`;
  } else {
    statusMode.textContent = state.chronoRunning ? 'Stopwatch · Running' : 'Stopwatch · Ready';
  }
}

function animatePusher(id) {
  const p = activeWatch?.pushers?.[id];
  if (!p) return;
  const { baseX, dir } = p.userData;
  gsap.killTweensOf(p.position);
  gsap.to(p.position, {
    x: baseX - dir * 0.09,
    duration: 0.08,
    ease: 'power2.out',
    onComplete: () => {
      gsap.to(p.position, { x: baseX, duration: 0.22, ease: 'back.out(2.2)' });
    },
  });
}

function triggerLight() {
  animatePusher('LIGHT');
  playCasioBeep(state.soundOn, 35, 3800);
  if (lightTween) lightTween.kill();
  btnLight.classList.add('led-active');
  lightTween = gsap.timeline({ onComplete: () => btnLight.classList.remove('led-active') });
  lightTween
    .to(state, { lightIntensity: 1, duration: 0.09, ease: 'power2.out' })
    .to(state, { lightIntensity: 1, duration: 2.2 })
    .to(state, { lightIntensity: 0, duration: 0.55, ease: 'power2.inOut' });
}

function triggerMode() {
  animatePusher('MODE');
  playCasioBeep(state.soundOn, 45, 4096);
  state.modeIdx = (state.modeIdx + 1) % MODES.length;
  updateStatusText();
}

function triggerStartOr24h() {
  animatePusher('START');
  playCasioBeep(state.soundOn, 45, 4096);
  const mode = MODES[state.modeIdx];
  if (mode === 'TIME') state.is24h = !state.is24h;
  else if (mode === 'ALARM') state.alarmOn = !state.alarmOn;
  else if (mode === 'CHRONO') {
    if (state.chronoRunning) state.chronoRunning = false;
    else {
      if (state.chronoMs > 0) state.chronoMs = 0;
      state.chronoRunning = true;
    }
  }
  updateStatusText();
}

// --- EXPLODE / REASSEMBLE ---
function applyExplode(val) {
  state.explode = val;
  if (activeWatch) activeWatch.setExplodeProgress(val);
  const pct = Math.round(val * 100);
  explodeSlider.value = String(Math.round(val * 1000) / 10);
  explodeSlider.style.setProperty('--pct', `${pct}%`);
  explodePct.textContent = `${pct}%`;

  const explodedNow = val > 0.5;
  state.isExploded = explodedNow;
  btnExplode.classList.toggle('exploded', explodedNow);
  btnExplode.querySelector('.action-text').textContent = explodedNow ? 'Reassemble' : 'Explode';
}

function toggleExplode() {
  const target = state.explode > 0.5 ? 0 : 1;
  playCasioBeep(state.soundOn, 35, target ? 3400 : 4400);

  if (explodeTween) explodeTween.kill();
  const proxy = { v: state.explode };
  explodeTween = gsap.to(proxy, {
    v: target,
    duration: 1.25,
    ease: 'power2.inOut',
    onUpdate: () => applyExplode(proxy.v),
  });
  moveCamera(target === 1 ? 'module' : 'hero');
}

// --- CAMERA PRESETS ---
const CAMERAS = {
  hero: { pos: [5.6, 2.3, 10.6], target: [-0.4, 0.1, -1.6] },
  face: { pos: [0.3, 0.5, 8.6], target: [-0.2, 0.2, 0.0] },
  profile: { pos: [13.2, 0.9, -1.6], target: [0.2, 0.1, -2.0] },
  module: { pos: [10.4, 2.7, 8.0], target: [0.2, 0.1, -1.5] },
  back: { pos: [-5.6, 1.6, -12.0], target: [0.4, 0.1, -2.4] },
};

function moveCamera(preset) {
  const c = CAMERAS[preset];
  if (!c) return;
  const isMobile = window.innerWidth <= 820;
  camPills.forEach((p) => p.classList.toggle('active', p.dataset.cam === preset));
  gsap.to(camera.position, { x: c.pos[0], y: c.pos[1], z: c.pos[2], duration: 1.0, ease: 'power3.inOut' });
  gsap.to(controls.target, {
    x: isMobile ? 0 : c.target[0],
    y: c.target[1],
    z: c.target[2],
    duration: 1.0,
    ease: 'power3.inOut',
  });
}

function updateCallouts() {
  const show = state.explode > 0.62;
  for (const item of calloutNodes) {
    item.el.classList.toggle('visible', show);
    if (!show) continue;
    item.worldPos.copy(item.anchor.local);
    item.anchor.obj.localToWorld(item.worldPos);
    item.worldPos.project(camera);
    if (item.worldPos.z >= 1) {
      item.el.classList.remove('visible');
      continue;
    }
    const x = (item.worldPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-item.worldPos.y * 0.5 + 0.5) * window.innerHeight;
    item.el.style.left = `${x}px`;
    item.el.style.top = `${y}px`;
  }
}

// --- RAYCASTING FOR 3D PUSHERS ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function getHitPusher(clientX, clientY) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pusherMeshes, true);
  return hits.length > 0 ? hits[0].object.userData?.pusherId || null : null;
}

let pointerDownPos = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
  const id = getHitPusher(e.clientX, e.clientY);
  if (id === 'LIGHT') triggerLight();
  else if (id === 'MODE') triggerMode();
  else if (id === 'START' || id === 'ADJ') triggerStartOr24h();
});
canvas.addEventListener('pointermove', (e) => {
  canvas.classList.toggle('pointer', Boolean(getHitPusher(e.clientX, e.clientY)));
});

// --- EVENTS ---
btnPrev.addEventListener('click', () => selectWatch(state.activeIdx - 1, true));
btnNext.addEventListener('click', () => selectWatch(state.activeIdx + 1, true));
btnDrawer.addEventListener('click', () => setDrawerOpen(!state.drawerOpen));
btnDrawerClose.addEventListener('click', () => setDrawerOpen(false));
drawerBackdrop?.addEventListener('click', () => setDrawerOpen(false));

mobileTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => setMobileTab(btn.dataset.mtab));
});

searchInput.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderCatalogList();
});

filterPills.forEach((p) => {
  p.addEventListener('click', () => {
    state.filter = p.dataset.filter;
    filterPills.forEach((x) => x.classList.toggle('active', x === p));
    renderCatalogList();
  });
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (authModal.classList.contains('open')) authModal.classList.remove('open');
    else if (crudDrawer.classList.contains('open')) closeCrudDrawer();
    else if (state.drawerOpen && window.innerWidth <= 960) setDrawerOpen(false);
    return;
  }
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'ArrowRight') selectWatch(state.activeIdx + 1, true);
  else if (e.key === 'ArrowLeft') selectWatch(state.activeIdx - 1, true);
});

// --- ADMIN CRUD DRAWER CONTROLLER ---
function openCrudDrawer(mode = 'create') {
  populateBaseModelSelect();
  const active = catalog[state.activeIdx] || CASIO_CATALOG[0];

  if (mode === 'edit' && active) {
    crudEditingId = active.id;
    crudModeEyebrow.textContent = `EDIT · #${String(active.rank).padStart(2, '0')} · ${active.id}`;
    crudHeading.textContent = `Edit ${active.series || active.name}`;
    btnCrudDuplicate.classList.remove('hidden');
    btnCrudDelete.classList.remove('hidden');
    btnCrudSave.textContent = 'Simpan Perubahan';

    fName.value = active.name || '';
    fSku.value = active.sku || '';
    fSeries.value = active.series || '';
    fCategory.value = active.category || 'Digital';
    fPrice.value = active.price ?? 0;
    fRank.value = active.rank ?? 1;
    fAvailable.checked = Boolean(active.available);
    fAvailableLbl.textContent = fAvailable.checked ? 'Tersedia' : 'Stok Habis';
    fSubtitle.value = active.subtitle || '';
    fBaseModel.value = active.baseModelId || (CASIO_CATALOG.some((w) => w.id === active.id) ? active.id : CASIO_CATALOG[0].id);
    fGlbUrl.value = active.glbUrl || '';
    fImage.value = active.image || '';
    fCustomColors.checked = Boolean(active.customColors);
    fCaseColor.value = active.caseColor || '#d0d0d0';
    fDialColor.value = active.dialColor || '#12151a';
    fStrapColor.value = active.strapColor || '#c4c4c4';
    fAccentColor.value = active.accentColor || '#38bdf8';
    fLcdMode.value = active.lcdMode || 'positive';
    fDims.value = active.dims || '';
    fWr.value = active.wr || 'Water Resistant';
    fBattery.value = active.battery || '';
    fModule.value = active.module || '';
    fUrl.value = active.url || 'https://shopcasio.fjbl.co.id/';
  } else {
    crudEditingId = null;
    const nextRank = (catalog.reduce((m, w) => Math.max(m, Number(w.rank) || 0), 0) || 40) + 1;
    crudModeEyebrow.textContent = 'ADMIN CRUD · CREATE NEW';
    crudHeading.textContent = 'Tambah Jam 3D Baru';
    btnCrudDuplicate.classList.add('hidden');
    btnCrudDelete.classList.add('hidden');
    btnCrudSave.textContent = 'Tambah ke Database';

    const baseId = active?.baseModelId || (CASIO_CATALOG.some((w) => w.id === active?.id) ? active.id : 'a158wa-1df');
    const tpl = CASIO_CATALOG.find((w) => w.id === baseId) || CASIO_CATALOG[4];
    fName.value = '';
    fSku.value = '';
    fSeries.value = tpl.series || 'CUSTOM';
    fCategory.value = tpl.category || 'Digital';
    fPrice.value = tpl.price || 699000;
    fRank.value = nextRank;
    fAvailable.checked = true;
    fAvailableLbl.textContent = 'Tersedia';
    fSubtitle.value = '';
    fBaseModel.value = tpl.id;
    fGlbUrl.value = '';
    fImage.value = tpl.image || '';
    fCustomColors.checked = true;
    fCaseColor.value = tpl.caseColor || '#d0d0d0';
    fDialColor.value = tpl.dialColor || '#12151a';
    fStrapColor.value = tpl.strapColor || '#c4c4c4';
    fAccentColor.value = tpl.accentColor || '#38bdf8';
    fLcdMode.value = tpl.lcdMode || 'positive';
    fDims.value = tpl.dims || '';
    fWr.value = tpl.wr || 'Water Resistant';
    fBattery.value = tpl.battery || '';
    fModule.value = tpl.module || '';
    fUrl.value = 'https://shopcasio.fjbl.co.id/';
  }

  crudDrawer.classList.add('open');
}

function closeCrudDrawer() {
  crudDrawer.classList.remove('open');
}

function collectCrudPayload() {
  return {
    name: fName.value.trim(),
    sku: fSku.value.trim(),
    series: fSeries.value.trim(),
    category: fCategory.value,
    price: Number(fPrice.value) || 0,
    rank: Number(fRank.value) || catalog.length + 1,
    available: fAvailable.checked,
    subtitle: fSubtitle.value.trim(),
    baseModelId: fBaseModel.value || null,
    glbUrl: fGlbUrl.value.trim() || null,
    image: fImage.value.trim(),
    customColors: fCustomColors.checked,
    caseColor: fCaseColor.value,
    dialColor: fDialColor.value,
    strapColor: fStrapColor.value,
    accentColor: fAccentColor.value,
    lcdMode: fLcdMode.value,
    dims: fDims.value.trim(),
    wr: fWr.value.trim(),
    battery: fBattery.value.trim(),
    module: fModule.value.trim(),
    url: fUrl.value.trim() || 'https://shopcasio.fjbl.co.id/',
  };
}

async function previewCrudLive() {
  const payload = collectCrudPayload();
  const baseTpl =
    catalog.find((w) => w.id === crudEditingId) ||
    CASIO_CATALOG.find((w) => w.id === payload.baseModelId) ||
    CASIO_CATALOG[0];
  const previewSpec = {
    ...baseTpl,
    ...payload,
    id: crudEditingId || payload.baseModelId || baseTpl.id,
  };
  try {
    await loadSpecOntoStage(previewSpec);
    showToast('Preview 3D diperbarui');
  } catch (err) {
    showToast(`Preview gagal: ${err.message}`, true);
  }
}

async function handleDeleteWatch(targetWatch) {
  if (!targetWatch) return;
  if (!confirm(`Hapus "${targetWatch.name}" (${targetWatch.sku}) dari database?`)) return;
  try {
    const res = await deleteWatch(targetWatch.id);
    catalog = res.watches;
    renderCatalogList();
    closeCrudDrawer();
    if (catalog.length) {
      await selectWatch(Math.min(state.activeIdx, catalog.length - 1), false);
    }
    showToast(`"${targetWatch.name}" berhasil dihapus`);
  } catch (err) {
    showToast(err.message, true);
  }
}

btnAddWatch.addEventListener('click', () => openCrudDrawer('create'));
btnEditWatch.addEventListener('click', () => openCrudDrawer('edit'));
btnHeroEdit.addEventListener('click', () => openCrudDrawer('edit'));
btnHeroDelete.addEventListener('click', () => handleDeleteWatch(catalog[state.activeIdx]));
btnCrudClose.addEventListener('click', closeCrudDrawer);
btnCrudPreview.addEventListener('click', previewCrudLive);
btnCrudDelete.addEventListener('click', () => handleDeleteWatch(catalog.find((w) => w.id === crudEditingId)));

fAvailable.addEventListener('change', () => {
  fAvailableLbl.textContent = fAvailable.checked ? 'Tersedia' : 'Stok Habis';
});

[fCaseColor, fDialColor, fStrapColor, fAccentColor, fLcdMode].forEach((el) => {
  el.addEventListener('change', () => {
    fCustomColors.checked = true;
    previewCrudLive();
  });
});

fBaseModel.addEventListener('change', () => {
  if (!crudEditingId) {
    const tpl = CASIO_CATALOG.find((w) => w.id === fBaseModel.value);
    if (tpl) {
      fSeries.value = tpl.series;
      fCategory.value = tpl.category;
      fDims.value = tpl.dims;
      fWr.value = tpl.wr;
      fBattery.value = tpl.battery;
      fModule.value = tpl.module;
      if (!fImage.value) fImage.value = tpl.image;
    }
  }
  previewCrudLive();
});

fGlbFile.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    showToast(`Mengupload ${file.name}...`);
    const up = await uploadAssetFile('model', file);
    fGlbUrl.value = up.url;
    showToast(`Model .glb terupload (${up.sizeKB} KB)`);
    previewCrudLive();
  } catch (err) {
    showToast(err.message, true);
  } finally {
    fGlbFile.value = '';
  }
});

fImageFile.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    showToast(`Mengupload ${file.name}...`);
    const up = await uploadAssetFile('image', file);
    fImage.value = up.url;
    showToast(`Foto terupload (${up.sizeKB} KB)`);
  } catch (err) {
    showToast(err.message, true);
  } finally {
    fImageFile.value = '';
  }
});

btnCrudDuplicate.addEventListener('click', async () => {
  const payload = collectCrudPayload();
  payload.name = `${payload.name || 'Custom'} (Copy)`;
  payload.sku = `${payload.sku || 'CASIO'}-COPY`;
  payload.rank = (catalog.reduce((m, w) => Math.max(m, Number(w.rank) || 0), 0) || 40) + 1;
  try {
    const res = await createWatch(payload, catalog);
    catalog = res.watches;
    renderCatalogList();
    const newIdx = catalog.findIndex((w) => w.id === res.watch.id);
    closeCrudDrawer();
    await selectWatch(newIdx >= 0 ? newIdx : catalog.length - 1, true);
    showToast(`Berhasil duplikat "${res.watch.name}"`);
  } catch (err) {
    showToast(err.message, true);
  }
});

crudForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = collectCrudPayload();
  if (!payload.name || !payload.sku) {
    showToast('Nama jam dan SKU wajib diisi', true);
    return;
  }
  try {
    btnCrudSave.disabled = true;
    let res;
    if (crudEditingId) {
      const existing = catalog.find((w) => w.id === crudEditingId) || null;
      res = await updateWatch(crudEditingId, payload, existing, catalog);
      showToast(`"${res.watch.name}" berhasil diperbarui`);
    } else {
      res = await createWatch(payload, catalog);
      showToast(`"${res.watch.name}" tersimpan di database!`);
    }
    catalog = res.watches;
    renderCatalogList();
    const idx = catalog.findIndex((w) => w.id === res.watch.id);
    closeCrudDrawer();
    await selectWatch(idx >= 0 ? idx : 0, true);
  } catch (err) {
    showToast(err.message, true);
  } finally {
    btnCrudSave.disabled = false;
  }
});

// --- ADMIN LOGIN MODAL (SUPABASE MODE) ---
btnAdminAuth.addEventListener('click', async () => {
  if (adminUser && isSupabaseMode) {
    if (!confirm(`Logout dari ${adminUser.email}?`)) return;
    try {
      await signOutAdmin();
      adminUser = null;
      closeCrudDrawer();
      syncAdminUi();
      showToast('Logout berhasil');
    } catch (err) {
      showToast(err.message, true);
    }
    return;
  }
  authModal.classList.add('open');
  setTimeout(() => authEmail.focus(), 60);
});

btnAuthClose.addEventListener('click', () => authModal.classList.remove('open'));
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) authModal.classList.remove('open');
});

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    btnAuthSubmit.disabled = true;
    adminUser = await signInAdmin(authEmail.value.trim(), authPassword.value);
    authPassword.value = '';
    authModal.classList.remove('open');
    syncAdminUi();
    showToast(`Login Admin berhasil (${adminUser.email})`);
  } catch (err) {
    showToast(`Login gagal: ${err.message}`, true);
  } finally {
    btnAuthSubmit.disabled = false;
  }
});

btnResetDb.addEventListener('click', async () => {
  const dbLabel = backendMode === 'supabase' ? 'Supabase' : 'SQLite';
  if (!confirm(`Reset database ${dbLabel} kembali ke 40 katalog resmi Casio? Semua data custom akan dihapus.`)) return;
  try {
    const res = await resetWatches();
    catalog = res.watches;
    renderCatalogList();
    closeCrudDrawer();
    await selectWatch(0, true);
    showToast('Database di-reset ke 40 katalog resmi Casio');
  } catch (err) {
    showToast(err.message, true);
  }
});

btnExplode.addEventListener('click', toggleExplode);
btnLight.addEventListener('click', triggerLight);
btnMode.addEventListener('click', triggerMode);
btnStart.addEventListener('click', triggerStartOr24h);
btnSound.addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  btnSound.querySelector('.action-text').textContent = state.soundOn ? 'Beep: On' : 'Beep: Off';
  if (state.soundOn) playCasioBeep(true, 40, 4096);
});
function toggleAutoOrbit() {
  state.autoOrbit = !state.autoOrbit;
  const icon = state.autoOrbit ? '❚❚' : '▶';
  btnOrbit.textContent = icon;
  if (btnMobileOrbit) btnMobileOrbit.textContent = icon;
}
btnOrbit.addEventListener('click', toggleAutoOrbit);
btnMobileOrbit?.addEventListener('click', toggleAutoOrbit);
explodeSlider.addEventListener('input', (e) => {
  if (explodeTween) explodeTween.kill();
  applyExplode(Number(e.target.value) / 100);
});

camPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const preset = pill.dataset.cam;
    if (preset === 'module' && state.explode < 0.5) toggleExplode();
    else moveCamera(preset);
  });
});

variantPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    if (!activeWatch?.setVariant) return;
    const v = pill.dataset.variant;
    variantPills.forEach((p) => p.classList.toggle('active', p.dataset.variant === v));
    const autoStrap = v === 'frost' ? 'jelly' : v === 'resin' ? 'resin' : 'steel';
    strapPills.forEach((p) => p.classList.toggle('active', p.dataset.strap === autoStrap));
    activeWatch.setVariant(v);
    playCasioBeep(state.soundOn, 35, v === 'frost' ? 4400 : 3800);
  });
});

strapPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    if (!activeWatch?.setStrapType) return;
    const s = pill.dataset.strap;
    strapPills.forEach((p) => p.classList.toggle('active', p.dataset.strap === s));
    activeWatch.setStrapType(s);
    playCasioBeep(state.soundOn, 35, 4200);
  });
});

uniCasePills.forEach((pill) => {
  pill.addEventListener('click', () => {
    if (!activeWatch?.setCaseFinish) return;
    const c = pill.dataset.uniCase;
    uniCasePills.forEach((p) => p.classList.toggle('active', p.dataset.uniCase === c));
    activeWatch.setCaseFinish(c);
    // Keep metal bracelet tint matched when switching to/from Gold while Rantai is selected
    const activeStrap = [...uniStrapPills].find((p) => p.classList.contains('active'))?.dataset.uniStrap;
    if (activeStrap === 'steel' || activeStrap === 'leather') {
      activeWatch.setStrapFinish?.(activeStrap);
    }
    playCasioBeep(state.soundOn, 35, c === 'frost' ? 4400 : c === 'gold' ? 3950 : 3800);
  });
});

uniStrapPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    if (!activeWatch?.setStrapFinish) return;
    const s = pill.dataset.uniStrap;
    uniStrapPills.forEach((p) => p.classList.toggle('active', p.dataset.uniStrap === s));
    activeWatch.setStrapFinish(s);
    playCasioBeep(state.soundOn, 35, 4200);
  });
});

window.addEventListener('resize', () => {
  camera.fov = getResponsiveFov();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  btnDrawerLabel.textContent = window.innerWidth <= 820 ? `Koleksi (${catalog.length})` : `Koleksi ${catalog.length} Jam`;
  syncAdminUi();
  setDrawerOpen(state.drawerOpen);
});

// --- BOOT (INSTANT STATIC RENDER + LIVE SYNC FROM SUPABASE / LOCAL SQLITE) ---
setDrawerOpen(state.drawerOpen);
(async function boot() {
  // Render static catalog & first 3D watch immediately so users never see Rp0 or empty stage
  renderCatalogList();
  const urlWatchId = new URLSearchParams(window.location.search).get('watch');
  const queryIdx = urlWatchId ? catalog.findIndex((w) => w.id === urlWatchId) : -1;
  const initialIdx = queryIdx >= 0 ? queryIdx : Math.min(2, Math.max(0, catalog.length - 1));
  selectWatch(initialIdx, false);

  adminUser = await getAdminUser();
  syncAdminUi();
  onAdminAuthChange((user) => {
    adminUser = user;
    syncAdminUi();
  });

  const res = await fetchWatches();
  const activeId = catalog[state.activeIdx]?.id;
  catalog = res.watches;
  apiOnline = res.online;
  backendMode = res.mode || 'static';
  if (drawerModeEyebrow) {
    drawerModeEyebrow.textContent =
      backendMode === 'supabase'
        ? 'KATALOG 3D STUDIO · SUPABASE CLOUD'
        : backendMode === 'sqlite'
        ? 'KATALOG 3D STUDIO · SQLITE CRUD'
        : 'KATALOG 3D STUDIO';
  }
  renderCatalogList();
  const syncedIdx = Math.max(0, catalog.findIndex((w) => w.id === activeId));
  if (res.online) {
    await selectWatch(syncedIdx, false);
  } else {
    const modeTag = 'BLENDER 3D';
    const spec = catalog[state.activeIdx];
    if (spec) {
      watchEyebrow.textContent = `#${String(spec.rank || state.activeIdx + 1).padStart(2, '0')} · ${(spec.category || 'Watch').toUpperCase()} · ${modeTag}`;
    }
  }
})();

// --- RENDER LOOP ---
const clock = new THREE.Clock();
let timeAccumulator = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.elapsedTime;

  if (state.chronoRunning) {
    state.chronoMs += delta * 1000;
  }

  if (state.autoOrbit && activeWatch) {
    watchStage.rotation.y = Math.sin(elapsed * 0.35) * 0.28;
    activeWatch.root.position.y = 0.25 + Math.sin(elapsed * 1.1) * 0.05;
  }

  timeAccumulator += delta;
  if (timeAccumulator >= 0.05 && activeWatch) {
    timeAccumulator = 0;
    activeWatch.updateTime({
      now: new Date(),
      mode: MODES[state.modeIdx],
      is24h: state.is24h,
      alarmOn: state.alarmOn,
      soundOn: state.soundOn,
      chronoMs: state.chronoMs,
      lightIntensity: state.lightIntensity,
    });
  }

  controls.update();
  updateCallouts();
  renderer.render(scene, camera);
}

animate();
