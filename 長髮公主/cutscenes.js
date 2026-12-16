// 《長髮公主》— 全 10 章專屬約 10 秒 60fps 手繪水彩紙雕單幕動畫集
// 嚴格對應已審批修訂版 Storyboard 秒數節拍：厚棉水彩紙質感、奶油裁切白邊、暖棕墨線、前後呼應金色太陽與金色花瓣光芒
import {
  INK,
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeInOutCubic,
  getSharedPaperCanvas,
  drawHandPaintedCutout,
  applyFullPaperPass,
  drawWarmSunbeams,
  drawPaperCloud,
  drawPaperMoon,
} from '../src/ui/puppetKit.js?v=22';

function makePattern(ctx) {
  return ctx.createPattern(getSharedPaperCanvas(), 'repeat');
}

function drawSky(ctx, W, H, top, mid, bot) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid || bot);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawGoldenSunEmblem2D(ctx, cx, cy, r, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.fillStyle = '#f8d264';
  ctx.strokeStyle = '#925d22';
  ctx.lineWidth = Math.max(1.8, r * 0.09);
  ctx.beginPath();
  const rays = 12;
  for (let i = 0; i < rays * 2; i++) {
    const a = (i * Math.PI) / rays - Math.PI / 2;
    const rad = i % 2 === 0 ? r * 1.48 : r * 0.72;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = '#fff2b0';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Identical Golden Petal Healing Glow motif shared between Ch 1 (Magic Flower) and Ch 8 (Healing Tears)!
function drawGoldenPetalBloom(ctx, cx, cy, progress, { count = 14, maxRadius = 210, alpha = 1 } = {}) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  // Soft radial golden core halo
  const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxRadius * (0.45 + p * 0.75));
  rg.addColorStop(0, `rgba(255, 246, 196, ${0.72 * alpha * (1 - p * 0.35)})`);
  rg.addColorStop(0.5, `rgba(250, 212, 102, ${0.38 * alpha * (1 - p * 0.45)})`);
  rg.addColorStop(1, 'rgba(250, 212, 102, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(cx, cy, maxRadius * (0.45 + p * 0.75), 0, Math.PI * 2);
  ctx.fill();

  // Orbiting glowing golden petals
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + p * 1.4;
    const dist = maxRadius * (0.14 + easeOutCubic(p) * (0.72 + (i % 3) * 0.14));
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist * 0.82 - p * 26;
    const petalAlpha = alpha * smoothstep(0, 0.2, p) * (1 - smoothstep(0.75, 1.0, p) * 0.55);
    ctx.save();
    ctx.globalAlpha = clamp(petalAlpha, 0, 1);
    ctx.translate(px, py);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 === 0 ? '#ffe98a' : '#ffd258';
    ctx.strokeStyle = 'rgba(182, 124, 34, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(10, -6, 9, 10, 0, 16);
    ctx.bezierCurveTo(-9, 10, -10, -6, 0, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawPaperLantern2D(ctx, x, y, s = 1, alpha = 1, glow = 0.85) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (glow > 0.05) {
    const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    rg.addColorStop(0, `rgba(255, 234, 146, ${0.65 * glow})`);
    rg.addColorStop(1, 'rgba(255, 212, 102, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd76e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, -20);
  ctx.quadraticCurveTo(0, -26, 16, -20);
  ctx.lineTo(12, 18);
  ctx.quadraticCurveTo(0, 22, -12, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm inner candle glow + sun motif tint
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath();
  ctx.ellipse(0, 4, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNote2D(ctx, x, y, s, alpha = 0.9, col = '#ffe27a') {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.52, s * 0.38, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.42, 0);
  ctx.lineTo(s * 0.42, -s * 1.45);
  ctx.quadraticCurveTo(s * 1.05, -s * 1.25, s * 0.92, -s * 0.72);
  ctx.stroke();
  ctx.restore();
}

function drawSongbird2D(ctx, paperPat, { x, y, scale = 1, facing = 1, asleep = false, bob = 0 }) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing * scale, scale);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(0, 0, 32, 24, -0.06, 0, Math.PI * 2);
    },
    { fill: '#fae084', edgeWidth: 7, lineWidth: 2.8 }
  );
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(-6, 4, 18, 11, -0.22, 0, Math.PI * 2);
    },
    { fill: '#8ec7df', edgeWidth: 5, lineWidth: 2.4 }
  );
  ctx.fillStyle = '#ef9a56';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(28, -5);
  ctx.lineTo(41, 0);
  ctx.lineTo(28, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (asleep) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(14, -5, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#34241a';
    ctx.beginPath();
    ctx.arc(14, -6, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(15.5, -7.2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Reusable adorable watercolor paper-cut Rapunzel puppet (supports long_loose, flower_braid, short_hair, expressions!)
function drawRapunzel2D(ctx, paperPat, {
  x,
  y,
  scale = 1,
  facing = 1,
  hairMode = 'long_loose', // 'long_loose' | 'flower_braid' | 'short_hair'
  expression = 'happy', // 'happy' | 'surprised' | 'determined' | 'worried' | 'moved'
  tears = 0, // 0..1
  eyeLanternGlow = 0, // 0..1
  armsOpen = 0, // 0..1
  touchHair = 0, // 0..1
  time = 0,
}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  const wave = Math.sin(time * 2.4) * 6;

  // Back hair
  if (hairMode === 'long_loose') {
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(-42, -118);
        c.bezierCurveTo(-80, -64, -74 + wave, 14, -44 + wave, 52);
        c.lineTo(56 + wave, 52);
        c.bezierCurveTo(84 + wave, 14, 78, -64, 42, -118);
        c.closePath();
      },
      { fill: '#f8d45c', edgeWidth: 9, lineWidth: 3.2 }
    );
  } else if (hairMode === 'short_hair') {
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.arc(0, -108, 48, Math.PI * 0.85, Math.PI * 2.15);
        c.quadraticCurveTo(44, -68, 34, -62);
        c.quadraticCurveTo(0, -72, -34, -62);
        c.quadraticCurveTo(-44, -68, -46, -104);
        c.closePath();
      },
      { fill: '#946542', edgeWidth: 8, lineWidth: 3.2 }
    );
  }

  // Lavender storybook dress
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-26, -64);
      c.lineTo(26, -64);
      c.quadraticCurveTo(64, -12, 58, 48);
      c.quadraticCurveTo(0, 56, -58, 48);
      c.quadraticCurveTo(-64, -12, -26, -64);
      c.closePath();
    },
    { fill: '#a97cb3', edgeWidth: 9, lineWidth: 3.4 }
  );

  // Cream front panel
  ctx.fillStyle = '#f8e7f2';
  ctx.strokeStyle = '#785082';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, -60);
  ctx.lineTo(16, -60);
  ctx.lineTo(24, 46);
  ctx.lineTo(-24, 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arms
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  if (armsOpen > 0.1) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 24, -52);
      ctx.quadraticCurveTo(s * (48 + armsOpen * 22), -56 - armsOpen * 16, s * (62 + armsOpen * 26), -42 - armsOpen * 22);
      ctx.stroke();
    }
  } else if (touchHair > 0.1) {
    // Gently touching short hair by shoulder (Ch 7 Beat 3!)
    ctx.beginPath();
    ctx.moveTo(22, -52);
    ctx.quadraticCurveTo(44, -66, 34, -78);
    ctx.stroke();
  }

  // Head
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -104, 39, 0, Math.PI * 2);
    },
    { fill: '#fde2c8', edgeWidth: 8, lineWidth: 3.2 }
  );

  // Front hair bangs
  ctx.fillStyle = hairMode === 'short_hair' ? '#9c6c46' : '#f8d45c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -108, 41, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(12, -114, 0, -124);
  ctx.quadraticCurveTo(-14, -112, -41, -108);
  ctx.fill();
  ctx.stroke();

  // Expressive eyes
  for (const dx of [-13, 13]) {
    ctx.fillStyle = '#3a281d';
    ctx.beginPath();
    ctx.arc(dx, -102, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = eyeLanternGlow > 0.1 ? '#ffe686' : '#fff';
    ctx.beginPath();
    ctx.arc(dx + 1.8, -103.5, eyeLanternGlow > 0.1 ? 2.6 : 1.8, 0, Math.PI * 2);
    ctx.fill();
    if (expression === 'determined') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(dx - 7, -112);
      ctx.lineTo(dx + 7, -110);
      ctx.stroke();
    }
  }

  // Soft cheeks
  ctx.fillStyle = 'rgba(242, 146, 152, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-21, -93, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(21, -93, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth expression
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (expression === 'surprised') {
    ctx.arc(0, -88, 5, 0, Math.PI * 2);
  } else if (expression === 'worried') {
    ctx.arc(0, -83, 7, Math.PI * 1.15, Math.PI * 1.85);
  } else if (expression === 'determined') {
    ctx.moveTo(-8, -89);
    ctx.quadraticCurveTo(0, -86, 8, -89);
  } else {
    ctx.arc(0, -91, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  // Sparkling tears
  if (tears > 0.05) {
    ctx.fillStyle = '#dff6ff';
    ctx.strokeStyle = '#7bbad6';
    ctx.lineWidth = 1.6;
    for (const dx of [-13, 13]) {
      ctx.beginPath();
      ctx.ellipse(dx, -93 + tears * 12, 3.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Flower-woven golden braid draped across shoulder in 'flower_braid' mode
  if (hairMode === 'flower_braid') {
    for (let k = 0; k < 6; k++) {
      const bx = 30 + Math.sin(k * 0.7 + time * 1.6) * 5;
      const by = -68 + k * 21;
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.ellipse(bx, by, 12, 14, 0.18, 0, Math.PI * 2);
        },
        { fill: '#f8d45c', edgeWidth: 5, lineWidth: 2.2 }
      );
      if (k % 2 === 1) {
        ctx.fillStyle = k === 3 ? '#fff3a8' : '#f5a5b8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(bx + 2, by, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPrince2D(ctx, paperPat, {
  x,
  y,
  scale = 1,
  facing = 1,
  eyesClosed = false,
  politeHands = false,
  smiling = true,
}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -64);
      c.lineTo(30, -64);
      c.lineTo(44, 48);
      c.lineTo(-44, 48);
      c.closePath();
    },
    { fill: '#4e7c8c', edgeWidth: 9, lineWidth: 3.4 }
  );
  ctx.fillStyle = '#f8efd8';
  ctx.beginPath();
  ctx.moveTo(-18, -64);
  ctx.lineTo(0, -44);
  ctx.lineTo(18, -64);
  ctx.closePath();
  ctx.fill();

  if (politeHands) {
    // Gentle polite raised hands reassuring Rapunzel (Ch 3 Beat 2!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 28, -50);
      ctx.quadraticCurveTo(s * 48, -64, s * 46, -82);
      ctx.stroke();
    }
  }

  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -104, 38, 0, Math.PI * 2);
    },
    { fill: '#f8d9bd', edgeWidth: 8, lineWidth: 3.2 }
  );
  ctx.fillStyle = '#6c4932';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -110, 40, Math.PI * 0.96, Math.PI * 2.04);
  ctx.fill();
  ctx.stroke();

  if (eyesClosed) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    for (const dx of [-12, 12]) {
      ctx.beginPath();
      ctx.moveTo(dx - 6, -102);
      ctx.quadraticCurveTo(dx, -99, dx + 6, -102);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#38271d';
    for (const dx of [-12, 12]) {
      ctx.beginPath();
      ctx.arc(dx, -102, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(dx + 1.5, -103.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38271d';
    }
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (smiling) {
    ctx.arc(0, -91, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  } else {
    ctx.moveTo(-7, -89);
    ctx.lineTo(7, -89);
  }
  ctx.stroke();
  ctx.restore();
}

function drawWitch2D(ctx, paperPat, { x, y, scale = 1, facing = 1, shocked = false }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-32, -68);
      c.lineTo(32, -68);
      c.quadraticCurveTo(64, -8, 58, 52);
      c.lineTo(-58, 52);
      c.quadraticCurveTo(-64, -8, -32, -68);
      c.closePath();
    },
    { fill: '#4e3357', edgeWidth: 9, lineWidth: 3.4 }
  );
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -104, 36, 0, Math.PI * 2);
    },
    { fill: '#f3d8c4', edgeWidth: 8, lineWidth: 3.2 }
  );
  ctx.fillStyle = '#332436';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -110, 39, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2d1f2b';
  for (const dx of [-12, 12]) {
    ctx.beginPath();
    ctx.arc(dx, -102, shocked ? 5.6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (shocked) {
    ctx.arc(0, -88, 6.5, 0, Math.PI * 2);
  } else {
    ctx.moveTo(-9, -90);
    ctx.quadraticCurveTo(0, -86, 9, -90);
  }
  ctx.stroke();
  ctx.restore();
}

function drawRoyalParent2D(ctx, paperPat, { x, y, scale = 1, role = 'king', hugLean = 0 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hugLean);
  ctx.scale(scale, scale);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -64);
      c.lineTo(30, -64);
      c.quadraticCurveTo(58, -10, 54, 52);
      c.lineTo(-54, 52);
      c.quadraticCurveTo(-58, -10, -30, -64);
      c.closePath();
    },
    { fill: role === 'king' ? '#9e474b' : '#c66b7c', edgeWidth: 9, lineWidth: 3.4 }
  );
  drawGoldenSunEmblem2D(ctx, 0, -28, 12);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -104, 36, 0, Math.PI * 2);
    },
    { fill: '#fadcc2', edgeWidth: 8, lineWidth: 3.2 }
  );
  // Crown
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-24, -134);
      c.lineTo(-28, -156);
      c.lineTo(-10, -144);
      c.lineTo(0, -160);
      c.lineTo(10, -144);
      c.lineTo(28, -156);
      c.lineTo(24, -134);
      c.closePath();
    },
    { fill: '#f6cf5e', edgeWidth: 5, lineWidth: 2.5 }
  );
  ctx.fillStyle = '#38271d';
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.arc(dx, -102, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -91, 8.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

export const PUPPET_SCENES = {
  // Ch 1: Parents on balcony releasing lantern -> gentle glowing memory of flower petal heal & sun cradle -> starry lantern night
  ch1_flower_and_lanterns(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#172242', '#2b3d6e', '#4d5c8c');
    drawPaperMoon(ctx, W * 0.84, H * 0.19, 34, 0.85);

    // Rising sky lanterns across night sky
    const lanternRise = smoothstep(0.0, 1.0, p);
    for (let i = 0; i < 16; i++) {
      const lx = W * (0.08 + ((i * 19) % 84) / 100);
      const ly = H * (0.86 - ((i * 0.09 + lanternRise * 0.72) % 0.82));
      drawPaperLantern2D(ctx, lx + Math.sin(time * 1.1 + i) * 10, ly, 0.55 + (i % 3) * 0.16, 0.85);
    }

    // Castle balcony rail & King + Queen silhouette in lower half
    ctx.fillStyle = '#e7d8b8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(W * 0.18, H * 0.76, W * 0.64, H * 0.24);
    ctx.strokeRect(W * 0.18, H * 0.76, W * 0.64, H * 0.24);
    drawRoyalParent2D(ctx, paperPat, { x: W * 0.41, y: H * 0.78, scale: 0.95, role: 'king' });
    drawRoyalParent2D(ctx, paperPat, { x: W * 0.59, y: H * 0.78, scale: 0.95, role: 'queen' });

    // Soft glowing "Parents' Tender Memory" cameo oval (2.5–5.5s -> p in [0.22, 0.60])
    const memAlpha = smoothstep(0.18, 0.30, p) * (1 - smoothstep(0.54, 0.66, p));
    if (memAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = memAlpha;
      const mx = W * 0.5;
      const my = H * 0.36;
      const rx = Math.min(W * 0.34, 290);
      const ry = Math.min(H * 0.25, 165);
      // Warm cloud-rimmed memory frame
      ctx.fillStyle = '#fff5dc';
      ctx.strokeStyle = '#f6d272';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Left inside memory: Magic Golden Flower blooming golden petal glow!
      drawGoldenPetalBloom(ctx, mx - rx * 0.36, my + 8, smoothstep(0.22, 0.55, p), { count: 10, maxRadius: 96, alpha: memAlpha });
      ctx.fillStyle = '#ffda62';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(mx - rx * 0.36, my + 12, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Right inside memory: Golden-Sun Cradle with smiling golden-haired baby!
      const cx = mx + rx * 0.34;
      const cy = my + 24;
      ctx.fillStyle = '#fdf0d0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - 56, cy - 18, 112, 48, 18);
      ctx.fill();
      ctx.stroke();
      drawGoldenSunEmblem2D(ctx, cx, cy + 6, 14, memAlpha);
      ctx.fillStyle = '#fde2c8';
      ctx.beginPath();
      ctx.arc(cx, cy - 28, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8d25a';
      ctx.beginPath();
      ctx.arc(cx, cy - 42, 14, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 2: Singing & painting with songbird -> twilight sky lanterns outside window -> chin-on-hands longing gaze
  ch2_tower_song_wish(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);
    const nightT = smoothstep(0.32, 0.72, p);

    // Warm painted tower interior wall
    drawSky(ctx, W, H, '#f7e5c0', '#edd4ac', '#dec098');
    drawGoldenSunEmblem2D(ctx, W * 0.17, H * 0.25, 36, 0.85);

    // Painted flower garland on left wall
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ['#ec98a8', '#f6d26c', '#b797cf', '#8db982'][i];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(W * (0.09 + i * 0.06), H * (0.58 + Math.sin(i) * 0.05), 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Large arched tower window on right showing sky transitioning to lantern birthday night!
    const wx = W * 0.65;
    const wy = H * 0.45;
    const ww = Math.min(W * 0.38, 320);
    const wh = Math.min(H * 0.56, 360);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx - ww / 2, wy + wh / 2);
    ctx.lineTo(wx - ww / 2, wy - wh * 0.1);
    ctx.arc(wx, wy - wh * 0.1, ww / 2, Math.PI, 0);
    ctx.lineTo(wx + ww / 2, wy + wh / 2);
    ctx.closePath();
    ctx.clip();

    const skyTop = nightT > 0.5 ? '#1b2852' : '#7ea8d4';
    const skyBot = nightT > 0.5 ? '#3e4f82' : '#f7d6a6';
    const wg = ctx.createLinearGradient(0, wy - wh / 2, 0, wy + wh / 2);
    wg.addColorStop(0, skyTop);
    wg.addColorStop(1, skyBot);
    ctx.fillStyle = wg;
    ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);

    // Distant floating warm lanterns rising outside the window (3.5–10s)
    if (nightT > 0.05) {
      for (let i = 0; i < 10; i++) {
        const lx = wx - ww * 0.36 + (i / 9) * ww * 0.72;
        const ly = wy + wh * 0.35 - ((i * 22 + time * 16) % (wh * 0.75));
        drawPaperLantern2D(ctx, lx, ly, 0.42 + (i % 2) * 0.14, nightT * 0.95);
      }
    }
    ctx.restore();

    // Window wooden arch border & sill
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(wx - ww / 2, wy + wh / 2);
    ctx.lineTo(wx - ww / 2, wy - wh * 0.1);
    ctx.arc(wx, wy - wh * 0.1, ww / 2, Math.PI, 0);
    ctx.lineTo(wx + ww / 2, wy + wh / 2);
    ctx.closePath();
    ctx.stroke();

    // Rapunzel humming with songbird, shifting gently toward window to gaze out!
    const rx = lerp(W * 0.36, W * 0.52, easeInOutCubic(smoothstep(0.35, 0.78, p)));
    drawRapunzel2D(ctx, paperPat, {
      x: rx,
      y: H * 0.78,
      scale: 1.25,
      hairMode: 'long_loose',
      expression: 'happy',
      eyeLanternGlow: nightT,
      time,
    });
    drawSongbird2D(ctx, paperPat, {
      x: lerp(W * 0.48, wx + ww * 0.28, smoothstep(0.35, 0.75, p)),
      y: H * 0.58,
      scale: 0.95,
      facing: -1,
      bob: Math.sin(time * 4) * 5,
    });

    // Floating musical notes during humming beat (0–4s)
    const noteAlpha = 1 - smoothstep(0.38, 0.58, p);
    if (noteAlpha > 0.04) {
      for (let i = 0; i < 4; i++) {
        drawNote2D(ctx, rx + 50 + i * 28, H * 0.46 - i * 16 + Math.sin(time * 3 + i) * 6, 13, noteAlpha);
      }
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 3: STRICTLY 0–3s Prince appears & Rapunzel steps back -> 3–6.5s Prince halts & smiles politely -> 6.5–10s Both relax & smile warmly
  ch3_window_meeting(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#c8e4f4', '#f8ebd0', '#f4dec0');
    drawWarmSunbeams(ctx, W, H, 0.45);
    drawPaperCloud(ctx, W * 0.2, H * 0.18, 0.95);
    drawPaperCloud(ctx, W * 0.82, H * 0.22, 0.85);

    // Warm tower window sill foreground framing
    ctx.fillStyle = '#c89b6e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(0, H * 0.76, W, H * 0.24);
    ctx.strokeRect(0, H * 0.76, W, H * 0.24);

    // Beat 1 (0–3s): Prince climbs onto left sill, Rapunzel steps back half a step surprised
    const stepBack = smoothstep(0.06, 0.28, p) * (1 - smoothstep(0.62, 0.86, p));
    const princeRise = easeOutCubic(smoothstep(0.0, 0.26, p));
    const princeX = lerp(W * 0.24, W * 0.34, princeRise);
    const princeY = lerp(H * 0.92, H * 0.75, princeRise);

    // Beat 2 (3–6.5s): Prince immediately stops & raises hands politely with reassuring smile
    const polite = smoothstep(0.30, 0.42, p) * (1 - smoothstep(0.68, 0.85, p));
    // Beat 3 (6.5–10s): Rapunzel relaxes & both smile warmly
    const relaxed = smoothstep(0.64, 0.82, p);

    drawPrince2D(ctx, paperPat, {
      x: princeX,
      y: princeY,
      scale: 1.25,
      facing: 1,
      politeHands: polite > 0.25,
      smiling: true,
    });

    drawRapunzel2D(ctx, paperPat, {
      x: W * 0.64 + stepBack * 42,
      y: H * 0.76,
      scale: 1.25,
      facing: -1,
      hairMode: 'long_loose',
      expression: p < 0.36 ? 'surprised' : relaxed > 0.35 ? 'happy' : 'moved',
      time,
    });

    // Gentle floating musical notes around Prince during Beat 2 ("I heard your lovely song!")
    const songHint = smoothstep(0.34, 0.46, p) * (1 - smoothstep(0.66, 0.78, p));
    if (songHint > 0.04) {
      drawNote2D(ctx, W * 0.48, H * 0.44 + Math.sin(time * 3) * 6, 14, songHint, '#ffe078');
      drawNote2D(ctx, W * 0.53, H * 0.38 + Math.cos(time * 3) * 6, 12, songHint, '#ffd278');
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 4: Gliding down hair -> bare feet touching soft green grass & dandelions -> joyful spinning in sunshine!
  ch4_first_grass_freedom(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#a6daf2', '#e4f2d8', '#fdf2cf');
    drawWarmSunbeams(ctx, W, H, 0.62);
    drawPaperCloud(ctx, W * 0.24, H * 0.16, 1.0);
    drawPaperCloud(ctx, W * 0.78, H * 0.20, 0.9);

    // Rolling wildflower meadow hill
    ctx.fillStyle = '#9ec46e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.72);
    ctx.quadraticCurveTo(W * 0.5, H * 0.62, W, H * 0.74);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wildflowers & drifting dandelion puffs
    const fCols = ['#fff4c2', '#f7b2c2', '#f8d66e', '#d6b4e8'];
    for (let i = 0; i < 14; i++) {
      const fx = W * (0.06 + (i / 13) * 0.88);
      const fy = H * (0.74 + Math.sin(i * 1.9) * 0.08);
      ctx.fillStyle = fCols[i % fCols.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Beat 1 (0–3s): Gliding smoothly down golden hair from top-left tower window
    const glideT = easeInOutCubic(smoothstep(0.0, 0.34, p));
    // Beat 2 (3–6.5s): First barefoot steps on soft green grass + drifting dandelion fluff
    const breezeT = smoothstep(0.32, 0.68, p);
    // Beat 3 (6.5–10s): Joyful spinning with open arms in sunshine!
    const spinT = smoothstep(0.64, 1.0, p);

    // Golden hair ribbon trailing from upper-left window during glide
    const hairAlpha = 1 - smoothstep(0.36, 0.54, p);
    if (hairAlpha > 0.04) {
      ctx.save();
      ctx.globalAlpha = hairAlpha;
      ctx.strokeStyle = '#f8d254';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(W * 0.16, 0);
      ctx.quadraticCurveTo(W * 0.24, H * 0.36, lerp(W * 0.26, W * 0.48, glideT), lerp(H * 0.32, H * 0.68, glideT));
      ctx.stroke();
      ctx.restore();
    }

    const rx = lerp(W * 0.26, W * 0.52, glideT);
    const ry = lerp(H * 0.34, H * 0.74, glideT) - Math.abs(Math.sin(spinT * Math.PI * 3)) * 22;
    const facing = spinT > 0.05 ? (Math.cos(spinT * Math.PI * 4) >= 0 ? 1 : -1) : 1;

    drawPrince2D(ctx, paperPat, {
      x: W * 0.28,
      y: H * 0.76,
      scale: 1.05,
      facing: 1,
      smiling: true,
    });

    drawRapunzel2D(ctx, paperPat, {
      x: rx,
      y: ry,
      scale: 1.25,
      facing,
      hairMode: 'long_loose',
      expression: 'happy',
      armsOpen: Math.max(breezeT * 0.5, spinT),
      time,
    });

    // Floating dandelion fluff & flower petals dancing in the breeze!
    if (breezeT > 0.05) {
      for (let i = 0; i < 12; i++) {
        const px = ((i * 97 + time * 55) % (W + 60)) - 30;
        const py = H * (0.28 + (i % 5) * 0.11) + Math.sin(time * 2.2 + i) * 18;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 250, 232, 0.88)' : 'rgba(248, 182, 198, 0.85)';
        ctx.beginPath();
        ctx.arc(px, py, 5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 5: Pure warm royal square flower-braid weaving & fountain water reflection (ZERO witch spoiler!)
  ch5_flower_braid_square(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#b8ddf2', '#f7ebd2', '#efe0be');
    drawWarmSunbeams(ctx, W, H, 0.45);

    // Festive colorful bunting banners across the royal square
    const bCols = ['#f4a5b4', '#f8d36c', '#98c4d8', '#b894cc', '#94bf7e'];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.12);
    ctx.quadraticCurveTo(W * 0.5, H * 0.24, W, H * 0.12);
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const bx = t * W;
      const by = H * (0.12 + Math.sin(t * Math.PI) * 0.06);
      ctx.fillStyle = bCols[i % bCols.length];
      ctx.beginPath();
      ctx.moveTo(bx - 16, by);
      ctx.lineTo(bx + 16, by);
      ctx.lineTo(bx, by + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sparkling royal square stone fountain on right
    const fx = W * 0.74;
    const fy = H * 0.78;
    ctx.fillStyle = '#e5dac3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 128, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8ad5e8';
    ctx.beginPath();
    ctx.ellipse(fx, fy - 4, 110, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rapunzel transitioning smoothly from loose hair -> flower-woven braid & smiling at water reflection!
    const braided = p > 0.34;
    drawRapunzel2D(ctx, paperPat, {
      x: W * 0.44,
      y: H * 0.76,
      scale: 1.32,
      facing: 1,
      hairMode: braided ? 'flower_braid' : 'long_loose',
      expression: 'happy',
      time,
    });

    // Floating blossoms weaving gently into her braid (0–7s)
    const weaveT = smoothstep(0.12, 0.72, p);
    for (let i = 0; i < 6; i++) {
      const blx = lerp(W * 0.24, W * 0.49, clamp(weaveT * 1.4 - i * 0.08, 0, 1));
      const bly = lerp(H * 0.45 + i * 24, H * 0.56 + i * 24, weaveT);
      ctx.fillStyle = i % 2 === 0 ? '#f6a8ba' : '#fff098';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(blx, bly, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Sparkling reflection shimmer in fountain basin during Beat 3 (7–10s)
    const reflGlow = smoothstep(0.66, 0.92, p);
    if (reflGlow > 0.05) {
      ctx.save();
      ctx.globalAlpha = reflGlow * 0.85;
      ctx.fillStyle = '#fff5be';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(fx - 36 + i * 18, fy - 4 + Math.sin(time * 3 + i) * 4, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 6: STRICTLY 0–2.5s First lantern -> 2.5–5.5s Sea of lanterns & golden lake reflection -> 5.5–8s Eyes reflecting lanterns -> 8–10s Pull-back panorama!
  ch6_lake_of_lanterns(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#101836', '#1e2c5c', '#2e3e72');
    drawPaperMoon(ctx, W * 0.86, H * 0.16, 30, 0.9);

    // Beat 1 (0–2.5s): First glowing lantern slowly rises above distant castle
    const firstRise = easeOutCubic(smoothstep(0.0, 0.28, p));
    // Beat 2 (2.5–5.5s): Layers of lanterns bloom across starry sea & golden lake reflection awakens
    const swarmT = smoothstep(0.24, 0.58, p);
    // Beat 3 (5.5–8s): Tender close-up focus on Rapunzel's eyes reflecting lanterns
    const closeupT = smoothstep(0.54, 0.66, p) * (1 - smoothstep(0.76, 0.86, p));
    // Beat 4 (8–10s): Smooth pull-back panorama of rowboat, golden reflections & lantern sky
    const zoomScale = lerp(1.0, 1.24, closeupT);

    ctx.save();
    ctx.translate(W * 0.5, H * 0.56);
    ctx.scale(zoomScale, zoomScale);
    ctx.translate(-W * 0.5, -H * 0.56);

    // Mirror Lake water band & shimmering golden reflection
    const lakeY = H * 0.68;
    const lg = ctx.createLinearGradient(0, lakeY, 0, H);
    lg.addColorStop(0, '#22335e');
    lg.addColorStop(1, '#141e3c');
    ctx.fillStyle = lg;
    ctx.fillRect(0, lakeY, W, H - lakeY);

    if (swarmT > 0.02) {
      const rg = ctx.createRadialGradient(W * 0.5, lakeY + 45, 16, W * 0.5, lakeY + 55, W * 0.45);
      rg.addColorStop(0, `rgba(255, 224, 122, ${0.58 * swarmT})`);
      rg.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, lakeY, W, H - lakeY);
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = `rgba(255, 236, 152, ${0.42 * swarmT})`;
        ctx.beginPath();
        ctx.ellipse(W * (0.1 + (i / 17) * 0.8), lakeY + 20 + (i % 4) * 26, 22 + Math.sin(time * 2 + i) * 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // First single warm lantern
    drawPaperLantern2D(ctx, W * 0.5, lerp(H * 0.64, H * 0.24, firstRise), 0.95, smoothstep(0.0, 0.08, p), 1.0);

    // Layered lantern sea rising smoothly into starry sky
    if (swarmT > 0.02) {
      for (let i = 0; i < 24; i++) {
        const delay = (i % 6) * 0.04;
        const lt = clamp((swarmT - delay) / 0.72, 0, 1);
        const lx = W * (0.06 + ((i * 23) % 88) / 100);
        const ly = lerp(H * 0.68, H * (0.08 + (i % 5) * 0.1), lt) + Math.sin(time * 1.1 + i) * 7;
        drawPaperLantern2D(ctx, lx, ly, 0.44 + (i % 3) * 0.16, lt * 0.94, 0.85);
      }
    }

    // Wooden Rowboat with Rapunzel (eyes reflecting glowing lanterns!) & Prince
    ctx.fillStyle = '#8c5c3a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.30, H * 0.78);
    ctx.quadraticCurveTo(W * 0.50, H * 0.90, W * 0.70, H * 0.78);
    ctx.lineTo(W * 0.66, H * 0.74);
    ctx.lineTo(W * 0.34, H * 0.74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawPrince2D(ctx, paperPat, { x: W * 0.58, y: H * 0.73, scale: 1.05, facing: -1, smiling: true });
    drawRapunzel2D(ctx, paperPat, {
      x: W * 0.44,
      y: H * 0.73,
      scale: 1.15,
      facing: 1,
      hairMode: 'flower_braid',
      expression: 'moved',
      eyeLanternGlow: Math.max(swarmT * 0.7, closeupT),
      time,
    });
    ctx.restore();
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 7: STRICTLY 0–2.5s Snip braid -> 2.5–5s Braid glow fades & witch shocked -> 5–7s Rapunzel touches short hair & looks at Prince -> 7–10s Tears yet firm brave stand!
  ch7_shears_and_courage(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#1b203a', '#313254', '#464166');

    // Soft lavender-violet mist wisps along ground (kid-safe, gentle!)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(122, 104, 158, 0.28)';
      ctx.beginPath();
      ctx.ellipse(W * (0.12 + i * 0.16) + Math.sin(time + i) * 12, H * 0.86, 130, 42, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const cutDone = p >= 0.22;
    const braidGlow = 1 - smoothstep(0.25, 0.50, p); // Gold fades to dim between 2.5–5.0s!
    const witchShocked = p >= 0.38;
    const touchShortHair = smoothstep(0.50, 0.58, p) * (1 - smoothstep(0.70, 0.78, p));
    const braveStand = smoothstep(0.70, 0.84, p);

    // Witch on left holding the snipped braid whose golden light fades away!
    drawWitch2D(ctx, paperPat, {
      x: W * 0.27,
      y: H * 0.78,
      scale: 1.22,
      facing: 1,
      shocked: witchShocked,
    });

    // Cut braid held in witch's arms transitioning from bright gold -> dull muted brown-grey
    if (cutDone) {
      ctx.save();
      const bx = W * 0.33;
      const by = H * 0.66;
      if (braidGlow > 0.05) {
        const rg = ctx.createRadialGradient(bx, by, 4, bx, by, 68);
        rg.addColorStop(0, `rgba(255, 224, 110, ${0.75 * braidGlow})`);
        rg.addColorStop(1, 'rgba(255, 224, 110, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(bx, by, 68, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = braidGlow > 0.5 ? '#f5cd58' : braidGlow > 0.15 ? '#bda066' : '#8b7a6a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bx, by, 18, 46, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // Shears closing cleanly during 0–2.2s
      const snipA = lerp(0.45, 0.02, smoothstep(0.05, 0.22, p));
      ctx.save();
      ctx.translate(W * 0.44, H * 0.60);
      ctx.strokeStyle = '#d4d8e2';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(snipA) * 44, -Math.sin(snipA) * 44);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(snipA) * 44, Math.sin(snipA) * 44);
      ctx.stroke();
      ctx.restore();
    }

    // Veiled Prince resting behind on far right (who Rapunzel protects!)
    drawPrince2D(ctx, paperPat, {
      x: W * 0.78,
      y: H * 0.80,
      scale: 1.05,
      facing: -1,
      eyesClosed: true,
      smiling: false,
    });

    // Rapunzel: immediately switches to short_hair upon snip -> touches short hair -> stands firmly & bravely!
    drawRapunzel2D(ctx, paperPat, {
      x: W * 0.55,
      y: H * 0.78,
      scale: 1.28,
      facing: -1,
      hairMode: cutDone ? 'short_hair' : 'flower_braid',
      expression: !cutDone ? 'worried' : p < 0.70 ? 'surprised' : 'determined',
      tears: smoothstep(0.68, 0.84, p),
      touchHair: touchShortHair,
      time,
    });

    // Subtle warm courageous aura behind Rapunzel in final 7–10s
    if (braveStand > 0.05) {
      const rg = ctx.createRadialGradient(W * 0.55, H * 0.64, 10, W * 0.55, H * 0.64, 150);
      rg.addColorStop(0, `rgba(255, 232, 146, ${0.34 * braveStand})`);
      rg.addColorStop(1, 'rgba(255, 232, 146, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(W * 0.55, H * 0.64, 150, 0, Math.PI * 2);
      ctx.fill();
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 8: STRICTLY 0–2.5s Tears fall -> 2.5–4.5s Touch eyes soft gold -> 4.5–7s Golden petal glow clears mist -> 7–9s Prince opens clear eyes -> 9–10s Warm mutual smile & drifting petals!
  ch8_healing_tears_petals(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    const clearT = smoothstep(0.45, 0.72, p);
    drawSky(
      ctx,
      W,
      H,
      clearT > 0.5 ? '#263864' : '#1b203a',
      clearT > 0.5 ? '#48598a' : '#313254',
      clearT > 0.5 ? '#7c769a' : '#4a4368'
    );

    // Prince on right: mist_veiled until 7s, then slowly opens clear bright eyes!
    const eyesOpen = p >= 0.70;
    drawPrince2D(ctx, paperPat, {
      x: W * 0.58,
      y: H * 0.78,
      scale: 1.32,
      facing: -1,
      eyesClosed: !eyesOpen,
      smiling: eyesOpen,
    });

    // Short-haired Rapunzel tenderly leaning close beside Prince
    drawRapunzel2D(ctx, paperPat, {
      x: W * 0.40,
      y: H * 0.76,
      scale: 1.32,
      facing: 1,
      hairMode: 'short_hair',
      expression: p >= 0.72 ? 'happy' : 'worried',
      tears: 1 - smoothstep(0.45, 0.65, p),
      time,
    });

    // Remaining dark mist clearing completely during 4.5–7.0s
    const mistAlpha = 1 - clearT;
    if (mistAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = mistAlpha * 0.62;
      ctx.fillStyle = '#6c588e';
      ctx.beginPath();
      ctx.ellipse(W * 0.58, H * 0.64, 96, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Two sparkling warm tears gliding softly to the corner of Prince's eye (0–4.5s)
    const tearFall = smoothstep(0.06, 0.44, p);
    if (p < 0.48) {
      for (const off of [0, 0.08]) {
        const tf = clamp((tearFall - off) / 0.85, 0, 1);
        const tx = lerp(W * 0.44, W * 0.56, tf);
        const ty = lerp(H * 0.58, H * 0.64, tf);
        ctx.fillStyle = '#fff5c8';
        ctx.strokeStyle = '#e5b848';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 5, 8, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Identical Golden Petal Healing Glow from Ch 1 blooming & clearing mist (2.5–10s)!
    const petalBloomT = smoothstep(0.28, 0.96, p);
    drawGoldenPetalBloom(ctx, W * 0.56, H * 0.64, petalBloomT, {
      count: 16,
      maxRadius: Math.min(W, H) * 0.42,
      alpha: 0.96,
    });
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 9: Morning sunlight in Royal Hall -> King & Queen recognize her eyes -> tight family hug -> Prince smiles warmly
  ch9_royal_reunion(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#f9e6ba', '#fdf3da', '#f5e1ba');
    drawWarmSunbeams(ctx, W, H, 0.72);

    // Grand Royal Hall sun tapestry behind them
    ctx.fillStyle = '#7d4d7e';
    ctx.strokeStyle = '#f4ce6a';
    ctx.lineWidth = 5;
    ctx.fillRect(W * 0.36, H * 0.12, W * 0.28, H * 0.48);
    ctx.strokeRect(W * 0.36, H * 0.12, W * 0.28, H * 0.48);
    drawGoldenSunEmblem2D(ctx, W * 0.5, H * 0.32, 42, 0.95);

    // Hug convergence during 3.5–7.5s
    const hugT = easeInOutCubic(smoothstep(0.32, 0.68, p));
    drawRoyalParent2D(ctx, paperPat, {
      x: lerp(W * 0.32, W * 0.42, hugT),
      y: H * 0.78,
      scale: 1.24,
      role: 'king',
      hugLean: hugT * 0.1,
    });
    drawRoyalParent2D(ctx, paperPat, {
      x: lerp(W * 0.68, W * 0.58, hugT),
      y: H * 0.78,
      scale: 1.24,
      role: 'queen',
      hugLean: -hugT * 0.1,
    });

    drawRapunzel2D(ctx, paperPat, {
      x: W * 0.5,
      y: H * 0.79,
      scale: 1.24,
      hairMode: 'short_hair',
      expression: 'happy',
      tears: hugT * 0.45,
      time,
    });

    // Prince smiling warmly & applauding gently from left side (7.5–10s)
    drawPrince2D(ctx, paperPat, {
      x: W * 0.18,
      y: H * 0.80,
      scale: 1.08,
      facing: 1,
      smiling: true,
    });

    // Warm celebration golden light & falling petals around their embrace
    if (hugT > 0.1) {
      drawGoldenPetalBloom(ctx, W * 0.5, H * 0.64, hugT * 0.75, { count: 12, maxRadius: 210, alpha: 0.75 });
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },

  // Ch 10: Bedtime Lullaby — Warm lantern passes crescent paper moon -> soft melody notes -> woodland songbird closes eyes -> sweet dream bubble!
  ch10_lantern_lullaby(ctx, W, H, progress, time) {
    const paperPat = makePattern(ctx);
    const p = clamp(progress, 0, 1);

    drawSky(ctx, W, H, '#111a38', '#1e2c54', '#2c3d6a');

    // Soft twinkling bedtime stars
    for (let i = 0; i < 22; i++) {
      const sx = W * (0.05 + ((i * 29) % 90) / 100);
      const sy = H * (0.06 + ((i * 17) % 44) / 100);
      ctx.fillStyle = `rgba(255, 246, 206, ${0.48 + Math.sin(time * 0.9 + i) * 0.25})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent paper moon & slow warm paper lantern drifting gently past it (0–3s+)
    drawPaperMoon(ctx, W * 0.26, H * 0.24, 44, 0.96);
    const driftT = smoothstep(0.0, 0.85, p);
    drawPaperLantern2D(ctx, lerp(W * 0.18, W * 0.44, driftT), lerp(H * 0.38, H * 0.18, driftT), 0.95, 0.94, 0.9);
    drawPaperLantern2D(ctx, W * 0.74, H * 0.26 - driftT * 28, 0.62, 0.8, 0.7);

    // Calm night lake at bottom
    ctx.fillStyle = '#1b2b52';
    ctx.fillRect(0, H * 0.76, W, H * 0.24);
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = 'rgba(255, 236, 174, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(W * (0.14 + i * 0.13), H * (0.82 + (i % 2) * 0.05));
      ctx.lineTo(W * (0.22 + i * 0.13), H * (0.82 + (i % 2) * 0.05));
      ctx.stroke();
    }

    // Cozy flowering tree branch on right where woodland songbird falls gently asleep!
    ctx.strokeStyle = '#6c4d38';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W, H * 0.64);
    ctx.quadraticCurveTo(W * 0.76, H * 0.60, W * 0.56, H * 0.66);
    ctx.stroke();

    // Soft golden melody notes drifting slowly toward the songbird (3–6s)
    const noteAlpha = smoothstep(0.24, 0.36, p) * (1 - smoothstep(0.64, 0.78, p));
    if (noteAlpha > 0.04) {
      for (let i = 0; i < 3; i++) {
        drawNote2D(ctx, lerp(W * 0.32, W * 0.58, smoothstep(0.26, 0.66, p)) + i * 26, H * 0.52 - i * 14 + Math.sin(time * 1.4 + i) * 5, 12, noteAlpha, '#ffe896');
      }
    }

    // Songbird closes eyes peacefully from 6.0s onward (p >= 0.60)
    const birdAsleep = p >= 0.60;
    drawSongbird2D(ctx, paperPat, {
      x: W * 0.68,
      y: H * 0.58,
      scale: 1.38,
      facing: -1,
      asleep: birdAsleep,
      bob: Math.sin(time * 1.1) * 2.2,
    });

    // Tiny sweet dream bubble rising softly in final 8.5–10s!
    const dreamT = smoothstep(0.76, 0.96, p);
    if (dreamT > 0.04) {
      ctx.save();
      ctx.globalAlpha = dreamT * 0.9;
      ctx.fillStyle = 'rgba(255, 248, 224, 0.88)';
      ctx.strokeStyle = '#d4b468';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(W * 0.60, H * 0.49, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(W * 0.53, H * 0.38, 42, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawPaperLantern2D(ctx, W * 0.53, H * 0.38, 0.45, dreamT, 0.6);
      ctx.restore();
    }
    applyFullPaperPass(ctx, W, H, paperPat);
  },
};
