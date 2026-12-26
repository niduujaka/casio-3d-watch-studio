import * as THREE from 'three';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function traceOct(ctx, W, H, pad, ch) {
  const x0 = pad, y0 = pad, x1 = W - pad, y1 = H - pad;
  ctx.beginPath();
  ctx.moveTo(x0 + ch, y0);
  ctx.lineTo(x1 - ch, y0);
  ctx.lineTo(x1, y0 + ch);
  ctx.lineTo(x1, y1 - ch);
  ctx.lineTo(x1 - ch, y1);
  ctx.lineTo(x0 + ch, y1);
  ctx.lineTo(x0, y1 - ch);
  ctx.lineTo(x0, y0 + ch);
  ctx.closePath();
}

function makeTex(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

function drawSunburst(ctx, cx, cy, r, lightAlpha = 0.045, darkAlpha = 0.03) {
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 200; i++) {
    ctx.rotate((Math.PI * 2) / 200);
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${lightAlpha})` : `rgba(0,0,0,${darkAlpha})`;
    ctx.fillRect(0, -1.5, r, 3);
  }
  ctx.restore();
}

/**
 * #10 A168WA-1WDF — Iconic 1:1 Black/Cyan/Red EL Illuminator Faceplate
 */
function createA168Faceplate() {
  const W = 1024, H = 820;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0e1116';
  ctx.fillRect(0, 0, W, H);

  traceOct(ctx, W, H, 18, 128);
  ctx.strokeStyle = '#d4d8df';
  ctx.lineWidth = 5;
  ctx.stroke();

  traceOct(ctx, W, H, 34, 118);
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 10;
  ctx.stroke();

  traceOct(ctx, W, H, 48, 110);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 54px "Inter", sans-serif';
  ctx.fillText('CASIO', 142, 118);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#22d3ee';
  ctx.font = '800 36px "Inter", sans-serif';
  ctx.fillText('ILLUMINATOR', W - 134, 120);

  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(96, 160); ctx.lineTo(W - 96, 160); ctx.stroke();

  // Micro pusher dashes
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(88, 194, 28, 9);
  ctx.fillRect(88, 226, 28, 9);
  ctx.fillRect(W - 116, 226, 28, 9);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '700 22px "Inter", sans-serif';
  ctx.fillText('LIGHT', 128, 199);
  ctx.fillText('MODE', 128, 231);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 21px "JetBrains Mono", monospace';
  ctx.fillText('ELECTRO LUMINESCENCE', W - 128, 199);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '700 22px "Inter", sans-serif';
  ctx.fillText('START·STOP/12·24H', W - 128, 231);

  // Recessed LCD aperture
  ctx.fillStyle = '#20242c';
  roundRect(ctx, 114, 258, W - 228, 348, 22);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Bottom bar: WATER RESIST + iconic [WR] badge
  ctx.fillStyle = '#0c2a42';
  roundRect(ctx, 134, 658, 468, 72, 16);
  ctx.fill();
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 34px "Inter", sans-serif';
  ctx.fillText('WATER RESIST', 368, 695);

  ctx.fillStyle = '#181114';
  roundRect(ctx, 624, 658, 236, 72, 22);
  ctx.fill();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 44px "Inter", sans-serif';
  ctx.fillText('WR', 742, 696);

  return makeTex(c);
}

/**
 * #07 AE-1200WHD-1AVDF — Iconic "Casio Royale" World Time Faceplate
 */
function createAe1200Faceplate() {
  const W = 1024, H = 908;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#12151a';
  ctx.fillRect(0, 0, W, H);

  traceOct(ctx, W, H, 16, 74);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 50px "Inter", sans-serif';
  ctx.fillText('CASIO', 74, 78);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f59e0b';
  ctx.font = '800 28px "Inter", sans-serif';
  ctx.fillText('WORLD TIME', W * 0.50, 76);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText('WR100M', W - 74, 78);

  // Micro pusher indicators
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText('◀ ADJUST', 48, 260);
  ctx.fillText('◀ MODE', 48, H - 250);
  ctx.textAlign = 'right';
  ctx.fillText('LIGHT ▶', W - 48, 260);
  ctx.fillText('SEARCH ▶', W - 48, H - 250);

  // Recessed 4-quadrant Royale LCD surround
  ctx.fillStyle = '#1d2128';
  roundRect(ctx, 74, 128, W - 148, H - 256, 18);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f59e0b';
  ctx.font = '800 28px "Inter", sans-serif';
  ctx.fillText('ILLUMINATOR   ·   10 YEAR BATTERY   ·   5 ALARMS', W * 0.5, H - 64);

  return makeTex(c);
}

/**
 * #06 W-800H / #16 W-221H / #32 W-218HC / #33 ABL-100WE / #34 WS-B1000 / #12 LF-30W / #37 LF-20W / #21 LW-204 / #25 LA670 / #31 LA680 / #14 CRW-001G
 */
function createBespokeDigitalFaceplate(spec) {
  const W = 1024, H = 860;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  const isLight = spec.id === 'la670wa-7df' || spec.id === 'la680wel-1df' || spec.id === 'w-218hc-8avdf';
  const bg = spec.dialColor || '#0d0f13';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const fg = isLight ? '#18181b' : '#f1f5f9';
  const muted = isLight ? '#475569' : '#94a3b8';
  // Authentic understated Casio hairline border (no garish neon rings)
  const borderCol = isLight ? '#8c9199' : '#58606d';
  const acc = spec.accentColor || '#cbd5e1';

  // Signature frame shape
  if (spec.id === 'lw-204-1bdf') {
    roundRect(ctx, 32, 32, W - 64, H - 64, 180);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    roundRect(ctx, 50, 50, W - 100, H - 100, 165);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    traceOct(ctx, W, H, 24, 102);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 5;
    ctx.stroke();
    traceOct(ctx, W, H, 40, 92);
    ctx.strokeStyle = isLight ? '#a1a6ae' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = fg;
  ctx.font = '800 54px "Inter", sans-serif';
  ctx.fillText('CASIO', 120, 114);

  const rightMap = {
    'w-800h-1bvdf': '10 YEAR BATTERY',
    'w-221h-1bvdf': '10 YEAR BATTERY',
    'lf-30w-1adf': 'WORLD TIME',
    'lf-20w-8a2df': 'TWIN GRAPH',
    'crw-001g-9dr': '50TH RING',
    'lw-204-1bdf': 'FLASH ALERT',
    'la670wa-7df': 'ALARM CHRONO',
    'la680wel-1df': 'ILLUMINATOR',
    'w-218hc-8avdf': 'ILLUMINATOR',
    'abl-100we-1bdf': 'BLUETOOTH',
    'ws-b1000-8bvdf': 'STEP TRACKER',
    'ae-1500wh-1avdf': '10Y BATTERY',
    'cpa-100d-1avdf': 'PRAYER TIME',
    'w-219hc-8bvdf': 'ILLUMINATOR',
  };
  ctx.textAlign = 'right';
  ctx.fillStyle = acc;
  ctx.font = '800 30px "Inter", sans-serif';
  ctx.fillText(rightMap[spec.id] || 'ILLUMINATOR', W - 120, 114);

  // Special LA670 preset countdown timer numbers!
  if (spec.id === 'la670wa-7df') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e293b';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('1   3   5   10   15   20   30M', W * 0.5, 198);
  }
  // Special CPA-100D prayer legend
  if (spec.id === 'cpa-100d-1avdf') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#10b981';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('FAJR · SUN · ZUHR · ASR · MAGH · ISHA', W * 0.5, 192);
  }

  // Recessed LCD aperture
  ctx.fillStyle = isLight ? '#cbd5e1' : '#0b0d11';
  roundRect(ctx, 118, 224, W - 236, H - 416, 24);
  ctx.fill();
  ctx.strokeStyle = isLight ? '#64748b' : '#475569';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Bottom badges
  const botMap = {
    'w-800h-1bvdf': 'ILLUMINATOR   ·   WATER 100M RESIST',
    'w-221h-1bvdf': 'ILLUMINATOR   ·   WATER 50M RESIST',
    'lf-30w-1adf': 'ILLUMINATOR   ·   WORLD MAP',
    'lf-20w-8a2df': 'ILLUMINATOR   ·   WATER RESIST',
    'crw-001g-9dr': 'CASIO 50TH ANNIVERSARY',
    'lw-204-1bdf': 'ILLUMINATOR   ·   WR 50M',
    'la670wa-7df': 'WATER RESIST   ·   COUNTDOWN',
    'la680wel-1df': 'WATER RESIST   ·   ALARM CHRONO',
    'w-218hc-8avdf': 'WATER 50M RESIST   ·   7Y BATTERY',
    'abl-100we-1bdf': 'STEP TRACKER   ·   WATER RESIST',
    'ws-b1000-8bvdf': 'BLUETOOTH®   ·   ▼ LAP / RESET ▼',
    'ae-1500wh-1avdf': 'WR 100M   ·   5 ALARMS',
    'cpa-100d-1avdf': 'WR 100M   ·   QIBLA / SALAT',
    'w-219hc-8bvdf': 'WATER 50M RESIST   ·   7Y BATTERY',
  };
  ctx.textAlign = 'center';
  ctx.fillStyle = spec.id === 'ws-b1000-8bvdf' ? '#38bdf8' : (isLight ? '#1e293b' : '#e2e8f0');
  ctx.font = '800 28px "Inter", sans-serif';
  ctx.fillText(botMap[spec.id] || 'WATER RESIST', W * 0.5, H - 102);

  // Side micro labels
  ctx.fillStyle = muted;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('◀ LIGHT', 78, 290);
  ctx.fillText('◀ MODE', 78, H - 246);
  ctx.textAlign = 'right';
  ctx.fillText('START/24H ▶', W - 78, H - 246);

  return makeTex(c);
}

/**
 * #23 CA-53WPC-1BDR — Authentic PAC-MAN 45th Anniversary Arcade Header Faceplate
 */
function createCa53PacmanFaceplate() {
  const W = 1024, H = 460;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Glossy jet-black upper crystal bezel matching real CA-53WPC-1BDR
  ctx.fillStyle = '#090a0d';
  ctx.fillRect(0, 0, W, H);

  // Authentic bright yellow-gold PAC-MAN arcade banner stripe at top
  ctx.fillStyle = '#facc15';
  roundRect(ctx, 260, 26, 420, 62, 12);
  ctx.fill();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 40px "Inter", sans-serif';
  ctx.fillText('CASIO', 52, 58);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#111318';
  ctx.font = '900 42px "Inter", sans-serif';
  ctx.fillText('PAC-MAN', 470, 59);

  // Classic Pac-Man + colorful ghost icons on right
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(748, 58);
  ctx.arc(748, 58, 22, 0.2 * Math.PI, 1.8 * Math.PI);
  ctx.closePath();
  ctx.fill();

  const ghosts = ['#ef4444', '#f472b6', '#38bdf8', '#fb923c'];
  ghosts.forEach((col, i) => {
    const gx = 804 + i * 48;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(gx, 54, 15, Math.PI, 0);
    ctx.lineTo(gx + 15, 72);
    ctx.lineTo(gx - 15, 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx - 7, 48, 5, 6);
    ctx.fillRect(gx + 2, 48, 5, 6);
  });

  // Recessed 8-digit LCD surround with thin arcade gold frame
  ctx.fillStyle = '#11141a';
  roundRect(ctx, 64, 118, W - 128, 240, 14);
  ctx.fill();
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('WATER RESIST   ·   8-DIGIT CALCULATOR', W * 0.5, H - 46);

  return makeTex(c);
}

/**
 * #09 AQ-230A & #17 AW-48HE — Dedicated Rectangular Ana-Digi Dials
 */
function createRectAnaDigiDial(spec) {
  const W = 768, H = 820;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  const isDark = spec.id === 'aw-48he-1avdf';
  const cx = W * 0.5, cy = H * 0.39;
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, W * 0.65);
  if (isDark) {
    grad.addColorStop(0, '#22262d');
    grad.addColorStop(1, '#0e1014');
  } else {
    grad.addColorStop(0, '#f4f3ec');
    grad.addColorStop(0.7, '#e6e4dc');
    grad.addColorStop(1, '#d3d0c6');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawSunburst(ctx, cx, cy, W * 0.7, isDark ? 0.03 : 0.05, 0.025);

  const fg = isDark ? '#e6c35a' : '#1e293b';
  const strokeCol = isDark ? '#d9b44a' : '#475569';

  // Crisp inner hairline rectangle
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 44, W - 92, H - 88);

  // Baton markers around upper analog zone (skip 5, 6, 7 for LCD!)
  for (let i = 0; i < 12; i++) {
    if (i === 5 || i === 6 || i === 7) continue;
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const mx = cx + Math.cos(a) * (W * 0.34);
    const my = cy + Math.sin(a) * (H * 0.26);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = fg;
    const bw = i % 3 === 0 ? 16 : 10;
    const bh = i % 3 === 0 ? 54 : 38;
    ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = '800 44px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, cy - 118);
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(isDark ? 'WR 50M' : 'QUARTZ', cx, cy + 72);

  // Metallic beveled frame around 6 o'clock rectangular LCD cutout
  ctx.fillStyle = isDark ? '#1a1d22' : '#9ca3af';
  roundRect(ctx, 118, H - 236, W - 236, 152, 10);
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 5;
  ctx.stroke();

  return makeTex(c);
}

/**
 * #18 MTP-B190D Steel Tank & #19 MQ-38UC Matte Rect Resin
 */
function createTankAnalogDial(spec) {
  const W = 768, H = 860;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  const isSlate = spec.id === 'mq-38uc-2a1df';
  const cx = W * 0.5, cy = H * 0.5;
  ctx.fillStyle = isSlate ? '#202f49' : '#f4f3ee';
  ctx.fillRect(0, 0, W, H);

  if (isSlate) {
    // Minimalist matte slate blue with slender champagne-gold batons
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const mx = cx + Math.cos(a) * (W * 0.34);
      const my = cy + Math.sin(a) * (H * 0.36);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = '#e0be59';
      const bw = i % 3 === 0 ? 14 : 8;
      const bh = i % 3 === 0 ? 52 : 36;
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e6c45a';
    ctx.font = '700 42px "Inter", sans-serif';
    ctx.fillText('CASIO', cx, cy - 132);
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('QUARTZ', cx, cy + 148);
  } else {
    // MTP-B190D Classic Cartier-inspired Porcelain Roman Tank!
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(114, 122, W - 228, H - 244);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(128, 136, W - 256, H - 272);

    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 50px "Instrument Serif", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const mx = cx + Math.cos(a) * (W * 0.36);
      const my = cy + Math.sin(a) * (H * 0.38);
      ctx.fillText(romans[i], mx, my);
    }
    ctx.font = '800 40px "Inter", sans-serif';
    ctx.fillText('CASIO', cx, cy - 110);
    ctx.fillStyle = '#475569';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('WR 50M', cx, cy + 122);
  }
  return makeTex(c);
}

/**
 * #22 CMK-100TC-1ADR — Flagship Casio Automatic Mechanical Field Dial
 */
function createCmk100FieldDial() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const cx = S / 2, cy = S / 2, R = S * 0.43;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, S * 0.54);
  grad.addColorStop(0, '#1e2228');
  grad.addColorStop(1, '#0e1014');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Outer 60-minute military railroad track
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.96, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const major = i % 5 === 0;
    ctx.strokeStyle = major ? '#f8fafc' : '#64748b';
    ctx.lineWidth = major ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * (major ? 0.88 : 0.92), cy + Math.sin(a) * R * (major ? 0.88 : 0.92));
    ctx.lineTo(cx + Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.96);
    ctx.stroke();
  }

  // Bold luminous 12, 6, 9 + crisp white field batons (date at 3)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    if (i === 3) continue;
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const mx = cx + Math.cos(a) * (R * 0.74);
    const my = cy + Math.sin(a) * (R * 0.74);
    if (i === 0 || i === 6 || i === 9) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 72px "Inter", sans-serif';
      ctx.fillText(i === 0 ? '12' : String(i), mx, my);
    } else {
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-11, -32, 22, 64);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(-11, -32, 22, 64);
      ctx.restore();
    }
  }

  // Inner 24H military ring
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  for (let i = 0; i < 12; i++) {
    if (i === 3) continue;
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const lbl = i === 0 ? '24' : String(i + 12);
    ctx.fillText(lbl, cx + Math.cos(a) * (R * 0.52), cy + Math.sin(a) * (R * 0.52));
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 46px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, cy - 118);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'italic 700 28px Georgia, serif';
  ctx.fillText('Automatic', cx, cy + 114);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('WR 100M · TITANIUM', cx, cy + 150);

  // Date box at 3 o'clock
  const now = new Date();
  ctx.fillStyle = '#181a1f';
  roundRect(ctx, cx + R * 0.59, cy - 30, 74, 60, 6);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText(String(now.getDate()), cx + R * 0.59 + 37, cy + 2);

  return makeTex(c);
}

/**
 * #38 AQ-S820W-1AVDF — Tough Solar Aviator Cockpit Dial
 */
function createAqS820SolarDial() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const cx = S / 2, cy = S / 2, R = S * 0.43;

  // Subtle photovoltaic solar-panel sheen!
  const grad = ctx.createRadialGradient(cx, cy - 60, 30, cx, cy, S * 0.55);
  grad.addColorStop(0, '#1f2430');
  grad.addColorStop(0.7, '#14171e');
  grad.addColorStop(1, '#0b0d11');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Subtle solar cell micro-grid lines
  ctx.strokeStyle = 'rgba(148,163,184,0.06)';
  ctx.lineWidth = 2;
  for (let x = 0; x < S; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
  }

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const major = i % 5 === 0;
    ctx.strokeStyle = major ? '#f8fafc' : '#64748b';
    ctx.lineWidth = major ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * (major ? 0.89 : 0.94), cy + Math.sin(a) * R * (major ? 0.89 : 0.94));
    ctx.lineTo(cx + Math.cos(a) * R * 0.99, cy + Math.sin(a) * R * 0.99);
    ctx.stroke();
  }

  // Aviation Arabic numerals (omit 5, 6, 7 for 6 o'clock negative LCD!)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 58px "Inter", sans-serif';
  for (let i = 0; i < 12; i++) {
    if (i === 5 || i === 6 || i === 7) continue;
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(i === 0 ? '12' : String(i), cx + Math.cos(a) * (R * 0.74), cy + Math.sin(a) * (R * 0.74));
  }

  ctx.font = '800 44px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, cy - 134);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.fillText('TOUGH SOLAR', cx, cy - 84);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('WR 100M', cx, cy + 56);

  // Recessed 6 o'clock LCD cutout frame
  ctx.fillStyle = '#090b0f';
  roundRect(ctx, cx - 230, cy + 128, 460, 152, 14);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.stroke();

  return makeTex(c);
}

/**
 * #27 AE-1500WH, #28 CPA-100D Prayer Time, #29 W-219HC — Circular Tactical Digital Faceplates
 * (All text & markings cleanly inscribed inside the circular DialPlane disc!)
 */
function createRoundDigitalFaceplate(spec) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const cx = S / 2, cy = S / 2;

  ctx.fillStyle = spec.dialColor || '#14171c';
  ctx.fillRect(0, 0, S, S);

  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, S * 0.5);
  bg.addColorStop(0, '#232830');
  bg.addColorStop(0.75, spec.dialColor || '#14171c');
  bg.addColorStop(1, '#090b0e');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.arc(cx, cy, S * 0.495, 0, Math.PI * 2); ctx.fill();

  const acc = spec.accentColor || '#94a3b8';
  ctx.strokeStyle = spec.id === 'cpa-100d-1avdf' ? '#8c94a0' : 'rgba(203, 213, 225, 0.38)';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, S * 0.455, 0, Math.PI * 2); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 46px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, 134);

  const subTop =
    spec.id === 'cpa-100d-1avdf' ? 'PRAYER TIME · WORLD TIME' :
    spec.id === 'ae-1500wh-1avdf' ? '10 YEAR BATTERY · 5 ALARMS' :
    '7 YEAR BATTERY · LED LIGHT';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(subTop, cx, 184);

  // Recessed rectangular LCD cutout frame inside circle
  ctx.fillStyle = '#090b0e';
  roundRect(ctx, 138, 224, S - 276, S - 448, 22);
  ctx.fill();
  ctx.strokeStyle = '#4b5563';
  ctx.lineWidth = 4;
  ctx.stroke();

  if (spec.id === 'cpa-100d-1avdf') {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('FAJR · SUN · ZUHR · ASR · MAGH · ISHA', cx, 822);
  } else {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 24px "Inter", sans-serif';
    ctx.fillText(spec.wr.toUpperCase(), cx, 828);
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 26px "Inter", sans-serif';
  ctx.fillText('ILLUMINATOR', cx, 878);

  return makeTex(c);
}

/**
 * Dispatcher for all dedicated 1:1 textures (#06 - #40).
 * Returns null if the model should use the specialized analog/diver builder in dialTextures.js.
 */
function createLf30wFaceplate() {
  const W = 896, H = 1024;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Deep glossy piano-black crystal surround
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#121418');
  bgGrad.addColorStop(0.5, '#090a0c');
  bgGrad.addColorStop(1, '#101216');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Authentic razor-thin silver chamfered perimeter hairline
  traceOct(ctx, W, H, 26, 76);
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Subtle dark inner framing groove
  traceOct(ctx, W, H, 38, 68);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top Header: CASIO (left) & WORLD TIME (right)
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f1f3f7';
  ctx.font = '800 44px "Inter", sans-serif';
  ctx.fillText('CASIO', 124, 108);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#dfe3ea';
  ctx.font = '500 33px "Inter", sans-serif';
  ctx.fillText('WORLD TIME', W - 124, 108);

  // Left vertical side labels (bottom-to-top, rotated -90°)
  ctx.fillStyle = '#cfd4dc';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.textAlign = 'center';

  ctx.save();
  ctx.translate(74, 304);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('ADJUST', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(74, 728);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('MODE', 0, 0);
  ctx.restore();

  // Right vertical side labels (top-to-bottom, rotated +90°)
  ctx.save();
  ctx.translate(W - 74, 304);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('LIGHT', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(W - 74, 728);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('SEARCH', 0, 0);
  ctx.restore();

  // Recessed square-vertical LCD aperture matching real LF-30W proportions
  const lx = 114, ly = 158, lw = W - 228, lh = 696;
  ctx.fillStyle = '#050608';
  roundRect(ctx, lx - 6, ly - 6, lw + 12, lh + 12, 16);
  ctx.fill();
  ctx.strokeStyle = '#3b4048';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bottom center authentic outlined [ WR ] badge (chamfered bottom corners)
  const bw = 116, bh = 46;
  const bx = (W - bw) / 2, by = 902;
  ctx.beginPath();
  ctx.moveTo(bx + 10, by);
  ctx.lineTo(bx + bw - 10, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + 10);
  ctx.lineTo(bx + bw, by + bh - 14);
  ctx.lineTo(bx + bw - 14, by + bh);
  ctx.lineTo(bx + 14, by + bh);
  ctx.lineTo(bx, by + bh - 14);
  ctx.lineTo(bx, by + 10);
  ctx.quadraticCurveTo(bx, by, bx + 10, by);
  ctx.closePath();
  ctx.strokeStyle = '#e5e9f0';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  ctx.fillStyle = '#f1f3f7';
  ctx.font = '800 30px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WR', W / 2, by + bh / 2 + 1);

  return makeTex(c);
}

/**
 * #08 MTP-B220BL-1AVDF — Brushed Gunmetal Center + Matte Black 5..60 Minute Ring
 */
function createMtpB220Dial() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const cx = S / 2, cy = S / 2, R = S * 0.48;

  // Black outer chapter ring
  ctx.fillStyle = '#191b1f';
  ctx.fillRect(0, 0, S, S);

  // Brushed gunmetal inner dial disc
  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, R * 0.78);
  g.addColorStop(0, '#72767d');
  g.addColorStop(0.68, '#5d6168');
  g.addColorStop(1, '#4c5056');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.76, 0, Math.PI * 2);
  ctx.fill();
  drawSunburst(ctx, cx, cy, R * 0.76, 0.04, 0.02);

  // Crisp 5..60 numerals & ticks on black outer ring
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const is5 = i % 5 === 0;
    ctx.strokeStyle = is5 ? '#e5e7eb' : 'rgba(229,231,235,0.45)';
    ctx.lineWidth = is5 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * 0.77, cy + Math.sin(a) * R * 0.77);
    ctx.lineTo(cx + Math.cos(a) * R * (is5 ? 0.84 : 0.81), cy + Math.sin(a) * R * (is5 ? 0.84 : 0.81));
    ctx.stroke();

    if (is5) {
      const label = i === 0 ? '60' : String(i).padStart(2, '0');
      ctx.fillStyle = '#e5e7eb';
      ctx.font = '700 28px "Inter", sans-serif';
      ctx.fillText(label, cx + Math.cos(a) * R * 0.90, cy + Math.sin(a) * R * 0.90);
    }
  }

  // Bold applied luminous baton indices inside gunmetal dial
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * R * 0.64, cy + Math.sin(a) * R * 0.64);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = '#f3f4f6';
    const w = i % 3 === 0 ? 18 : 13;
    const h = i % 3 === 0 ? 64 : 52;
    roundRect(ctx, -w / 2, -h / 2, w, h, 3);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 42px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, cy - 118);
  ctx.fillStyle = '#d1d5db';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('WATER RESIST', cx, cy + 124);
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('50M', cx, cy + 154);

  return makeTex(c);
}

/**
 * #14 CRW-001G-9DR — Iconic Casio 50th Anniversary Gold Ring Watch Faceplate
 */
function createCrw001gRingFaceplate() {
  const W = 1024, H = 860;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Deep matte black interior crystal surrounded by stepped gold frame
  ctx.fillStyle = '#0c0c0e';
  ctx.fillRect(0, 0, W, H);

  traceOct(ctx, W, H, 22, 118);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 14;
  ctx.stroke();

  traceOct(ctx, W, H, 52, 98);
  ctx.strokeStyle = '#9c7c22';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Authentic brick-gold subtle corner lines
  ctx.fillStyle = '#e5c55a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 54px "Inter", sans-serif';
  ctx.fillText('CASIO', W * 0.5, 134);

  // Recessed classic LCD aperture
  ctx.fillStyle = '#18181a';
  roundRect(ctx, 136, 220, W - 272, H - 418, 22);
  ctx.fill();
  ctx.strokeStyle = '#c5a028';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Authentic bottom ring-watch markings
  ctx.fillStyle = '#e5c55a';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText('◀ FL   ·   DT   ·   ST ▶', W * 0.5, H - 110);

  return makeTex(c);
}

/**
 * #24 MW-620H-3AVDF — Authentic Charcoal-Black Tactical Dial with 45/15/30 & Lime Accents
 */
function createMw620Dial() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const cx = S / 2, cy = S / 2, R = S * 0.48;

  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, R);
  g.addColorStop(0, '#222622');
  g.addColorStop(0.75, '#151815');
  g.addColorStop(1, '#0d0f0d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Outer minute chapter ticks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const maj = i % 5 === 0;
    ctx.strokeStyle = maj ? '#e5e7eb' : 'rgba(229,231,235,0.42)';
    ctx.lineWidth = maj ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * (maj ? 0.85 : 0.90), cy + Math.sin(a) * R * (maj ? 0.85 : 0.90));
    ctx.lineTo(cx + Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.96);
    ctx.stroke();
  }

  // Signature tactical white 45 / 15 / 30 numerals + bold luminous baton markers
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    if (i === 3 || i === 6 || i === 9) {
      const txt = i === 3 ? '15' : i === 6 ? '30' : '45';
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 72px "Inter", sans-serif';
      ctx.fillText(txt, cx + Math.cos(a) * R * 0.67, cy + Math.sin(a) * R * 0.67);
    } else {
      ctx.save();
      ctx.translate(cx + Math.cos(a) * R * 0.69, cy + Math.sin(a) * R * 0.69);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = i === 0 ? '#a3e635' : '#e5e7eb';
      const w = i === 0 ? 34 : 20;
      const h = i === 0 ? 78 : 66;
      roundRect(ctx, -w / 2, -h / 2, w, h, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 44px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, cy - 122);

  // Subtle [ WR ] badge above 30
  ctx.strokeStyle = '#a3e635';
  ctx.lineWidth = 4;
  roundRect(ctx, cx - 44, cy + 88, 88, 38, 8);
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 24px "Inter", sans-serif';
  ctx.fillText('WR', cx, cy + 108);

  return makeTex(c);
}

/**
 * #37 LF-20W-8A2DF — Authentic 1:1 Vertical Piano-Black Twin-Graph Faceplate
 */
function createLf20wFaceplate() {
  const W = 896, H = 1024;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#13161b');
  bgGrad.addColorStop(0.5, '#090b0e');
  bgGrad.addColorStop(1, '#111419');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Razor-thin silver chamfer border (zero orange border)
  traceOct(ctx, W, H, 26, 76);
  ctx.strokeStyle = '#c4c9d1';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f1f3f7';
  ctx.font = '800 44px "Inter", sans-serif';
  ctx.fillText('CASIO', 124, 108);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#cfd4dc';
  ctx.font = '500 30px "Inter", sans-serif';
  ctx.fillText('ILLUMINATOR', W - 124, 108);

  // Rotated side labels matching real LF-20W
  ctx.fillStyle = '#cfd4dc';
  ctx.font = '600 21px "Inter", sans-serif';
  ctx.textAlign = 'center';

  ctx.save(); ctx.translate(74, 304); ctx.rotate(-Math.PI / 2); ctx.fillText('ADJUST', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(74, 728); ctx.rotate(-Math.PI / 2); ctx.fillText('MODE', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(W - 74, 304); ctx.rotate(Math.PI / 2); ctx.fillText('LIGHT', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(W - 74, 728); ctx.rotate(Math.PI / 2); ctx.fillText('SEARCH', 0, 0); ctx.restore();

  // Recessed square-vertical Twin-Graph LCD aperture
  ctx.fillStyle = '#050608';
  roundRect(ctx, 108, 152, W - 216, 708, 16);
  ctx.fill();
  ctx.strokeStyle = '#3b4048';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bottom center outlined [ WR ] badge
  const bw = 116, bh = 46, bx = (W - bw) / 2, by = 902;
  ctx.strokeStyle = '#e5e9f0';
  ctx.lineWidth = 4.5;
  roundRect(ctx, bx, by, bw, bh, 10);
  ctx.stroke();
  ctx.fillStyle = '#f1f3f7';
  ctx.font = '800 30px "Inter", sans-serif';
  ctx.fillText('WR', W / 2, by + bh / 2 + 1);

  return makeTex(c);
}

export function getDedicatedDialTexture(spec) {
  switch (spec.id) {
    case 'a168wa-1wdf':
      return createA168Faceplate();
    case 'ae-1200whd-1avdf':
      return createAe1200Faceplate();
    case 'mtp-b220bl-1avdf':
      return createMtpB220Dial();
    case 'lf-30w-1adf':
      return createLf30wFaceplate();
    case 'crw-001g-9dr':
      return createCrw001gRingFaceplate();
    case 'mw-620h-3avdf':
      return createMw620Dial();
    case 'lf-20w-8a2df':
      return createLf20wFaceplate();
    case 'ca-53wpc-1bdr':
      return createCa53PacmanFaceplate();
    case 'aq-230a-7amqydf':
    case 'aw-48he-1avdf':
      return createRectAnaDigiDial(spec);
    case 'mtp-b190d-7bvdf':
    case 'mq-38uc-2a1df':
      return createTankAnalogDial(spec);
    case 'cmk-100tc-1adr':
      return createCmk100FieldDial();
    case 'aq-s820w-1avdf':
      return createAqS820SolarDial();
    case 'ae-1500wh-1avdf':
    case 'cpa-100d-1avdf':
    case 'w-219hc-8bvdf':
      return createRoundDigitalFaceplate(spec);
    case 'w-800h-1bvdf':
    case 'w-221h-1bvdf':
    case 'lw-204-1bdf':
    case 'la670wa-7df':
    case 'la680wel-1df':
    case 'w-218hc-8avdf':
    case 'abl-100we-1bdf':
    case 'ws-b1000-8bvdf':
      return createBespokeDigitalFaceplate(spec);
    default:
      return null;
  }
}
