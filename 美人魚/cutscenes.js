// 《美人魚》經典溫馨圓滿版 — 全 10 章專屬約 10 秒 60fps 手繪水彩紙雕單幕動畫集
// 沿用共用 puppetKit.js 奶油裁切白邊、暖棕手繪墨線、冷壓水彩棉紙肌理，畫風與 3D 紙雕舞台高度一致
import {
  INK,
  PAPER_EDGE,
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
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

function drawLayeredWaves(ctx, W, H, yBase, colors, time, amp = 14) {
  colors.forEach((col, i) => {
    const y0 = yBase + i * 32;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-20, H + 20);
    for (let x = -20; x <= W + 40; x += 36) {
      const y = y0 + Math.sin(x * 0.014 + time * (1.2 + i * 0.25) + i * 1.4) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 40, H + 20);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 249, 232, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  });
}

function drawNote(ctx, x, y, s, alpha = 0.9, col = '#ffe27a') {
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

function drawStarSparkle(ctx, x, y, r, alpha = 0.95, color = '#fff2b0') {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.34;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGoldenShell(ctx, paperPat, x, y, scale = 1, glow = 0.7) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (glow > 0.05) {
    const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
    rg.addColorStop(0, `rgba(255, 232, 132, ${0.75 * glow})`);
    rg.addColorStop(1, 'rgba(255, 232, 132, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(0, -28);
      c.bezierCurveTo(32, -18, 34, 20, 0, 32);
      c.bezierCurveTo(-34, 20, -32, -18, 0, -28);
      c.closePath();
    },
    { fill: '#f8d262', lineWidth: 3.2, edgeWidth: 8 }
  );
  ctx.strokeStyle = '#c48326';
  ctx.lineWidth = 2.4;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(dx, -20);
    ctx.stroke();
  }
  ctx.restore();
}

// Reusable adorable watercolor paper-cut Little Mermaid puppet
function drawMermaidPuppet(ctx, paperPat, {
  x,
  y,
  scale = 1,
  form = 'tail', // 'tail' | 'legs'
  facing = 1,
  singing = false,
  eyesClosed = false,
  cupCheeks = false,
  touchThroat = false,
  pointArm = 0, // 0..1
  mimeLift = 0, // 0..1
  eyeReflection = 0,
  tailFade = 0,
  time = 0,
}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // Flowing coral-red hair back
  const hairWave = Math.sin(time * 2.4) * 6;
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(0, -108);
      c.bezierCurveTo(64, -104, 78 + hairWave, -22, 42 + hairWave, 18);
      c.quadraticCurveTo(0, 34, -46 + hairWave * 0.5, 16);
      c.bezierCurveTo(-76, -24, -64, -104, 0, -108);
      c.closePath();
    },
    { fill: '#e06756', lineWidth: 3.4, edgeWidth: 9 }
  );

  // Lower body: tail or pastel seafoam-pink dress + legs
  if (form === 'tail' && tailFade < 0.98) {
    ctx.save();
    ctx.globalAlpha = 1 - tailFade;
    const flick = Math.sin(time * 3.4) * 10;
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(-22, 20);
        c.quadraticCurveTo(-28, 78, 12 + flick * 0.4, 108);
        c.quadraticCurveTo(54, 96 + flick, 68, 120 + flick);
        c.quadraticCurveTo(32, 134 + flick, 10, 114);
        c.quadraticCurveTo(-12, 136 + flick, -28, 118 + flick);
        c.quadraticCurveTo(-2, 92, 22, 20);
        c.closePath();
      },
      { fill: '#47b7b4', lineWidth: 3.4, edgeWidth: 9 }
    );
    ctx.restore();
  }

  if (form === 'legs' || tailFade > 0.08) {
    ctx.save();
    ctx.globalAlpha = form === 'legs' ? 1 : tailFade;
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-20, 74, 14, 52, 7);
        c.roundRect(6, 74, 14, 52, 7);
      },
      { fill: '#fde0c8', lineWidth: 3, edgeWidth: 7 }
    );
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(-22, 16);
        c.lineTo(22, 16);
        c.quadraticCurveTo(52, 62, 46, 92);
        c.quadraticCurveTo(0, 102, -46, 92);
        c.quadraticCurveTo(-52, 62, -22, 16);
        c.closePath();
      },
      { fill: '#f3b7c2', lineWidth: 3.4, edgeWidth: 9 }
    );
    ctx.fillStyle = '#73c7c2';
    ctx.fillRect(-23, 15, 46, 10);
    ctx.restore();
  }

  // Torso & seashell top
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(-22, -24, 44, 46, 16);
    },
    { fill: '#fde0c8', lineWidth: 3.2, edgeWidth: 8 }
  );
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(-11, -3, 12, 9, -0.2, 0, Math.PI * 2);
      c.ellipse(11, -3, 12, 9, 0.2, 0, Math.PI * 2);
    },
    { fill: '#9f87d4', lineWidth: 2.5, edgeWidth: 5 }
  );

  // Expressive arms
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  if (cupCheeks) {
    ctx.strokeStyle = '#fde0c8';
    ctx.beginPath();
    ctx.moveTo(-20, -14);
    ctx.quadraticCurveTo(-34, -36, -24, -46);
    ctx.moveTo(20, -14);
    ctx.quadraticCurveTo(34, -36, 24, -46);
    ctx.stroke();
  } else if (touchThroat) {
    ctx.strokeStyle = '#fde0c8';
    ctx.beginPath();
    ctx.moveTo(20, -12);
    ctx.quadraticCurveTo(22, -28, 4, -30);
    ctx.stroke();
  } else if (mimeLift > 0.05) {
    const liftY = -20 - Math.sin(time * 4.0) * 14 * mimeLift;
    ctx.strokeStyle = '#fde0c8';
    ctx.beginPath();
    ctx.moveTo(-18, -12);
    ctx.quadraticCurveTo(-8, liftY - 12, 26, liftY);
    ctx.moveTo(18, -12);
    ctx.quadraticCurveTo(34, liftY - 10, 48, liftY - 4);
    ctx.stroke();
  } else if (pointArm > 0.05) {
    ctx.strokeStyle = '#fde0c8';
    ctx.beginPath();
    ctx.moveTo(20, -12);
    ctx.lineTo(20 + 44 * pointArm, -26 - 14 * pointArm);
    ctx.stroke();
  }
  ctx.restore();

  // Sweet head
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -64, 38, 0, Math.PI * 2);
    },
    { fill: '#fde2cb', lineWidth: 3.4, edgeWidth: 9 }
  );

  // Bangs & pearl clip
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -72, 39, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(6, -74, -36, -68);
  ctx.fillStyle = '#e46f5c';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(24, -84, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = '#fff9e6';
  ctx.fill();
  ctx.strokeStyle = '#d4a84e';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(242, 134, 134, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-20, -54, 8, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(20, -54, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  if (eyesClosed) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-13, -64, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -64, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-13, -64, 6.2, 0, Math.PI * 2);
    ctx.arc(13, -64, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-11, -66, 2.4, 0, Math.PI * 2);
    ctx.arc(15, -66, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Ch 2 firework reflection sparkling inside her eyes!
    if (eyeReflection > 0.05) {
      drawStarSparkle(ctx, -13, -64, 5.5 * eyeReflection, eyeReflection, '#ffe47c');
      drawStarSparkle(ctx, 13, -64, 5.5 * eyeReflection, eyeReflection, '#ff9aa8');
    }
  }

  // Mouth (singing vs smiling)
  ctx.strokeStyle = '#9c4e46';
  ctx.lineWidth = 3;
  if (singing) {
    ctx.fillStyle = '#d87a7a';
    ctx.beginPath();
    ctx.ellipse(0, -50, 6.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -55, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawTurtlePuppet(ctx, paperPat, { x, y, scale = 1, facing = 1, sleeping = false, clap = 0, time = 0 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  const bob = sleeping ? Math.sin(time * 1.1) * 1.8 : Math.sin(time * 3.0) * 5;
  ctx.translate(0, bob);

  // Flippers
  const flap = Math.sin(time * 7.5) * 0.35 * clap;
  ctx.save();
  ctx.rotate(flap);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(-26, 22, 22, 11, -0.25, 0, Math.PI * 2);
      c.ellipse(22, 22, 22, 11, 0.25, 0, Math.PI * 2);
    },
    { fill: '#7cc997', lineWidth: 3, edgeWidth: 7 }
  );
  ctx.restore();

  // Shell
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(-4, 8, 42, 32, 0, Math.PI, Math.PI * 2);
      c.quadraticCurveTo(-4, 24, -46, 8);
      c.closePath();
    },
    { fill: '#57a882', lineWidth: 3.4, edgeWidth: 9 }
  );
  ctx.strokeStyle = '#d8f2d8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-4, -2, 22, 13, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Cute head
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(42, 2, 20, 0, Math.PI * 2);
    },
    { fill: '#8ad4a4', lineWidth: 3.2, edgeWidth: 8 }
  );
  ctx.fillStyle = 'rgba(244, 148, 148, 0.45)';
  ctx.beginPath();
  ctx.ellipse(45, 9, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (sleeping) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(46, -1, 6.5, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(44, 6, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(46, -2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(48, -4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(44, 6, 7, 0.15 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPrincePuppet(ctx, paperPat, { x, y, scale = 1, facing = 1, eyesClosed = false, dazed = 0, puzzled = false }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // Tunic
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(-28, -24, 56, 68, 14);
    },
    { fill: '#f7f1e0', lineWidth: 3.2, edgeWidth: 8 }
  );
  ctx.fillStyle = '#c95348';
  ctx.fillRect(-26, 20, 52, 12);
  ctx.fillStyle = '#e8c064';
  ctx.fillRect(-30, -22, 16, 10);
  ctx.fillRect(14, -22, 16, 10);

  // Head
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -60, 35, 0, Math.PI * 2);
    },
    { fill: '#fbe0c7', lineWidth: 3.4, edgeWidth: 9 }
  );
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -68, 37, Math.PI * 0.98, Math.PI * 2.02);
      c.quadraticCurveTo(0, -72, -36, -64);
      c.closePath();
    },
    { fill: '#4c382c', lineWidth: 3, edgeWidth: 6 }
  );

  // Eyes
  if (eyesClosed) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-12, -59, 6.5, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -59, 6.5, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = dazed > 0.4 ? '#795ca8' : INK;
    ctx.beginPath();
    ctx.arc(-12, -59, 5.4, 0, Math.PI * 2);
    ctx.arc(12, -59, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-10, -61, 2, 0, Math.PI * 2);
    ctx.arc(14, -61, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smile or gentle puzzled expression
  ctx.strokeStyle = '#8b4e42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (puzzled) {
    ctx.moveTo(-8, -46);
    ctx.quadraticCurveTo(0, -43, 9, -48);
  } else {
    ctx.arc(0, -51, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();
  ctx.restore();
}

function drawSeaKingPuppet(ctx, paperPat, { x, y, scale = 1, tridentRaise = 0, glow = 0, gentleEyes = false }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Royal cape & warm torso with golden collar
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-50, -26);
      c.lineTo(50, -26);
      c.lineTo(68, 98);
      c.lineTo(-68, 98);
      c.closePath();
    },
    { fill: '#336c9c', lineWidth: 3.4, edgeWidth: 9 }
  );
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(-36, -26, 72, 62, 16);
    },
    { fill: '#f4d6bc', lineWidth: 3.2, edgeWidth: 8 }
  );
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -24, 30, 0.12 * Math.PI, 0.88 * Math.PI);
      c.lineTo(-27, -24);
      c.closePath();
    },
    { fill: '#f5cf70', lineWidth: 2.6, edgeWidth: 5 }
  );

  // Fluffy wavy silver-white side hair framing his face
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(-34, -58, 18, 0, Math.PI * 2);
      c.arc(34, -58, 18, 0, Math.PI * 2);
      c.arc(-32, -38, 16, 0, Math.PI * 2);
      c.arc(32, -38, 16, 0, Math.PI * 2);
    },
    { fill: '#f5f2ea', lineWidth: 3, edgeWidth: 7 }
  );

  // Full cloud-like rounded white beard hanging warmly over chest
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-34, -52);
      c.quadraticCurveTo(-42, -16, -22, -4);
      c.quadraticCurveTo(-8, 10, 0, 8);
      c.quadraticCurveTo(8, 10, 22, -4);
      c.quadraticCurveTo(42, -16, 34, -52);
      c.closePath();
    },
    { fill: '#f9f6ef', lineWidth: 3.2, edgeWidth: 8 }
  );

  // Warm round face
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -64, 35, 0, Math.PI * 2);
    },
    { fill: '#f9dec6', lineWidth: 3.2, edgeWidth: 7 }
  );

  // Soft scalloped lower-cheek beard puffs
  ctx.save();
  ctx.fillStyle = '#f9f6ef';
  ctx.beginPath();
  ctx.arc(-22, -42, 14, 0, Math.PI * 2);
  ctx.arc(0, -34, 18, 0, Math.PI * 2);
  ctx.arc(22, -42, 14, 0, Math.PI * 2);
  ctx.fill();

  // Warm rosy cheeks
  ctx.fillStyle = 'rgba(242, 138, 134, 0.40)';
  ctx.beginPath();
  ctx.ellipse(-20, -56, 8.5, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(20, -56, 8.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute gentle round nose
  ctx.fillStyle = '#efb898';
  ctx.beginPath();
  ctx.ellipse(0, -58, 5.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft fluffy twin mustache curls
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#9b8d7e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(-11, -50, 13, 6.8, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(11, -50, 13, 6.8, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Small, warm, kindly smile peeking beneath mustache
  ctx.strokeStyle = '#9a5448';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -47, 7.5, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();

  // Soft arched silver-white fatherly eyebrows
  ctx.strokeStyle = '#f2ece0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-13, -70, 9, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(13, -70, 9, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.strokeStyle = '#8b7b6c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-13, -70, 9, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(13, -70, 9, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();

  // Kindly eyes (warm smiling crescent arcs when gentleEyes=true, or bright sparkling eyes)
  if (gentleEyes) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-12, -64, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -64, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-12, -65, 4.8, 0, Math.PI * 2);
    ctx.arc(12, -65, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-10.5, -66.8, 1.9, 0, Math.PI * 2);
    ctx.arc(13.5, -66.8, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Warm Golden Crown with pearl gem
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-26, -88);
      c.lineTo(-19, -110);
      c.quadraticCurveTo(-8, -98, 0, -114);
      c.quadraticCurveTo(8, -98, 19, -110);
      c.lineTo(26, -88);
      c.closePath();
    },
    { fill: '#f7d26c', lineWidth: 3, edgeWidth: 7 }
  );
  ctx.fillStyle = '#fff9e6';
  ctx.beginPath();
  ctx.arc(0, -96, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Golden Trident
  ctx.save();
  ctx.translate(64, -18 - tridentRaise * 38);
  if (glow > 0.05) {
    const rg = ctx.createRadialGradient(0, -96, 8, 0, -96, 220 * glow);
    rg.addColorStop(0, `rgba(255, 246, 180, ${0.88 * glow})`);
    rg.addColorStop(0.5, `rgba(255, 212, 108, ${0.42 * glow})`);
    rg.addColorStop(1, 'rgba(255, 212, 108, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, -96, 220 * glow, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.roundRect(-5, -80, 10, 180, 4);
      c.moveTo(-26, -74);
      c.lineTo(-26, -114);
      c.lineTo(-14, -84);
      c.lineTo(0, -126);
      c.lineTo(14, -84);
      c.lineTo(26, -114);
      c.lineTo(26, -74);
      c.closePath();
    },
    { fill: '#f8d464', lineWidth: 3.2, edgeWidth: 8 }
  );
  ctx.restore();
  ctx.restore();
}

function drawFishMini(ctx, paperPat, x, y, sc, col, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * sc, sc);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
      c.moveTo(-22, 0);
      c.lineTo(-40, -13);
      c.lineTo(-40, 13);
      c.closePath();
    },
    { fill: col, lineWidth: 2.6, edgeWidth: 6 }
  );
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(11, -3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarfishMini(ctx, paperPat, x, y, r, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.45;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
    },
    { fill: '#f27d66', lineWidth: 2.6, edgeWidth: 6 }
  );
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-r * 0.16, -r * 0.05, 2.8, 0, Math.PI * 2);
  ctx.arc(r * 0.16, -r * 0.05, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeagullPuppet(ctx, paperPat, x, y, scale, rot, flapPhase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  const wingLift = Math.sin(flapPhase) * 20;
  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-66, -12 + wingLift);
      c.quadraticCurveTo(-30, -48 - wingLift * 0.5, 0, -4);
      c.quadraticCurveTo(30, -48 - wingLift * 0.5, 66, -12 + wingLift);
      c.quadraticCurveTo(34, 14, 4, 24);
      c.quadraticCurveTo(-28, 14, -66, -12 + wingLift);
      c.closePath();
    },
    { fill: '#fdfaf0', lineWidth: 3.2, edgeWidth: 8 }
  );
  ctx.fillStyle = '#f2a444';
  ctx.beginPath();
  ctx.moveTo(6, 20);
  ctx.lineTo(24, 30);
  ctx.lineTo(2, 32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

// ==================== 10 Storyboard-Locked 10-Second 2D Puppet Scenes ====================

function createCh1CoralSong() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      drawSky(ctx, W, H, '#4e9cb6', '#7ac4d4', '#b4e3e6');
      drawWarmSunbeams(ctx, time, { count: 4, color: [235, 252, 255], strength: 0.22 });

      // Coral arch silhouette background
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.moveTo(W * 0.14, H);
          c.quadraticCurveTo(W * 0.18, H * 0.24, W * 0.50, H * 0.18);
          c.quadraticCurveTo(W * 0.82, H * 0.24, W * 0.86, H);
          c.lineTo(W * 0.72, H);
          c.quadraticCurveTo(W * 0.68, H * 0.36, W * 0.50, H * 0.32);
          c.quadraticCurveTo(W * 0.32, H * 0.36, W * 0.28, H);
          c.closePath();
        },
        { fill: '#f3b7a6', lineWidth: 3.5, edgeWidth: 10 }
      );

      // Father Sea King smiling warmly behind the right arch in beat 3
      const dadAlpha = smoothstep(0.62, 0.86, p);
      if (dadAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = dadAlpha * 0.92;
        drawSeaKingPuppet(ctx, paperPat, { x: W * 0.78, y: H * 0.54, scale: 0.85, tridentRaise: 0.1, glow: 0.2, gentleEyes: true });
        ctx.restore();
      }

      // Little Mermaid singing gently in center
      drawMermaidPuppet(ctx, paperPat, {
        x: W * 0.48,
        y: H * 0.58 + Math.sin(time * 2.1) * 8,
        scale: 1.15,
        form: 'tail',
        singing: true,
        eyesClosed: p < 0.45,
        time,
      });

      // Little Turtle happily clapping flippers on left
      drawTurtlePuppet(ctx, paperPat, {
        x: W * 0.24,
        y: H * 0.70,
        scale: 1.0,
        clap: smoothstep(0.25, 0.5, p),
        time,
      });

      // Rising golden musical bubbles
      for (let i = 0; i < 8; i++) {
        const bp = (p * 1.8 + i * 0.14) % 1;
        const bx = W * 0.50 + Math.sin(bp * 6 + i) * 140;
        const by = lerp(H * 0.50, H * 0.12, bp);
        drawNote(ctx, bx, by, 14 + (i % 3) * 3, Math.sin(bp * Math.PI) * 0.95);
      }

      // Dancing watercolor fish & bouncing starfish
      const dance = smoothstep(0.22, 0.42, p);
      const fishCols = ['#f59c62', '#f8d264', '#7ad1d9', '#f28da8'];
      for (let i = 0; i < 4; i++) {
        const ang = time * 1.6 + i * (Math.PI / 2);
        const fx = W * 0.48 + Math.cos(ang) * (150 + dance * 75);
        const fy = H * 0.48 + Math.sin(ang) * (72 + dance * 24);
        drawFishMini(ctx, paperPat, fx, fy, 0.92, fishCols[i], Math.sin(ang) >= 0 ? -1 : 1);
      }
      drawStarfishMini(ctx, paperPat, W * 0.34, H * 0.80 - Math.abs(Math.sin(time * 4.5)) * 22 * dance, 28, Math.sin(time * 3) * 0.3);
      drawStarfishMini(ctx, paperPat, W * 0.64, H * 0.81 - Math.abs(Math.cos(time * 4.5)) * 22 * dance, 24, -Math.sin(time * 3) * 0.3);

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh2FireworkNight() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      drawSky(ctx, W, H, '#142244', '#263f6e', '#3c5d8c');
      drawPaperMoon(ctx, W * 0.16, H * 0.18, 44, time);

      // Blooming watercolor fireworks across night sky
      const fwSpecs = [
        [0.32, 0.22, '#ffe17a', 0.0],
        [0.58, 0.18, '#ff9aa8', 0.18],
        [0.78, 0.25, '#8ee6ea', 0.36],
        [0.45, 0.30, '#ffd080', 0.55],
      ];
      for (const [fx, fy, col, off] of fwSpecs) {
        const fp = ((p * 1.5 - off) % 1 + 1) % 1;
        const rad = easeOutCubic(fp) * 90;
        const a = Math.sin(fp * Math.PI);
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          drawStarSparkle(ctx, W * fx + Math.cos(ang) * rad, H * fy + Math.sin(ang) * rad, 8, a, col);
        }
      }

      // Festive ship railing & warm glowing smiling Prince (beat 2)
      const shipShow = smoothstep(0.24, 0.50, p);
      ctx.save();
      ctx.globalAlpha = 0.45 + 0.55 * shipShow;
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.roundRect(W * 0.50, H * 0.52, W * 0.40, H * 0.24, 14);
        },
        { fill: '#8e573a', lineWidth: 3.4, edgeWidth: 9 }
      );
      drawPrincePuppet(ctx, paperPat, {
        x: W * 0.69,
        y: H * 0.50,
        scale: lerp(0.95, 1.18, smoothstep(0.32, 0.68, p)),
        facing: -1,
      });
      ctx.restore();

      drawLayeredWaves(ctx, W, H, H * 0.72, ['#26557a', '#1e4666'], time, 12);

      // Foreground Little Mermaid with fireworks reflected in her sparkling eyes & cupping cheeks!
      drawMermaidPuppet(ctx, paperPat, {
        x: W * 0.29,
        y: H * 0.72,
        scale: 1.32,
        form: 'tail',
        cupCheeks: p > 0.60,
        eyeReflection: 0.95,
        time,
      });
      drawTurtlePuppet(ctx, paperPat, { x: W * 0.13, y: H * 0.78, scale: 0.85, time });

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh3BeachLullaby() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      drawSky(ctx, W, H, '#9fd6eb', '#fce3c2', '#fff4d8');
      drawWarmSunbeams(ctx, time, { count: 4, color: [255, 244, 202], strength: 0.28 });

      // Gentle morning waves & golden curved beach
      drawLayeredWaves(ctx, W, H, H * 0.50, ['#7cc3d4', '#98d6e0'], time, 8);
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.moveTo(-20, H * 0.62);
          c.quadraticCurveTo(W * 0.48, H * 0.54, W + 20, H * 0.64);
          c.lineTo(W + 20, H + 20);
          c.lineTo(-20, H + 20);
          c.closePath();
        },
        { fill: '#f3d89c', lineWidth: 3.5, edgeWidth: 9 }
      );

      // Prince resting peacefully on sand — eyes flutter gently with comforting smile in beat 3
      ctx.save();
      ctx.translate(W * 0.62, H * 0.68);
      ctx.rotate(-0.22);
      drawPrincePuppet(ctx, paperPat, {
        x: 0,
        y: 0,
        scale: 1.15,
        facing: -1,
        eyesClosed: p < 0.78,
      });
      ctx.restore();

      // Little Mermaid tenderly singing beside him (stays right here — never leaves in 2D!)
      drawMermaidPuppet(ctx, paperPat, {
        x: W * 0.36,
        y: H * 0.64,
        scale: 1.22,
        form: 'tail',
        singing: true,
        eyesClosed: p > 0.25 && p < 0.68,
        time,
      });

      // Soft golden lullaby notes drifting gently from her to him
      for (let i = 0; i < 6; i++) {
        const np = (p * 1.6 + i * 0.17) % 1;
        const nx = lerp(W * 0.40, W * 0.62, np);
        const ny = H * 0.50 - Math.sin(np * Math.PI) * 58 + Math.sin(time * 2 + i) * 8;
        drawNote(ctx, nx, ny, 14, Math.sin(np * Math.PI) * 0.92);
      }

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh4ShellBargain() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      drawSky(ctx, W, H, '#25294c', '#3c3666', '#4d4678');

      // Memory bubble of Ch 1 dancing fish & starfish (beat 1)
      const memAlpha = smoothstep(0.04, 0.22, p) * (1 - smoothstep(0.60, 0.76, p));
      if (memAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = memAlpha;
        ctx.fillStyle = 'rgba(170, 232, 242, 0.24)';
        ctx.strokeStyle = 'rgba(255, 248, 224, 0.72)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(W * 0.26, H * 0.28, 96, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawFishMini(ctx, paperPat, W * 0.22, H * 0.25 + Math.sin(time * 3) * 8, 0.72, '#f59c62', 1);
        drawStarfishMini(ctx, paperPat, W * 0.30, H * 0.31 - Math.sin(time * 3) * 6, 20, time * 0.5);
        drawNote(ctx, W * 0.26, H * 0.20, 12, 0.9);
        ctx.restore();
      }

      // Little Mermaid gently touching throat, hesitating, then nodding softly
      const nodOffset = p > 0.48 && p < 0.68 ? Math.sin((p - 0.48) * Math.PI * 5) * 6 : 0;
      drawMermaidPuppet(ctx, paperPat, {
        x: W * 0.34,
        y: H * 0.64 + nodOffset,
        scale: 1.24,
        form: 'tail',
        touchThroat: p < 0.68,
        singing: p >= 0.66,
        eyesClosed: p > 0.46 && p < 0.66,
        time,
      });

      // Glowing golden shell receiving the ribbon of voice (beat 3)
      const shellX = W * 0.72;
      const shellY = H * 0.52;
      const voiceFlow = smoothstep(0.64, 0.96, p);
      drawGoldenShell(ctx, paperPat, shellX, shellY, 1.55, 0.35 + voiceFlow * 0.65);

      if (voiceFlow > 0.02) {
        ctx.save();
        ctx.strokeStyle = '#ffe585';
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(W * 0.37, H * 0.56);
        const tx = lerp(W * 0.37, shellX, voiceFlow);
        const ty = lerp(H * 0.56, shellY, voiceFlow);
        ctx.quadraticCurveTo(W * 0.55, H * 0.36, tx, ty);
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const sp = clamp(voiceFlow - i * 0.08, 0, 1);
          const sx = lerp(W * 0.37, shellX, sp);
          const sy = lerp(H * 0.56, shellY, sp) - Math.sin(sp * Math.PI) * 58;
          drawNote(ctx, sx, sy, 13, Math.sin(sp * Math.PI));
        }
        ctx.restore();
      }

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh5StarlightLegs() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      drawSky(ctx, W, H, '#9bd6ec', '#e5f4f5', '#fff4d8');
      drawWarmSunbeams(ctx, time, { count: 4, color: [255, 248, 212], strength: 0.28 });

      // Golden warm beach rises into frame as she steps ashore!
      const beachLift = smoothstep(0.35, 0.72, p);
      drawLayeredWaves(ctx, W, H, lerp(H * 0.44, H * 0.62, beachLift), ['#72bfd2', '#95d6e2'], time, 9);
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          const by = lerp(H * 0.96, H * 0.68, beachLift);
          c.beginPath();
          c.moveTo(-20, by);
          c.quadraticCurveTo(W * 0.50, by - 24, W + 20, by + 6);
          c.lineTo(W + 20, H + 20);
          c.lineTo(-20, H + 20);
          c.closePath();
        },
        { fill: '#f3d89c', lineWidth: 3.5, edgeWidth: 9 }
      );

      // Tail -> Stardust -> Legs transformation (only happens once here!)
      const morph = smoothstep(0.08, 0.52, p);
      drawMermaidPuppet(ctx, paperPat, {
        x: W * 0.50,
        y: lerp(H * 0.56, H * 0.58, beachLift),
        scale: 1.24,
        form: morph > 0.5 ? 'legs' : 'tail',
        tailFade: morph,
        time,
      });

      // Swirling golden starlight ribbon & stardust around her legs
      const swirlAlpha = Math.sin(clamp(p / 0.78, 0, 1) * Math.PI);
      if (swirlAlpha > 0.02) {
        for (let i = 0; i < 16; i++) {
          const a = time * 3.2 + (i / 16) * Math.PI * 2;
          const sx = W * 0.50 + Math.cos(a) * (76 + Math.sin(i) * 28);
          const sy = H * 0.64 + Math.sin(a * 1.4) * 58;
          drawStarSparkle(ctx, sx, sy, 10 + (i % 3) * 4, swirlAlpha, i % 2 === 0 ? '#ffe682' : '#fff7d6');
        }
      }

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh6SilentGesture() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      // Unified Day 2 gentle morning sunlight
      drawSky(ctx, W, H, '#bae0f5', '#e9f6f8', '#fff4d8');
      drawPaperCloud(ctx, paperPat, W * 0.22 + p * 28, H * 0.16, 0.85, 'day');
      drawPaperCloud(ctx, paperPat, W * 0.76 - p * 22, H * 0.14, 0.9, 'day');

      // Sparkling lake & floral shore
      drawLayeredWaves(ctx, W, H, H * 0.58, ['#79c6d8', '#99dae6'], time, 6);
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.moveTo(-20, H * 0.68);
          c.quadraticCurveTo(W * 0.52, H * 0.60, W + 20, H * 0.70);
          c.lineTo(W + 20, H + 20);
          c.lineTo(-20, H + 20);
          c.closePath();
        },
        { fill: '#b3c978', lineWidth: 3.5, edgeWidth: 9 }
      );

      // Memory bubble of storm rescue floating above as she mimes lifting him!
      const memA = smoothstep(0.26, 0.48, p);
      if (memA > 0.02) {
        ctx.save();
        ctx.globalAlpha = memA * 0.92;
        ctx.fillStyle = 'rgba(220, 244, 252, 0.52)';
        ctx.strokeStyle = PAPER_EDGE;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(W * 0.44, H * 0.26, 78, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny wave & heart icon inside memory bubble
        ctx.strokeStyle = '#4c8fb0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W * 0.39, H * 0.29);
        ctx.quadraticCurveTo(W * 0.44, H * 0.22, W * 0.49, H * 0.29);
        ctx.stroke();
        drawStarSparkle(ctx, W * 0.44, H * 0.22, 12, 0.9, '#ffd66b');
        ctx.restore();
      }

      // Little Mermaid pointing toward sea (beat 1) then miming lifting rescue (beat 2)
      drawMermaidPuppet(ctx, paperPat, {
        x: W * 0.38,
        y: H * 0.64,
        scale: 1.18,
        form: 'legs',
        pointArm: p < 0.36 ? 1 : 0,
        mimeLift: smoothstep(0.32, 0.52, p),
        time,
      });

      // Little Turtle nodding and miming along at the water's edge!
      drawTurtlePuppet(ctx, paperPat, {
        x: W * 0.18,
        y: H * 0.74,
        scale: 0.92,
        clap: smoothstep(0.30, 0.55, p),
        time,
      });

      // Prince looking touched, familiar, yet gently puzzled
      drawPrincePuppet(ctx, paperPat, {
        x: W * 0.64,
        y: H * 0.63,
        scale: 1.18,
        facing: -1,
        puzzled: p > 0.58,
      });

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh7MistTrick() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      drawSky(ctx, W, H, '#c79784', '#edd0ab', '#fce7c4');

      // Balcony railing & glowing golden shell releasing familiar golden notes
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.roundRect(W * 0.14, H * 0.46, W * 0.34, H * 0.16, 10);
        },
        { fill: '#f3e3c2', lineWidth: 3.4, edgeWidth: 8 }
      );
      drawGoldenShell(ctx, paperPat, W * 0.31, H * 0.36, 1.38, 0.85);

      // Golden notes drifting across toward Prince, gradually blended with violet mist!
      const mistMix = smoothstep(0.28, 0.72, p);
      for (let i = 0; i < 8; i++) {
        const np = (p * 1.5 + i * 0.13) % 1;
        const nx = lerp(W * 0.34, W * 0.68, np);
        const ny = lerp(H * 0.36, H * 0.56, np) + Math.sin(np * 7 + i) * 26;
        drawNote(ctx, nx, ny, 14, Math.sin(np * Math.PI), i % 2 === 0 ? '#ffe27a' : '#c69df4');
      }

      // Dreamy watercolor violet mist swirls wrapping around Prince
      if (mistMix > 0.02) {
        ctx.save();
        for (let k = 0; k < 7; k++) {
          const mx = lerp(W * 0.38, W * 0.70, mistMix) + Math.cos(time * 1.8 + k) * 44;
          const my = H * 0.52 + Math.sin(time * 1.5 + k * 1.3) * 42;
          const rg = ctx.createRadialGradient(mx, my, 6, mx, my, 68);
          rg.addColorStop(0, `rgba(176, 130, 232, ${0.42 * mistMix})`);
          rg.addColorStop(1, 'rgba(176, 130, 232, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(mx, my, 68, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Prince falling gently under the violet mist spell
      drawPrincePuppet(ctx, paperPat, {
        x: W * 0.69,
        y: H * 0.64,
        scale: 1.24,
        facing: -1,
        dazed: smoothstep(0.55, 0.85, p),
      });

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh8ShellRescue() {
  let time = 0;
  let firedShatter = false;
  return {
    reset() {
      time = 0;
      firedShatter = false;
    },
    render(ctx, W, H, p, dt, onShotSfx) {
      time += dt;
      const paperPat = makePattern(ctx);
      // Warm amber sunset sky with sun still above sea!
      drawSky(ctx, W, H, '#b85d56', '#ea9d6e', '#fcd396');
      ctx.fillStyle = '#ffe394';
      ctx.beginPath();
      ctx.arc(W * 0.50, H * 0.58, 66, 0, Math.PI * 2);
      ctx.fill();

      // Sunset engagement ship wooden deck
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.roundRect(-20, H * 0.70, W + 40, H * 0.34, 10);
        },
        { fill: '#9f5d3e', lineWidth: 3.5, edgeWidth: 9 }
      );

      // Little Mermaid on left awaiting her voice
      const voiceBack = smoothstep(0.70, 0.96, p);
      drawMermaidPuppet(ctx, paperPat, {
        x: W * 0.24,
        y: H * 0.66,
        scale: 1.22,
        form: 'legs',
        singing: voiceBack > 0.72,
        time,
      });

      // Beat 1 (0..0.25): Seagull swoops down; Beat 2 (0.25..0.45): Pecks chain & shell drops!
      const swoop = smoothstep(0.0, 0.34, p);
      const liftOff = smoothstep(0.40, 0.78, p);
      const gx = lerp(W * 0.88, W * 0.64, swoop) - liftOff * W * 0.26;
      const gy = lerp(H * 0.14, H * 0.42, swoop) - liftOff * H * 0.22;
      drawSeagullPuppet(ctx, paperPat, gx, gy, 1.15, lerp(-0.35, 0.25, liftOff), time * 9);

      // Beat 2..3 (0.25..0.70): Shell falls & shatters into golden stardust!
      if (p < 0.48) {
        const drop = smoothstep(0.28, 0.47, p);
        const sy = lerp(H * 0.44, H * 0.72, drop * drop);
        drawGoldenShell(ctx, paperPat, W * 0.66, sy, 1.32, 0.95);
      } else {
        if (!firedShatter && onShotSfx) {
          firedShatter = true;
          onShotSfx('shell_shatter');
        }
        const burst = smoothstep(0.48, 0.78, p);
        const fade = 1 - smoothstep(0.75, 0.98, p);
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          const r = burst * 120;
          drawStarSparkle(ctx, W * 0.66 + Math.cos(a) * r, H * 0.72 + Math.sin(a) * r * 0.7, 12, fade, '#ffe885');
        }
      }

      // Beat 4 (0.70..1.0): Luminous golden voice ribbon flies back to Little Mermaid!
      if (voiceBack > 0.02) {
        ctx.save();
        ctx.strokeStyle = '#fff0a6';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(W * 0.64, H * 0.68);
        const vx = lerp(W * 0.64, W * 0.26, easeOutCubic(voiceBack));
        const vy = lerp(H * 0.68, H * 0.56, easeOutCubic(voiceBack));
        ctx.quadraticCurveTo(W * 0.45, H * 0.36, vx, vy);
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const sp = clamp(voiceBack - i * 0.07, 0, 1);
          drawNote(ctx, lerp(W * 0.64, W * 0.26, sp), lerp(H * 0.68, H * 0.56, sp) - Math.sin(sp * Math.PI) * 70, 15, 0.95);
        }
        ctx.restore();
      }

      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh9TridentShield() {
  let time = 0;
  let firedFlash = false;
  return {
    reset() {
      time = 0;
      firedFlash = false;
    },
    render(ctx, W, H, p, dt, onShotSfx) {
      time += dt;
      const paperPat = makePattern(ctx);
      // Sky transitions from dark storm to cleared warm sunset in Beat 4!
      const clear = smoothstep(0.66, 0.96, p);
      drawSky(
        ctx,
        W,
        H,
        clear > 0.5 ? '#c67568' : '#2b3658',
        clear > 0.5 ? '#f2b17c' : '#434d74',
        clear > 0.5 ? '#fde0ab' : '#58628a'
      );

      // Half-sun reappearing warmly on horizon
      ctx.save();
      ctx.globalAlpha = 0.35 + clear * 0.65;
      ctx.fillStyle = '#ffdf88';
      ctx.beginPath();
      ctx.arc(W * 0.22, H * 0.66, 62, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Little Mermaid safely behind Father Sea King on left
      drawMermaidPuppet(ctx, paperPat, { x: W * 0.24, y: H * 0.66, scale: 1.05, form: 'legs', time });

      // Dark blue wave wall on right — dissolves into sparkles in Beat 4!
      const waveAlpha = 1 - smoothstep(0.66, 0.92, p);
      if (waveAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = waveAlpha;
        drawHandPaintedCutout(
          ctx,
          paperPat,
          (c) => {
            c.beginPath();
            c.moveTo(W * 0.62, H);
            c.quadraticCurveTo(W * 0.68, H * 0.24, W * 0.88, H * 0.20);
            c.lineTo(W + 30, H * 0.28);
            c.lineTo(W + 30, H);
            c.closePath();
          },
          { fill: '#2a3d68', lineWidth: 3.5, edgeWidth: 9 }
        );
        ctx.restore();
      }

      // Beat 1 (0..0.25): Sea King leaps from waves; Beat 2 (0.25..0.5): Shields daughter; Beat 3 (0.5..0.75): Trident glow!
      const leap = easeOutBack(clamp(p / 0.28, 0, 1));
      const raise = smoothstep(0.46, 0.72, p);
      const glow = smoothstep(0.52, 0.76, p);
      if (p > 0.54 && !firedFlash && onShotSfx) {
        firedFlash = true;
        onShotSfx('trident_flash');
      }
      drawSeaKingPuppet(ctx, paperPat, {
        x: W * 0.48,
        y: lerp(H * 1.02, H * 0.58, leap),
        scale: 1.24,
        tridentRaise: raise,
        glow,
      });

      // Sparkles dispersing cleared dark wave
      if (clear > 0.05) {
        for (let i = 0; i < 16; i++) {
          const sx = W * 0.60 + (i % 4) * 85 + Math.sin(time * 2 + i) * 18;
          const sy = H * 0.26 + Math.floor(i / 4) * 78 - clear * 28;
          drawStarSparkle(ctx, sx, sy, 10 + (i % 3) * 4, Math.sin(clear * Math.PI), '#fff3b8');
        }
      }

      drawLayeredWaves(ctx, W, H, H * 0.74, ['#3a7ca0', '#2d6688'], time, lerp(16, 6, clear));
      applyFullPaperPass(ctx, paperPat, 0.2);
    },
  };
}

function createCh10BedtimeLullaby() {
  let time = 0;
  return {
    reset() { time = 0; },
    render(ctx, W, H, p, dt) {
      time += dt;
      const paperPat = makePattern(ctx);
      // Beat 1 (0..0.3): Peaceful starry night sky, crescent moon & slow waves
      drawSky(ctx, W, H, '#111e3d', '#1f345e', '#2f4c7a');
      drawPaperMoon(ctx, W * 0.78, H * 0.20, 52, time * 0.4);

      // Gentle slowly twinkling stars
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 137) % 100) * 0.01 * W;
        const sy = ((i * 73) % 42) * 0.01 * H + H * 0.05;
        const tw = 0.55 + Math.sin(time * 1.2 + i) * 0.25;
        drawStarSparkle(ctx, sx, sy, 4 + (i % 3) * 1.8, tw, '#fff4c8');
      }

      drawLayeredWaves(ctx, W, H, H * 0.54, ['#28567a', '#356a8e'], time * 0.45, 7);

      // Cozy moonlit beach foreground
      drawHandPaintedCutout(
        ctx,
        paperPat,
        (c) => {
          c.beginPath();
          c.moveTo(-20, H * 0.68);
          c.quadraticCurveTo(W * 0.50, H * 0.62, W + 20, H * 0.70);
          c.lineTo(W + 20, H + 20);
          c.lineTo(-20, H + 20);
          c.closePath();
        },
        { fill: '#d6be8c', lineWidth: 3.4, edgeWidth: 9 }
      );

      // Beat 2 (0.30..0.60): Soft golden lullaby notes drifting calmly to Little Turtle
      const noteAlpha = smoothstep(0.22, 0.38, p) * (1 - smoothstep(0.76, 0.94, p));
      if (noteAlpha > 0.02) {
        for (let i = 0; i < 5; i++) {
          const np = ((p * 1.2 + i * 0.2) % 1);
          const nx = lerp(W * 0.18, W * 0.54, np);
          const ny = lerp(H * 0.36, H * 0.62, np) + Math.sin(np * 5 + i) * 14;
          drawNote(ctx, nx, ny, 13, noteAlpha * Math.sin(np * Math.PI), '#ffe794');
        }
      }

      // Beat 3 (0.60..0.85): Little Turtle peacefully closes its eyes!
      const isAsleep = p >= 0.62;
      drawTurtlePuppet(ctx, paperPat, {
        x: W * 0.52,
        y: H * 0.72,
        scale: 1.38,
        sleeping: isAsleep,
        time,
      });

      // Beat 4 (0.85..1.0): Cozy sweet-dream bubble floats gently, holding calm bedtime stillness!
      const dreamA = smoothstep(0.78, 0.92, p);
      if (dreamA > 0.02) {
        ctx.save();
        ctx.globalAlpha = dreamA * 0.9;
        const floatY = Math.sin(time * 1.1) * 5;
        ctx.fillStyle = 'rgba(255, 250, 234, 0.85)';
        ctx.strokeStyle = '#9ec4de';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(W * 0.60, H * 0.62 + floatY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(W * 0.64, H * 0.54 + floatY, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(W * 0.69, H * 0.44 + floatY, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny peaceful star inside the sweet-dream bubble
        drawStarSparkle(ctx, W * 0.69, H * 0.44 + floatY, 15, 0.95, '#f8d264');
        ctx.restore();
      }

      applyFullPaperPass(ctx, paperPat, 0.22);
    },
  };
}

export const PUPPET_SCENES = {
  ch1_coral_song: createCh1CoralSong(),
  ch2_firework_night: createCh2FireworkNight(),
  ch3_beach_lullaby: createCh3BeachLullaby(),
  ch4_shell_bargain: createCh4ShellBargain(),
  ch5_starlight_legs: createCh5StarlightLegs(),
  ch6_silent_gesture: createCh6SilentGesture(),
  ch7_mist_trick: createCh7MistTrick(),
  ch8_shell_rescue: createCh8ShellRescue(),
  ch9_trident_shield: createCh9TridentShield(),
  ch10_bedtime_lullaby: createCh10BedtimeLullaby(),
};
