import * as THREE from 'three';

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
};

function drawHSeg(ctx, x, y, len, thick) {
  const b = thick * 0.46;
  ctx.beginPath();
  ctx.moveTo(x + b, y);
  ctx.lineTo(x + len - b, y);
  ctx.lineTo(x + len, y + thick * 0.5);
  ctx.lineTo(x + len - b, y + thick);
  ctx.lineTo(x + b, y + thick);
  ctx.lineTo(x, y + thick * 0.5);
  ctx.closePath();
  ctx.fill();
}

function drawVSeg(ctx, x, y, len, thick) {
  const b = thick * 0.46;
  ctx.beginPath();
  ctx.moveTo(x + thick * 0.5, y);
  ctx.lineTo(x + thick, y + b);
  ctx.lineTo(x + thick, y + len - b);
  ctx.lineTo(x + thick * 0.5, y + len);
  ctx.lineTo(x, y + len - b);
  ctx.lineTo(x, y + b);
  ctx.closePath();
  ctx.fill();
}

function drawDigit(ctx, ch, x, y, w, h, thick, onCol, ghostCol) {
  const segs = SEG_MAP[ch] || SEG_MAP[' '];
  const halfH = h * 0.5;
  const gap = thick * 0.22;
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(1, 0, -0.06, 1, h * 0.03, 0);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = segs[i] ? onCol : ghostCol;
    if (i === 0) drawHSeg(ctx, gap, 0, w - gap * 2, thick);
    else if (i === 1) drawVSeg(ctx, w - thick, gap, halfH - gap * 1.1, thick);
    else if (i === 2) drawVSeg(ctx, w - thick, halfH + gap * 0.15, halfH - gap * 1.1, thick);
    else if (i === 3) drawHSeg(ctx, gap, h - thick, w - gap * 2, thick);
    else if (i === 4) drawVSeg(ctx, 0, halfH + gap * 0.15, halfH - gap * 1.1, thick);
    else if (i === 5) drawVSeg(ctx, 0, gap, halfH - gap * 1.1, thick);
    else if (i === 6) drawHSeg(ctx, gap, halfH - thick * 0.5, w - gap * 2, thick);
  }
  ctx.restore();
}

function drawWorldMap(ctx, x, y, w, h, col, activeCol) {
  // Detailed dotted-grid pixelated world map matching authentic Casio World Time LCD
  const mapGray = col === '#dbe6ef' ? 'rgba(219,230,239,0.42)' : 'rgba(24,29,24,0.46)';
  const gridCol = col === '#dbe6ef' ? 'rgba(219,230,239,0.22)' : 'rgba(24,29,24,0.28)';
  drawLf30wWorldMap(ctx, x + 2, y + 2, w - 4, h - 4, mapGray, activeCol || col, gridCol);
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function drawLf30wWorldMap(ctx, x, y, w, h, mapGrayCol, activeCol, gridCol) {
  // Authentic Casio LF-30W-1ADF dotted coordinate grid (4 vertical x 3 horizontal)
  ctx.save();
  ctx.strokeStyle = gridCol;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([3, 3]);
  for (let i = 1; i <= 4; i++) {
    const gx = x + (w * i) / 5;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let j = 1; j <= 3; j++) {
    const gy = y + (h * j) / 4;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Detailed 32x16 pixelated world continent bitmap matching real Casio LF-30W LCD
  // '.' = ocean, '1' = gray landmass, '2' = active WIB/SE-Asia/East-Asia highlight zone
  const bitmap = [
    '................................',
    '........1111.....11.............',
    '..111111111....11111111111111...',
    '...11111111...1111111111111111..',
    '....111111....111111111122211...',
    '.....1111....111111111112221....',
    '......11.....11111111111222.2...',
    '.......11.....111111..11.22.....',
    '........1111...11111......22....',
    '........11111...1111.......2.2..',
    '.........1111...111.......111...',
    '.........111.....11......11111..',
    '.........11..............11111..',
    '.........1..................1.1.',
    '................................',
    '................................',
  ];
  const rows = bitmap.length;
  const cols = bitmap[0].length;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const chVal = bitmap[r][c];
      if (chVal === '.') continue;
      ctx.fillStyle = chVal === '2' ? activeCol : mapGrayCol;
      ctx.fillRect(x + c * cw, y + r * ch, cw + 0.4, ch + 0.4);
    }
  }
  ctx.restore();
}

/**
 * Live Canvas LCD Controller supporting all Casio Digital & Ana-Digi layouts
 */
export function createDynamicLcdController(spec, opts = {}) {
  const isStrip = opts.strip || false;
  const layout = spec.lcdLayout || (isStrip ? 'strip' : 'classic');
  const isSquareLcd = !isStrip && (layout === 'worldmap_compact' || layout === 'twingraph');
  const W = 512;
  const H = isStrip ? 144 : isSquareLcd ? 512 : 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const isNeg = spec.lcdMode === 'negative';
  const ledHex = spec.ledColor || '#4ade80';

  function update({
    now = new Date(),
    mode = 'TIME',
    is24h = true,
    alarmOn = true,
    soundOn = true,
    chronoMs = 0,
    lightIntensity = 0,
  } = {}) {
    const days = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const days3 = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dayStr = days[now.getDay()];
    const day3Str = days3[now.getDay()];
    const dateStr = String(now.getDate()).padStart(2, ' ');
    const monthStr = String(now.getMonth() + 1).padStart(2, '0');
    const monthNoPad = String(now.getMonth() + 1);
    const dateNoPad = String(now.getDate());

    let hh, mm, ss, tagLeft = is24h ? '24H' : (now.getHours() >= 12 ? 'PM' : 'AM');
    if (mode === 'TIME') {
      let h = now.getHours();
      if (!is24h) h = h % 12 || 12;
      hh = String(h).padStart(2, is24h ? '0' : ' ');
      mm = String(now.getMinutes()).padStart(2, '0');
      ss = String(now.getSeconds()).padStart(2, '0');
    } else if (mode === 'ALARM') {
      hh = '07';
      mm = '00';
      ss = alarmOn ? '00' : '--';
      tagLeft = 'AL';
    } else {
      const cs = Math.floor((chronoMs % 1000) / 10);
      const sec = Math.floor((chronoMs / 1000) % 60);
      const min = Math.floor((chronoMs / 60000) % 60);
      hh = String(min).padStart(2, '0');
      mm = String(sec).padStart(2, '0');
      ss = String(cs).padStart(2, '0');
      tagLeft = 'ST';
    }

    // Background fill
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (isNeg) {
      bgGrad.addColorStop(0, '#181c20');
      bgGrad.addColorStop(1, '#0e1115');
    } else if (spec.archetype === 'aq800_stranger') {
      bgGrad.addColorStop(0, '#a2a79d');
      bgGrad.addColorStop(1, '#8d9288');
    } else {
      bgGrad.addColorStop(0, '#c4ccb8');
      bgGrad.addColorStop(1, '#adb7a0');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Backlight glow overlay
    if (lightIntensity > 0.01) {
      const gx = layout === 'classic' ? W * 0.14 : W * 0.5;
      const rad = ctx.createRadialGradient(gx, H * 0.5, 10, gx, H * 0.5, W * 0.85);
      rad.addColorStop(0, hexAlpha(ledHex, lightIntensity * (isNeg ? 0.45 : 0.72)));
      rad.addColorStop(1, hexAlpha(ledHex, lightIntensity * (isNeg ? 0.14 : 0.24)));
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, W, H);
    }

    const onCol = isNeg ? '#dbe6ef' : '#181d18';
    const ghostCol = isNeg ? 'rgba(219,230,239,0.08)' : 'rgba(24,29,24,0.075)';
    const accentLcd = isNeg ? '#38bdf8' : '#181d18';

    // Subtle inset border
    ctx.strokeStyle = isNeg ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    if (isStrip) {
      // Wide slim LCD for Ana-Digi bottom window
      ctx.fillStyle = onCol;
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(mode === 'TIME' ? `${dayStr} ${monthStr}-${dateStr.trim()}` : tagLeft, 22, 36);
      ctx.fillText(alarmOn ? 'ALM' : '', W - 78, 36);

      const y = 48;
      drawDigit(ctx, hh[0], 30, y, 52, 82, 11, onCol, ghostCol);
      drawDigit(ctx, hh[1], 96, y, 52, 82, 11, onCol, ghostCol);
      ctx.fillStyle = (mode !== 'TIME' || now.getMilliseconds() < 550) ? onCol : ghostCol;
      ctx.fillRect(162, y + 20, 10, 12);
      ctx.fillRect(160, y + 50, 10, 12);
      drawDigit(ctx, mm[0], 184, y, 52, 82, 11, onCol, ghostCol);
      drawDigit(ctx, mm[1], 250, y, 52, 82, 11, onCol, ghostCol);
      drawDigit(ctx, ss[0], 330, y + 18, 38, 64, 9, onCol, ghostCol);
      drawDigit(ctx, ss[1], 380, y + 18, 38, 64, 9, onCol, ghostCol);

      texture.needsUpdate = true;
      return;
    }

    if (layout === 'twingraph') {
      // Authentic Casio LF-20W-8A2DF Twin-Graph 4-Quadrant Vertical LCD (512 x 512)
      const midX = 248;
      const midY = 264;

      // Crisp quadrant divider lines
      ctx.strokeStyle = onCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(midX, 8);
      ctx.lineTo(midX, midY);
      ctx.moveTo(8, midY);
      ctx.lineTo(W - 8, midY);
      ctx.moveTo(midX, 118);
      ctx.lineTo(W - 8, 118);
      ctx.stroke();

      // Top-left: Signature LF-20W LCD Analog Clock Dial
      const cx = 128, cy = 136, r = 98;
      ctx.strokeStyle = onCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const maj = i % 3 === 0;
        ctx.lineWidth = maj ? 4.5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (maj ? 16 : 10)), cy + Math.sin(a) * (r - (maj ? 16 : 10)));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.stroke();
      }
      const hAng = (((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2 - Math.PI / 2;
      const mAng = (now.getMinutes() / 60) * Math.PI * 2 - Math.PI / 2;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hAng) * (r * 0.52), cy + Math.sin(hAng) * (r * 0.52));
      ctx.stroke();
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(mAng) * (r * 0.78), cy + Math.sin(mAng) * (r * 0.78));
      ctx.stroke();

      // Top-right upper: Twin-Graph bar indicators (ALM / SIG / MUTE + seconds ticks)
      const secBars = Math.floor((now.getSeconds() / 60) * 10);
      for (let b = 0; b < 10; b++) {
        ctx.fillStyle = b <= secBars ? onCol : ghostCol;
        ctx.fillRect(midX + 18 + b * 22, 26, 15, 34);
      }
      ctx.fillStyle = onCol;
      ctx.font = '700 20px "Inter", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(alarmOn ? 'ALM' : '', midX + 18, 96);
      ctx.fillText('SIG', midX + 94, 96);
      ctx.fillText(!soundOn ? 'MUTE' : tagLeft, midX + 162, 96);

      // Top-right lower: Day + Date (SUN / 12-27)
      ctx.fillStyle = onCol;
      ctx.font = '700 44px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(day3Str, (midX + W - 8) / 2, 176);
      ctx.font = '700 46px "JetBrains Mono", monospace';
      ctx.fillText(`${monthNoPad}-${dateNoPad}`, (midX + W - 8) / 2, 236);
      ctx.textAlign = 'left';

      // Bottom full-width main time readout
      const ty = 312;
      drawDigit(ctx, hh[0], 30, ty, 66, 146, 16, onCol, ghostCol);
      drawDigit(ctx, hh[1], 110, ty, 66, 146, 16, onCol, ghostCol);
      ctx.fillStyle = (mode !== 'TIME' || now.getMilliseconds() < 550) ? onCol : ghostCol;
      ctx.fillRect(190, ty + 38, 13, 17);
      ctx.fillRect(186, ty + 90, 13, 17);
      drawDigit(ctx, mm[0], 216, ty, 66, 146, 16, onCol, ghostCol);
      drawDigit(ctx, mm[1], 296, ty, 66, 146, 16, onCol, ghostCol);
      drawDigit(ctx, ss[0], 384, ty + 38, 46, 108, 11, onCol, ghostCol);
      drawDigit(ctx, ss[1], 440, ty + 38, 46, 108, 11, onCol, ghostCol);
    } else if (layout === 'royale') {
      // Top-left circular analog LCD radar
      const cx = 104, cy = 84, r = 56;
      ctx.strokeStyle = onCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.stroke();
      }
      const hAng = (((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2 - Math.PI / 2;
      const mAng = (now.getMinutes() / 60) * Math.PI * 2 - Math.PI / 2;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hAng) * (r * 0.52), cy + Math.sin(hAng) * (r * 0.52));
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(mAng) * (r * 0.78), cy + Math.sin(mAng) * (r * 0.78));
      ctx.stroke();

      if (layout === 'royale') {
        drawWorldMap(ctx, 196, 26, 286, 114, onCol, accentLcd);
      } else {
        // LF-20W Twin-graph horizontal bar segments
        ctx.fillStyle = onCol;
        ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.fillText(`${dayStr} ${monthStr}-${dateStr.trim()}`, 196, 56);
        const secFill = Math.floor((now.getSeconds() / 60) * 14);
        for (let i = 0; i < 14; i++) {
          ctx.fillStyle = i <= secFill ? onCol : ghostCol;
          ctx.fillRect(196 + i * 20, 74, 14, 52);
        }
      }

      // Divider
      ctx.fillStyle = onCol;
      ctx.fillRect(22, 154, W - 44, 4);
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(layout === 'royale' ? `JKT · ${tagLeft}` : tagLeft, 26, 182);
      ctx.fillText(`${dayStr} ${monthStr}-${dateStr.trim()}`, 332, 182);

      // Main time row
      const ty = 194;
      drawDigit(ctx, hh[0], 26, ty, 66, 102, 14, onCol, ghostCol);
      drawDigit(ctx, hh[1], 106, ty, 66, 102, 14, onCol, ghostCol);
      ctx.fillStyle = now.getMilliseconds() < 550 ? onCol : ghostCol;
      ctx.fillRect(188, ty + 26, 12, 14);
      ctx.fillRect(185, ty + 62, 12, 14);
      drawDigit(ctx, mm[0], 214, ty, 66, 102, 14, onCol, ghostCol);
      drawDigit(ctx, mm[1], 294, ty, 66, 102, 14, onCol, ghostCol);
      drawDigit(ctx, ss[0], 382, ty + 24, 46, 76, 10, onCol, ghostCol);
      drawDigit(ctx, ss[1], 440, ty + 24, 46, 76, 10, onCol, ghostCol);
    } else if (layout === 'worldmap_compact') {
      // Authentic Casio LF-30W-1ADF Module 3572 LCD (512 x 512)
      const splitX = 166;
      const splitY = 204;

      // Top-left 3 stacked indicator rows: MUTE / ALM / SIG
      ctx.strokeStyle = onCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(splitX, 8);
      ctx.lineTo(splitX, splitY);
      ctx.moveTo(8, splitY);
      ctx.lineTo(W - 8, splitY);
      ctx.stroke();

      const rowH = (splitY - 12) / 3;
      const indicators = [
        { label: 'MUTE', active: !soundOn },
        { label: 'ALM', active: alarmOn },
        { label: 'SIG', active: true },
      ];
      indicators.forEach((ind, idx) => {
        const ry = 10 + idx * rowH;
        if (idx > 0) {
          ctx.strokeStyle = onCol;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(8, ry);
          ctx.lineTo(splitX, ry);
          ctx.stroke();
        }
        // Solid square indicator box on left + crisp sans label
        ctx.fillStyle = ind.active ? onCol : ghostCol;
        ctx.fillRect(22, ry + rowH * 0.5 - 12, 24, 24);
        ctx.fillStyle = onCol;
        ctx.font = '700 26px "Inter", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(ind.label, 58, ry + rowH * 0.5 + 1);
      });

      // Top-right authentic dotted-grid gray world map with black active region
      const mapGray = isNeg ? 'rgba(219,230,239,0.34)' : 'rgba(24,29,24,0.38)';
      const gridCol = isNeg ? 'rgba(219,230,239,0.28)' : 'rgba(24,29,24,0.42)';
      drawLf30wWorldMap(ctx, splitX + 4, 12, W - splitX - 14, splitY - 18, mapGray, onCol, gridCol);

      // Middle row: PM / 24H on left + SUN 12-27 on right
      ctx.fillStyle = onCol;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '700 28px "Inter", sans-serif';
      ctx.fillText(mode === 'TIME' ? tagLeft : tagLeft, 28, 304);

      ctx.font = '700 54px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${day3Str} ${monthNoPad}-${dateNoPad}`, W - 26, 304);
      ctx.textAlign = 'left';

      // Bottom main digital clock row: bold slightly italic 10:58 50
      const ty = 342;
      drawDigit(ctx, hh[0], 34, ty, 64, 126, 15, onCol, ghostCol);
      drawDigit(ctx, hh[1], 112, ty, 64, 126, 15, onCol, ghostCol);
      ctx.fillStyle = (mode !== 'TIME' || now.getMilliseconds() < 550) ? onCol : ghostCol;
      ctx.fillRect(190, ty + 32, 13, 16);
      ctx.fillRect(186, ty + 78, 13, 16);
      drawDigit(ctx, mm[0], 216, ty, 64, 126, 15, onCol, ghostCol);
      drawDigit(ctx, mm[1], 294, ty, 64, 126, 15, onCol, ghostCol);
      drawDigit(ctx, ss[0], 382, ty + 32, 46, 94, 11, onCol, ghostCol);
      drawDigit(ctx, ss[1], 438, ty + 32, 46, 94, 11, onCol, ghostCol);
    } else if (layout === 'prayer') {
      ctx.fillStyle = onCol;
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText('JAKARTA · WIB', 26, 46);
      ctx.fillText('NEXT: MAGHRIB 17:58', 26, 82);
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText('FJR 04:38  DHR 11:54  ASR 15:14  ISH 19:08', 26, 118);
      ctx.fillRect(24, 134, W - 48, 3);
      const ty = 158;
      drawDigit(ctx, hh[0], 28, ty, 66, 126, 14, onCol, ghostCol);
      drawDigit(ctx, hh[1], 108, ty, 66, 126, 14, onCol, ghostCol);
      ctx.fillStyle = now.getMilliseconds() < 550 ? onCol : ghostCol;
      ctx.fillRect(190, ty + 34, 12, 15);
      ctx.fillRect(187, ty + 76, 12, 15);
      drawDigit(ctx, mm[0], 216, ty, 66, 126, 14, onCol, ghostCol);
      drawDigit(ctx, mm[1], 296, ty, 66, 126, 14, onCol, ghostCol);
      drawDigit(ctx, ss[0], 384, ty + 32, 46, 92, 10, onCol, ghostCol);
      drawDigit(ctx, ss[1], 442, ty + 32, 46, 92, 10, onCol, ghostCol);
    } else if (layout === 'moon_fishing') {
      // Moon circle + fishing bars
      ctx.strokeStyle = onCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(82, 76, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = onCol;
      ctx.beginPath();
      ctx.arc(82, 76, 34, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText('MOON AGE 14.8', 142, 54);
      ctx.fillText('FISH LEVEL', 142, 86);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i < 3 ? onCol : ghostCol;
        ctx.fillRect(298 + i * 40, 64, 28, 24);
      }
      ctx.fillStyle = onCol;
      ctx.fillText(`${dayStr} ${monthStr}-${dateStr.trim()}`, 142, 118);
      ctx.fillRect(24, 136, W - 48, 3);
      const ty = 158;
      drawDigit(ctx, hh[0], 28, ty, 66, 126, 14, onCol, ghostCol);
      drawDigit(ctx, hh[1], 108, ty, 66, 126, 14, onCol, ghostCol);
      ctx.fillStyle = now.getMilliseconds() < 550 ? onCol : ghostCol;
      ctx.fillRect(190, ty + 34, 12, 15);
      ctx.fillRect(187, ty + 76, 12, 15);
      drawDigit(ctx, mm[0], 216, ty, 66, 126, 14, onCol, ghostCol);
      drawDigit(ctx, mm[1], 296, ty, 66, 126, 14, onCol, ghostCol);
      drawDigit(ctx, ss[0], 384, ty + 32, 46, 92, 10, onCol, ghostCol);
      drawDigit(ctx, ss[1], 442, ty + 32, 46, 92, 10, onCol, ghostCol);
    } else {
      // Classic / Wide / Sport / Ring / Calc LCD
      ctx.fillStyle = onCol;
      ctx.font = '700 28px "JetBrains Mono", monospace';
      ctx.fillText(tagLeft, 28, 58);
      if (alarmOn) ctx.fillText('((•))', 112, 58);
      if (spec.series === 'ABL-100' || spec.series === 'WS-B1000') {
        ctx.fillText('BT · 8,420', 220, 58);
      } else {
        ctx.font = '700 36px "JetBrains Mono", monospace';
        ctx.fillText(`${dayStr}  ${dateStr}`, 286, 66);
      }
      ctx.fillRect(24, 90, W - 48, 3);

      const ty = 114;
      drawDigit(ctx, hh[0], 24, ty, 70, 166, 16, onCol, ghostCol);
      drawDigit(ctx, hh[1], 108, ty, 70, 166, 16, onCol, ghostCol);
      ctx.fillStyle = (mode !== 'TIME' || now.getMilliseconds() < 550) ? onCol : ghostCol;
      ctx.fillRect(194, ty + 46, 14, 18);
      ctx.fillRect(190, ty + 102, 14, 18);
      drawDigit(ctx, mm[0], 222, ty, 70, 166, 16, onCol, ghostCol);
      drawDigit(ctx, mm[1], 306, ty, 70, 166, 16, onCol, ghostCol);
      drawDigit(ctx, ss[0], 394, ty + 48, 44, 114, 11, onCol, ghostCol);
      drawDigit(ctx, ss[1], 450, ty + 48, 44, 114, 11, onCol, ghostCol);
    }

    texture.needsUpdate = true;
  }

  update();
  return { texture, update };
}

/**
 * Digital Faceplate Mask (surrounds the LCD with authentic Casio typography)
 */
export function createDigitalFaceplateTexture(spec) {
  const W = 1024, H = 768;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = spec.dialColor || '#13161b';
  ctx.fillRect(0, 0, W, H);

  const isLightDial = isLightColor(spec.dialColor || '#13161b');
  const fg = isLightDial ? '#18181b' : '#f1f5f9';
  const acc = spec.accentColor || '#38bdf8';
  const acc2 = spec.accent2 || acc;

  // Outer double border
  ctx.strokeStyle = acc;
  ctx.lineWidth = 8;
  roundRect(ctx, 48, 44, W - 96, H - 88, 34);
  ctx.stroke();

  ctx.strokeStyle = acc2;
  ctx.lineWidth = 3;
  roundRect(ctx, 64, 60, W - 128, H - 120, 26);
  ctx.stroke();

  // Top header text
  ctx.fillStyle = fg;
  ctx.font = '800 56px "Inter", sans-serif';
  ctx.fillText('CASIO', 98, 144);

  ctx.fillStyle = acc;
  ctx.font = '700 28px "JetBrains Mono", monospace';
  const topRight =
    spec.series === 'A168' ? 'ILLUMINATOR' :
    spec.series === 'AE-1200' ? 'WORLD TIME' :
    spec.series === 'CPA-100' ? 'PRAYER TIME' :
    spec.series === 'ABL-100' || spec.series === 'WS-B1000' ? 'BLUETOOTH' :
    spec.series === 'CRW-001' ? '50TH RING' :
    spec.series === 'CA-53' ? 'PAC-MAN' :
    'QUARTZ';
  ctx.textAlign = 'right';
  ctx.fillText(topRight, W - 98, 138);

  // Bottom badges
  ctx.textAlign = 'center';
  ctx.fillStyle = acc2;
  ctx.font = '700 28px "JetBrains Mono", monospace';
  const botText = spec.wr.includes('100m')
    ? 'WATER RESIST 100M  ·  10 YEAR BATTERY'
    : spec.wr.includes('50m')
    ? 'WATER RESIST 50M  ·  LED LIGHT'
    : 'WATER RESIST  ·  ALARM CHRONOGRAPH';
  ctx.fillText(botText, W / 2, H - 92);

  // Side pusher micro labels
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillStyle = isLightDial ? '#475569' : '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText('◀ LIGHT', 96, 224);
  ctx.fillText('◀ MODE', 96, H - 156);
  ctx.textAlign = 'right';
  ctx.fillText('START/24H ▶', W - 96, H - 156);

  // Cutout frame around LCD window
  ctx.fillStyle = '#08090c';
  roundRect(ctx, 136, 196, W - 272, H - 364, 18);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * High-DPI Analog Dial Texture (Round, Tank, or Ana-Digi upper dial)
 */
export function createAnalogDialTexture(spec, opts = {}) {
  const isRect = opts.rect || false;
  const W = isRect ? 768 : 1024;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const cx = W / 2;
  const cy = opts.anaDigi ? H * 0.42 : H / 2;
  const baseCol = spec.dialColor || '#15181d';
  const isLight = isLightColor(baseCol);
  const fg = isLight ? '#18181b' : '#f8fafc';
  const muted = isLight ? '#52525b' : '#cbd5e1';
  const acc = spec.accentColor || fg;

  // Radial sunburst or smooth dial gradient
  const grad = ctx.createRadialGradient(cx - W * 0.08, cy - H * 0.1, 20, cx, cy, W * 0.62);
  grad.addColorStop(0, shadeColor(baseCol, isLight ? 8 : 26));
  grad.addColorStop(0.65, baseCol);
  grad.addColorStop(1, shadeColor(baseCol, -24));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Optional radial metallic sunburst rays
  if (spec.dialPattern === 'sunburst' || spec.bezelStyle === 'fluted' || spec.series === 'MTP-1370' || spec.series === 'MW-620') {
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 180; i++) {
      ctx.rotate((Math.PI * 2) / 180);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';
      ctx.fillRect(0, -1, W, 2);
    }
    ctx.restore();
  }

  // Optional Stranger Things Upside-Down organic vine pattern (AQ-800EST)
  if (spec.dialPattern === 'vines') {
    ctx.strokeStyle = 'rgba(161, 161, 170, 0.25)';
    ctx.lineWidth = 4;
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      const sx = (k / 14) * W;
      ctx.moveTo(sx, 0);
      ctx.bezierCurveTo(sx + 60, H * 0.25, sx - 60, H * 0.5, sx + 30, H * 0.75);
      ctx.stroke();
    }
  }

  // Optional black outer minute chapter ring (MTP-B220BL)
  if (spec.dialPattern === 'chapter_ring') {
    ctx.strokeStyle = '#181a1f';
    ctx.lineWidth = 96;
    ctx.beginPath();
    ctx.arc(cx, cy, W * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Optional subtle checkered carbon weave (MTP-VD03D)
  if (spec.dialPattern === 'checker') {
    const cs = 36;
    for (let y = 0; y < H; y += cs) {
      for (let x = 0; x < W; x += cs) {
        if (((x / cs + y / cs) % 2) === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.045)';
          ctx.fillRect(x, y, cs, cs);
        }
      }
    }
  }

  // Track & indices
  const R = isRect ? Math.min(W, H) * 0.37 : W * 0.42;
  if (isRect) {
    // Rectangular railroad minute track
    ctx.strokeStyle = muted;
    ctx.lineWidth = 3;
    const rx = W * 0.12, ry = H * 0.09, rw = W * 0.76, rh = opts.anaDigi ? H * 0.56 : H * 0.82;
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx + 12, ry + 12, rw - 24, rh - 24);
  } else {
    // Circular minute ticks
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      const r1 = R * (major ? 0.90 : 0.94);
      const r2 = R * 0.99;
      ctx.strokeStyle = major ? fg : muted;
      ctx.lineWidth = major ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
  }

  // Hour markers / Numerals
  const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const arabics = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];

  for (let i = 0; i < 12; i++) {
    if (opts.anaDigi && (i === 5 || i === 6 || i === 7)) continue;
    if (spec.date && i === 3 && !spec.dayArc) continue;
    if (spec.dayArc && (i === 0 || i === 6)) continue;

    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const distX = isRect ? W * 0.30 : R * 0.76;
    const distY = isRect ? (opts.anaDigi ? H * 0.22 : H * 0.33) : R * 0.76;
    const mx = cx + Math.cos(a) * distX;
    const my = cy + Math.sin(a) * distY;

    if (spec.numerals === 'roman') {
      ctx.fillStyle = fg;
      ctx.font = '700 44px "Instrument Serif", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(romans[i], mx, my);
    } else if (spec.numerals === 'arabic' || spec.numerals === 'field') {
      ctx.fillStyle = fg;
      ctx.font = spec.numerals === 'field' ? '700 52px "Inter", sans-serif' : '600 50px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(arabics[i], mx, my);
      if (spec.numerals === 'field') {
        const inner = i === 0 ? '24' : String(i + 12);
        ctx.fillStyle = acc;
        ctx.font = '600 24px "JetBrains Mono", monospace';
        ctx.fillText(inner, cx + Math.cos(a) * (R * 0.54), cy + Math.sin(a) * (R * 0.54));
      }
    } else if (spec.numerals === 'diver_dots') {
      // Iconic Casio MRW-230H Pepsi Diver luminous circular dots + 12 triangle + 6/9 bars!
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      if (i === 0) {
        ctx.beginPath();
        ctx.moveTo(0, 32); ctx.lineTo(-26, -26); ctx.lineTo(26, -26); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (i === 6 || i === 9) {
        ctx.fillRect(-13, -30, 26, 60);
        ctx.strokeRect(-13, -30, 26, 60);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    } else if (spec.numerals === 'xii_vi') {
      // LTP-V005D & MTP-V002D: Classic Roman XII & VI + sleek slender batons!
      if (i === 0 || i === 6) {
        ctx.fillStyle = acc;
        ctx.font = '700 58px "Instrument Serif", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(romans[i], mx, my);
      } else {
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = acc;
        ctx.fillRect(-5, -28, 10, 56);
        ctx.restore();
      }
    } else if (spec.numerals === 'field_1269') {
      // CMK-100TC Automatic Field Watch: Bold Arabic 12, 6, 9 + crisp white batons!
      if (i === 0 || i === 6 || i === 9) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 66px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(arabics[i], mx, my);
      } else {
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-10, -30, 20, 60);
        ctx.restore();
      }
    } else {
      // Applied baton indices
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = acc;
      const bw = i % 3 === 0 ? 18 : 11;
      const bh = i % 3 === 0 ? 58 : 44;
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      ctx.restore();
    }
  }

  // Brand logo & subtitle
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = '800 48px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, cy - (isRect ? 102 : 138));

  ctx.fillStyle = muted;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  const subLabel =
    spec.automaticSweep ? 'AUTOMATIC · 100M' :
    spec.series === 'AQ-S820' ? 'TOUGH SOLAR' :
    spec.wr.includes('100m') ? 'WR 100M' :
    spec.wr.includes('50m') ? 'WR 50M' :
    'QUARTZ';
  ctx.fillText(subLabel, cx, cy + (opts.anaDigi ? 66 : 152));

  // Real Today's Date Window
  const now = new Date();
  const daysFull = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const dayTxt = daysFull[now.getDay()];
  const dateTxt = String(now.getDate());

  if (spec.dayArc) {
    // Curved day window at 12 + date box at 6 (MTP-1370)
    ctx.fillStyle = '#fafaf9';
    roundRect(ctx, cx - 96, cy - 290, 192, 54, 14);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText(dayTxt, cx, cy - 262);

    ctx.fillStyle = '#fafaf9';
    roundRect(ctx, cx - 34, cy + 235, 68, 54, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillText(dateTxt, cx, cy + 263);
  } else if (spec.date) {
    const wx = cx + R * 0.62;
    const ww = spec.dayDate3 ? 132 : 68;
    ctx.fillStyle = '#fafaf9';
    roundRect(ctx, wx - ww / 2, cy - 28, ww, 56, 6);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText(spec.dayDate3 ? `${dayTxt} ${dateTxt}` : dateTxt, wx, cy + 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Diver Rotating Bezel Ring Texture (MRW-230H / AQ-S820W)
 */
export function createDiverBezelTexture(spec) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const cx = S / 2, cy = S / 2;

  if (spec.bezelStyle === 'pepsi_diver') {
    // Iconic Casio MRW-230H Pepsi Bi-Color Rotating Aluminum Bezel (Red 0-20, Royal Blue 20-60!)
    ctx.fillStyle = '#1b3c7a';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#c82032';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    // 12 o'clock (-pi/2) to 4 o'clock (+pi/6) = 0 to 20 minutes!
    ctx.arc(cx, cy, S * 0.55, -Math.PI / 2, Math.PI / 6);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#14171c';
    ctx.fillRect(0, 0, S, S);
  }

  const acc = spec.bezelStyle === 'pepsi_diver' ? '#ffffff' : (spec.accentColor || '#eab308');
  const rText = S * 0.435;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * rText, cy + Math.sin(a) * rText);
    ctx.rotate(a + Math.PI / 2);
    if (i === 0) {
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(-18, -16);
      ctx.lineTo(18, -16);
      ctx.closePath();
      ctx.fill();
    } else if (i % 10 === 0) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 38px "Inter", sans-serif';
      ctx.fillText(String(i), 0, 0);
    } else if (i % 5 === 0) {
      ctx.fillStyle = acc;
      ctx.fillRect(-4, -14, 8, 28);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-2, -8, 4, 16);
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Calculator Keypad Texture for CA-53WPC Pac-Man Edition
 */
export function createCalculatorKeypadTexture(spec) {
  const W = 512, H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0e1014';
  ctx.fillRect(0, 0, W, H);

  // Subtle dark keypad perimeter matching real CA-53WPC-1BDR black calculator deck
  ctx.strokeStyle = '#262b35';
  ctx.lineWidth = 6;
  roundRect(ctx, 12, 12, W - 24, H - 24, 16);
  ctx.stroke();

  const keys = [
    ['7', '8', '9', '÷'],
    ['4', '5', '6', '×'],
    ['1', '2', '3', '−'],
    ['0', '.', '=', '+'],
  ];
  const opColors = ['#facc15', '#38bdf8', '#f472b6', '#ef4444'];
  const padX = 34, padY = 36, gap = 16;
  const kw = (W - padX * 2 - gap * 3) / 4;
  const kh = (H - padY * 2 - gap * 3) / 4;

  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const x = padX + col * (kw + gap);
      const y = padY + r * (kh + gap);
      const isOp = col === 3;
      ctx.fillStyle = '#191c22';
      roundRect(ctx, x, y, kw, kh, 10);
      ctx.fill();
      ctx.strokeStyle = isOp ? opColors[r] : '#3a404d';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = isOp ? opColors[r] : '#f8fafc';
      ctx.font = '700 40px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(keys[r][col], x + kw / 2, y + kh / 2 + 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Dedicated 1:1 Live Multi-Window Round Face for Casio WS-1500H-5BVDF (Fishing Gear / Moon Phase)
 */
export function createWs1500LiveController(spec) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.flipY = false;

  const cx = S / 2;
  const cy = S / 2;

  function update({
    now = new Date(),
    mode = 'TIME',
    is24h = true,
    alarmOn = true,
    chronoMs = 0,
    lightIntensity = 0,
  } = {}) {
    const days = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const dayStr = days[now.getDay()];
    const monthStr = String(now.getMonth() + 1);
    const dateStr = String(now.getDate()).padStart(2, '0');

    let hh, mm, ss, isPm = false;
    if (mode === 'TIME') {
      let h = now.getHours();
      isPm = !is24h && h >= 12;
      if (!is24h) h = h % 12 || 12;
      hh = String(h).padStart(2, is24h ? '0' : ' ');
      mm = String(now.getMinutes()).padStart(2, '0');
      ss = String(now.getSeconds()).padStart(2, '0');
    } else if (mode === 'ALARM') {
      hh = '07'; mm = '00'; ss = alarmOn ? '00' : '--';
    } else {
      const cs = Math.floor((chronoMs % 1000) / 10);
      const sec = Math.floor((chronoMs / 1000) % 60);
      const min = Math.floor((chronoMs / 60000) % 60);
      hh = String(min).padStart(2, '0');
      mm = String(sec).padStart(2, '0');
      ss = String(cs).padStart(2, '0');
    }

    // Matte charcoal metallic dial plate background
    ctx.fillStyle = '#0e1012';
    ctx.fillRect(0, 0, S, S);

    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, S * 0.5);
    bg.addColorStop(0, '#26292d');
    bg.addColorStop(0.76, '#15171a');
    bg.addColorStop(1, '#090a0c');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.495, 0, Math.PI * 2);
    ctx.fill();

    // Fine outer metallic ring hairline
    ctx.strokeStyle = '#3f444c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.478, 0, Math.PI * 2);
    ctx.stroke();

    // Top branding: CASIO / WATER 100M RESIST
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 44px "Inter", sans-serif';
    ctx.fillText('CASIO', cx, 118);
    ctx.fillStyle = '#d4c39c';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('WATER 100M RESIST', cx, 152);

    // === 1. TOP-LEFT OCTAGON-CHAMFERED CIRCULAR RADAR (60-10-20-30-40-50) ===
    const rx = 294, ry = 356, rr = 166;
    // Chamfered 8-sided dark metallic frame around radar
    ctx.fillStyle = '#30343a';
    ctx.beginPath();
    const octR = rr + 22;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = rx + Math.cos(a) * octR;
      const py = ry + Math.sin(a) * octR;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a89b7e';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Khaki-olive LCD disc inside radar
    ctx.fillStyle = '#aca58b';
    ctx.beginPath(); ctx.arc(rx, ry, rr - 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#181a18';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Inner concentric ring + crosshair lines
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(rx, ry, rr - 58, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx - rr + 28, ry); ctx.lineTo(rx + rr - 28, ry);
    ctx.moveTo(rx, ry - rr + 28); ctx.lineTo(rx, ry + rr - 28);
    ctx.stroke();

    // Live sweeping dark radar wedge based on seconds
    const secFrac = now.getSeconds() / 60;
    ctx.fillStyle = 'rgba(20, 22, 20, 0.85)';
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.arc(rx, ry, rr - 62, -Math.PI / 2, -Math.PI / 2 + secFrac * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    // Bold black octagonal center hub
    ctx.fillStyle = '#0d0f11';
    ctx.beginPath(); ctx.arc(rx, ry, 40, 0, Math.PI * 2); ctx.fill();

    // Minute dot ticks + numerals (60, 10, 20, 30, 40, 50)
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      if (i % 10 === 0) continue;
      ctx.fillStyle = '#d6ccb4';
      ctx.fillRect(rx + Math.cos(a) * (rr - 6) - 2, ry + Math.sin(a) * (rr - 6) - 2, 4, 4);
    }
    const nums = [['60', 0], ['10', 60], ['20', 120], ['30', 180], ['40', 240], ['50', 300]];
    ctx.fillStyle = '#e5dcc4';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    for (const [label, deg] of nums) {
      const a = (deg - 90) * (Math.PI / 180);
      ctx.fillText(label, rx + Math.cos(a) * (rr - 4), ry + Math.sin(a) * (rr - 4) + 8);
    }

    // === 2. TOP-RIGHT CURVED-ARC FISHING BAR GRAPH (Cool Silver-Blue LCD) ===
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(492, 206);
    ctx.lineTo(748, 206);
    ctx.quadraticCurveTo(848, 240, 864, 344);
    ctx.lineTo(742, 344);
    ctx.quadraticCurveTo(726, 286, 656, 286);
    ctx.lineTo(492, 286);
    ctx.closePath();
    ctx.fillStyle = '#9aaab6';
    ctx.fill();
    ctx.strokeStyle = '#0b0d0f';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Segmented fishing activity grid bars inside curved window
    ctx.strokeStyle = '#1b2026';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < 3 ? '#181c21' : 'rgba(24,28,33,0.18)';
      ctx.fillRect(508 + i * 74, 222 + (i === 3 ? 28 : 0), 58, 18);
      ctx.fillRect(508 + i * 74, 248 + (i === 3 ? 28 : 0), 58, 22);
    }
    ctx.restore();

    // FISH badge box
    ctx.fillStyle = '#9aaab6';
    roundRect(ctx, 492, 336, 178, 56, 10);
    ctx.fill();
    ctx.strokeStyle = '#0c0e10';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#111418';
    ctx.font = '800 28px "Inter", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FISH ▲', 514, 374);

    // MOON double-tan box
    ctx.fillStyle = '#bfb287';
    roundRect(ctx, 492, 408, 178, 56, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111418';
    ctx.fillText('MOON', 512, 446);

    // 3 ALARMS micro label
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('3 ALARMS', 494, 494);

    // === 3. RIGHT CIRCULAR MOON PHASE WINDOW (Bold Beveled Black Ring!) ===
    const mx = 774, my = 426, mr = 78;
    ctx.fillStyle = '#0b0c0e';
    ctx.beginPath(); ctx.arc(mx, my, mr + 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4e535b';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#c4b890';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    // Crescent dark shadow
    ctx.fillStyle = '#0e1012';
    ctx.beginPath();
    ctx.arc(mx + 22, my, mr * 0.80, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.fill();

    // === 4. BOTTOM EDGE-TO-EDGE BOLD NEGATIVE JET-BLACK LCD ===
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(118, 514);
    ctx.lineTo(906, 514);
    ctx.quadraticCurveTo(918, 695, 742, 838);
    ctx.lineTo(282, 838);
    ctx.quadraticCurveTo(106, 695, 118, 514);
    ctx.closePath();
    ctx.fillStyle = '#050607';
    ctx.fill();
    ctx.strokeStyle = '#3a3e44';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Warm amber LED glow when Light is triggered
    if (lightIntensity > 0.01) {
      const lg = ctx.createRadialGradient(cx, 660, 20, cx, 660, 420);
      lg.addColorStop(0, `rgba(245, 158, 11, ${(lightIntensity * 0.48).toFixed(3)})`);
      lg.addColorStop(1, `rgba(245, 158, 11, ${(lightIntensity * 0.12).toFixed(3)})`);
      ctx.fillStyle = lg;
      ctx.fill();
    }
    ctx.restore();

    const onCol = lightIntensity > 0.05 ? '#fde68a' : '#c2c5b6';
    const ghostCol = 'rgba(194,197,182,0.06)';

    // Fish icon + AM/PM left of time
    ctx.fillStyle = onCol;
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(isPm ? 'P' : (is24h ? '24' : 'A'), 206, 594);

    // Oversized chunky negative 7-segment digits filling full lower LCD!
    const ty = 538;
    drawDigit(ctx, hh[0], 266, ty, 92, 162, 21, onCol, ghostCol);
    drawDigit(ctx, hh[1], 376, ty, 92, 162, 21, onCol, ghostCol);
    ctx.fillStyle = now.getMilliseconds() < 550 ? onCol : ghostCol;
    ctx.fillRect(486, ty + 44, 16, 20);
    ctx.fillRect(482, ty + 98, 16, 20);
    drawDigit(ctx, mm[0], 518, ty, 92, 162, 21, onCol, ghostCol);
    drawDigit(ctx, mm[1], 628, ty, 92, 162, 21, onCol, ghostCol);
    drawDigit(ctx, ss[0], 736, ty + 46, 58, 114, 14, onCol, ghostCol);
    drawDigit(ctx, ss[1], 804, ty + 46, 58, 114, 14, onCol, ghostCol);

    // Horizontal LCD divider + chunky Date row (SU 12-26)
    ctx.fillStyle = 'rgba(194,197,182,0.45)';
    ctx.fillRect(198, 714, 628, 3);
    ctx.fillStyle = onCol;
    ctx.font = '700 62px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${dayStr}  ${monthStr}-${dateStr}`, cx, 780);

    // SNZ | ALM | SIG footer
    ctx.fillStyle = '#a3a89d';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('SNZ  |  ALM  |  SIG', cx, 822);

    // Bottom [WR] badge
    ctx.strokeStyle = '#d4c39c';
    ctx.lineWidth = 3;
    roundRect(ctx, cx - 44, 874, 88, 36, 8);
    ctx.stroke();
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 22px "Inter", sans-serif';
    ctx.fillText('WR', cx, 900);

    // Left/Right curved rim labels (FISHING GEAR & MOON PHASE)
    ctx.fillStyle = '#d4c39c';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.save();
    ctx.translate(92, 680);
    ctx.rotate(1.16);
    ctx.fillText('FISHING GEAR', 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(932, 680);
    ctx.rotate(-1.16);
    ctx.fillText('MOON PHASE', 0, 0);
    ctx.restore();

    texture.needsUpdate = true;
  }

  update();
  return { texture, update };
}

/**
 * Curved-Arc Overlay Texture for WS-1500H Khaki Armored Bezel Markings
 * Draws curved ILLUMINATOR (top arc), curved 10 YEAR BATTERY (bottom arc),
 * and crisp ADJUST / LIGHT / MODE / SEARCH on the 4 sculpted trapezoidal wings!
 */
export function createWs1500ArmorTextTexture() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const cx = S / 2;
  const cy = S / 2;

  function drawCurvedText(text, radius, centerAngle, stepAngle, invertBottom = false) {
    ctx.save();
    ctx.fillStyle = '#181612';
    ctx.font = '800 28px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startA = centerAngle - ((text.length - 1) * stepAngle) / 2;
    for (let i = 0; i < text.length; i++) {
      const a = startA + i * stepAngle;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(a + (invertBottom ? -Math.PI / 2 : Math.PI / 2));
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  // Curved top arc: ◀ ILLUMINATOR ▶
  drawCurvedText('◀ ILLUMINATOR ▶', 402, -Math.PI / 2, 0.056, false);

  // Curved bottom arc: 10 YEAR BATTERY
  drawCurvedText('10 YEAR BATTERY', 406, Math.PI / 2, -0.056, true);

  // 4 diagonal trapezoidal wing labels (positioned right on the flat wing center!)
  const rad = (deg) => (deg * Math.PI) / 180;
  const wingR = 416;
  const wingDefs = [
    ['ADJUST', Math.PI + rad(32), -rad(58)],
    ['LIGHT', -rad(32), rad(58)],
    ['MODE', Math.PI - rad(32), rad(58)],
    ['SEARCH', rad(32), -rad(58)],
  ];
  ctx.fillStyle = '#181612';
  ctx.font = '800 27px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [txt, ang, rot] of wingDefs) {
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * wingR, cy + Math.sin(ang) * wingR);
    ctx.rotate(rot);
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

export function createTacticalArmorTextTexture(topText = 'ILLUMINATOR', botText = 'WR 100M', darkText = false) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const cx = S / 2;
  const cy = S / 2;
  const ink = darkText ? '#181612' : '#e5e7eb';

  function drawArc(text, radius, centerAngle, stepAngle, invertBottom = false) {
    ctx.save();
    ctx.fillStyle = ink;
    ctx.font = '800 28px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startA = centerAngle - ((text.length - 1) * stepAngle) / 2;
    for (let i = 0; i < text.length; i++) {
      const a = startA + i * stepAngle;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(a + (invertBottom ? -Math.PI / 2 : Math.PI / 2));
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  drawArc(topText, 396, -Math.PI / 2, 0.056, false);
  drawArc(botText, 400, Math.PI / 2, -0.056, true);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

/**
 * Procedural PBR Albedo + Bump Textures per Authentic Casio Strap Material
 * Supports: croco_leather, smooth_leather, field_cloth, resin/tactical/runner
 */
export function createStrapPbrTextures(strapStyle, strapColor = '#1c1917') {
  const S = 512;
  const cMap = document.createElement('canvas');
  cMap.width = S;
  cMap.height = S;
  const ctx = cMap.getContext('2d');

  const cBump = document.createElement('canvas');
  cBump.width = S;
  cBump.height = S;
  const btx = cBump.getContext('2d');

  // Seeded pseudo-random for deterministic grain
  let seed = 421989;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  if (strapStyle === 'croco_leather') {
    // Glossy alligator/croco embossed rectangular scales!
    ctx.fillStyle = shadeColor(strapColor, -18);
    ctx.fillRect(0, 0, S, S);
    btx.fillStyle = '#141414';
    btx.fillRect(0, 0, S, S);

    const rows = 8;
    const cols = 5;
    const rh = S / rows;
    const cw = S / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jx = (rand() - 0.5) * 6;
        const jy = (rand() - 0.5) * 4;
        const pad = 5;
        const x = c * cw + pad + jx;
        const y = r * rh + pad + jy;
        const w = cw - pad * 2;
        const h = rh - pad * 2;

        // Domed glossy crocodile scale pillow
        const gCol = ctx.createRadialGradient(x + w * 0.45, y + h * 0.4, 4, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.65);
        gCol.addColorStop(0, shadeColor(strapColor, 26));
        gCol.addColorStop(0.7, strapColor);
        gCol.addColorStop(1, shadeColor(strapColor, -24));
        ctx.fillStyle = gCol;
        roundRect(ctx, x, y, w, h, 10);
        ctx.fill();

        const gBump = btx.createRadialGradient(x + w * 0.5, y + h * 0.5, 4, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.65);
        gBump.addColorStop(0, '#f5f5f5');
        gBump.addColorStop(0.75, '#b8b8b8');
        gBump.addColorStop(1, '#1e1e1e');
        btx.fillStyle = gBump;
        roundRect(btx, x, y, w, h, 10);
        btx.fill();
      }
    }
    // Fine dress leather edge stitching
    ctx.strokeStyle = 'rgba(205, 195, 180, 0.45)';
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 0); ctx.lineTo(28, S);
    ctx.moveTo(S - 28, 0); ctx.lineTo(S - 28, S);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (strapStyle === 'field_cloth') {
    // Authentic woven Cordura / military field nylon cross-hatch twill!
    ctx.fillStyle = strapColor;
    ctx.fillRect(0, 0, S, S);
    btx.fillStyle = '#555555';
    btx.fillRect(0, 0, S, S);

    const step = 8;
    for (let y = 0; y < S; y += step) {
      for (let x = 0; x < S; x += step) {
        const checker = ((x / step + y / step) % 2) === 0;
        const delta = checker ? 16 : -14;
        ctx.fillStyle = shadeColor(strapColor, delta + Math.floor((rand() - 0.5) * 8));
        ctx.fillRect(x, y, step - 1, step - 1);
        btx.fillStyle = checker ? '#d8d8d8' : '#3a3a3a';
        btx.fillRect(x, y, step - 1, step - 1);
      }
    }
    // Heavy field nylon edge seam stitching
    ctx.strokeStyle = 'rgba(180, 175, 165, 0.55)';
    ctx.setLineDash([14, 10]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(32, 0); ctx.lineTo(32, S);
    ctx.moveTo(S - 32, 0); ctx.lineTo(S - 32, S);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (strapStyle === 'smooth_leather') {
    // Fine-grain calfskin dress leather + crisp side stitching
    ctx.fillStyle = strapColor;
    ctx.fillRect(0, 0, S, S);
    btx.fillStyle = '#808080';
    btx.fillRect(0, 0, S, S);

    for (let i = 0; i < 4200; i++) {
      const x = rand() * S;
      const y = rand() * S;
      const r = 1.5 + rand() * 3.0;
      const v = Math.floor(105 + rand() * 55);
      btx.fillStyle = `rgb(${v},${v},${v})`;
      btx.beginPath(); btx.arc(x, y, r, 0, Math.PI * 2); btx.fill();
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(210, 200, 185, 0.45)';
    ctx.setLineDash([14, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 0); ctx.lineTo(30, S);
    ctx.moveTo(S - 30, 0); ctx.lineTo(S - 30, S);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Fine matte Casio tactical/sport urethane resin micro-pebble grain
    ctx.fillStyle = strapColor;
    ctx.fillRect(0, 0, S, S);
    btx.fillStyle = '#808080';
    btx.fillRect(0, 0, S, S);
    for (let i = 0; i < 6000; i++) {
      const x = rand() * S;
      const y = rand() * S;
      const v = Math.floor(110 + rand() * 40);
      btx.fillStyle = `rgb(${v},${v},${v})`;
      btx.fillRect(x, y, 2, 2);
    }
  }

  const mapTex = new THREE.CanvasTexture(cMap);
  mapTex.colorSpace = THREE.SRGBColorSpace;
  mapTex.wrapS = THREE.RepeatWrapping;
  mapTex.wrapT = THREE.RepeatWrapping;
  mapTex.anisotropy = 8;

  const bumpTex = new THREE.CanvasTexture(cBump);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.anisotropy = 8;

  return { mapTex, bumpTex };
}

/**
 * Dedicated 1:1 Upper Analog Dial for #01 Casio x Stranger Things AQ-800EST-1ADR
 * Authentic Upside-Down twisting charcoal Vecna vines, perimeter metallic Benguiat-serif
 * numerals (11-12-1 top, 2-3-4 right, 5-6-7 bottom, 8-9-10 left), and stacked STRANGER THINGS logo!
 */
export function createAq800StrangerDialTexture() {
  const W = 1024, H = 768;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Deep matte obsidian black dial base — EXACT match to LowerPanelPlane (#111215)!
  ctx.fillStyle = '#111215';
  ctx.fillRect(0, 0, W, H);

  // Subtle recessed inner dark metallic border
  ctx.strokeStyle = '#2a2c30';
  ctx.lineWidth = 7;
  roundRect(ctx, 14, 14, W - 28, H - 28, 34);
  ctx.stroke();

  // Authentic organic Upside-Down twisting Vecna roots rising irregularly from bottom to top!
  let seed = 19831106;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawOrganicVine = (x0, y0, lenSteps, baseWidth, angleBias, colMain, colRim) => {
    const pts = [{ x: x0, y: y0, w: baseWidth }];
    let x = x0, y = y0;
    let ang = -Math.PI / 2 + angleBias;
    for (let s = 0; s < lenSteps; s++) {
      const stepLen = 58 + rand() * 72;
      ang += (rand() - 0.5) * 0.95;
      // Keep generally rising upward with organic lateral wander
      ang = Math.max(-Math.PI * 0.88, Math.min(-Math.PI * 0.12, ang));
      x += Math.cos(ang) * stepLen;
      y += Math.sin(ang) * stepLen;
      const w = Math.max(2.2, baseWidth * (1 - (s / lenSteps) * 0.62));
      pts.push({ x, y, w });
    }
    // Draw main continuous tapered root segments
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const mx = (p0.x + p1.x) * 0.5 + (rand() - 0.5) * 34;
      const my = (p0.y + p1.y) * 0.5 + (rand() - 0.5) * 24;
      ctx.strokeStyle = colMain;
      ctx.lineWidth = p0.w;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(mx, my, p1.x, p1.y);
      ctx.stroke();

      // Subtle dark-metallic relief edge along one side of the embossed root
      ctx.strokeStyle = colRim;
      ctx.lineWidth = Math.max(1.4, p0.w * 0.22);
      ctx.beginPath();
      ctx.moveTo(p0.x - 1.5, p0.y - 1.0);
      ctx.quadraticCurveTo(mx - 1.5, my - 1.0, p1.x - 1.5, p1.y - 1.0);
      ctx.stroke();
    }
    return pts;
  };

  // Layer 1: Deep background shadow roots
  for (let v = 0; v < 26; v++) {
    const sx = 24 + (v / 25) * (W - 48) + (rand() - 0.5) * 38;
    const sy = H + 15 + rand() * 30;
    const pts = drawOrganicVine(sx, sy, 9 + Math.floor(rand() * 5), 14 + rand() * 11, (rand() - 0.5) * 0.45, '#222429', 'rgba(130,134,142,0.11)');
    // Forking tendrils off the main root
    for (let k = 1; k < pts.length - 1; k++) {
      if (rand() > 0.52) {
        drawOrganicVine(pts[k].x, pts[k].y, 3 + Math.floor(rand() * 3), pts[k].w * 0.58, (rand() - 0.5) * 1.15, '#272a30', 'rgba(145,148,156,0.12)');
      }
    }
  }
  // Layer 2: Foreground relief twisting tendrils (subtle charcoal-silver like the real embossed dial!)
  for (let v = 0; v < 22; v++) {
    const sx = 40 + rand() * (W - 80);
    const sy = H * (0.45 + rand() * 0.60);
    const pts = drawOrganicVine(sx, sy, 6 + Math.floor(rand() * 5), 8 + rand() * 8, (rand() - 0.5) * 0.65, '#31343b', 'rgba(175,178,184,0.16)');
    if (pts.length > 3 && rand() > 0.35) {
      const p = pts[Math.floor(pts.length * 0.5)];
      drawOrganicVine(p.x, p.y, 3, p.w * 0.55, (rand() - 0.5) * 1.3, '#2d3037', 'rgba(165,168,174,0.14)');
    }
  }

  // Subtle dark center vignette behind STRANGER THINGS logo for crisp legibility
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.30, 12, W * 0.5, H * 0.30, 195);
  vig.addColorStop(0, 'rgba(14, 15, 18, 0.80)');
  vig.addColorStop(1, 'rgba(14, 15, 18, 0)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Authentic stacked muted-silver serif STRANGER THINGS logo tightly beneath 12 o'clock
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d6d6d6';
  ctx.strokeStyle = '#d6d6d6';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(W * 0.5 - 134, 174); ctx.lineTo(W * 0.5 + 134, 174); ctx.stroke();
  ctx.font = '700 56px Georgia, "Times New Roman", serif';
  ctx.fillText('STRANGER', W * 0.5, 208);
  ctx.font = '700 48px Georgia, "Times New Roman", serif';
  ctx.fillText('THINGS', W * 0.5, 250);
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - 134, 250); ctx.lineTo(W * 0.5 - 86, 250);
  ctx.moveTo(W * 0.5 + 86, 250); ctx.lineTo(W * 0.5 + 134, 250);
  ctx.stroke();

  // Exact Square-Perimeter Aligned Metallic Serif Numerals matching official AQ-800EST!
  // Straight top row (11, 12, 1), straight bottom row (7, 6, 5), straight left/right columns!
  const positions = [
    ['12', W * 0.50, 88],
    ['1',  W * 0.72, 88],
    ['2',  W - 96,   210],
    ['3',  W - 94,   H * 0.50],
    ['4',  W - 96,   H - 166],
    ['5',  W * 0.72, H - 76],
    ['6',  W * 0.50, H - 76],
    ['7',  W * 0.28, H - 76],
    ['8',  96,       H - 166],
    ['9',  94,       H * 0.50],
    ['10', 102,      210],
    ['11', W * 0.28, 88],
  ];
  ctx.font = '700 110px Georgia, "Times New Roman", serif';
  for (const [num, x, y] of positions) {
    ctx.strokeStyle = '#090a0c';
    ctx.lineWidth = 14;
    ctx.strokeText(num, x, y);
    // Authentic muted brushed metallic silver (zero blue tint, matches real photo!)
    const ng = ctx.createLinearGradient(x, y - 46, x, y + 46);
    ng.addColorStop(0, '#dfdfdf');
    ng.addColorStop(0.5, '#bababa');
    ng.addColorStop(1, '#8c8c8c');
    ctx.fillStyle = ng;
    ctx.fillText(num, x, y);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

/**
 * Dedicated 1:1 Lower Trapezoidal Control Panel for #01 AQ-800EST-1ADR
 * Subtle organic continuing vines + ADJUST / MODE (left) + [WR] / H-SET (right) + CASIO bottom center!
 */
export function createAq800LowerPanelTexture() {
  const W = 1024, H = 340;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#111215';
  ctx.fillRect(0, 0, W, H);

  // Authentic organic continuing twisting vines across lower black panel!
  let seed = 19830099;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    let x = 20 + (i / 23) * (W - 40) + (rand() - 0.5) * 24;
    let y = H + 10;
    ctx.strokeStyle = i % 2 === 0 ? '#27292e' : '#1f2126';
    ctx.lineWidth = 6 + rand() * 7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      const nx = x + (rand() - 0.5) * 70;
      const ny = y - 92;
      ctx.quadraticCurveTo(x + (rand() - 0.5) * 60, y - 46, nx, ny);
      x = nx; y = ny;
    }
    ctx.stroke();
  }

  // Labels matching exact official photo!
  ctx.fillStyle = '#d4d4d4';
  ctx.font = '700 26px "Inter", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillRect(58, 72, 11, 11);
  ctx.fillText('ADJUST', 46, 120);
  ctx.fillRect(66, 226, 11, 11);
  ctx.fillText('MODE', 58, 274);

  // Right side: [WR] pill & H-SET
  ctx.strokeStyle = '#d4d4d4';
  ctx.lineWidth = 3.5;
  roundRect(ctx, W - 180, 56, 110, 44, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '800 26px "Inter", sans-serif';
  ctx.fillText('WR', W - 125, 87);

  ctx.textAlign = 'right';
  ctx.font = '700 26px "Inter", sans-serif';
  ctx.fillRect(W - 84, 226, 11, 11);
  ctx.fillText('H-SET', W - 64, 274);

  // Bottom center: CASIO
  ctx.textAlign = 'center';
  ctx.font = '800 36px "Inter", sans-serif';
  ctx.fillStyle = '#dcdcdc';
  ctx.fillText('CASIO', W / 2, H - 36);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

/**
 * Transparent Laser-Etched Caseback Engraving (overlays directly onto the 3D brushed steel Caseback!)
 */
export function createGenericCasebackTexture(spec) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  // 100% transparent background — NO opaque grey sticker over the 3D steel caseback!
  ctx.clearRect(0, 0, S, S);

  const isRound = spec.archetype && (spec.archetype.startsWith('round') || spec.archetype.startsWith('tactical_round') || spec.archetype === 'ws1500_tactical');
  const etchCol = 'rgba(28, 30, 34, 0.78)';
  const etchSub = 'rgba(38, 40, 46, 0.62)';

  ctx.strokeStyle = etchSub;
  ctx.fillStyle = etchCol;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (isRound) {
    // Subtle concentric engraved border ring ONLY on round screw-down/snap casebacks
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S * 0.43, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Note: Rectangular/vintage Casio casebacks now feature REAL 3D Blender corner Phillips screws!

  if (spec.archetype === 'aq800_stranger') {
    // Authentic Casio x Stranger Things collector laser-etched caseback!
    ctx.fillStyle = etchCol;
    ctx.strokeStyle = etchCol;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(S / 2 - 125, 92); ctx.lineTo(S / 2 + 125, 92); ctx.stroke();
    ctx.font = '700 44px Georgia, "Times New Roman", serif';
    ctx.fillText('STRANGER', S / 2, 124);
    ctx.font = '700 36px Georgia, "Times New Roman", serif';
    ctx.fillText('THINGS', S / 2, 160);
    ctx.beginPath();
    ctx.moveTo(S / 2 - 125, 160); ctx.lineTo(S / 2 - 78, 160);
    ctx.moveTo(S / 2 + 78, 160); ctx.lineTo(S / 2 + 125, 160);
    ctx.stroke();

    ctx.font = '800 38px "Inter", sans-serif';
    ctx.fillText('CASIO', S / 2, 224);

    // Module box [5696] + AQ-800 (Official Casio AQ-800EST module!)
    ctx.lineWidth = 2.5;
    ctx.strokeRect(S / 2 - 118, 254, 78, 34);
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('5696', S / 2 - 79, 272);
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText('AQ-800', S / 2 + 42, 272);

    ctx.fillStyle = etchSub;
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText('STAINLESS STEEL BACK', S / 2, 326);
    ctx.fillText('WATER RESISTANT', S / 2, 356);
    ctx.fillText("JAPAN MOV'T · CASED IN CHINA", S / 2, 392);
  } else {
    ctx.fillStyle = etchCol;
    ctx.font = '800 42px "Inter", sans-serif';
    ctx.fillText('CASIO', S / 2, 152);

    ctx.strokeStyle = etchCol;
    ctx.lineWidth = 2.8;
    ctx.strokeRect(S / 2 - 126, 184, 252, 44);
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(spec.sku, S / 2, 207);

    ctx.fillStyle = etchSub;
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText(spec.module, S / 2, 266);
    ctx.fillText('STAINLESS STEEL BACK', S / 2, 304);
    ctx.fillText(spec.wr.toUpperCase(), S / 2, 340);
    ctx.fillText("JAPAN MOV'T", S / 2, 376);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Transparent Laser-Etched Clasp Engraving Overlay
 * - #01 AQ-800EST-1ADR: Official Stranger Things Vecna '001' tattoo engraving + CASIO stamp!
 * - All other steel Casio bracelets: Crisp embossed CASIO stainless clasp engraving!
 */
export function createWatchClaspTexture(spec) {
  const W = 512, H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subtle decorative horizontal clasp fold lines
  ctx.strokeStyle = 'rgba(30, 32, 36, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(46, 130); ctx.lineTo(W - 46, 130);
  ctx.moveTo(46, H - 56); ctx.lineTo(W - 46, H - 56);
  ctx.stroke();

  if (spec.archetype === 'aq800_stranger') {
    // Authentic official Casio x Stranger Things Vecna '001' clasp stamping!
    ctx.fillStyle = 'rgba(24, 26, 30, 0.82)';
    ctx.font = '800 128px "JetBrains Mono", "Courier New", monospace';
    ctx.fillText('001', W / 2, H * 0.56);

    ctx.fillStyle = 'rgba(32, 34, 38, 0.72)';
    ctx.font = '800 44px "Inter", sans-serif';
    ctx.fillText('CASIO', W / 2, 76);

    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(42, 44, 50, 0.62)';
    ctx.fillText('STAINLESS STEEL', W / 2, H - 96);
  } else {
    // Classic official Casio brushed stainless steel clasp stamp
    ctx.fillStyle = 'rgba(26, 28, 32, 0.78)';
    ctx.font = '800 72px "Inter", sans-serif';
    ctx.fillText('CASIO', W / 2, H * 0.54);

    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(42, 44, 50, 0.58)';
    ctx.fillText('STAINLESS STEEL', W / 2, H - 96);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

/**
 * Dedicated 1:1 Dial for #02 Casio LTP-V007L-7B1UDF "Classic Tank"
 * Matches official photo: silver metallic sunburst, rectangular outer minute railroad track,
 * large radiating Cartier-style Roman numerals (XI XII I / II III IIII / V VI VII / VIII IX X),
 * CASIO + WATER RESIST + JAPAN MOV'T!
 */
export function createLtpV007TankDialTexture() {
  const W = 768, H = 960;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const cx = W / 2, cy = H / 2;

  // Neutral metallic silver sunburst dial (matches refs/02_ltp-v007l-7b1udf.jpg!)
  const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, H * 0.65);
  bg.addColorStop(0, '#eaeaea');
  bg.addColorStop(0.55, '#d5d5d5');
  bg.addColorStop(1, '#c3c3c3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle sunburst sheen rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 60; i++) {
    ctx.rotate(Math.PI / 30);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';
    ctx.fillRect(-10, -H, 20, H * 2);
  }
  ctx.restore();

  // Outer crisp black rectangular railroad minute track!
  const ox = 40, oy = 42, ow = W - 80, oh = H - 84;
  const ix = 68, iy = 72, iw = W - 136, ih = H - 144;
  ctx.strokeStyle = '#18181a';
  ctx.lineWidth = 4;
  ctx.strokeRect(ox, oy, ow, oh);
  ctx.lineWidth = 3;
  ctx.strokeRect(ix, iy, iw, ih);

  // 60 fine minute railroad ticks around rectangular perimeter
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    const tOut = Math.min(Math.abs(dx) > 1e-4 ? (ow * 0.5) / Math.abs(dx) : 9999, Math.abs(dy) > 1e-4 ? (oh * 0.5) / Math.abs(dy) : 9999);
    const tIn  = Math.min(Math.abs(dx) > 1e-4 ? (iw * 0.5) / Math.abs(dx) : 9999, Math.abs(dy) > 1e-4 ? (ih * 0.5) / Math.abs(dy) : 9999);
    ctx.strokeStyle = '#18181a';
    ctx.lineWidth = i % 5 === 0 ? 5.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + dx * tIn, cy + dy * tIn);
    ctx.lineTo(cx + dx * tOut, cy + dy * tOut);
    ctx.stroke();
  }

  // BOLD Radiating Black Roman Numerals filling the rectangular dial (exact Cartier/Casio Tank layout!)
  const romans = [
    { txt: 'XII', x: cx,       y: 150, rot: 0,           sx: 0.88, sy: 1.32 },
    { txt: 'I',   x: W - 178,  y: 150, rot: 0.42,        sx: 0.90, sy: 1.32 },
    { txt: 'II',  x: W - 142,  y: 288, rot: 1.10,        sx: 0.82, sy: 1.25 },
    { txt: 'III', x: W - 134,  y: cy,  rot: Math.PI / 2, sx: 0.82, sy: 1.25 },
    { txt: 'IIII',x: W - 142,  y: H - 288, rot: 2.04,    sx: 0.72, sy: 1.20 },
    { txt: 'V',   x: W - 178,  y: H - 150, rot: 2.72,    sx: 0.88, sy: 1.30 },
    { txt: 'VI',  x: cx,       y: H - 150, rot: Math.PI, sx: 0.86, sy: 1.32 },
    { txt: 'VII', x: 178,      y: H - 150, rot: -2.72,   sx: 0.78, sy: 1.28 },
    { txt: 'VIII',x: 142,      y: H - 288, rot: -2.04,   sx: 0.68, sy: 1.20 },
    { txt: 'IX',  x: 134,      y: cy,  rot: -Math.PI / 2, sx: 0.82, sy: 1.25 },
    { txt: 'X',   x: 142,      y: 288, rot: -1.10,       sx: 0.86, sy: 1.25 },
    { txt: 'XI',  x: 186,      y: 150, rot: -0.42,       sx: 0.84, sy: 1.32 },
  ];
  ctx.fillStyle = '#141416';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 84px Georgia, "Times New Roman", serif';
  for (const r of romans) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.rot);
    ctx.scale(r.sx, r.sy);
    ctx.fillText(r.txt, 0, 0);
    ctx.restore();
  }

  // Exact Casio Tank typography
  ctx.fillStyle = '#18181a';
  ctx.font = '800 44px "Inter", sans-serif';
  ctx.fillText('CASIO', cx, 286);

  ctx.fillStyle = '#2d2d30';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('WATER RESIST', cx, H - 286);

  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText("JAPAN MOV'T", cx, H - 56);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

/**
 * Dedicated 1:1 Dial for #04 Casio AQ-240E-3ADF "Emerald Vintage"
 * Matches official photo: vibrant metallic emerald-teal sunburst, rounded-cushion perimeter ticks,
 * double applied silver baton at 12, horizontal batons at 3 & 9, slender diagonal batons,
 * CASIO / QUARTZ / WATER RESIST / [WR] above compact 6 o'clock LCD cutout!
 */
export function createAq240EmeraldDialTexture() {
  const W = 1024, H = 960;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const cx = W / 2, cy = H * 0.44;

  // Vibrant emerald-teal metallic sunburst (matches refs/04_aq-240e-3adf.jpg!)
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, W * 0.65);
  bg.addColorStop(0, '#0f7884');
  bg.addColorStop(0.55, '#0a5f6a');
  bg.addColorStop(1, '#06444e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Silky diagonal emerald sunburst sheen
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 72; i++) {
    ctx.rotate(Math.PI / 36);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.025)';
    ctx.fillRect(-12, -H, 24, H * 2);
  }
  ctx.restore();

  // Superellipse perimeter coordinate helper (exp = 3.2 matching Blender cushion bezel!)
  const superPt = (deg, rx, ry) => {
    const a = (deg - 90) * (Math.PI / 180);
    const ca = Math.cos(a), sa = Math.sin(a);
    return {
      x: W / 2 + Math.sign(ca) * Math.pow(Math.abs(ca), 2 / 3.2) * rx,
      y: H / 2 + Math.sign(sa) * Math.pow(Math.abs(sa), 2 / 3.2) * ry,
      a,
    };
  };

  // Fine perimeter minute ticks
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0) continue;
    const p1 = superPt(i * 6, W * 0.455, H * 0.455);
    const p2 = superPt(i * 6, W * 0.432, H * 0.432);
    ctx.strokeStyle = 'rgba(235, 245, 246, 0.52)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  // Applied Metallic Silver Baton Hour Indices (double at 12, bold at 3 & 9, slender batons elsewhere!)
  const drawMetallicBaton = (x, y, ang, w, h) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    const mg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    mg.addColorStop(0, '#a8a8a8');
    mg.addColorStop(0.45, '#f2f2f2');
    mg.addColorStop(1, '#989898');
    ctx.fillStyle = mg;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  };

  // 12 o'clock DOUBLE applied silver baton
  drawMetallicBaton(W / 2 - 14, 92, 0, 18, 92);
  drawMetallicBaton(W / 2 + 14, 92, 0, 18, 92);
  // 3 & 9 o'clock horizontal silver batons
  drawMetallicBaton(W - 94, cy, Math.PI / 2, 18, 86);
  drawMetallicBaton(94, cy, Math.PI / 2, 18, 86);
  // Tiny 6 o'clock silver pip below LCD window
  drawMetallicBaton(W / 2, H - 56, 0, 16, 40);

  // Slender silver batons at 1, 2, 4, 5, 7, 8, 10, 11
  for (const hr of [1, 2, 4, 5, 7, 8, 10, 11]) {
    const p = superPt(hr * 30, W * 0.415, H * 0.415);
    if (hr === 5 || hr === 7) {
      // Short neat ticks flanking bottom corners below LCD
      const ps = superPt(hr * 30, W * 0.435, H * 0.435);
      drawMetallicBaton(ps.x, ps.y, p.a + Math.PI / 2, 9, 44);
    } else {
      drawMetallicBaton(p.x, p.y, p.a + Math.PI / 2, 10, 86);
    }
  }

  // Exact AQ-240E typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2f5f5';
  ctx.font = '800 50px "Inter", sans-serif';
  ctx.fillText('CASIO', W / 2, 232);
  ctx.fillStyle = '#cfe4e6';
  ctx.font = '700 22px "Inter", sans-serif';
  ctx.fillText('QUARTZ', W / 2, 272);

  // WATER RESIST + [WR] pill directly above 6 o'clock LCD bezel
  ctx.fillStyle = '#d8ecee';
  ctx.font = '700 26px "Inter", sans-serif';
  ctx.fillText('WATER RESIST', W / 2, H - 308);
  ctx.strokeStyle = '#d8ecee';
  ctx.lineWidth = 3;
  roundRect(ctx, W / 2 - 42, H - 284, 84, 34, 14);
  ctx.stroke();
  ctx.font = '800 22px "Inter", sans-serif';
  ctx.fillText('WR', W / 2, H - 266);

  // Dark metallic recessed frame around 6 o'clock LCD cutout
  ctx.fillStyle = '#182426';
  roundRect(ctx, W * 0.21, H * 0.77, W * 0.58, H * 0.145, 10);
  ctx.fill();
  ctx.strokeStyle = '#9aa8aa';
  ctx.lineWidth = 4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

/**
 * Dedicated 1:1 Faceplate for #05 Casio A158WA-1DF "Vintage Steel"
 * Exact authentic graphics matching refs/05_a158wa-1df.jpg:
 *   - Black chamfered octagon mask with silver outer line + cobalt blue inner border line
 *   - CASIO (white top-left) + ALARM CHRONO (gold-tan top-right) + thin gold divider
 *   - LIGHT/LAP·RESET & MODE (left, red dashes) + Lithium & START·STOP/12·24H (right, red dash)
 *   - Bottom cobalt-blue pill bar with gold WATER RESIST + red-framed [WR] badge!
 */
export function createA158FaceplateTexture() {
  const W = 1024, H = 848;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Deep matte obsidian black faceplate
  ctx.fillStyle = '#101216';
  ctx.fillRect(0, 0, W, H);

  const traceOct = (pad, ch) => {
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
  };

  // Outer silver-grey hairline + iconic cobalt-blue A158 border frame!
  traceOct(18, 128);
  ctx.strokeStyle = '#9aa0a8';
  ctx.lineWidth = 5;
  ctx.stroke();

  traceOct(34, 120);
  ctx.strokeStyle = '#1b5eb3';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Top row: CASIO (bold white left) + ALARM CHRONO (warm gold-tan right)
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4f4f5';
  ctx.font = '800 54px "Inter", sans-serif';
  ctx.fillText('CASIO', 148, 118);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#d4b26a';
  ctx.font = '700 34px "Inter", sans-serif';
  ctx.fillText('ALARM CHRONO', W - 134, 120);

  // Crisp gold top separator line
  ctx.strokeStyle = '#c8a85e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(96, 162);
  ctx.lineTo(W - 96, 162);
  ctx.stroke();

  // Function labels with authentic red indicator dashes!
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(88, 198, 28, 10);
  ctx.fillRect(88, 232, 28, 10);
  ctx.fillRect(W - 116, 232, 28, 10);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '700 23px "Inter", sans-serif';
  ctx.fillText('LIGHT/LAP·RESET', 128, 204);
  ctx.fillText('MODE', 128, 238);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#d4b26a';
  ctx.font = 'italic 700 28px Georgia, serif';
  ctx.fillText('Lithium', W - 134, 202);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '700 23px "Inter", sans-serif';
  ctx.fillText('START·STOP/12·24H', W - 128, 238);

  // Recessed chamfered metallic LCD bezel frame in center
  ctx.fillStyle = '#24272d';
  roundRect(ctx, 114, 266, W - 228, 366, 24);
  ctx.fill();
  ctx.strokeStyle = '#6c727c';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Bottom separator line
  ctx.strokeStyle = '#1b5eb3';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(96, 666);
  ctx.lineTo(W - 96, 666);
  ctx.stroke();

  // Authentic A158WA bottom blue-framed bar: gold WATER RESIST + red [WR] badge!
  ctx.fillStyle = '#102e56';
  roundRect(ctx, 134, 692, 468, 72, 16);
  ctx.fill();
  ctx.strokeStyle = '#1b5eb3';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d8b66c';
  ctx.font = '800 34px "Inter", sans-serif';
  ctx.fillText('WATER RESIST', 368, 729);

  // Iconic Red-framed [WR] badge at bottom-right
  ctx.fillStyle = '#161114';
  roundRect(ctx, 626, 692, 234, 72, 24);
  ctx.fill();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 44px "Inter", sans-serif';
  ctx.fillText('WR', 743, 730);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

// --- Helpers ---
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

function isLightColor(hex) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 145;
}

function shadeColor(hex, pct) {
  const c = hex.replace('#', '');
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(parseInt(c.slice(0, 2), 16) + pct);
  const g = clamp(parseInt(c.slice(2, 4), 16) + pct);
  const b = clamp(parseInt(c.slice(4, 6), 16) + pct);
  return `rgb(${r},${g},${b})`;
}

function hexAlpha(hex, a) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}
