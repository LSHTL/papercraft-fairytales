import * as THREE from '../../vendor/three.module.min.js';

// Deterministic PRNG so hand-drawn watercolor jitter looks authentic & consistent
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function addPaperGrain(ctx, w, h, strength = 14, seed = 101) {
  const rand = mulberry32(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 10) continue;
    const n = (rand() - 0.5) * strength;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n * 0.92));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n * 0.8));
  }
  ctx.putImageData(img, 0, 0);
}

export function addWatercolorBlotches(ctx, w, h, colors, count = 28, seed = 7) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = (0.04 + rand() * 0.14) * Math.max(w, h);
    const col = colors[Math.floor(rand() * colors.length)];
    const grad = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    grad.addColorStop(0, col);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function makeTexture(canvas, { repeatX = 1, repeatY = 1, nearest = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  if (nearest) {
    tex.minFilter = THREE.LinearFilter;
  }
  tex.needsUpdate = true;
  return tex;
}

// Winding road Z position as a function of world X (-18 .. +60)
export function getRoadZ(worldX) {
  return (
    Math.sin(worldX * 0.11) * 2.1 +
    Math.cos(worldX * 0.045 - 0.6) * 0.95 +
    0.8
  );
}

// River X position as a function of world Z (-16 .. +16)
export function getRiverX(worldZ) {
  return 8.0 + Math.sin(worldZ * 0.18) * 1.1;
}

export function createGroundTexture() {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // World bounds mapped onto canvas: X in [-18, 62] (span 80), Z in [-20, 20] (span 40)
  const toU = (x) => ((x + 18) / 80) * W;
  const toV = (z) => ((z + 20) / 40) * H;

  // Base warm pastoral meadow watercolor wash
  const baseGrad = ctx.createLinearGradient(0, 0, W, 0);
  baseGrad.addColorStop(0.0, '#c6c97a');   // Morning pastoral meadow
  baseGrad.addColorStop(0.28, '#d7cd7e');  // Golden wheat meadow
  baseGrad.addColorStop(0.55, '#9cb069');  // Pine woods mossy green
  baseGrad.addColorStop(0.82, '#b6be74');  // Hillside brick-house garden
  baseGrad.addColorStop(1.0, '#a4b26f');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft watercolor meadow variations
  addWatercolorBlotches(
    ctx,
    W,
    H,
    [
      'rgba(229, 214, 152, 0.34)',
      'rgba(130, 154, 78, 0.28)',
      'rgba(218, 179, 108, 0.22)',
      'rgba(155, 174, 96, 0.25)',
    ],
    95,
    42
  );

  // Golden wheat patch around Straw House (x ~ 14.5, z ~ -2.8)
  const wheatGrad = ctx.createRadialGradient(toU(15), toV(-2.4), 20, toU(15), toV(-2.4), 240);
  wheatGrad.addColorStop(0, 'rgba(239, 202, 106, 0.78)');
  wheatGrad.addColorStop(0.7, 'rgba(226, 190, 104, 0.35)');
  wheatGrad.addColorStop(1, 'rgba(226, 190, 104, 0)');
  ctx.fillStyle = wheatGrad;
  ctx.fillRect(toU(6), toV(-14), 520, 500);

  // Darker pine clearing around Stick Cabin (x ~ 28.5, z ~ -2.5)
  const pineGrad = ctx.createRadialGradient(toU(28.5), toV(-2.2), 20, toU(28.5), toV(-2.2), 260);
  pineGrad.addColorStop(0, 'rgba(104, 130, 74, 0.52)');
  pineGrad.addColorStop(1, 'rgba(104, 130, 74, 0)');
  ctx.fillStyle = pineGrad;
  ctx.fillRect(toU(19), toV(-14), 560, 520);

  // Garden courtyard around Brick House (x ~ 42.5, z ~ -2.4)
  const gardenGrad = ctx.createRadialGradient(toU(42.5), toV(-1.5), 25, toU(42.5), toV(-1.5), 250);
  gardenGrad.addColorStop(0, 'rgba(234, 215, 169, 0.62)');
  gardenGrad.addColorStop(0.6, 'rgba(178, 192, 114, 0.34)');
  gardenGrad.addColorStop(1, 'rgba(178, 192, 114, 0)');
  ctx.fillStyle = gardenGrad;
  ctx.fillRect(toU(33), toV(-13), 520, 500);

  // Hand-painted teal river with dark sepia bank edge & white water ripples
  ctx.save();
  ctx.beginPath();
  for (let z = -20; z <= 20; z += 0.5) {
    const rx = getRiverX(z);
    if (z === -20) ctx.moveTo(toU(rx - 2.3), toV(z));
    else ctx.lineTo(toU(rx - 2.3), toV(z));
  }
  for (let z = 20; z >= -20; z -= 0.5) {
    const rx = getRiverX(z);
    ctx.lineTo(toU(rx + 2.3), toV(z));
  }
  ctx.closePath();
  ctx.fillStyle = '#d4bd89'; // sandy riverbank
  ctx.fill();

  ctx.beginPath();
  for (let z = -20; z <= 20; z += 0.5) {
    const rx = getRiverX(z);
    if (z === -20) ctx.moveTo(toU(rx - 1.85), toV(z));
    else ctx.lineTo(toU(rx - 1.85), toV(z));
  }
  for (let z = 20; z >= -20; z -= 0.5) {
    const rx = getRiverX(z);
    ctx.lineTo(toU(rx + 1.85), toV(z));
  }
  ctx.closePath();
  ctx.fillStyle = '#3a8c93';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#4e3c2c';
  ctx.stroke();

  // White hand-drawn river wave ripples (matches reference mp4!)
  const rand = mulberry32(99);
  ctx.strokeStyle = 'rgba(248, 245, 232, 0.72)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const z = -19 + rand() * 38;
    const rx = getRiverX(z) + (rand() - 0.5) * 2.5;
    const u = toU(rx);
    const v = toV(z);
    const len = 10 + rand() * 20;
    ctx.lineWidth = 2 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(u - 3, v - len * 0.5);
    ctx.quadraticCurveTo(u + 4, v, u - 2, v + len * 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // Winding cream-paper countryside dirt road (drawn over river; bridge sits over crossing)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft grass-border shadow under road
  ctx.beginPath();
  for (let x = -18; x <= 62; x += 0.5) {
    const u = toU(x);
    const v = toV(getRoadZ(x));
    if (x === -18) ctx.moveTo(u, v);
    else ctx.lineTo(u, v);
  }
  ctx.strokeStyle = 'rgba(130, 108, 72, 0.42)';
  ctx.lineWidth = 98;
  ctx.stroke();

  // Main warm parchment path
  ctx.strokeStyle = '#efe2c0';
  ctx.lineWidth = 82;
  ctx.stroke();

  // Subtle sunny cream center highlight
  ctx.strokeStyle = 'rgba(252, 246, 228, 0.65)';
  ctx.lineWidth = 44;
  ctx.stroke();

  // Hand-drawn sepia edge dashes along road
  ctx.setLineDash([14, 18]);
  ctx.strokeStyle = 'rgba(116, 90, 58, 0.25)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Small hand-drawn grass tufts & wildflowers scattered across the ground
  const gRand = mulberry32(2026);
  for (let i = 0; i < 420; i++) {
    const x = -16 + gRand() * 76;
    const z = -18 + gRand() * 36;
    if (Math.abs(z - getRoadZ(x)) < 2.5) continue;
    if (Math.abs(x - getRiverX(z)) < 2.5) continue;
    const u = toU(x);
    const v = toV(z);
    ctx.strokeStyle = gRand() > 0.5 ? 'rgba(85, 104, 48, 0.48)' : 'rgba(112, 92, 58, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(u, v);
    ctx.lineTo(u - 3, v - 7);
    ctx.moveTo(u, v);
    ctx.lineTo(u + 3, v - 8);
    ctx.stroke();

    if (gRand() > 0.78) {
      ctx.fillStyle = ['#f5d96b', '#e98973', '#f7f0df', '#d998a8'][Math.floor(gRand() * 4)];
      ctx.beginPath();
      ctx.arc(u + 2, v - 7, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft watercolor paper grain
  addPaperGrain(ctx, W, H, 14, 88);

  return makeTexture(canvas);
}

// Create hand-painted papercraft tree cutout (transparent background, thick paper feel + sepia ink)
export function createTreeTexture(variant = 'blossom') {
  const W = 256;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const ink = '#493122';

  if (variant === 'pine') {
    // Layered triangular hand-painted evergreen pine (like reference mp4 summer forest)
    // Cream paper border silhouette first
    const drawPineShape = (offsetY = 0, pad = 0) => {
      ctx.beginPath();
      ctx.moveTo(128, 22 - pad + offsetY);
      ctx.lineTo(186 + pad, 128 + offsetY);
      ctx.lineTo(160 + pad * 0.6, 124 + offsetY);
      ctx.lineTo(206 + pad, 198 + offsetY);
      ctx.lineTo(176 + pad * 0.6, 192 + offsetY);
      ctx.lineTo(222 + pad, 266 + offsetY);
      ctx.lineTo(146 + pad * 0.5, 264 + offsetY);
      ctx.lineTo(146 + pad * 0.5, 314);
      ctx.lineTo(110 - pad * 0.5, 314);
      ctx.lineTo(110 - pad * 0.5, 264 + offsetY);
      ctx.lineTo(34 - pad, 266 + offsetY);
      ctx.lineTo(80 - pad * 0.6, 192 + offsetY);
      ctx.lineTo(50 - pad, 198 + offsetY);
      ctx.lineTo(96 - pad * 0.6, 124 + offsetY);
      ctx.lineTo(70 - pad, 128 + offsetY);
      ctx.closePath();
    };

    drawPineShape(0, 6);
    ctx.fillStyle = '#f2e4c7';
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#7e5438';
    ctx.fillRect(112, 245, 32, 68);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(112, 245, 32, 68);

    // Foliage tiers
    const tiers = [
      { y1: 155, y2: 262, w: 92, c1: '#355737', c2: '#4e7748' },
      { y1: 92, y2: 196, w: 76, c1: '#3f673f', c2: '#5a8751' },
      { y1: 26, y2: 128, w: 56, c1: '#4c7948', c2: '#6b9a5c' },
    ];
    for (const t of tiers) {
      const grad = ctx.createLinearGradient(128 - t.w, t.y1, 128 + t.w, t.y2);
      grad.addColorStop(0, t.c2);
      grad.addColorStop(1, t.c1);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(128, t.y1);
      ctx.lineTo(128 + t.w, t.y2);
      ctx.quadraticCurveTo(128, t.y2 + 12, 128 - t.w, t.y2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Pine needle ink strokes
      ctx.strokeStyle = 'rgba(244, 232, 194, 0.32)';
      ctx.lineWidth = 2.5;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(128 + k * 14, t.y1 + 26);
        ctx.lineTo(128 + k * 19, t.y2 - 14);
        ctx.stroke();
      }
    }
  } else {
    // Fluffy storybook deciduous tree (blossom peach / warm autumn coral / golden ochre)
    const palettes = {
      blossom: ['#e6a89a', '#d48272', '#f3c6b5', '#b86659'],
      autumn: ['#d97b4a', '#c35b38', '#ebb064', '#9e472d'],
      meadow: ['#8ca859', '#6e8c44', '#b4c673', '#567036'],
    };
    const pal = palettes[variant] || palettes.blossom;

    const puffs = [
      { x: 128, y: 112, r: 66 },
      { x: 78, y: 146, r: 48 },
      { x: 178, y: 146, r: 48 },
      { x: 96, y: 88, r: 42 },
      { x: 162, y: 92, r: 40 },
      { x: 128, y: 162, r: 52 },
    ];

    // Cream cardboard cut edge backing
    ctx.fillStyle = '#f3e6cb';
    ctx.fillRect(108, 175, 40, 140);
    for (const p of puffs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Trunk with branching roots
    ctx.fillStyle = '#8b5c3e';
    ctx.beginPath();
    ctx.moveTo(114, 314);
    ctx.lineTo(118, 182);
    ctx.lineTo(138, 182);
    ctx.lineTo(143, 314);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Foliage puffs with watercolor shading
    puffs.forEach((p, idx) => {
      const grad = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.1, p.x, p.y, p.r);
      grad.addColorStop(0, pal[2]);
      grad.addColorStop(0.6, pal[idx % 2]);
      grad.addColorStop(1, pal[3]);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Outer ink contour & leafy texture strokes
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    puffs.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r - 1, -Math.PI * 0.85, Math.PI * 0.25);
      ctx.stroke();
    });

    // Little blossom / leaf speckles
    const rand = mulberry32(variant.length * 37);
    for (let i = 0; i < 24; i++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * 72;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 245, 224, 0.7)' : 'rgba(130, 56, 38, 0.35)';
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d * 0.78, 3 + rand() * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  addPaperGrain(ctx, W, H, 18, variant.length * 19);
  return makeTexture(canvas);
}

export function createBushTexture(withFlowers = false) {
  const W = 256;
  const H = 160;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const blobs = [
    { x: 74, y: 112, r: 44 },
    { x: 128, y: 88, r: 58 },
    { x: 184, y: 112, r: 44 },
  ];

  // Cream paper edge
  ctx.fillStyle = '#f2e5c9';
  blobs.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + 6, 0, Math.PI * 2);
    ctx.fill();
  });

  blobs.forEach((b) => {
    const g = ctx.createRadialGradient(b.x - 12, b.y - 14, 8, b.x, b.y, b.r);
    g.addColorStop(0, '#9db864');
    g.addColorStop(0.7, '#6f8f45');
    g.addColorStop(1, '#4f6a32');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#433020';
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  if (withFlowers) {
    const flowers = [
      [82, 102, '#f8d96e'],
      [118, 76, '#f29486'],
      [150, 96, '#fff2d8'],
      [178, 108, '#f8d96e'],
      [130, 118, '#ea8679'],
    ];
    for (const [fx, fy, col] of flowers) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx, fy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4a3222';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  addPaperGrain(ctx, W, H, 15, withFlowers ? 77 : 33);
  return makeTexture(canvas);
}

// House wall textures (farmhouse, straw, stick, brick)
export function createHouseWallTexture(style, isFront = true) {
  const W = 512;
  const H = 384;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ink = '#4a3222';
  const rand = mulberry32(style.length * 131 + (isFront ? 1 : 2));

  if (style === 'straw') {
    ctx.fillStyle = '#e7c365';
    ctx.fillRect(0, 0, W, H);
    // Bundled vertical/diagonal straw strokes
    for (let i = 0; i < 420; i++) {
      const x = rand() * W;
      const y = rand() * H;
      ctx.strokeStyle = rand() > 0.45 ? '#cfa042' : '#f7de8c';
      ctx.lineWidth = 2 + rand() * 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 26, y + 36 + rand() * 38);
      ctx.stroke();
    }
    // Rope bands tying straw wall
    for (const ry of [120, 260]) {
      ctx.fillStyle = '#9e703c';
      ctx.fillRect(0, ry, W, 14);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(0, ry, W, 14);
    }
  } else if (style === 'stick') {
    ctx.fillStyle = '#a97449';
    ctx.fillRect(0, 0, W, H);
    const logH = 38;
    for (let y = 0; y < H; y += logH) {
      const g = ctx.createLinearGradient(0, y, 0, y + logH);
      g.addColorStop(0, '#c48d5d');
      g.addColorStop(0.55, '#a46e42');
      g.addColorStop(1, '#7c4f2d');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, W, logH);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      // Wood grain lines
      ctx.strokeStyle = 'rgba(72, 42, 22, 0.25)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        const lx = rand() * W;
        ctx.beginPath();
        ctx.moveTo(lx, y + 10 + rand() * 18);
        ctx.lineTo(lx + 40 + rand() * 60, y + 10 + rand() * 18);
        ctx.stroke();
      }
    }
  } else if (style === 'brick') {
    ctx.fillStyle = '#e7d9bf'; // cream mortar
    ctx.fillRect(0, 0, W, H);
    const bh = 36;
    const bw = 78;
    const brickColors = ['#bf553b', '#cc6243', '#ae4b34', '#d47452', '#b95138'];
    for (let row = 0; row < Math.ceil(H / bh); row++) {
      const offset = (row % 2) * (bw * 0.5);
      for (let col = -1; col < Math.ceil(W / bw) + 1; col++) {
        const bx = col * bw + offset + 3;
        const by = row * bh + 3;
        ctx.fillStyle = brickColors[Math.floor(rand() * brickColors.length)];
        ctx.fillRect(bx, by, bw - 6, bh - 6);
        ctx.strokeStyle = 'rgba(74, 48, 34, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw - 6, bh - 6);
      }
    }
  } else {
    // Mom's warm cream plaster & timber farmhouse
    ctx.fillStyle = '#f2e3c3';
    ctx.fillRect(0, 0, W, H);
    addWatercolorBlotches(ctx, W, H, ['rgba(220, 192, 146, 0.4)', 'rgba(255, 248, 228, 0.4)'], 24, 51);
    // Timber beams
    ctx.fillStyle = '#8b5c3b';
    ctx.fillRect(0, 0, 22, H);
    ctx.fillRect(W - 22, 0, 22, H);
    ctx.fillRect(0, 0, W, 22);
    ctx.fillRect(0, H - 28, W, 28);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);
  }

  // Front arched door & cute hand-drawn windows
  if (isFront) {
    // Arched door
    const dx = W * 0.5;
    const dw = 112;
    const dh = 185;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(dx - dw / 2, H);
    ctx.lineTo(dx - dw / 2, H - dh + 48);
    ctx.arc(dx, H - dh + 48, dw / 2, Math.PI, 0);
    ctx.lineTo(dx + dw / 2, H);
    ctx.closePath();
    ctx.fillStyle = style === 'brick' ? '#7a4b2e' : style === 'straw' ? '#b88246' : '#8d5b3a';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = ink;
    ctx.stroke();

    // Door planks + brass knob
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx - 18, H - dh + 18);
    ctx.lineTo(dx - 18, H);
    ctx.moveTo(dx + 18, H - dh + 18);
    ctx.lineTo(dx + 18, H);
    ctx.stroke();
    ctx.fillStyle = '#f2c85b';
    ctx.beginPath();
    ctx.arc(dx + 32, H - 82, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Two cozy side windows
    for (const wx of [98, W - 98]) {
      drawWindow(ctx, wx, 175, 76, 84, ink);
    }
  } else {
    // Side wall windows
    drawWindow(ctx, W * 0.34, 178, 82, 86, ink);
    drawWindow(ctx, W * 0.68, 178, 82, 86, ink);
  }

  // Border sepia ink frame for papercraft cutout feel
  ctx.strokeStyle = ink;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  addPaperGrain(ctx, W, H, 14, style.length * 41);
  return makeTexture(canvas);
}

function drawWindow(ctx, cx, cy, w, h, ink) {
  ctx.save();
  // Wooden frame
  ctx.fillStyle = '#f6e7c7';
  ctx.fillRect(cx - w / 2 - 7, cy - h / 2 - 7, w + 14, h + 14);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - w / 2 - 7, cy - h / 2 - 7, w + 14, h + 14);

  // Warm cozy glass pane
  const g = ctx.createLinearGradient(cx, cy - h / 2, cx, cy + h / 2);
  g.addColorStop(0, '#ffe39a');
  g.addColorStop(1, '#f4b55c');
  ctx.fillStyle = g;
  ctx.fillRect(cx - w / 2, cy - h / 2, w, h);

  // Mullions
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2);
  ctx.lineTo(cx, cy + h / 2);
  ctx.moveTo(cx - w / 2, cy);
  ctx.lineTo(cx + w / 2, cy);
  ctx.stroke();

  // Flower window box sill
  ctx.fillStyle = '#9b6440';
  ctx.fillRect(cx - w / 2 - 10, cy + h / 2 + 4, w + 20, 14);
  ctx.strokeRect(cx - w / 2 - 10, cy + h / 2 + 4, w + 20, 14);
  ctx.restore();
}

export function createRoofTexture(style) {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ink = '#4a3222';
  const rand = mulberry32(style.length * 73);

  if (style === 'straw') {
    ctx.fillStyle = '#ecc85c';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 360; i++) {
      const x = rand() * W;
      const y = rand() * H;
      ctx.strokeStyle = rand() > 0.5 ? '#d4a33a' : '#fae291';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 14, y + 48);
      ctx.stroke();
    }
  } else if (style === 'stick') {
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 32) {
      for (let x = 0; x < W; x += 48) {
        ctx.fillStyle = rand() > 0.5 ? '#9e6d47' : '#7b5234';
        ctx.fillRect(x + 2, y + 2, 44, 28);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 2, y + 2, 44, 28);
      }
    }
  } else {
    // Hand-painted scalloped terracotta tiles (matches reference mp4 houses!)
    ctx.fillStyle = style === 'brick' ? '#c84d35' : '#d8663d';
    ctx.fillRect(0, 0, W, H);
    const r = 26;
    for (let row = 0; row <= Math.ceil(H / 28); row++) {
      const off = (row % 2) * r;
      for (let col = -1; col <= Math.ceil(W / (r * 2)) + 1; col++) {
        const cx = col * r * 2 + off;
        const cy = row * 28;
        ctx.fillStyle =
          style === 'brick'
            ? ['#c24933', '#d45c3e', '#b4412e'][Math.floor(rand() * 3)]
            : ['#dc6a3e', '#e7824b', '#c95a34'][Math.floor(rand() * 3)];
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  addPaperGrain(ctx, W, H, 14, 91);
  return makeTexture(canvas);
}

export function createBridgePlankTexture() {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ink = '#493121';
  const rand = mulberry32(55);

  ctx.fillStyle = '#c4834b';
  ctx.fillRect(0, 0, W, H);
  const pw = 36;
  for (let x = 0; x < W; x += pw) {
    ctx.fillStyle = ['#c9874f', '#ba7843', '#d5965c'][Math.floor(rand() * 3)];
    ctx.fillRect(x, 0, pw, H);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 0, pw, H);
  }
  addPaperGrain(ctx, W, H, 14, 55);
  return makeTexture(canvas);
}

// Hand-painted adorable papercraft Little Pig cutout standee
export function createPigTexture(pigIndex = 0) {
  const W = 256;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ink = '#4a3124';

  // Cream cardboard outer silhouette
  const drawBodyPath = (pad = 0) => {
    ctx.beginPath();
    ctx.arc(128, 134, 62 + pad, 0, Math.PI * 2);
    ctx.moveTo(92, 92);
    ctx.arc(82, 80, 22 + pad * 0.6, 0, Math.PI * 2);
    ctx.moveTo(174, 92);
    ctx.arc(174, 80, 22 + pad * 0.6, 0, Math.PI * 2);
  };

  // White/cream die-cut paper margin
  ctx.fillStyle = '#f6ebd2';
  drawBodyPath(9);
  ctx.fill();
  ctx.fillRect(94, 178, 22, 56);
  ctx.fillRect(140, 178, 22, 56);

  // Cute curly tail
  ctx.strokeStyle = '#e59595';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(194, 152, 12, Math.PI * 0.8, Math.PI * 2.3);
  ctx.stroke();

  // Little boots/hooves
  for (const lx of [105, 151]) {
    ctx.fillStyle = '#79523b';
    ctx.beginPath();
    ctx.roundRect(lx - 11, 184, 22, 42, 8);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Ears
  for (const [ex, ey] of [
    [82, 82],
    [174, 82],
  ]) {
    ctx.fillStyle = '#f6b3b3';
    ctx.beginPath();
    ctx.arc(ex, ey, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#e98b92';
    ctx.beginPath();
    ctx.arc(ex, ey + 2, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy round chubby body/head
  const bodyGrad = ctx.createRadialGradient(110, 110, 10, 128, 134, 66);
  bodyGrad.addColorStop(0, '#ffd2d2');
  bodyGrad.addColorStop(0.7, '#f7b2b4');
  bodyGrad.addColorStop(1, '#e69499');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(128, 134, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Distinctive clothing / accessories for each brother
  if (pigIndex === 0) {
    // Eldest: cozy golden straw hat + sunny ribbon
    ctx.fillStyle = '#f2cf69';
    ctx.beginPath();
    ctx.ellipse(128, 76, 62, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 74, 34, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d85c44';
    ctx.fillRect(94, 64, 68, 10);
  } else if (pigIndex === 1) {
    // Second: warm forest-green knit scarf
    ctx.fillStyle = '#5e8c58';
    ctx.beginPath();
    ctx.roundRect(76, 166, 104, 22, 10);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(142, 174, 24, 38, 6);
    ctx.fill();
    ctx.stroke();
  } else {
    // Youngest: hardworking denim-blue overalls + little red kerchief
    ctx.fillStyle = '#5278a4';
    ctx.beginPath();
    ctx.arc(128, 144, 58, 0.15, Math.PI - 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    // Yellow buttons
    ctx.fillStyle = '#f5d264';
    ctx.beginPath();
    ctx.arc(105, 162, 5, 0, Math.PI * 2);
    ctx.arc(151, 162, 5, 0, Math.PI * 2);
    ctx.fill();
    // Little builder cap
    ctx.fillStyle = '#d96548';
    ctx.beginPath();
    ctx.arc(128, 82, 34, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(126, 76, 44, 10);
    ctx.strokeRect(126, 76, 44, 10);
  }

  // Expressive eyes + rosy cheeks
  ctx.fillStyle = '#3b2419';
  ctx.beginPath();
  ctx.arc(105, 118, 6.5, 0, Math.PI * 2);
  ctx.arc(151, 118, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(107, 115, 2.4, 0, Math.PI * 2);
  ctx.arc(153, 115, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Rosy blush
  ctx.fillStyle = 'rgba(235, 108, 120, 0.4)';
  ctx.beginPath();
  ctx.ellipse(88, 134, 12, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(168, 134, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Snout
  ctx.fillStyle = '#f2959d';
  ctx.beginPath();
  ctx.ellipse(128, 138, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#6c383a';
  ctx.beginPath();
  ctx.ellipse(120, 138, 4, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(136, 138, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm happy smile
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(128, 152, 12, 0.2, Math.PI - 0.2);
  ctx.stroke();

  addPaperGrain(ctx, W, H, 14, 10 + pigIndex * 7);
  return makeTexture(canvas);
}

// Expressive playful storybook Big Bad Wolf papercraft cutout
export function createWolfTexture() {
  const W = 280;
  const H = 280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ink = '#332520';

  // Cream die-cut paper margin
  ctx.fillStyle = '#f4e7cd';
  ctx.beginPath();
  ctx.ellipse(140, 155, 76, 86, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(76, 102);
  ctx.lineTo(94, 34);
  ctx.lineTo(130, 88);
  ctx.moveTo(204, 102);
  ctx.lineTo(186, 34);
  ctx.lineTo(150, 88);
  ctx.fill();

  // Fluffy bushy tail
  ctx.fillStyle = '#6d7582';
  ctx.beginPath();
  ctx.ellipse(218, 198, 34, 18, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Pointed ears
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#6a7280';
    ctx.beginPath();
    ctx.moveTo(140 + side * 52, 104);
    ctx.lineTo(140 + side * 42, 42);
    ctx.lineTo(140 + side * 12, 86);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#d49a9c';
    ctx.beginPath();
    ctx.moveTo(140 + side * 44, 96);
    ctx.lineTo(140 + side * 39, 58);
    ctx.lineTo(140 + side * 20, 88);
    ctx.closePath();
    ctx.fill();
  }

  // Wolf torso & head
  const grad = ctx.createRadialGradient(125, 118, 12, 140, 150, 82);
  grad.addColorStop(0, '#8d95a3');
  grad.addColorStop(0.7, '#676f7d');
  grad.addColorStop(1, '#4c5360');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(140, 166, 56, 68, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Cream belly
  ctx.fillStyle = '#e8dec8';
  ctx.beginPath();
  ctx.ellipse(140, 184, 34, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute red polka-dot bandana (keeps wolf whimsical & family-friendly)
  ctx.fillStyle = '#c85042';
  ctx.beginPath();
  ctx.moveTo(96, 154);
  ctx.lineTo(184, 154);
  ctx.lineTo(140, 192);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Wolf head
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(140, 118, 54, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big puffed muzzle + black nose
  ctx.fillStyle = '#e5dbc7';
  ctx.beginPath();
  ctx.ellipse(140, 134, 34, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2d2424';
  ctx.beginPath();
  ctx.ellipse(140, 125, 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Goofy golden eyes + expressive eyebrows
  for (const ex of [118, 162]) {
    ctx.fillStyle = '#f8d86b';
    ctx.beginPath();
    ctx.arc(ex, 108, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#261c18';
    ctx.beginPath();
    ctx.arc(ex, 108, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(106, 94);
  ctx.lineTo(128, 100);
  ctx.moveTo(174, 94);
  ctx.lineTo(152, 100);
  ctx.stroke();

  // Cheeky toothy grin
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(140, 139, 14, 0.15, Math.PI - 0.15);
  ctx.stroke();

  addPaperGrain(ctx, W, H, 15, 66);
  return makeTexture(canvas);
}

// Cozy grazing paper sheep (directly inspired by reference mp4!)
export function createSheepTexture() {
  const W = 200;
  const H = 160;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ink = '#463225';

  // Legs
  ctx.fillStyle = '#4e3c30';
  ctx.fillRect(68, 110, 12, 34);
  ctx.fillRect(118, 110, 12, 34);

  // Fluffy cloud wool body
  const puffs = [
    [82, 86, 30],
    [110, 76, 34],
    [136, 88, 28],
    [108, 100, 30],
  ];
  ctx.fillStyle = '#f9f2e1';
  for (const [x, y, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  // Cute dark head
  ctx.fillStyle = '#5a4638';
  ctx.beginPath();
  ctx.ellipse(54, 88, 20, 17, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(48, 84, 3.5, 0, Math.PI * 2);
  ctx.fill();

  addPaperGrain(ctx, W, H, 12, 31);
  return makeTexture(canvas);
}

export function createPropTexture(kind) {
  const W = 200;
  const H = 200;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ink = '#483123';

  if (kind === 'mushroom') {
    // Red spotted forest mushroom (like reference mp4!)
    const draws = [
      { cx: 82, cy: 112, s: 1.0 },
      { cx: 142, cy: 132, s: 0.72 },
    ];
    for (const m of draws) {
      ctx.save();
      ctx.translate(m.cx, m.cy);
      ctx.scale(m.s, m.s);
      // Cream paper backing
      ctx.fillStyle = '#f3e6ca';
      ctx.beginPath();
      ctx.arc(0, -10, 48, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-18, -10, 36, 74);

      // Stem
      ctx.fillStyle = '#f2e4c4';
      ctx.beginPath();
      ctx.roundRect(-14, -8, 28, 66, 8);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Red cap
      ctx.fillStyle = '#d14c3a';
      ctx.beginPath();
      ctx.arc(0, -4, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White spots
      ctx.fillStyle = '#fcf4e2';
      for (const [sx, sy, sr] of [
        [-16, -24, 7],
        [10, -30, 6],
        [20, -14, 5.5],
        [-2, -16, 5],
      ]) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (kind === 'signpost') {
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(90, 56, 20, 134);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(90, 56, 20, 134);

    // Arrow sign board
    ctx.fillStyle = '#e7c68b';
    ctx.beginPath();
    ctx.moveTo(34, 62);
    ctx.lineTo(154, 62);
    ctx.lineTo(182, 86);
    ctx.lineTo(154, 110);
    ctx.lineTo(34, 110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Little painted paw/house icon
    ctx.fillStyle = '#b95339';
    ctx.beginPath();
    ctx.moveTo(74, 82);
    ctx.lineTo(94, 68);
    ctx.lineTo(114, 82);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(80, 82, 28, 20);
  } else if (kind === 'hay') {
    ctx.fillStyle = '#ecc558';
    ctx.beginPath();
    ctx.roundRect(26, 86, 148, 92, 22);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#9c6c34';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(64, 88);
    ctx.lineTo(64, 176);
    ctx.moveTo(136, 88);
    ctx.lineTo(136, 176);
    ctx.stroke();
  } else if (kind === 'logs') {
    const centers = [
      [68, 152],
      [112, 152],
      [154, 152],
      [90, 116],
      [134, 116],
      [112, 82],
    ];
    for (const [cx, cy] of centers) {
      ctx.fillStyle = '#9a6842';
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#dfb583';
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8b5c3b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'bricks') {
    const rows = [
      [34, 148], [86, 148], [138, 148],
      [60, 116], [112, 116],
      [86, 84],
    ];
    for (const [bx, by] of rows) {
      ctx.fillStyle = '#c45238';
      ctx.fillRect(bx, by, 46, 28);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(bx, by, 46, 28);
    }
  } else if (kind === 'cloud') {
    ctx.fillStyle = '#fbf4e2';
    for (const [x, y, r] of [
      [66, 116, 36],
      [104, 92, 46],
      [146, 112, 34],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(130, 108, 86, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, 148);
    ctx.lineTo(176, 148);
    ctx.stroke();
  }

  addPaperGrain(ctx, W, H, 12, kind.length * 29);
  return makeTexture(canvas);
}
