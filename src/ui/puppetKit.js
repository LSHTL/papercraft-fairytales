// 共享手繪水彩紙雕繪本組件庫（統一 3D 紙雕繪本的溫馨可愛畫風：奶油裁切白邊、暖棕雙層手繪墨線、水彩棉紙肌理）

export const INK = '#4a3222';
export const INK_SOFT = 'rgba(74, 50, 34, 0.44)';
export const PAPER_EDGE = '#f8efd9';
export const PAPER_SHADOW = 'rgba(84, 54, 28, 0.22)';

export function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  const u = 1 - clamp(t);
  return 1 - u * u * u;
}

export function easeInOutCubic(t) {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t, s = 1.70158) {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

export function dampedSpring(t, freq = 13, decay = 5.2) {
  if (t <= 0) return 0;
  return 1 - Math.exp(-decay * t) * Math.cos(freq * t);
}

export function springImpulse(t, freq = 16, decay = 6.2) {
  if (t <= 0) return 0;
  return Math.exp(-decay * t) * Math.sin(freq * t);
}

// Cold-press cotton watercolor paper texture tile (shared singleton)
let _sharedPaperCanvas = null;
export function getSharedPaperCanvas() {
  if (_sharedPaperCanvas) return _sharedPaperCanvas;
  const size = 280;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const d = img.data;
  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const n1 = rand();
      const weave = Math.sin(x * 0.45) * Math.cos(y * 0.45) * 0.16;
      const grain = n1 + weave;
      const bright = grain > 0.52 ? 255 : 138;
      d[idx] = bright;
      d[idx + 1] = Math.max(0, bright - 12);
      d[idx + 2] = Math.max(0, bright - 28);
      d[idx + 3] = Math.floor(clamp(Math.abs(grain - 0.5) * 48, 0, 38));
    }
  }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < 18; k++) {
    const bx = rand() * size;
    const by = rand() * size;
    const br = 18 + rand() * 44;
    const rg = g.createRadialGradient(bx, by, 2, bx, by, br);
    rg.addColorStop(0, k % 2 === 0 ? 'rgba(255, 246, 224, 0.08)' : 'rgba(156, 114, 72, 0.055)');
    rg.addColorStop(1, 'rgba(255, 246, 224, 0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(bx, by, br, 0, Math.PI * 2);
    g.fill();
  }
  _sharedPaperCanvas = c;
  return c;
}

// Hand-drawn double-stroke ink + watercolor fill + cream die-cut papercraft border
export function drawHandPaintedCutout(
  ctx,
  paperPat,
  pathFn,
  {
    fill,
    stroke = INK,
    lineWidth = 3.8,
    edgeWidth = 12,
    shadow = true,
    paperAlpha = 0.34,
    sketchOffset = 1.3,
  }
) {
  if (edgeWidth > 0) {
    ctx.save();
    if (shadow) {
      ctx.shadowColor = PAPER_SHADOW;
      ctx.shadowBlur = 13;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 7;
    }
    pathFn(ctx);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = PAPER_EDGE;
    ctx.lineWidth = edgeWidth;
    ctx.stroke();
    ctx.fillStyle = PAPER_EDGE;
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  pathFn(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  if (paperPat && paperAlpha > 0) {
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = paperAlpha;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = paperPat;
    ctx.fillRect(-1600, -1000, 3200, 2000);
    ctx.restore();
  }
  if (stroke && lineWidth > 0) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    if (sketchOffset > 0) {
      ctx.save();
      ctx.translate(sketchOffset, -sketchOffset * 0.7);
      pathFn(ctx);
      ctx.strokeStyle = 'rgba(74, 50, 34, 0.22)';
      ctx.lineWidth = Math.max(1.2, lineWidth * 0.42);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawPencilHatching(ctx, x0, y0, count, stepX, dx, dy, color = 'rgba(116, 74, 38, 0.24)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = x0 + i * stepX;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + dx, y0 + dy);
    ctx.stroke();
  }
  ctx.restore();
}

export function applyFullPaperPass(ctx, paperPat, alpha = 0.2) {
  if (!paperPat) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = paperPat;
  ctx.fillRect(-160, -160, 1920, 1220);
  ctx.restore();
}

export function drawWarmSunbeams(ctx, time, { count = 3, color = [255, 248, 212], strength = 0.2 } = {}) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const sway = Math.sin(time * 0.45 + i * 1.4) * 28;
    const rx = 180 + i * 360 + sway;
    const rw = 160;
    const rg = ctx.createLinearGradient(rx, -60, rx + 320, 880);
    rg.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${strength.toFixed(3)})`);
    rg.addColorStop(0.55, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${(strength * 0.42).toFixed(3)})`);
    rg.addColorStop(1, `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0)`);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(rx - rw * 0.4, -60);
    ctx.lineTo(rx + rw * 0.6, -60);
    ctx.lineTo(rx + rw * 1.1 + 320, 920);
    ctx.lineTo(rx - rw * 0.1 + 260, 920);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ==================== NATURE & SCENERY PROPS ====================

export function drawPaperCloud(ctx, paperPat, x, y, scale = 1, tint = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const cloudPath = (c) => {
    c.beginPath();
    c.moveTo(-68, 18);
    c.arc(-44, 2, 26, Math.PI * 0.65, Math.PI * 1.82);
    c.arc(-6, -14, 34, Math.PI * 1.05, Math.PI * 1.92);
    c.arc(38, -2, 27, Math.PI * 1.15, Math.PI * 0.22);
    c.quadraticCurveTo(56, 22, 24, 22);
    c.lineTo(-48, 22);
    c.quadraticCurveTo(-72, 22, -68, 18);
    c.closePath();
  };
  const g = ctx.createLinearGradient(0, -45, 0, 25);
  if (tint === 'dusk') {
    g.addColorStop(0, '#ffe4cf');
    g.addColorStop(1, '#d9a4a8');
  } else if (tint === 'night') {
    g.addColorStop(0, '#7280aa');
    g.addColorStop(1, '#4f5c84');
  } else {
    g.addColorStop(0, '#fffdf7');
    g.addColorStop(0.65, '#f9eed5');
    g.addColorStop(1, '#ecd9b7');
  }
  drawHandPaintedCutout(ctx, paperPat, cloudPath, {
    fill: g,
    stroke: tint === 'night' ? 'rgba(220, 232, 255, 0.3)' : 'rgba(116, 84, 58, 0.42)',
    lineWidth: 2.4,
    edgeWidth: tint === 'night' ? 6 : 9,
    shadow: true,
    paperAlpha: 0.24,
    sketchOffset: 1.0,
  });
  ctx.restore();
}

export function drawPaperTree(ctx, paperPat, x, y, scale = 1, variant = 'meadow', sway = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(sway);

  const palettes = {
    meadow: ['#c4d786', '#8ca959', '#627d3a'],
    blossom: ['#fbdcc9', '#eba99d', '#cb7c70'],
    warm: ['#fae092', '#e4ab56', '#c07e34'],
    dusk: ['#c7a69c', '#987c86', '#69586e'],
  };
  const pal = palettes[variant] || palettes.meadow;

  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-15, 0);
      c.quadraticCurveTo(-11, -54, -9, -110);
      c.lineTo(10, -110);
      c.quadraticCurveTo(12, -54, 16, 0);
      c.closePath();
    },
    { fill: '#9f6e4a', lineWidth: 3.4, edgeWidth: 10, shadow: true }
  );
  drawPencilHatching(ctx, -6, -82, 3, 5, 1, 56, 'rgba(66, 40, 22, 0.26)');

  const puffs = [
    { x: -38, y: -116, r: 38 },
    { x: 38, y: -116, r: 38 },
    { x: -24, y: -158, r: 36 },
    { x: 24, y: -156, r: 35 },
    { x: 0, y: -140, r: 52 },
  ];

  ctx.save();
  ctx.shadowColor = PAPER_SHADOW;
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER_EDGE;
  for (const p of puffs) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  for (const p of puffs) {
    const g = ctx.createRadialGradient(p.x - p.r * 0.32, p.y - p.r * 0.32, 6, p.x, p.y, p.r);
    g.addColorStop(0, pal[0]);
    g.addColorStop(0.62, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    if (paperPat) {
      ctx.clip();
      ctx.globalAlpha = 0.26;
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = paperPat;
      ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r - 1, -Math.PI * 0.92, Math.PI * 0.25);
    ctx.stroke();
  }

  for (const [bx, by, br] of [
    [-22, -148, 5.5],
    [16, -162, 5],
    [34, -120, 4.5],
    [-36, -110, 4.5],
  ]) {
    ctx.fillStyle = 'rgba(255, 250, 232, 0.72)';
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPineTree(ctx, paperPat, x, y, scale = 1, sway = 0, dusk = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(sway);

  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(-12, -55, 24, 58, 4);
    },
    { fill: '#87573a', lineWidth: 3.2, edgeWidth: 9, shadow: true }
  );

  const tiers = [
    { y1: -115, y2: -45, w: 68, c0: dusk ? '#6a826f' : '#85a95e', c1: dusk ? '#435852' : '#537338' },
    { y1: -168, y2: -96, w: 54, c0: dusk ? '#79927b' : '#9bbd6c', c1: dusk ? '#4e675e' : '#638442' },
    { y1: -214, y2: -146, w: 38, c0: dusk ? '#8ca68d' : '#b2d07e', c1: dusk ? '#5a746a' : '#73954c' },
  ];
  for (const t of tiers) {
    const g = ctx.createLinearGradient(0, t.y1, 0, t.y2);
    g.addColorStop(0, t.c0);
    g.addColorStop(1, t.c1);
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(0, t.y1);
        c.lineTo(t.w, t.y2);
        c.quadraticCurveTo(0, t.y2 + 12, -t.w, t.y2);
        c.closePath();
      },
      { fill: g, lineWidth: 3.4, edgeWidth: 10, shadow: true, paperAlpha: 0.3 }
    );
  }
  ctx.restore();
}

export function drawPaperBush(ctx, paperPat, x, y, scale = 1, withFlowers = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const blobs = [
    { x: -46, y: -22, r: 32 },
    { x: 46, y: -22, r: 32 },
    { x: 0, y: -38, r: 44 },
  ];

  ctx.save();
  ctx.shadowColor = PAPER_SHADOW;
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = PAPER_EDGE;
  for (const b of blobs) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x - 10, b.y - 12, 6, b.x, b.y, b.r);
    g.addColorStop(0, '#bbd37d');
    g.addColorStop(0.68, '#83a252');
    g.addColorStop(1, '#5d7839');
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    if (paperPat) {
      ctx.clip();
      ctx.globalAlpha = 0.26;
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = paperPat;
      ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (withFlowers) {
    for (const [fx, fy, col] of [
      [-34, -28, '#fae078'],
      [-6, -46, '#f6a094'],
      [22, -32, '#fff5dc'],
      [42, -20, '#fae078'],
      [6, -18, '#f6a094'],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCuteMushroom(ctx, paperPat, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(-10, -24, 20, 26, 6);
    },
    { fill: '#f9ebd0', lineWidth: 3, edgeWidth: 8, shadow: true }
  );
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -24, 28, Math.PI, 0);
      c.quadraticCurveTo(0, -16, -28, -24);
      c.closePath();
    },
    { fill: '#df654e', lineWidth: 3.2, edgeWidth: 8, shadow: true }
  );
  ctx.fillStyle = '#fff5dc';
  for (const [sx, sy, sr] of [
    [-12, -35, 5],
    [4, -42, 4.5],
    [14, -32, 4],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPaperMoon(ctx, x, y, r = 56, time = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.4) * 6);
  // Soft moon halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.5);
  halo.addColorStop(0, 'rgba(255, 240, 178, 0.38)');
  halo.addColorStop(1, 'rgba(255, 240, 178, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Crescent paper moon
  ctx.fillStyle = '#fff2be';
  ctx.strokeStyle = '#c8a65a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0.45, Math.PI * 1.78, false);
  ctx.arc(r * 0.38, -r * 0.14, r * 0.78, Math.PI * 1.65, 0.62, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ==================== ADORABLE WATERCOLOR CHARACTERS (3 PIGS + MOM + WOLF) ====================

// Unified Cute Chubby Papercraft Pig (role: 0=Eldest Straw Hat, 1=Second Green Scarf, 2=Youngest Red Cap & Blue Overalls, 'mom'=Mother Pig Bonnet & Floral Apron)
export function drawCutePig(ctx, paperPat, role, rig) {
  const {
    x,
    y,
    hopY = 0,
    facing = 1,
    scale = 1,
    squashX = 1,
    squashY = 1,
    tilt = 0,
    legPhase = 0,
    leftArmRot = 0.35,
    rightArmRot = -0.35,
    hatBounce = 0,
    hatTilt = 0,
    earBounce = 0,
    eyeMode = 'open', // 'open' | 'happy' | 'blink' | 'sparkle' | 'sleep' | 'scared'
    mouthMode = 'smile', // 'smile' | 'laugh' | 'ooh' | 'scared'
    prop = null, // 'bundle' | 'hammer' | 'trowel' | 'brick' | 'log' | 'travel_pack' | 'hanky' | 'soup' | 'roof'
    propImg = null,
    ideaGlow = 0,
    boil = 0,
    sweatDrop = false,
  } = rig;

  const isMom = role === 'mom';
  const rBody = isMom ? 56 : 50;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground contact shadow
  const lift = Math.max(0, -hopY);
  const shScale = clamp(1 - lift / 220, 0.5, 1);
  ctx.fillStyle = 'rgba(84, 54, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 8, (isMom ? 60 : 52) * scale * shScale, 13 * scale * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hopY);
  ctx.scale(facing * scale * squashX, scale * squashY);
  ctx.rotate(tilt);

  // --- Thick Cream Paper Die-Cut Silhouette Backing ---
  ctx.save();
  ctx.shadowColor = PAPER_SHADOW;
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER_EDGE;
  ctx.beginPath();
  ctx.arc(0, -58, rBody + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-34, -104 + earBounce * 0.4, 21, 0, Math.PI * 2);
  ctx.arc(34, -104 + earBounce * 0.4, 21, 0, Math.PI * 2);
  ctx.fill();
  if (role === 0) {
    ctx.beginPath();
    ctx.ellipse(0, -108 - hatBounce, 58, 17, hatTilt, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === 2) {
    ctx.beginPath();
    ctx.arc(0, -102 - hatBounce, 36, Math.PI, 0);
    ctx.fill();
  } else if (isMom) {
    ctx.beginPath();
    ctx.arc(0, -108, 42, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();

  // --- Travel Bundle Stick Over Shoulder (Chapter 2!) ---
  if (prop === 'travel_pack') {
    ctx.save();
    ctx.translate(-12, -72);
    ctx.rotate(-0.42);
    ctx.strokeStyle = '#7d502e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.lineTo(36, 0);
    ctx.stroke();
    // Cute polka-dot cloth bundle hanging off back of stick
    const bColors = ['#e67a6b', '#6ea278', '#6a8eb8'];
    ctx.fillStyle = bColors[role % 3] || '#e67a6b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-52, 22, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5dc';
    for (const [dx, dy] of [[-58, 18], [-45, 25], [-52, 31]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- Stubby Cute Trotter Legs ---
  const lSwing = Math.sin(legPhase) * 0.44;
  const rSwing = Math.sin(legPhase + Math.PI) * 0.44;
  const drawFoot = (fx, swing) => {
    ctx.save();
    ctx.translate(fx, -14);
    ctx.rotate(swing);
    ctx.fillStyle = '#f5aeb0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.roundRect(-10, -2, 20, 18, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6f4632';
    ctx.beginPath();
    ctx.roundRect(-9, 10, 18, 8, [3, 3, 6, 6]);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawFoot(-18, rSwing);
  drawFoot(18, lSwing);

  // --- Curly Little Pink Tail ---
  ctx.save();
  ctx.translate(-rBody + 4, -42);
  ctx.rotate(Math.sin(legPhase * 0.8 + 0.5) * 0.28);
  ctx.strokeStyle = PAPER_EDGE;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-15, -4, -18, -18, -8, -19);
  ctx.stroke();
  ctx.strokeStyle = '#ee979c';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // --- Back Arm (+ optional held tools!) ---
  const drawCuteArm = (ax, ay, rot, holdProp = false) => {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(rot);
    ctx.fillStyle = '#f8b7b9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.roundRect(-9, -4, 18, 30, 9);
    ctx.fill();
    ctx.stroke();

    if (holdProp && prop === 'hammer') {
      // Cute wooden builder hammer
      ctx.save();
      ctx.translate(2, 24);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#b47b4a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-4, -36, 8, 42, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6e7682';
      ctx.beginPath();
      ctx.roundRect(-16, -46, 32, 16, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (holdProp && prop === 'trowel') {
      // Mason's trowel with dab of mortar
      ctx.save();
      ctx.translate(2, 24);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#a86e42';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-4, -16, 8, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b8c0cc';
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.lineTo(13, -18);
      ctx.lineTo(-13, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (holdProp && prop === 'hanky') {
      // Waving cream lace handkerchief for Mother Pig!
      ctx.save();
      ctx.translate(2, 22);
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#d48d88';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(18, -6, 26, 8);
      ctx.quadraticCurveTo(12, 22, -4, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  drawCuteArm(rBody - 12, -54, leftArmRot, true);

  // --- Round Watercolor Ears ---
  for (const [ex, ey, dir] of [
    [-34, -104, -1],
    [34, -104, 1],
  ]) {
    ctx.save();
    ctx.translate(ex, ey + earBounce * 0.5);
    ctx.rotate(dir * 0.14 + earBounce * 0.02 * dir);
    const eg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 18);
    eg.addColorStop(0, '#ffd4d4');
    eg.addColorStop(1, '#ee9fa4');
    ctx.fillStyle = eg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ea8a92';
    ctx.beginPath();
    ctx.arc(0, 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Chubby Rosy Watercolor Body-Head ---
  const bodyG = ctx.createRadialGradient(-14, -78, 8, 0, -58, rBody + 6);
  bodyG.addColorStop(0, '#ffe1df');
  bodyG.addColorStop(0.62, '#f8b3b5');
  bodyG.addColorStop(1, '#e38d94');
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -58, rBody, 0, Math.PI * 2);
  ctx.fillStyle = bodyG;
  ctx.fill();
  if (paperPat) {
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.28;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = paperPat;
    ctx.fillRect(-66, -124, 132, 132);
    ctx.restore();
  }
  ctx.restore();

  // --- Distinctive Outfits (Exact Match to 3D Papercraft Characters!) ---
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -58, rBody - 1.5, 0, Math.PI * 2);
  ctx.clip();

  if (role === 0) {
    // Pig 1: cream shirt + brown waistcoat
    ctx.fillStyle = '#fff4da';
    ctx.beginPath();
    ctx.ellipse(6, -24, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c653e';
    ctx.beginPath();
    ctx.ellipse(-28, -22, 24, 26, 0.2, 0, Math.PI * 2);
    ctx.ellipse(38, -22, 18, 24, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5d264';
    ctx.beginPath();
    ctx.arc(6, -24, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === 1) {
    // Pig 2: ochre linen shirt + forest-green knit scarf!
    ctx.fillStyle = '#e5b869';
    ctx.beginPath();
    ctx.ellipse(0, -20, 44, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === 2) {
    // Pig 3: classic blue denim overalls w/ brass buttons!
    ctx.fillStyle = '#fff4da';
    ctx.beginPath();
    ctx.ellipse(0, -24, 42, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5278a4';
    ctx.beginPath();
    ctx.arc(0, -50, 48, 0.22, Math.PI - 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Straps & brass buttons
    ctx.fillStyle = '#5278a4';
    ctx.fillRect(-20, -38, 10, 22);
    ctx.fillRect(14, -38, 10, 22);
    ctx.fillStyle = '#f5d264';
    ctx.beginPath();
    ctx.arc(-15, -24, 4.4, 0, Math.PI * 2);
    ctx.arc(19, -24, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (isMom) {
    // Mother Pig: warm rose-cream dress + floral apron!
    ctx.fillStyle = '#e69b8d';
    ctx.beginPath();
    ctx.ellipse(0, -18, 52, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7e6';
    ctx.beginPath();
    ctx.ellipse(6, -16, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.restore();

  // Organic double-contour ink body outline
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.arc(0, -58, rBody, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(74, 50, 34, 0.22)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(1.2 + boil, -58.8 - boil * 0.5, rBody + 0.5, 0, Math.PI * 2);
  ctx.stroke();

  // Pig 2 Forest-Green Knit Scarf wrapped outside outline!
  if (role === 1) {
    ctx.fillStyle = '#5e8c58';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(-42, -34, 86, 17, 8);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(22, -22);
    ctx.rotate(-0.18 + Math.sin(legPhase * 0.7) * 0.14);
    ctx.beginPath();
    ctx.roundRect(-8, 0, 17, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- Expressive Face ---
  const fx = 8;
  for (const cx of [fx - 28, fx + 28]) {
    const cg = ctx.createRadialGradient(cx, -58, 1, cx, -58, 12);
    cg.addColorStop(0, 'rgba(238, 102, 118, 0.5)');
    cg.addColorStop(1, 'rgba(238, 102, 118, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, -58, 12, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const drawCuteEye = (ex, ey) => {
    if (eyeMode === 'happy') {
      ctx.strokeStyle = '#3b2419';
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey + 2, 7.5, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (eyeMode === 'sleep') {
      ctx.strokeStyle = '#3b2419';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey - 1, 6.8, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else if (eyeMode === 'blink') {
      ctx.strokeStyle = '#3b2419';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 6.5, ey);
      ctx.quadraticCurveTo(ex, ey + 2.5, ex + 6.5, ey);
      ctx.stroke();
    } else if (eyeMode === 'scared') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#3b2419';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3b2419';
      ctx.beginPath();
      ctx.arc(ex + 1, ey, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const r = eyeMode === 'sparkle' ? 7.2 : 6.4;
      ctx.fillStyle = '#3b2419';
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2, ey - 2.3, 2.5, 0, Math.PI * 2);
      ctx.arc(ex - 2.2, ey + 2.2, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawCuteEye(fx - 17, -71);
  drawCuteEye(fx + 17, -71);

  // Cute round button pig snout
  const snG = ctx.createRadialGradient(fx, -58, 2, fx + 2, -55, 18);
  snG.addColorStop(0, '#ffb6bc');
  snG.addColorStop(1, '#ee8a93');
  ctx.fillStyle = snG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(fx + 2, -55, 17, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6c383a';
  ctx.beginPath();
  ctx.ellipse(fx - 3.5, -55, 3.1, 4.6, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 7.5, -55, 3.1, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.1;
  ctx.lineCap = 'round';
  if (mouthMode === 'laugh') {
    ctx.fillStyle = '#cf636a';
    ctx.beginPath();
    ctx.arc(fx + 2, -41, 9.5, 0.08, Math.PI - 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouthMode === 'ooh' || mouthMode === 'scared') {
    ctx.fillStyle = '#cf636a';
    ctx.beginPath();
    ctx.ellipse(fx + 2, -39, mouthMode === 'scared' ? 7 : 5, mouthMode === 'scared' ? 8.5 : 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(fx + 2, -45, 9, 0.22, Math.PI - 0.22);
    ctx.stroke();
  }

  // Cute sweat drop (for hardworking Pig 3 or scared fleeing pig!)
  if (sweatDrop) {
    ctx.fillStyle = '#b9e6ff';
    ctx.strokeStyle = '#4f7ea6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx - 32, -88);
    ctx.quadraticCurveTo(fx - 25, -76, fx - 32, -74);
    ctx.quadraticCurveTo(fx - 39, -76, fx - 32, -88);
    ctx.fill();
    ctx.stroke();
  }

  // --- Headwear per Character ---
  if (role === 0) {
    // Pig 1: Golden Straw Hat + Coral Ribbon
    ctx.save();
    ctx.translate(0, -104 - hatBounce);
    ctx.rotate(hatTilt);
    const hatG = ctx.createLinearGradient(-40, -24, 40, 12);
    hatG.addColorStop(0, '#fff0a4');
    hatG.addColorStop(0.55, '#f2cc62');
    hatG.addColorStop(1, '#d59c36');
    ctx.fillStyle = hatG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 29, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawPencilHatching(ctx, -18, -22, 6, 7, 2, 14, 'rgba(138, 88, 28, 0.34)');
    ctx.fillStyle = '#dc6047';
    ctx.beginPath();
    ctx.roundRect(-29, -9, 58, 9.5, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (role === 2) {
    // Pig 3: Red Builder Cap (exact match to textures.js!)
    ctx.save();
    ctx.translate(0, -98 - hatBounce);
    ctx.rotate(hatTilt);
    ctx.fillStyle = '#d96548';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, 0, 31, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(0, -8, 42, 10, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (isMom) {
    // Mother Pig: Warm Cream Lace Bonnet + Pink Ribbon!
    ctx.save();
    ctx.translate(0, -105);
    ctx.fillStyle = '#fff6e4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, 35, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ea8d8d';
    ctx.beginPath();
    ctx.roundRect(-34, -8, 68, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Idea sparkle pop above hat
  if (ideaGlow > 0.01) {
    ctx.save();
    ctx.translate(16, -154);
    ctx.globalAlpha = ideaGlow;
    const s = 0.7 + ideaGlow * 0.45;
    ctx.scale(s, s);
    ctx.fillStyle = '#ffe56b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Carried props in front of torso
  if (prop === 'bundle') {
    ctx.save();
    ctx.translate(38, -54);
    if (propImg && propImg.complete && propImg.naturalWidth > 0) {
      const w = 108;
      const h = w * (propImg.naturalHeight / propImg.naturalWidth);
      ctx.rotate(-0.14);
      ctx.drawImage(propImg, -w * 0.5, -h * 0.5, w, h);
    }
    ctx.restore();
  } else if (prop === 'log') {
    ctx.save();
    ctx.translate(34, -52);
    ctx.rotate(-0.14);
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-38, -12, 76, 24, 10);
      },
      { fill: '#a97349', lineWidth: 3.2, edgeWidth: 8, shadow: false }
    );
    ctx.fillStyle = '#e8cba0';
    ctx.beginPath();
    ctx.ellipse(32, 0, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  } else if (prop === 'brick') {
    ctx.save();
    ctx.translate(34, -52);
    ctx.rotate(-0.08);
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-24, -13, 48, 26, 5);
      },
      { fill: '#c85a3e', lineWidth: 3.2, edgeWidth: 7, shadow: false }
    );
    ctx.restore();
  } else if (prop === 'soup') {
    ctx.save();
    ctx.translate(22, -38);
    // Cozy steaming ceramic soup bowl
    ctx.fillStyle = '#fff5dc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5b856';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (prop === 'roof') {
    ctx.save();
    ctx.translate(8, -148);
    const rg = ctx.createLinearGradient(0, -48, 0, 16);
    rg.addColorStop(0, '#fff2ac');
    rg.addColorStop(1, '#e1aa3f');
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(0, -48);
        c.lineTo(82, 16);
        c.lineTo(-82, 16);
        c.closePath();
      },
      { fill: rg, lineWidth: 3.6, edgeWidth: 10, shadow: true }
    );
    ctx.restore();
  }

  // --- Front Arm ---
  drawCuteArm(-28, -52, rightArmRot, false);

  ctx.restore();
}

// Expressive, Natural Storybook Papercraft Big Bad Wolf (Distinct Inhale -> Lean-Forward Blow acting!)
export function drawCuteWolf(ctx, paperPat, rig) {
  const {
    x,
    y,
    hopY = 0,
    facing = 1,
    scale = 1,
    squashX = 1,
    squashY = 1,
    tilt = 0,
    legPhase = 0,
    inhaleAmount = 0, // 0..1 leaning back & sucking air in with puffed cheeks
    blowAmount = 0, // 0..1 leaning forward, paws on hips/knees, pursed snout blowing wind
    faceRed = 0, // 0..1 turning comic rosy-red from effort
    dizzy = false,
    startled = false,
    time = 0,
  } = rig;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  const lift = Math.max(0, -hopY);
  const shScale = clamp(1 - lift / 260, 0.35, 1);
  ctx.fillStyle = 'rgba(42, 32, 46, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 66 * scale * shScale, 15 * scale * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hopY);
  ctx.scale(facing * scale * squashX, scale * squashY);
  ctx.rotate(tilt);

  // Natural subtle chest inflation on inhale (NOT ridiculous bowling-pin distortion!)
  const chestW = 1 + inhaleAmount * 0.13 + blowAmount * 0.04;
  const chestH = 1 + inhaleAmount * 0.06 - blowAmount * 0.03;

  // --- Cream Die-Cut Paper Silhouette Backing ---
  ctx.save();
  ctx.shadowColor = PAPER_SHADOW;
  ctx.shadowBlur = 15;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER_EDGE;
  ctx.beginPath();
  ctx.ellipse(0, -78, 54 * chestW, 74 * chestH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-42, -130);
  ctx.lineTo(-26, -188);
  ctx.lineTo(4, -142);
  ctx.moveTo(42, -130);
  ctx.lineTo(28, -188);
  ctx.lineTo(-2, -142);
  ctx.fill();
  ctx.restore();

  // --- Fluffy Bushy Tail ---
  ctx.save();
  ctx.translate(-44, -40);
  const tailAngle = -0.35 - blowAmount * 0.28 + Math.sin(time * (startled ? 18 : 6)) * 0.18;
  ctx.rotate(tailAngle);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(-24, 0, 34, 16, 0, 0, Math.PI * 2);
    },
    { fill: '#6c7584', lineWidth: 3.4, edgeWidth: 9, shadow: false }
  );
  ctx.restore();

  // --- Legs (braced wide when blowing, slumped slightly when dizzy!) ---
  const stanceSpread = blowAmount * 8;
  for (const [lx, phaseOff] of [
    [-20 - stanceSpread, 0],
    [18 + stanceSpread, Math.PI],
  ]) {
    ctx.save();
    ctx.translate(lx, -16);
    ctx.rotate(dizzy ? (lx < 0 ? 0.35 : -0.35) : Math.sin(legPhase + phaseOff) * 0.42);
    ctx.fillStyle = '#5f6878';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.roundRect(-10, -2, 20, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- Back Paw / Arm (raises near chest on inhale, braces forward on hip/knee when blowing!) ---
  const drawWolfArm = (ax, ay, rot) => {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(rot);
    ctx.fillStyle = '#646d7d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 36, 8);
    ctx.fill();
    ctx.stroke();
    // Cute rounded wolf paw
    ctx.fillStyle = '#535b6a';
    ctx.beginPath();
    ctx.ellipse(2, 32, 10, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  const backArmRot = startled
    ? -2.4
    : inhaleAmount > 0.1
      ? -1.25 * inhaleAmount
      : blowAmount > 0.1
        ? -0.55 * blowAmount
        : -0.2;
  drawWolfArm(32, -68, backArmRot);

  // --- Pointed Ears (flatten slightly back when blowing hard!) ---
  const earBackTilt = blowAmount * 0.22;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 22, -132);
    ctx.rotate(-earBackTilt);
    ctx.fillStyle = '#687180';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(side * 16, 6);
    ctx.lineTo(side * 6, -46);
    ctx.lineTo(-side * 18, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d89b9d';
    ctx.beginPath();
    ctx.moveTo(side * 8, 0);
    ctx.lineTo(side * 3, -32);
    ctx.lineTo(-side * 10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- Wolf Torso & Head ---
  const furTop =
    faceRed > 0.05
      ? `rgb(${Math.round(lerp(130, 214, faceRed))}, ${Math.round(lerp(138, 108, faceRed))}, ${Math.round(lerp(152, 104, faceRed))})`
      : '#7e8797';
  const furBot =
    faceRed > 0.05
      ? `rgb(${Math.round(lerp(94, 174, faceRed))}, ${Math.round(lerp(100, 74, faceRed))}, ${Math.round(lerp(116, 76, faceRed))})`
      : '#586170';
  const wg = ctx.createRadialGradient(-10, -104, 10, 0, -78, 82);
  wg.addColorStop(0, furTop);
  wg.addColorStop(1, furBot);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(0, -78, 46 * chestW, 65 * chestH, 0, 0, Math.PI * 2);
    },
    { fill: wg, lineWidth: 4.0, edgeWidth: 0, shadow: false, paperAlpha: 0.28 }
  );

  // Soft cream tummy fur patch
  ctx.fillStyle = '#e9e2d2';
  ctx.beginPath();
  ctx.ellipse(6, -50, 24 * chestW, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // Playful Red Polka-Dot Neckerchief
  ctx.fillStyle = '#d35244';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(-36, -68);
  ctx.quadraticCurveTo(6, -54, 40, -68);
  ctx.lineTo(14, -40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5dc';
  for (const [dx, dy] of [
    [-8, -58],
    [10, -56],
    [4, -48],
  ]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- Natural Puffed Lower Cheek Bulge (BEHIND the snout, anatomically on the jaw!) ---
  const cheekPuff = clamp(inhaleAmount * 0.95 + blowAmount * 0.55 * (0.75 + Math.sin(time * 18) * 0.25));
  if (cheekPuff > 0.06) {
    ctx.save();
    const cx = 18;
    const cy = -83;
    const cr = 11 + cheekPuff * 9;
    const ckG = ctx.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, cr);
    ckG.addColorStop(0, faceRed > 0.2 ? '#f3988f' : '#e2d7ca');
    ckG.addColorStop(1, faceRed > 0.2 ? '#cf6b65' : '#b8b0a8');
    ctx.fillStyle = ckG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, -0.4, Math.PI * 1.15);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- Expressive Eyes (Squinted in effort when inhaling/blowing, Spiral when dizzy, Wide when startled!) ---
  const squinting = inhaleAmount > 0.35 || blowAmount > 0.35;
  for (const [ex, ey] of [
    [-10, -110],
    [18, -110],
  ]) {
    if (dizzy) {
      ctx.strokeStyle = '#332520';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.5; a += 0.35) {
        const rr = a * 1.1;
        const sx = ex + Math.cos(a + time * 6) * rr;
        const sy = ey + Math.sin(a + time * 6) * rr;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else if (squinting && !startled) {
      // Expressive determined squinting effort eyes (like classic Disney blowing!)
      ctx.strokeStyle = '#2a1d17';
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 8, ey - 3);
      ctx.lineTo(ex + 6, ey + 2);
      ctx.lineTo(ex - 7, ey + 6);
      ctx.stroke();
    } else {
      ctx.fillStyle = startled ? '#ffffff' : '#ffe896';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, startled ? 10 : 8.5, startled ? 11 : 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2a1d17';
      ctx.beginPath();
      ctx.arc(ex + 2, ey, startled ? 3.4 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 3, ey - 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Expressive furrowed eyebrows when blowing
  if (squinting && !dizzy && !startled) {
    ctx.strokeStyle = '#3d302b';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -123);
    ctx.lineTo(-2, -117);
    ctx.moveTo(28, -123);
    ctx.lineTo(10, -117);
    ctx.stroke();
  }

  // --- Wolf Snout & Nose (snout extends slightly forward cleanly during blow!) ---
  const snoutPush = blowAmount * 6;
  ctx.fillStyle = '#ddd4c8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(28 + snoutPush, -92, 23, 13, 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Shiny black nose at tip
  ctx.fillStyle = '#2d2320';
  ctx.beginPath();
  ctx.ellipse(47 + snoutPush, -97, 7.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Natural Snout-Tip Mouth (Pursed O-lips right at snout tip when blowing/inhaling!) ---
  if (blowAmount > 0.15) {
    // Small pursed blowing 'O' right at the front tip of the snout!
    const pulse = 1 + Math.sin(time * 22) * 0.15;
    ctx.fillStyle = '#6f2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(50 + snoutPush, -86, 4.5 * pulse, 6.2 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (inhaleAmount > 0.15) {
    // Open gasping inhale mouth sucking air in!
    ctx.fillStyle = '#7d2828';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(45, -85, 6.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (startled) {
    ctx.fillStyle = '#7d2828';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(38, -81, 11, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -84);
    ctx.quadraticCurveTo(28, -76, 42, -85);
    ctx.stroke();
  }

  // --- Front Paw / Arm (braced on hip/waist when blowing, lifted on inhale!) ---
  const frontArmRot = startled
    ? 2.2
    : dizzy
      ? 0.65
      : inhaleAmount > 0.1
        ? -1.65 * inhaleAmount
        : blowAmount > 0.1
          ? -0.35 + blowAmount * 0.55
          : 0.25;
  drawWolfArm(-26, -64, frontArmRot);

  // Orbiting Golden Dizzy Stars!
  if (dizzy) {
    for (let k = 0; k < 4; k++) {
      const ang = time * 4.5 + (k * Math.PI) / 2;
      const sx = Math.cos(ang) * 44;
      const sy = -168 + Math.sin(ang) * 14;
      ctx.fillStyle = '#ffe56e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 9, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(sx, sy, 3.2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

// Visible inward air-suction arcs when the Wolf takes a deep breath ("吸足一口氣!")
export function drawInhaleLines(ctx, mouthX, mouthY, strength, time) {
  if (strength <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = clamp(strength * 0.8);
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.82)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const prog = 1 - ((time * 2.2 + i * 0.25) % 1); // flows INWARD toward mouth!
    const spreadY = (i - 1.5) * 32;
    const startX = mouthX + 18 + prog * 115;
    const startY = mouthY + spreadY * prog;
    const endX = mouthX + 10 + Math.max(0, prog - 0.35) * 115;
    const endY = mouthY + spreadY * Math.max(0, prog - 0.35);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo((startX + endX) * 0.5, (startY + endY) * 0.5 - 8, endX, endY);
    ctx.stroke();
  }
  ctx.restore();
}

// ==================== WATERCOLOR PAPERCRAFT COTTAGES ====================

export function drawFarmhouse(ctx, paperPat, { cx, groundY, scale = 1, time = 0 }) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);

  // Warm ground shadow
  ctx.fillStyle = 'rgba(84, 54, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 180, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chimney + gentle curling white smoke
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(68, -278, 36, 76, 4);
    },
    { fill: '#c87358', lineWidth: 3.6, edgeWidth: 10, shadow: true }
  );
  for (let i = 0; i < 3; i++) {
    const st = (time * 0.45 + i * 0.33) % 1;
    const sx = 86 + Math.sin(st * 5 + i) * 14 + st * 22;
    const sy = -286 - st * 78;
    const sr = 12 + st * 18;
    ctx.fillStyle = `rgba(255, 251, 242, ${((1 - st) * 0.65).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cream plaster cottage walls
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(-142, -168, 284, 168, [10, 10, 6, 6]);
    },
    { fill: '#fbf0d8', lineWidth: 4.2, edgeWidth: 14, shadow: true }
  );

  // Cute timber crossbeams
  ctx.strokeStyle = '#9a6842';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-138, -164);
  ctx.lineTo(-138, -4);
  ctx.moveTo(138, -164);
  ctx.lineTo(138, -4);
  ctx.moveTo(-140, -112);
  ctx.lineTo(140, -112);
  ctx.stroke();

  // Cozy warm wooden door
  ctx.fillStyle = '#b47747';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-34, -74);
  ctx.arc(0, -74, 34, Math.PI, 0, false);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Two cozy glowing cottage windows
  for (const wx of [-84, 84]) {
    ctx.fillStyle = '#fce091';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(wx - 24, -100, 48, 46, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx, -100);
    ctx.lineTo(wx, -54);
    ctx.moveTo(wx - 24, -77);
    ctx.lineTo(wx + 24, -77);
    ctx.stroke();
  }

  // Terracotta shingled cottage roof
  const rg = ctx.createLinearGradient(0, -290, 0, -150);
  rg.addColorStop(0, '#dc7b58');
  rg.addColorStop(1, '#b3553a');
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(0, -288);
      c.lineTo(174, -158);
      c.lineTo(-174, -158);
      c.closePath();
    },
    { fill: rg, lineWidth: 4.4, edgeWidth: 14, shadow: true }
  );
  ctx.restore();
}

export function drawStickCabin(ctx, paperPat, {
  cx,
  groundY,
  buildLevel = 1,
  roofDrop = 1,
  doorPop = 1,
  squashX = 1,
  squashY = 1,
  shakeX = 0,
  collapse = 0, // 0..1 papercraft blow-apart collapse!
}) {
  if (buildLevel <= 0.01 && roofDrop <= 0.01) return;
  ctx.save();
  ctx.translate(cx + shakeX, groundY);

  const sh = clamp(buildLevel * 1.4, 0, 1) * (1 - collapse * 0.5);
  ctx.fillStyle = 'rgba(84, 54, 28, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 165 * sh, 24 * sh, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(squashX, squashY);

  const wallW = 260;
  const maxH = 160;
  const curH = maxH * clamp(buildLevel, 0, 1);

  // Stacked horizontal pine log cabin walls (tumble apart when collapse > 0!)
  const logCount = Math.max(1, Math.ceil(curH / 26));
  for (let i = 0; i < logCount; i++) {
    const ly = -i * 26 - 13;
    const cxOff = collapse * ((i % 2 === 0 ? 1 : -1) * (60 + i * 28));
    const cyOff = collapse * (i * 18 - Math.sin(collapse * Math.PI) * 55);
    const rot = collapse * ((i % 2 === 0 ? 0.55 : -0.62) + i * 0.08);
    ctx.save();
    ctx.translate(cxOff, ly + cyOff);
    ctx.rotate(rot);
    const lg = ctx.createLinearGradient(0, -13, 0, 13);
    lg.addColorStop(0, '#c78c5a');
    lg.addColorStop(0.55, '#a66d40');
    lg.addColorStop(1, '#7a4b2a');
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-wallW * 0.5, -13, wallW, 26, 12);
      },
      { fill: lg, lineWidth: 3.4, edgeWidth: collapse > 0.05 ? 9 : 11, shadow: true, paperAlpha: 0.28 }
    );
    // Log end-grain circles on sides
    ctx.fillStyle = '#edd2a6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-wallW * 0.5 + 10, 0, 8, 0, Math.PI * 2);
    ctx.arc(wallW * 0.5 - 10, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Timber door & square window (fades/tips when collapsed)
  if (doorPop > 0.01 && collapse < 0.75) {
    const ds = easeOutBack(doorPop, 1.5);
    ctx.save();
    ctx.globalAlpha = clamp(1 - collapse * 1.4);
    ctx.translate(-38 + collapse * 35, collapse * 12);
    ctx.rotate(collapse * 0.5);
    ctx.scale(ds, ds);
    ctx.fillStyle = '#8b5630';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.roundRect(-32, -104, 64, 104, [10, 10, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5d264';
    ctx.beginPath();
    ctx.arc(18, -48, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp(1 - collapse * 1.4);
    ctx.translate(60 - collapse * 40, -82 + collapse * 22);
    ctx.rotate(-collapse * 0.4);
    ctx.scale(ds, ds);
    ctx.fillStyle = '#ffe59c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.roundRect(-26, -26, 52, 52, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.moveTo(0, -26);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.restore();
  }

  // Timber Plank Pitched Roof
  if (roofDrop > 0.01) {
    const rt = clamp(roofDrop, 0, 1);
    const dropY = (1 - easeOutCubic(rt)) * -180;
    const bounce = rt > 0.68 ? springImpulse((rt - 0.68) / 0.32, 16, 6) * -10 : 0;
    ctx.save();
    ctx.translate(collapse * 125, -maxH + dropY + bounce + collapse * 125);
    ctx.rotate(collapse * 0.68);
    const rg = ctx.createLinearGradient(0, -124, 0, 16);
    rg.addColorStop(0, '#b57b4a');
    rg.addColorStop(1, '#794a28');
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(0, -124);
        c.lineTo(164, 14);
        c.lineTo(-164, 14);
        c.closePath();
      },
      { fill: rg, lineWidth: 4.2, edgeWidth: 13, shadow: true }
    );
    drawPencilHatching(ctx, -95, -24, 9, 24, 12, 32, 'rgba(58, 34, 18, 0.34)');
    ctx.restore();
  }
  ctx.restore();
}

export function drawBrickHouse(ctx, paperPat, {
  cx,
  groundY,
  buildLevel = 1,
  roofDrop = 1,
  chimneyPop = 1,
  doorPop = 1,
  windowGlow = 0.6,
  squashX = 1,
  squashY = 1,
  shakeX = 0,
  garland = false,
  time = 0,
}) {
  if (buildLevel <= 0.01 && roofDrop <= 0.01) return;
  ctx.save();
  ctx.translate(cx + shakeX, groundY);

  const sh = clamp(buildLevel * 1.4, 0, 1);
  ctx.fillStyle = 'rgba(52, 34, 24, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 188 * sh, 26 * sh, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(squashX, squashY);

  const wallW = 296;
  const maxH = 178;
  const curH = maxH * clamp(buildLevel, 0, 1);

  // Tall Sturdy Brick Chimney (pops up on right side of roof)
  if (chimneyPop > 0.01) {
    const cs = easeOutBack(chimneyPop, 1.3);
    ctx.save();
    ctx.translate(92, -maxH - 30);
    ctx.scale(1, cs);
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-24, -124, 48, 124, 5);
      },
      { fill: '#b85038', lineWidth: 3.8, edgeWidth: 11, shadow: true }
    );
    // Chimney crown lip
    ctx.fillStyle = '#d3674c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(-30, -132, 60, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Sturdy Red Brick Walls
  if (curH > 6) {
    const bg = ctx.createLinearGradient(-140, -curH, 140, 0);
    bg.addColorStop(0, '#d8694c');
    bg.addColorStop(0.55, '#c15239');
    bg.addColorStop(1, '#983c28');
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-wallW * 0.5, -curH, wallW, curH, [10, 10, 5, 5]);
      },
      { fill: bg, lineWidth: 4.4, edgeWidth: 14, shadow: true, paperAlpha: 0.3 }
    );

    // Crisp hand-drawn brick mortar grid!
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-wallW * 0.5 + 3, -curH + 3, wallW - 6, curH - 6, 6);
    ctx.clip();
    ctx.strokeStyle = 'rgba(246, 224, 196, 0.55)';
    ctx.lineWidth = 2.4;
    const rowH = 22;
    for (let row = 0; row * rowH < curH; row++) {
      const y = -row * rowH;
      ctx.beginPath();
      ctx.moveTo(-wallW * 0.5, y);
      ctx.lineTo(wallW * 0.5, y);
      ctx.stroke();
      const offset = (row % 2) * 22;
      for (let x = -wallW * 0.5 + offset; x < wallW * 0.5; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - rowH);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Thick Oak Door & Warm Glowing Amber Windows
  if (doorPop > 0.01) {
    const ds = easeOutBack(doorPop, 1.4);
    ctx.save();
    ctx.translate(0, 0);
    ctx.scale(ds, ds);
    ctx.fillStyle = '#8b552e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(-36, -78);
    ctx.arc(0, -78, 36, Math.PI, 0, false);
    ctx.lineTo(36, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Heavy iron hinges
    ctx.fillStyle = '#3d332d';
    ctx.fillRect(-34, -68, 22, 7);
    ctx.fillRect(-34, -30, 22, 7);
    ctx.fillStyle = '#f8d774';
    ctx.beginPath();
    ctx.arc(20, -48, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const wx of [-92, 92]) {
      ctx.save();
      ctx.translate(wx, -92);
      ctx.scale(ds, ds);
      if (windowGlow > 0.3) {
        const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
        glow.addColorStop(0, `rgba(255, 212, 114, ${(windowGlow * 0.55).toFixed(2)})`);
        glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = windowGlow > 0.5 ? '#ffe38c' : '#fae8b6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.roundRect(-28, -28, 56, 56, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#6f4226';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(28, 0);
      ctx.moveTo(0, -28);
      ctx.lineTo(0, 28);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Scalloped Terracotta Tile Roof
  if (roofDrop > 0.01) {
    const rt = clamp(roofDrop, 0, 1);
    const dropY = (1 - easeOutCubic(rt)) * -180;
    const bounce = rt > 0.68 ? springImpulse((rt - 0.68) / 0.32, 16, 6) * -10 : 0;
    ctx.save();
    ctx.translate(0, -maxH + dropY + bounce);
    const rg = ctx.createLinearGradient(0, -138, 0, 16);
    rg.addColorStop(0, '#e37e58');
    rg.addColorStop(1, '#a6462d');
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(0, -136);
        c.lineTo(182, 16);
        c.lineTo(-182, 16);
        c.closePath();
      },
      { fill: rg, lineWidth: 4.4, edgeWidth: 14, shadow: true }
    );
    // Scalloped roof tile rows
    ctx.strokeStyle = 'rgba(74, 34, 22, 0.35)';
    ctx.lineWidth = 2.4;
    for (let row = 0; row < 4; row++) {
      const y = -94 + row * 28;
      const span = 44 + row * 38;
      ctx.beginPath();
      for (let x = -span; x < span; x += 26) {
        ctx.arc(x + 13, y, 13, 0, Math.PI, false);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Optional glowing starry-night paper lantern garland across eaves (Chapter 10!)
  if (garland) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-162, -162);
    ctx.quadraticCurveTo(0, -124, 162, -162);
    ctx.stroke();
    const bulbCols = ['#ffe57f', '#ffab85', '#fff6cc', '#ffd06b', '#ffab85', '#ffe57f', '#fff6cc'];
    for (let i = 0; i < bulbCols.length; i++) {
      const t = (i + 0.5) / bulbCols.length;
      const bx = lerp(-150, 150, t);
      const by = -162 + Math.sin(t * Math.PI) * 20;
      const pulse = 0.8 + Math.sin(time * 4 + i) * 0.2;
      const lg = ctx.createRadialGradient(bx, by, 2, bx, by, 18 * pulse);
      lg.addColorStop(0, bulbCols[i]);
      lg.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(bx, by, 18 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bulbCols[i];
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

// Tapered cone-shaped swirling hand-painted wind gusts erupting directly from Wolf's pursed snout!
export function drawWindGusts(ctx, x0, y0, x1, y1, strength, time) {
  if (strength <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(strength);
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const prog = (time * 2.1 + i * 0.145) % 1;
    const lane = (i - 3) / 3; // -1..+1 fan angle
    const fanSpread = prog * 118; // narrow at snout, wide at house!
    const sx = lerp(x0, x1, prog * 0.78);
    const sy = lerp(y0, y1, prog * 0.78) + lane * fanSpread + Math.sin(time * 9 + i) * 7;
    const len = 75 + prog * 95 + (i % 3) * 24;
    const ex = sx + len;
    const ey = sy + lane * 26;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 252, 236, 0.84)' : 'rgba(222, 238, 252, 0.62)';
    ctx.lineWidth = 4.2 - (i % 2) * 1.0;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx + len * 0.35, sy - 16, sx + len * 0.7, ey + 14, ex, ey - 6);
    ctx.stroke();
    // Little playful storybook wind curl at tip
    ctx.beginPath();
    ctx.arc(ex, ey - 14, 7.5, Math.PI * 0.5, Math.PI * 2.15);
    ctx.stroke();
  }
  ctx.restore();
}
