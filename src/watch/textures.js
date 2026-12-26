import * as THREE from 'three';

// Authentic Casio F-91W bold 7-segment bitmaps: [a, b, c, d, e, f, g]
const SEG_MAP = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '-': [0, 0, 0, 0, 0, 0, 1],
  'A': [1, 1, 1, 0, 1, 1, 1],
  'L': [0, 0, 0, 1, 1, 1, 0],
  'S': [1, 0, 1, 1, 0, 1, 1],
  'T': [0, 0, 0, 1, 1, 1, 1],
};

function drawBeveledHSeg(ctx, x, y, len, thick) {
  const bevel = thick * 0.48;
  ctx.beginPath();
  ctx.moveTo(x + bevel, y);
  ctx.lineTo(x + len - bevel, y);
  ctx.lineTo(x + len, y + thick * 0.5);
  ctx.lineTo(x + len - bevel, y + thick);
  ctx.lineTo(x + bevel, y + thick);
  ctx.lineTo(x, y + thick * 0.5);
  ctx.closePath();
  ctx.fill();
}

function drawBeveledVSeg(ctx, x, y, len, thick) {
  const bevel = thick * 0.48;
  ctx.beginPath();
  ctx.moveTo(x + thick * 0.5, y);
  ctx.lineTo(x + thick, y + bevel);
  ctx.lineTo(x + thick, y + len - bevel);
  ctx.lineTo(x + thick * 0.5, y + len);
  ctx.lineTo(x, y + len - bevel);
  ctx.lineTo(x, y + bevel);
  ctx.closePath();
  ctx.fill();
}

function drawCasioDigit(ctx, char, x, y, w, h, thick, onColor, ghostColor) {
  const segs = SEG_MAP[char] || SEG_MAP[' '];
  const halfH = h * 0.5;
  const gap = thick * 0.22;

  ctx.save();
  // Slight authentic Casio LCD forward slant
  ctx.translate(x, y);
  ctx.transform(1, 0, -0.065, 1, h * 0.032, 0);

  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = segs[i] ? onColor : ghostColor;
    switch (i) {
      case 0:
        drawBeveledHSeg(ctx, gap, 0, w - gap * 2, thick);
        break;
      case 1:
        drawBeveledVSeg(ctx, w - thick, gap, halfH - gap * 1.1, thick);
        break;
      case 2:
        drawBeveledVSeg(ctx, w - thick, halfH + gap * 0.15, halfH - gap * 1.1, thick);
        break;
      case 3:
        drawBeveledHSeg(ctx, gap, h - thick, w - gap * 2, thick);
        break;
      case 4:
        drawBeveledVSeg(ctx, 0, halfH + gap * 0.15, halfH - gap * 1.1, thick);
        break;
      case 5:
        drawBeveledVSeg(ctx, 0, gap, halfH - gap * 1.1, thick);
        break;
      case 6:
        drawBeveledHSeg(ctx, gap, halfH - thick * 0.5, w - gap * 2, thick);
        break;
    }
  }
  ctx.restore();
}

/**
 * Procedural fine metallic sparkle/frosted resin micro-grain normal & roughness map
 */
export function createFrostedMicroTexture() {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(s, s);
  let seed = 19890593;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 115 + Math.floor((rand() - 0.5) * 65);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

/**
 * High-DPI Faceplate Texture supporting BOTH variants:
 * - 'frost'  -> Casio F-91WS-8 (Translucent Frost Silver, metallic silver monochrome dial)
 * - 'chrome' -> Casio F-91W Silver Chrome (Obsidian black dial, cyan/gold/red accents)
 */
export function createFaceplateTexture(variant = 'frost') {
  const w = 1024;
  const h = 860;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const isFrost = variant === 'frost';

  const octPath = (ix, iy, ch) => {
    const x0 = ix;
    const y0 = iy;
    const x1 = w - ix;
    const y1 = h - iy;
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
  };

  octPath(8, 8, 128);
  ctx.save();
  ctx.clip();

  if (isFrost) {
    // Authentic F-91WS-8 satin silver metallic faceplate
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#c2c7ce');
    g.addColorStop(0.45, '#aeb4bc');
    g.addColorStop(1, '#9fa6af');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle fine horizontal metallic grain
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  } else {
    // Classic F-91W gloss black faceplate
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#14171c');
    g.addColorStop(0.5, '#0a0b0e');
    g.addColorStop(1, '#12151a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Outer octagonal border
  octPath(34, 30, 118);
  ctx.strokeStyle = isFrost ? '#5f6772' : '#0ea5e9';
  ctx.lineWidth = isFrost ? 8 : 13;
  ctx.stroke();

  // Inner pinstripe border
  octPath(60, 54, 102);
  ctx.strokeStyle = isFrost ? '#7c8490' : '#9ca3af';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  if (!isFrost) {
    octPath(78, 70, 92);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Horizontal separator lines (iconic F-91W top & bottom bars)
  const lineCol = isFrost ? '#5c6470' : '#64748b';
  ctx.fillStyle = lineCol;
  ctx.fillRect(112, 182, 800, 3);
  ctx.fillRect(112, 684, 800, 3);

  // LCD Cutout Window (wide & tall matching official F-91W photo)
  const lcdX = 148;
  const lcdY = 258;
  const lcdW = 728;
  const lcdH = 360;

  // Inner chamfer bezel frame around LCD window
  ctx.strokeStyle = isFrost ? '#6e7682' : '#cbd5e1';
  ctx.lineWidth = 5;
  ctx.strokeRect(lcdX - 8, lcdY - 8, lcdW + 16, lcdH + 16);

  // Transparent cutout for recessed live LCD
  ctx.clearRect(lcdX, lcdY, lcdW, lcdH);

  // Palette for typography
  const colBrand = isFrost ? '#4d5561' : '#f8fafc';
  const colModel = isFrost ? '#555e6a' : '#facc15';
  const colSub = isFrost ? '#57606c' : '#e2e8f0';
  const colArrow = isFrost ? '#5c6470' : '#ef4444';
  const colWR = isFrost ? '#525b68' : '#ef4444';

  ctx.textBaseline = 'middle';
  ctx.fillStyle = colBrand;
  ctx.font = '800 66px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CASIO', 152, 134);

  ctx.fillStyle = colModel;
  ctx.font = '700 44px Inter, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('F-91W', 872, 134);

  // Sub-top row: ◄ LIGHT & ALARM CHRONOGRAPH
  ctx.fillStyle = colArrow;
  ctx.beginPath();
  ctx.moveTo(132, 220);
  ctx.lineTo(156, 209);
  ctx.lineTo(156, 231);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = colSub;
  ctx.font = '700 26px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIGHT', 166, 220);

  ctx.fillStyle = colModel;
  ctx.font = '600 26px Inter, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ALARM CHRONOGRAPH', 872, 220);

  // Sub-bottom row: ◄ MODE & ALARM ON-OFF/24HR ►
  ctx.fillStyle = colArrow;
  ctx.beginPath();
  ctx.moveTo(132, 650);
  ctx.lineTo(156, 639);
  ctx.lineTo(156, 661);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = colSub;
  ctx.font = '700 26px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MODE', 166, 650);

  ctx.textAlign = 'right';
  ctx.font = '700 24px Inter, Arial, sans-serif';
  ctx.fillText('ALARM ON-OFF/24HR', 856, 650);

  ctx.fillStyle = colArrow;
  ctx.beginPath();
  ctx.moveTo(892, 650);
  ctx.lineTo(868, 639);
  ctx.lineTo(868, 661);
  ctx.closePath();
  ctx.fill();

  // Bottom row: WATER [WR] RESIST (with authentic beveled octagonal WR box)
  ctx.fillStyle = colBrand;
  ctx.font = '700 38px Inter, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WATER', 418, 738);

  ctx.textAlign = 'left';
  ctx.fillText('RESIST', 606, 738);

  // Chamfered WR box
  const bx = 438;
  const by = 706;
  const bw = 148;
  const bh = 62;
  const bc = 12;
  ctx.beginPath();
  ctx.moveTo(bx + bc, by);
  ctx.lineTo(bx + bw - bc, by);
  ctx.lineTo(bx + bw, by + bc);
  ctx.lineTo(bx + bw, by + bh - bc);
  ctx.lineTo(bx + bw - bc, by + bh);
  ctx.lineTo(bx + bc, by + bh);
  ctx.lineTo(bx, by + bh - bc);
  ctx.lineTo(bx, by + bc);
  ctx.closePath();
  ctx.strokeStyle = colWR;
  ctx.lineWidth = 6.5;
  ctx.stroke();

  ctx.fillStyle = colWR;
  ctx.font = 'italic 900 44px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WR', 512, 740);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Photorealistic Live TN-LCD Panel with Deep Recessed Drop Shadow & Green Side LED
 */
export function createLiveLcdController() {
  const w = 728;
  const h = 360;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

  function update({
    now = new Date(),
    mode = 'TIME',
    is24h = true,
    alarmOn = true,
    chronoMs = 0,
    lightIntensity = 0,
  }) {
    // 1. Authentic warm champagne-olive metallic LCD reflector
    const baseGrad = ctx.createLinearGradient(0, 0, w, h);
    baseGrad.addColorStop(0, '#c0c4b0');
    baseGrad.addColorStop(0.5, '#cbcfa9');
    baseGrad.addColorStop(1, '#b6baa6');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle recessed inner drop-shadow from faceplate walls (huge realism boost!)
    const topShad = ctx.createLinearGradient(0, 0, 0, 34);
    topShad.addColorStop(0, 'rgba(20, 24, 18, 0.36)');
    topShad.addColorStop(1, 'rgba(20, 24, 18, 0.0)');
    ctx.fillStyle = topShad;
    ctx.fillRect(0, 0, w, 34);

    const leftShad = ctx.createLinearGradient(0, 0, 30, 0);
    leftShad.addColorStop(0, 'rgba(20, 24, 18, 0.28)');
    leftShad.addColorStop(1, 'rgba(20, 24, 18, 0.0)');
    ctx.fillStyle = leftShad;
    ctx.fillRect(0, 0, 30, h);

    const botShad = ctx.createLinearGradient(0, h, 0, h - 18);
    botShad.addColorStop(0, 'rgba(20, 24, 18, 0.16)');
    botShad.addColorStop(1, 'rgba(20, 24, 18, 0.0)');
    ctx.fillStyle = botShad;
    ctx.fillRect(0, h - 18, w, 18);

    // 2. Authentic uneven left-side green Casio LED glow
    if (lightIntensity > 0.005) {
      const ledGrad = ctx.createRadialGradient(26, h * 0.52, 10, 190, h * 0.52, w * 0.92);
      ledGrad.addColorStop(0, `rgba(74, 255, 118, ${0.94 * lightIntensity})`);
      ledGrad.addColorStop(0.32, `rgba(38, 224, 92, ${0.64 * lightIntensity})`);
      ledGrad.addColorStop(0.7, `rgba(22, 168, 72, ${0.28 * lightIntensity})`);
      ledGrad.addColorStop(1, `rgba(16, 120, 56, ${0.08 * lightIntensity})`);
      ctx.fillStyle = ledGrad;
      ctx.fillRect(0, 0, w, h);
    }

    const onColor = lightIntensity > 0.35 ? '#061f0b' : '#161a14';
    const ghostColor = 'rgba(22, 26, 20, 0.055)';

    // 3. Top status icons (alarm wave, chime bell, 24H / PM)
    ctx.fillStyle = alarmOn ? onColor : ghostColor;
    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('))))', 44, 60);
    ctx.fillText('▲', 124, 60);

    const hoursRaw = now.getHours();
    const isPm = hoursRaw >= 12;

    ctx.fillStyle = is24h && mode === 'TIME' ? onColor : ghostColor;
    ctx.font = '800 26px "JetBrains Mono", monospace';
    ctx.fillText('24H', 44, 112);

    ctx.fillStyle = !is24h && isPm && mode === 'TIME' ? onColor : ghostColor;
    ctx.fillText('PM', 44, 154);

    // Day & Date row (matching official Casio layout)
    let topLabel = DAYS[now.getDay()];
    let topDate = String(now.getDate()).padStart(2, ' ');
    if (mode === 'ALARM') {
      topLabel = 'AL';
      topDate = '  ';
    } else if (mode === 'CHRONO') {
      topLabel = 'ST';
      topDate = '  ';
    }

    ctx.fillStyle = onColor;
    ctx.font = '800 62px "JetBrains Mono", monospace';
    ctx.fillText(topLabel, 262, 76);

    drawCasioDigit(ctx, topDate[0], 504, 34, 46, 78, 12, onColor, ghostColor);
    drawCasioDigit(ctx, topDate[1], 566, 34, 46, 78, 12, onColor, ghostColor);

    // 4. Bold Main 7-Segment Time (HH:MM + SS)
    let hStr, mStr, sStr, showColon;
    if (mode === 'TIME') {
      const hh = is24h ? hoursRaw : (hoursRaw % 12 || 12);
      hStr = String(hh).padStart(2, ' ');
      mStr = String(now.getMinutes()).padStart(2, '0');
      sStr = String(now.getSeconds()).padStart(2, '0');
      showColon = now.getMilliseconds() < 650;
    } else if (mode === 'ALARM') {
      hStr = ' 7';
      mStr = '00';
      sStr = alarmOn ? '  ' : '--';
      showColon = true;
    } else {
      const totalSec = Math.floor(chronoMs / 1000);
      const mins = Math.floor(totalSec / 60) % 60;
      const secs = totalSec % 60;
      const cs = Math.floor((chronoMs % 1000) / 10);
      hStr = String(mins).padStart(2, '0');
      mStr = String(secs).padStart(2, '0');
      sStr = String(cs).padStart(2, '0');
      showColon = true;
    }

    const mainY = 152;
    const digitW = 86;
    const digitH = 166;
    const thick = 21;

    // Subtle LCD shadow cast behind segments onto backing mirror (real Casio look!)
    ctx.save();
    ctx.shadowColor = 'rgba(20, 24, 18, 0.22)';
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    ctx.shadowBlur = 2;

    drawCasioDigit(ctx, hStr[0], 98, mainY, digitW, digitH, thick, onColor, ghostColor);
    drawCasioDigit(ctx, hStr[1], 202, mainY, digitW, digitH, thick, onColor, ghostColor);

    ctx.fillStyle = showColon ? onColor : ghostColor;
    ctx.fillRect(306, mainY + 42, 18, 22);
    ctx.fillRect(304, mainY + 102, 18, 22);

    drawCasioDigit(ctx, mStr[0], 340, mainY, digitW, digitH, thick, onColor, ghostColor);
    drawCasioDigit(ctx, mStr[1], 444, mainY, digitW, digitH, thick, onColor, ghostColor);

    // Classic smaller bottom-right seconds
    drawCasioDigit(ctx, sStr[0], 556, mainY + 58, 52, 106, 13.5, onColor, ghostColor);
    drawCasioDigit(ctx, sStr[1], 620, mainY + 58, 52, 106, 13.5, onColor, ghostColor);

    ctx.restore();
    texture.needsUpdate = true;
  }

  return { texture, update };
}

/**
 * Engraved CR2016 Lithium Battery Texture
 */
export function createBatteryTexture() {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(s * 0.42, s * 0.38, 15, s / 2, s / 2, s / 2);
  grad.addColorStop(0, '#eef0f4');
  grad.addColorStop(0.65, '#cfd4dc');
  grad.addColorStop(1, '#aeb4be');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  for (let r = 30; r < 245; r += 8) {
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#334155';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 44px "JetBrains Mono", monospace';
  ctx.fillText('CR2016', s / 2, s / 2 - 48);
  ctx.font = '700 72px Inter, sans-serif';
  ctx.fillText('+', s / 2, s / 2 + 12);
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText('LITHIUM 3V · JAPAN', s / 2, s / 2 + 86);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Engraved Brushed Stainless Steel Caseback Texture
 */
export function createCasebackTexture() {
  const w = 768;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8cdd4';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 650; i++) {
    const x = (i * 197) % w;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,41,59,0.06)';
    ctx.fillRect(x, 0, 1.5, h);
  }

  ctx.fillStyle = '#374151';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 62px Inter, sans-serif';
  ctx.fillText('CASIO', w / 2, 235);

  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 4;
  ctx.strokeRect(216, 302, 126, 56);
  ctx.font = '700 36px "JetBrains Mono", monospace';
  ctx.fillText('593', 279, 332);
  ctx.font = '700 40px Inter, sans-serif';
  ctx.fillText('F-91W', 456, 332);

  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('STAINLESS STEEL BACK', w / 2, 422);
  ctx.fillText('WATER RESISTANT', w / 2, 466);
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('JAPAN DH · MODULE 593', w / 2, 536);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Stamped Brushed Stainless Steel Casio Clasp Texture
 */
export function createClaspTexture() {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#cdd2d9';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const x = (i * 173) % w;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(30,41,59,0.06)';
    ctx.fillRect(x, 0, 1.5, h);
  }
  ctx.strokeStyle = 'rgba(55, 65, 81, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#334155';
  ctx.font = '800 66px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CASIO', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
