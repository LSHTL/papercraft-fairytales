// 《灰姑娘》v3 全 10 章約 10 秒手繪水彩紙雕 60fps 單幕動畫集
// 嚴格落實 v3 分鏡：灰塵殘舊灰裙對比華麗禮服、星眼期待、舞台聚光燈、清晰仙女面容、穿水晶鞋雙腳、插匙開門與結局相向走近
import {
  INK,
  PAPER_EDGE,
  PAPER_SHADOW,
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
  drawPaperTree,
  drawPaperBush,
  drawPaperMoon,
} from '../src/ui/puppetKit.js?v=27';

// ==================== SHARED FAIRYTALE WATERCOLOR DRAWING PRIMITIVES ====================

function drawSparkleStar(ctx, x, y, r, color = '#fff2a6', alpha = 1, rot = 0) {
  if (alpha <= 0.01 || r <= 0.5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.2, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
  ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
  ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMusicNote(ctx, x, y, scale = 1, color = '#f4b56a', alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-6, 12, 10, 7, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(3, 10);
  ctx.lineTo(3, -24);
  ctx.quadraticCurveTo(18, -22, 20, -8);
  ctx.stroke();
  ctx.restore();
}

function drawGlassSlipperIcon(ctx, x, y, scale = 1, rot = 0, glow = 0.8, rainbow = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  if (rainbow > 0.02) {
    const rb = ctx.createRadialGradient(0, 0, 10, 0, 0, 128 * rainbow);
    rb.addColorStop(0, `rgba(255, 250, 214, ${(0.72 * rainbow).toFixed(2)})`);
    rb.addColorStop(0.35, `rgba(182, 236, 255, ${(0.55 * rainbow).toFixed(2)})`);
    rb.addColorStop(0.68, `rgba(246, 198, 236, ${(0.38 * rainbow).toFixed(2)})`);
    rb.addColorStop(1, 'rgba(185, 240, 255, 0)');
    ctx.fillStyle = rb;
    ctx.beginPath();
    ctx.arc(0, 0, 128 * rainbow, 0, Math.PI * 2);
    ctx.fill();
  } else if (glow > 0.05) {
    const rg = ctx.createRadialGradient(0, 0, 6, 0, 0, 92);
    rg.addColorStop(0, `rgba(185, 240, 255, ${(0.65 * glow).toFixed(2)})`);
    rg.addColorStop(0.55, `rgba(255, 246, 196, ${(0.32 * glow).toFixed(2)})`);
    rg.addColorStop(1, 'rgba(185, 240, 255, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = PAPER_EDGE;
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-48, 28);
  ctx.lineTo(-42, -16);
  ctx.quadraticCurveTo(-8, 12, 54, 10);
  ctx.quadraticCurveTo(64, 28, 34, 34);
  ctx.lineTo(-16, 30);
  ctx.lineTo(-26, 2);
  ctx.lineTo(-34, 34);
  ctx.closePath();
  ctx.stroke();

  const sg = ctx.createLinearGradient(-44, -20, 56, 36);
  sg.addColorStop(0, '#ffffff');
  sg.addColorStop(0.45, '#c7f0ff');
  sg.addColorStop(1, '#79c2ec');
  ctx.fillStyle = sg;
  ctx.strokeStyle = '#3c6282';
  ctx.lineWidth = 3.5;
  ctx.fill();
  ctx.stroke();

  drawSparkleStar(ctx, 32, 10, 14, '#ffffff', 0.95);
  ctx.restore();
}

// Unified Hand-Painted Watercolor Cinderella ('apron' | 'pink' | 'pink_torn' | 'gown' | 'finale')
function drawCinderellaPuppet(ctx, paperPat, rig) {
  const {
    x,
    y,
    hopY = 0,
    facing = 1,
    scale = 1,
    tilt = 0,
    outfit = 'apron',
    eyeMode = 'open', // 'open' | 'happy' | 'sad' | 'sparkle' | 'shock' | 'shy' | 'look_down'
    mouthMode = 'smile', // 'smile' | 'sing' | 'sad' | 'ooh' | 'shy'
    leftArmRot = 0.35,
    rightArmRot = -0.35,
    prop = null, // 'broom' | 'ribbon_chest' | 'slipper'
    twirl = 0,
    tearDrop = false,
    blushBoost = 0,
    headTilt = 0,
    skirtBloom = 1, // animated 0..1 skirt layer expansion in Ch 5!
  } = rig;

  const isBall = outfit === 'gown' || outfit === 'finale';
  const isPink = outfit === 'pink' || outfit === 'pink_torn';
  const isTorn = outfit === 'pink_torn';
  const skirtW = isBall ? lerp(76, 118, skirtBloom) : isPink ? 94 : 74;

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(72, 48, 30, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 8, skirtW * 0.72 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hopY);
  ctx.scale(facing * scale * (1 + Math.sin(twirl * 6) * 0.06), scale);
  ctx.rotate(tilt);

  // Cream die-cut backing
  ctx.save();
  ctx.shadowColor = PAPER_SHADOW;
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER_EDGE;
  ctx.beginPath();
  ctx.arc(0, -184, 52, 0, Math.PI * 2);
  ctx.moveTo(-36, -138);
  ctx.lineTo(-skirtW - 10, 4);
  ctx.lineTo(skirtW + 10, 4);
  ctx.lineTo(36, -138);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const drawArm = (ax, ay, rot, hold) => {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(rot);
    ctx.fillStyle = '#fde2cf';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 46, 8);
    ctx.fill();
    ctx.stroke();

    if (hold && prop === 'broom') {
      ctx.save();
      ctx.translate(2, 34);
      ctx.rotate(-0.2);
      ctx.strokeStyle = '#9a683e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, -75);
      ctx.lineTo(0, 72);
      ctx.stroke();
      ctx.fillStyle = '#e7be63';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, 48);
      ctx.lineTo(18, 48);
      ctx.lineTo(28, 92);
      ctx.lineTo(-28, 92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (hold && prop === 'slipper') {
      drawGlassSlipperIcon(ctx, 18, 42, 0.56, -0.18, 1.0);
    }
    ctx.restore();
  };

  drawArm(24, -124, rightArmRot, true);

  // Dress Skirt & Bodice
  const dressGrad = ctx.createLinearGradient(-skirtW * 0.5, -138, skirtW * 0.5, 0);
  if (outfit === 'finale') {
    dressGrad.addColorStop(0, '#fffcf2');
    dressGrad.addColorStop(0.55, '#f6e7c4');
    dressGrad.addColorStop(1, '#d8e9fa');
  } else if (outfit === 'gown') {
    dressGrad.addColorStop(0, '#d5f1ff');
    dressGrad.addColorStop(0.5, '#7ec2f4');
    dressGrad.addColorStop(1, '#4c8ed2');
  } else if (isPink) {
    dressGrad.addColorStop(0, isTorn ? '#ecc2cd' : '#ffd8e1');
    dressGrad.addColorStop(0.55, isTorn ? '#d68ea1' : '#f29cb1');
    dressGrad.addColorStop(1, isTorn ? '#b76d81' : '#d96e89');
  } else {
    // Ragged, dusty-grey maid dress smudged with hearth cinders
    dressGrad.addColorStop(0, '#9a9690');
    dressGrad.addColorStop(0.55, '#7b7772');
    dressGrad.addColorStop(1, '#595551');
  }

  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.moveTo(-28, -136);
      c.quadraticCurveTo(-skirtW * 0.92, -62, -skirtW, -4);
      if (isTorn) {
        c.lineTo(0, 6);
        c.lineTo(36, -16);
        c.lineTo(66, 2);
        c.lineTo(skirtW, -8);
      } else if (outfit === 'apron') {
        // Ragged frayed hem for Cinderella's worn grey maid dress
        c.lineTo(-46, 5);
        c.lineTo(-22, -9);
        c.lineTo(4, 6);
        c.lineTo(32, -8);
        c.lineTo(54, 4);
        c.lineTo(skirtW, -6);
      } else {
        c.quadraticCurveTo(0, 14, skirtW, -4);
      }
      c.quadraticCurveTo(skirtW * 0.92, -62, 28, -136);
      c.closePath();
    },
    { fill: dressGrad, lineWidth: 3.8, edgeWidth: 0, shadow: false, paperAlpha: 0.3 }
  );

  if (isBall) {
    ctx.fillStyle = outfit === 'finale' ? '#fff4d6' : '#e2f6ff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-44 * skirtBloom, -76, 36 * skirtBloom, 18, -0.22, 0, Math.PI * 2);
    ctx.ellipse(44 * skirtBloom, -76, 36 * skirtBloom, 18, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const [sx, sy, sr] of [
      [-48, -36, 8],
      [6, -24, 10],
      [54, -42, 8],
      [-16, -58, 6],
      [34, -18, 6],
    ]) {
      drawSparkleStar(ctx, sx * skirtBloom, sy, sr, '#fff9d0', 0.92 * skirtBloom);
    }
  } else if (isPink && !isTorn) {
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-26, -104, 52, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f87d99';
    ctx.beginPath();
    ctx.ellipse(-18, -98, 16, 10, -0.25, 0, Math.PI * 2);
    ctx.ellipse(18, -98, 16, 10, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (outfit === 'apron') {
    // Stitched worn cloth patches on grey skirt
    for (const [px, py, pw, ph, pcol] of [
      [-46, -42, 22, 18, '#8c8379'],
      [28, -32, 24, 18, '#6f6a64'],
    ]) {
      ctx.fillStyle = pcol;
      ctx.strokeStyle = '#4e4742';
      ctx.lineWidth = 2;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);
    }
    // Dusty soot-smudged tattered apron
    ctx.fillStyle = '#d3cbbd';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-24, -100);
    ctx.lineTo(-42, -10);
    ctx.lineTo(-14, -4);
    ctx.lineTo(6, -14);
    ctx.lineTo(28, -4);
    ctx.lineTo(42, -12);
    ctx.lineTo(24, -100);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hearth cinder / ash dust smudges on apron & hem
    ctx.fillStyle = 'rgba(72, 68, 65, 0.34)';
    for (const [ax, ay, rx, ry] of [
      [-16, -44, 14, 9],
      [14, -26, 16, 10],
      [-28, -16, 15, 7],
      [26, -54, 10, 7],
    ]) {
      ctx.beginPath();
      ctx.ellipse(ax, ay, rx, ry, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Torn pink ribbon gently held against chest in Ch 3 beat 5!
  if (prop === 'ribbon_chest') {
    ctx.strokeStyle = '#ee6f8c';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -104);
    ctx.quadraticCurveTo(6, -92, 22, -108);
    ctx.quadraticCurveTo(10, -78, 28, -56);
    ctx.stroke();
  }

  drawArm(-24, -124, leftArmRot, false);

  // Head group (supports subtle headTilt for looking down / shyness!)
  ctx.save();
  ctx.translate(0, -148);
  ctx.rotate(headTilt);
  ctx.translate(0, 148);

  ctx.fillStyle = '#f0c464';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(0, -186, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isBall || isPink) {
    ctx.beginPath();
    ctx.arc(0, -234, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const faceG = ctx.createRadialGradient(-10, -194, 5, 0, -184, 44);
  faceG.addColorStop(0, '#fff4e8');
  faceG.addColorStop(1, '#f8d4bc');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.arc(0, -184, 41, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f2c86a';
  ctx.beginPath();
  ctx.arc(0, -192, 42, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(10, -196, 0, -204);
  ctx.quadraticCurveTo(-18, -192, -41, -188);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isBall) {
    ctx.fillStyle = '#ffe582';
    ctx.beginPath();
    ctx.moveTo(-22, -220);
    ctx.lineTo(-10, -234);
    ctx.lineTo(0, -242);
    ctx.lineTo(10, -234);
    ctx.lineTo(22, -220);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (outfit === 'apron') {
    // Plain dusty kerchief & tiny hearth-soot smudge on cheek
    ctx.fillStyle = '#d8d0c1';
    ctx.beginPath();
    ctx.arc(0, -194, 44, Math.PI * 1.12, Math.PI * 1.88);
    ctx.quadraticCurveTo(0, -208, -42, -196);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(84, 78, 74, 0.34)';
    ctx.beginPath();
    ctx.ellipse(23, -169, 7, 4.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = `rgba(244, 134, 144, ${(0.45 + blushBoost * 0.4).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(-21, -172, 9 + blushBoost * 4, 5.5 + blushBoost * 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(21, -172, 9 + blushBoost * 4, 5.5 + blushBoost * 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (const ex of [-14, 14]) {
    if (eyeMode === 'happy') {
      ctx.beginPath();
      ctx.arc(ex, -180, 6.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (eyeMode === 'sad' || eyeMode === 'look_down') {
      ctx.beginPath();
      ctx.arc(ex, -182, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (eyeMode === 'shy') {
      ctx.beginPath();
      ctx.arc(ex, -180, 5.2, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    } else if (eyeMode === 'star_eyes') {
      // Directly turn Cinderella's eyes themselves into sparkling golden stars (no floating star above!)
      drawSparkleStar(ctx, ex, -182, 9.2, '#ffe878', 1.0);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.4, -183.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
    } else {
      // Clean glossy bright eyes (no floating stars above eyes!)
      ctx.beginPath();
      ctx.arc(ex, -182, eyeMode === 'sparkle' ? 5.6 : 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.6, -184, eyeMode === 'sparkle' ? 2.4 : 1.9, 0, Math.PI * 2);
      ctx.fill();
      if (eyeMode === 'sparkle') {
        ctx.beginPath();
        ctx.arc(ex + 1.8, -180, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = INK;
    }
  }

  if (tearDrop) {
    ctx.fillStyle = '#9ad8fa';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, -172);
    ctx.quadraticCurveTo(22, -162, 16, -158);
    ctx.quadraticCurveTo(10, -162, 16, -172);
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (mouthMode === 'sad') {
    ctx.arc(0, -160, 7, Math.PI * 1.15, Math.PI * 1.85);
  } else if (mouthMode === 'sing' || mouthMode === 'ooh') {
    ctx.fillStyle = '#e88284';
    ctx.arc(0, -166, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (mouthMode === 'shy') {
    ctx.arc(0, -168, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  } else {
    ctx.arc(0, -170, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawFairytaleCharacter(ctx, paperPat, role, rig) {
  const {
    x,
    y,
    hopY = 0,
    facing = 1,
    scale = 1,
    tilt = 0,
    armRot = -0.35,
    leftArmRot = null,
    bow = 0,
    wandGlow = 0,
    alpha = 1,
    eyeSurprise = false,
    mood = 'default', // 'default' | 'excited' | 'happy'
  } = rig;
  const styles = {
    prince: { d0: '#fcf6e6', d1: '#3d588a', hair: '#5f3f2a', w: 64, crown: true },
    fairy: { d0: '#d0bdf2', d1: '#7e69b5', hair: '#ece8f6', w: 96, hood: true },
    stepmother: { d0: '#9c2d5e', d1: '#4d1433', hair: '#6c5a66', w: 96, stern: true, lavish: '#f3cb68', gem: '#e23b6b' },
    sister1: { d0: '#ff96a8', d1: '#d14364', hair: '#a95a38', w: 98, stern: true, lavish: '#ffe49e', gem: '#6bd8ff' },
    sister2: { d0: '#c8e56e', d1: '#6e9c38', hair: '#69462d', w: 98, stern: true, lavish: '#fff1a6', gem: '#ff8ec8' },
    herald: { d0: '#d85f52', d1: '#8c2e2a', hair: '#ded8ca', w: 68, plume: true },
  };
  const st = styles[role] || styles.prince;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(72, 48, 30, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 8, st.w * 0.72 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hopY);
  ctx.scale(facing * scale, scale);
  ctx.rotate(tilt + bow * 0.28);

  ctx.save();
  ctx.shadowColor = PAPER_SHADOW;
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER_EDGE;
  ctx.beginPath();
  ctx.arc(0, -190, 54, 0, Math.PI * 2);
  ctx.moveTo(-38, -142);
  ctx.lineTo(-st.w - 10, 4);
  ctx.lineTo(st.w + 10, 4);
  ctx.lineTo(38, -142);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Optional left arm (especially for excited waving stepsisters!)
  if (leftArmRot !== null) {
    ctx.save();
    ctx.translate(-30, -126);
    ctx.rotate(leftArmRot);
    ctx.fillStyle = '#fde2cf';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 48, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (role === 'prince') {
    ctx.fillStyle = st.d1;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.roundRect(-26, -68, 22, 68, 8);
    ctx.roundRect(4, -68, 22, 68, 8);
    ctx.fill();
    ctx.stroke();

    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-38, -146, 76, 92, 18);
      },
      { fill: st.d0, lineWidth: 3.6, edgeWidth: 0, shadow: false, paperAlpha: 0.25 }
    );
    ctx.fillStyle = '#f5cb5c';
    ctx.beginPath();
    ctx.moveTo(-30, -140);
    ctx.lineTo(34, -66);
    ctx.lineTo(22, -56);
    ctx.lineTo(-36, -126);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(-st.w * 0.5, -146, st.w * 0.5, 0);
    g.addColorStop(0, st.d0);
    g.addColorStop(1, st.d1);
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(-32, -144);
        c.quadraticCurveTo(-st.w * 0.94, -68, -st.w, -4);
        c.quadraticCurveTo(0, 14, st.w, -4);
        c.quadraticCurveTo(st.w * 0.94, -68, 32, -144);
        c.closePath();
      },
      { fill: g, lineWidth: 3.6, edgeWidth: 0, shadow: false, paperAlpha: 0.28 }
    );

    // Lavish puffed sleeves, gold embroidery, layered silk overskirt & jewel brooch for stepfamily!
    if (st.lavish) {
      ctx.fillStyle = st.d0;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-34, -130, 18, 0, Math.PI * 2);
      ctx.arc(34, -130, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = st.lavish;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-st.w * 0.72, -62);
      ctx.quadraticCurveTo(0, -34, st.w * 0.72, -62);
      ctx.moveTo(-st.w * 0.88, -16);
      ctx.quadraticCurveTo(0, 8, st.w * 0.88, -16);
      ctx.stroke();

      // Pearl necklace & gem brooch
      ctx.fillStyle = '#fff9ee';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(i * 7, -141 + Math.abs(i) * 1.4, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = st.gem;
      ctx.strokeStyle = st.lavish;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -124, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.translate(28, -126);
  ctx.rotate(armRot);
  ctx.fillStyle = '#fde2cf';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-8, -4, 16, 48, 8);
  ctx.fill();
  ctx.stroke();
  if (role === 'fairy') {
    ctx.strokeStyle = '#d49d3c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.lineTo(44, 102);
    ctx.stroke();
    drawSparkleStar(ctx, 48, 108, 18 + wandGlow * 10, '#fff08a', 1, wandGlow * 1.4);
  } else if (role === 'herald' && st.plume && !eyeSurprise) {
    ctx.fillStyle = '#f5cb5c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, 34);
    ctx.lineTo(66, 20);
    ctx.lineTo(66, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Draw Fairy Godmother's outer hood STRICTLY BEHIND her hair & face so her face is 100% clear!
  if (st.hood) {
    ctx.fillStyle = '#b9a3e3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, -190, 56, Math.PI * 0.78, Math.PI * 2.22);
    ctx.lineTo(44, -142);
    ctx.lineTo(-44, -142);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = st.hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(0, -190, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ornate feather / satin bow headdress for lavish stepfamily
  if (st.lavish) {
    ctx.fillStyle = st.gem;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(-18, -234, 18, 11, -0.35, 0, Math.PI * 2);
    ctx.ellipse(18, -234, 18, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = st.lavish;
    ctx.beginPath();
    ctx.arc(0, -232, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Warm clear face
  ctx.fillStyle = '#fde8d6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, -188, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair bangs (neat arch above forehead, never covering eyes!)
  ctx.fillStyle = st.hair;
  ctx.beginPath();
  ctx.arc(0, -199, 37, Math.PI * 1.1, Math.PI * 1.9);
  ctx.quadraticCurveTo(0, -206, -34, -201);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (st.crown) {
    ctx.fillStyle = '#f6cc5a';
    ctx.beginPath();
    ctx.moveTo(-24, -222);
    ctx.lineTo(-18, -242);
    ctx.lineTo(-6, -230);
    ctx.lineTo(0, -246);
    ctx.lineTo(6, -230);
    ctx.lineTo(18, -242);
    ctx.lineTo(24, -222);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Rosy cheeks for Fairy, Prince, and excited/happy moods
  if (role === 'fairy' || role === 'prince' || mood === 'excited' || mood === 'happy') {
    ctx.fillStyle = 'rgba(244, 134, 146, 0.48)';
    ctx.beginPath();
    ctx.ellipse(-20, -176, 8, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(20, -176, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyes & Kind Eyebrows
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = 3.0;
  ctx.lineCap = 'round';
  if (role === 'fairy') {
    // Soft kind arched eyebrows
    ctx.beginPath();
    ctx.arc(-13, -193, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -193, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  if (mood === 'excited') {
    // Joyful laughing curved eyes!
    ctx.beginPath();
    ctx.arc(-13, -184, 6.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -184, 6.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    const er = eyeSurprise ? 5.8 : 4.8;
    ctx.beginPath();
    ctx.arc(-13, -186, er, 0, Math.PI * 2);
    ctx.arc(13, -186, er, 0, Math.PI * 2);
    ctx.fill();
    // Crisp white catchlights so every face reads vividly!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-14.6, -187.8, 1.9, 0, Math.PI * 2);
    ctx.arc(11.4, -187.8, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (mood === 'excited') {
    // Wide beaming joyful open smile!
    ctx.fillStyle = '#ee7b86';
    ctx.arc(0, -173, 11, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'happy') {
    ctx.arc(0, -176, 9.5, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  } else if (eyeSurprise) {
    ctx.fillStyle = '#e5888a';
    ctx.arc(0, -172, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (st.stern) {
    ctx.moveTo(-9, -170);
    ctx.quadraticCurveTo(0, -176, 10, -172);
    ctx.stroke();
  } else {
    ctx.arc(0, -176, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCuteMouse(ctx, paperPat, x, y, { scale = 1, facing = 1, shirt = '#e56f64', hopY = 0, tilt = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y + hopY);
  ctx.scale(facing * scale, scale);
  ctx.rotate(tilt);

  ctx.fillStyle = PAPER_EDGE;
  ctx.beginPath();
  ctx.arc(-20, -56, 20, 0, Math.PI * 2);
  ctx.arc(20, -56, 20, 0, Math.PI * 2);
  ctx.arc(0, -26, 36, 0, Math.PI * 2);
  ctx.fill();

  for (const ex of [-20, 20]) {
    ctx.fillStyle = '#c9b49e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex, -56, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6b8bc';
    ctx.beginPath();
    ctx.arc(ex, -55, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHandPaintedCutout(
    ctx,
    paperPat,
    (c) => {
      c.beginPath();
      c.arc(0, -26, 30, 0, Math.PI * 2);
    },
    { fill: '#d6c1ac', lineWidth: 3.2, edgeWidth: 0, shadow: false, paperAlpha: 0.25 }
  );
  ctx.fillStyle = shirt;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -15, 22, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-9, -32, 3.2, 0, Math.PI * 2);
  ctx.arc(9, -32, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f28c96';
  ctx.beginPath();
  ctx.ellipse(0, -24, 5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBluebird(ctx, x, y, { scale = 1, facing = 1, wingPhase = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.fillStyle = PAPER_EDGE;
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6db2eb';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 19, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.translate(-4, -4);
  ctx.rotate(Math.sin(wingPhase) * 0.45);
  ctx.fillStyle = '#4c8ec9';
  ctx.beginPath();
  ctx.ellipse(-6, -8, 16, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f6bc4f';
  ctx.beginPath();
  ctx.moveTo(22, -5);
  ctx.lineTo(34, 0);
  ctx.lineTo(22, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(14, -5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ==================== BASE 2D PUPPET SCENE CLASS ====================

class BaseCinderellaScene {
  constructor() {
    this.paperPat = null;
    this.time = 0;
    this.lastImpact = -1;
    this.particles = [];
  }

  reset() {
    this.time = 0;
    this.lastImpact = -1;
    this.particles = [];
  }

  _ensurePaper(ctx) {
    if (!this.paperPat) {
      this.paperPat = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    }
    return this.paperPat;
  }

  _beginStage(ctx, W, H, camZoom = 1.02, camPanX = 0, camPanY = 0) {
    const scale = Math.max(W / 1600, H / 900);
    const ox = (W - 1600 * scale) * 0.5;
    const oy = (H - 900 * scale) * 0.5;
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-W * 0.5 + ox + camPanX * scale, -H * 0.5 + oy + camPanY * scale);
    ctx.scale(scale, scale);
  }

  _spawnParticles(x, y, count, kind = 'star') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = kind === 'pearl' ? 80 + Math.random() * 140 : 70 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: kind === 'pearl' ? -120 - Math.random() * 90 : Math.sin(a) * spd - 60,
        life: 1,
        decay: kind === 'pearl' ? 0.35 : 0.75 + Math.random() * 0.55,
        size: kind === 'pearl' ? 7 + Math.random() * 5 : 8 + Math.random() * 11,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 6,
        kind,
      });
    }
  }

  _updateParticles(ctx, dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.kind === 'pearl') {
        pt.vy += 420 * dt;
        if (pt.y > 728) {
          pt.y = 728;
          pt.vy *= -0.45;
          pt.vx *= 0.78;
        }
      } else {
        pt.vy += 90 * dt;
      }
      pt.rot += pt.vrot * dt;
      pt.life -= pt.decay * dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (pt.kind === 'star') {
        drawSparkleStar(ctx, pt.x, pt.y, pt.size, '#fff29c', pt.life, pt.rot);
      } else if (pt.kind === 'crystal') {
        drawSparkleStar(ctx, pt.x, pt.y, pt.size, '#cceeff', pt.life, pt.rot);
      } else if (pt.kind === 'pearl') {
        ctx.save();
        ctx.globalAlpha = clamp(pt.life * 1.4, 0, 1);
        ctx.fillStyle = '#fff6e8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  _drawNightStars(ctx, alpha = 1, revealFrac = 1, slow = false) {
    ctx.save();
    const count = Math.floor(44 * clamp(revealFrac, 0, 1));
    const speed = slow ? 1.0 : 3.0;
    for (let i = 0; i < count; i++) {
      const sx = ((i * 193) % 1540) + 30;
      const sy = ((i * 89) % 410) + 25;
      const tw = 0.5 + Math.sin(this.time * speed + i * 1.4) * 0.5;
      drawSparkleStar(ctx, sx, sy, 4 + (i % 3) * 3, '#fff7cf', tw * alpha);
    }
    ctx.restore();
  }
}

// ==================== CHAPTER 1: 爐邊哼歌與小動物好朋友（保留原有設計） ====================
class Ch1HearthFriendsScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    this._beginStage(ctx, W, H, lerp(1.01, 1.07, smoothstep(0, 1, p)), lerp(-12, 14, p), 0);

    const bg = ctx.createLinearGradient(0, 0, 0, 900);
    bg.addColorStop(0, '#f3e1c2');
    bg.addColorStop(0.68, '#e8cfa6');
    bg.addColorStop(1, '#c59d70');
    ctx.fillStyle = bg;
    ctx.fillRect(-120, -120, 1840, 1140);
    ctx.fillStyle = '#c49665';
    ctx.fillRect(-120, 675, 1840, 320);

    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.roundRect(140, 260, 370, 420, [24, 24, 6, 6]);
      },
      { fill: '#c8b8a4', lineWidth: 4.2, edgeWidth: 14 }
    );
    ctx.fillStyle = '#4e3528';
    ctx.beginPath();
    ctx.roundRect(215, 420, 220, 260, [110, 110, 0, 0]);
    ctx.fill();
    const firePulse = 1 + Math.sin(this.time * 7) * 0.08;
    const fg = ctx.createRadialGradient(325, 600, 10, 325, 580, 140 * firePulse);
    fg.addColorStop(0, '#fff5a8');
    fg.addColorStop(0.5, '#ff9c4a');
    fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(325, 590, 140 * firePulse, 0, Math.PI * 2);
    ctx.fill();

    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.roundRect(1140, 140, 260, 290, [130, 130, 10, 10]);
      },
      { fill: '#dff1ff', lineWidth: 4, edgeWidth: 12 }
    );
    drawWarmSunbeams(ctx, this.time, { count: 2, strength: 0.16 });

    const sway = Math.sin(this.time * 3.6);
    drawCinderellaPuppet(ctx, paper, {
      x: 780 + Math.sin(p * Math.PI * 2) * 28,
      y: 710,
      hopY: -Math.abs(sway) * 10,
      facing: 1,
      scale: 1.3,
      tilt: sway * 0.05,
      outfit: 'apron',
      eyeMode: p > 0.65 ? 'happy' : 'open',
      mouthMode: 'sing',
      leftArmRot: -0.45 + sway * 0.25,
      rightArmRot: -0.65 - sway * 0.25,
      prop: 'broom',
    });

    const mouseIn = easeOutBack(smoothstep(0.30, 0.54, p));
    if (mouseIn > 0.02) {
      drawCuteMouse(ctx, paper, lerp(440, 565, mouseIn), 716, {
        scale: 1.15 * mouseIn,
        facing: 1,
        shirt: '#e56f64',
        hopY: -Math.abs(Math.sin(this.time * 6)) * 12,
      });
      drawCuteMouse(ctx, paper, lerp(1160, 1020, mouseIn), 720, {
        scale: 1.05 * mouseIn,
        facing: -1,
        shirt: '#69a278',
        hopY: -Math.abs(Math.sin(this.time * 6 + 1.2)) * 12,
      });
    }

    const birdT = easeInOutCubic(smoothstep(0.62, 0.88, p));
    if (p > 0.60) {
      const bx = lerp(1360, 885, birdT);
      const by = lerp(240, 505, birdT) - Math.sin(birdT * Math.PI) * 110;
      drawBluebird(ctx, bx, by, { scale: 1.35, facing: -1, wingPhase: this.time * 16 });
      if (p > 0.74 && this.lastImpact < 1) {
        this.lastImpact = 1;
        this._spawnParticles(860, 470, 14, 'star');
        if (onSfx) onSfx('sparkle');
      }
    }

    for (let i = 0; i < 4; i++) {
      const np = (this.time * 0.45 + i * 0.25) % 1;
      drawMusicNote(ctx, 740 + i * 65 + Math.sin(np * 6) * 20, 450 - np * 210, 0.95 + np * 0.3, i % 2 === 0 ? '#f4b56a' : '#73b5ea', Math.sin(np * Math.PI));
    }

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.16);
    ctx.restore();
  }
}

// ==================== CHAPTER 2: 皇宮燙金請柬送到莊園（嚴控節奏不提前劇透） ====================
class Ch2RoyalInvitationScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    this._beginStage(ctx, W, H, lerp(1.0, 1.07, smoothstep(0, 1, p)), lerp(12, -16, p), 0);

    const sky = ctx.createLinearGradient(0, 0, 0, 740);
    sky.addColorStop(0, '#f9e8c1');
    sky.addColorStop(1, '#fdf4df');
    ctx.fillStyle = sky;
    ctx.fillRect(-120, -120, 1840, 1140);
    drawPaperCloud(ctx, paper, 260 + this.time * 10, 150, 1.0, 'day');
    drawPaperCloud(ctx, paper, 1280 + this.time * 8, 130, 0.9, 'day');
    drawPaperTree(ctx, paper, 180, 670, 1.05, 'blossom', Math.sin(this.time) * 0.02);
    drawPaperTree(ctx, paper, 1440, 670, 1.0, 'meadow', -Math.sin(this.time) * 0.02);

    ctx.fillStyle = '#e5d4b3';
    ctx.fillRect(-120, 660, 1840, 320);
    drawWarmSunbeams(ctx, this.time, { count: 3, strength: 0.2 });

    // Beat 1 (0-3.5s): Herald blows golden horn & scroll unfolds!
    drawFairytaleCharacter(ctx, paper, 'herald', {
      x: 1230,
      y: 710,
      facing: -1,
      scale: 1.24,
      armRot: -1.1 + Math.sin(this.time * 5) * 0.1,
    });

    const scrollPop = easeOutBack(smoothstep(0.08, 0.34, p));
    if (scrollPop > 0.02) {
      if (this.lastImpact < 1) {
        this.lastImpact = 1;
        this._spawnParticles(800, 285, 16, 'star');
        if (onSfx) onSfx('sparkle');
      }
      ctx.save();
      ctx.translate(800, 285);
      ctx.scale(scrollPop, scrollPop);
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(-185, -108, 370, 216, 18);
        },
        { fill: '#fff8e2', lineWidth: 4.5, edgeWidth: 14 }
      );
      ctx.strokeStyle = '#d9a848';
      ctx.lineWidth = 4;
      ctx.strokeRect(-162, -84, 324, 168);
      ctx.fillStyle = '#f5cb5c';
      ctx.beginPath();
      ctx.moveTo(-42, -26);
      ctx.lineTo(-32, -56);
      ctx.lineTo(-10, -36);
      ctx.lineTo(0, -62);
      ctx.lineTo(10, -36);
      ctx.lineTo(32, -56);
      ctx.lineTo(42, -26);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#cf4942';
      ctx.beginPath();
      ctx.arc(0, 44, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Beat 2 (3.5-7.0s): Stepsisters jump & wave arms ecstatically!
    const sisJump = smoothstep(0.30, 0.65, p);
    const wave1 = Math.sin(this.time * 11) * 0.45 * sisJump;
    const wave2 = Math.cos(this.time * 11) * 0.45 * sisJump;
    drawFairytaleCharacter(ctx, paper, 'sister1', {
      x: 620,
      y: 712,
      hopY: -Math.abs(Math.sin(this.time * 8.2)) * 34 * sisJump,
      facing: 1,
      scale: 1.18,
      tilt: Math.sin(this.time * 8.2) * 0.08 * sisJump,
      armRot: lerp(-0.5, -2.25, sisJump) + wave1,
      leftArmRot: lerp(0.5, 2.25, sisJump) - wave1,
      mood: sisJump > 0.18 ? 'excited' : 'happy',
    });
    drawFairytaleCharacter(ctx, paper, 'sister2', {
      x: 840,
      y: 716,
      hopY: -Math.abs(Math.sin(this.time * 8.2 + 1.1)) * 34 * sisJump,
      facing: 1,
      scale: 1.16,
      tilt: -Math.sin(this.time * 8.2 + 1.1) * 0.08 * sisJump,
      armRot: lerp(-0.5, -2.25, sisJump) + wave2,
      leftArmRot: lerp(0.5, 2.25, sisJump) - wave2,
      mood: sisJump > 0.18 ? 'excited' : 'happy',
    });

    // Beat 3 (7.0-10.0s): Cinderella's eyes themselves transform directly into sparkling stars!
    const hope = smoothstep(0.68, 0.96, p);
    drawCinderellaPuppet(ctx, paper, {
      x: 340,
      y: 716,
      hopY: -Math.sin(hope * Math.PI) * 10,
      facing: 1,
      scale: 1.24,
      outfit: 'apron',
      eyeMode: hope > 0.2 ? 'star_eyes' : 'open',
      mouthMode: 'smile',
      leftArmRot: -0.65 * hope,
      rightArmRot: -0.65 * hope,
    });

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.16);
    ctx.restore();
  }
}

// ==================== CHAPTER 3 (v2 重設): 碎裂的夢想（只聚焦絲帶扯斷與失落！） ====================
class Ch3DressAndTearsScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    // Gentle emotional zoom-in toward Cinderella from 4s to 10s
    const zoom = lerp(1.02, 1.16, smoothstep(0.40, 0.96, p));
    const panX = lerp(0, 48, smoothstep(0.45, 0.95, p));
    this._beginStage(ctx, W, H, zoom, panX, lerp(0, -18, smoothstep(0.55, 0.95, p)));

    // Dusk manor wooden hall interior
    const bg = ctx.createLinearGradient(0, 0, 0, 900);
    bg.addColorStop(0, '#c098ae');
    bg.addColorStop(0.58, '#e3b8a2');
    bg.addColorStop(1, '#b68c72');
    ctx.fillStyle = bg;
    ctx.fillRect(-120, -120, 1840, 1140);
    ctx.fillStyle = '#ae8664';
    ctx.fillRect(-120, 695, 1840, 290);

    // 0-2s: grab; 2-4s: ribbon tears & pearls scatter; 4-6s: smile fades & looks down; 6-8s: bends to pick up ribbon; 8-10s: holds to chest, tears well
    const torn = p >= 0.22;
    const bendT = Math.sin(smoothstep(0.58, 0.82, p) * Math.PI);
    const holdChest = smoothstep(0.78, 0.94, p);
    const sisterExit = smoothstep(0.38, 0.56, p);

    if (p >= 0.22 && this.lastImpact < 1) {
      this.lastImpact = 1;
      this._spawnParticles(760, 565, 16, 'pearl');
      if (onSfx) onSfx('knock');
    }

    // Cinderella: pink_dress (0-2s) -> pink_dress_torn (2-10s)
    drawCinderellaPuppet(ctx, paper, {
      x: 720,
      y: 724 + bendT * 36,
      facing: 1,
      scale: 1.36,
      tilt: bendT * 0.22,
      headTilt: p > 0.42 && p < 0.84 ? 0.16 : 0.06 * holdChest,
      outfit: torn ? 'pink_torn' : 'pink',
      eyeMode: p < 0.24 ? 'happy' : p < 0.44 ? 'shock' : 'sad',
      mouthMode: p < 0.28 ? 'smile' : p < 0.44 ? 'ooh' : 'sad',
      leftArmRot: holdChest > 0.1 ? -0.65 * holdChest : bendT * 0.6 + 0.25,
      rightArmRot: holdChest > 0.1 ? -0.7 * holdChest : bendT * 0.7 - 0.25,
      prop: holdChest > 0.2 ? 'ribbon_chest' : null,
      tearDrop: p >= 0.80,
    });

    // Torn pink ribbon lying on wooden floor (2s to 7s until Cinderella picks it up!)
    if (p >= 0.24 && p < 0.76) {
      const fallT = easeOutCubic(smoothstep(0.24, 0.40, p));
      ctx.save();
      ctx.translate(lerp(790, 845, fallT), lerp(575, 718, fallT));
      ctx.strokeStyle = '#ee6f8c';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.quadraticCurveTo(0, -14, 42, 6);
      ctx.stroke();
      ctx.restore();
    }

    // Jealous stepsister grabs ribbon (0-2s), snatches it (2-4s), then exits right (4-6s)
    if (sisterExit < 0.98) {
      const sx = lerp(1040, 1520, easeInOutCubic(sisterExit));
      const reach = smoothstep(0.0, 0.22, p);
      drawFairytaleCharacter(ctx, paper, 'sister1', {
        x: sx,
        y: 726,
        facing: -1,
        scale: 1.3,
        armRot: lerp(-0.4, -1.35, reach),
      });
    }

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.16);
    ctx.restore();
  }
}

// ==================== CHAPTER 4 (v2 重設): 仙女教母首次現身（零南瓜／老鼠劇透！） ====================
class Ch4FairyArrivalScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    this._beginStage(ctx, W, H, lerp(1.02, 1.07, p), lerp(20, -16, p), 0);

    // Cozy dark moonlit garden sky so ONLY the two stage beams (Cinderella & Fairy) glow cleanly!
    const sky = ctx.createLinearGradient(0, 0, 0, 760);
    sky.addColorStop(0, '#121833');
    sky.addColorStop(0.65, '#253159');
    sky.addColorStop(1, '#36436e');
    ctx.fillStyle = sky;
    ctx.fillRect(-120, -120, 1840, 1140);
    this._drawNightStars(ctx, 0.9);
    drawPaperMoon(ctx, 1340, 165, 62, this.time);

    drawPaperBush(ctx, paper, 220, 680, 1.35, true);
    drawPaperBush(ctx, paper, 1360, 680, 1.35, true);
    ctx.fillStyle = '#384e3c';
    ctx.fillRect(-120, 680, 1840, 300);

    // Stone Fountain
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.roundRect(220, 560, 260, 120, 22);
        c.roundRect(318, 430, 64, 140, 12);
        c.ellipse(350, 425, 92, 26, 0, 0, Math.PI * 2);
      },
      { fill: '#dcd5c7', lineWidth: 3.6, edgeWidth: 10 }
    );

    // 0-2s: first golden sparks; 2-5s: spiral gathering beside fountain
    const spiralT = smoothstep(0.05, 0.56, p);
    const fairyAlpha = smoothstep(0.46, 0.80, p);
    const lookUp = smoothstep(0.76, 0.96, p);

    if (p > 0.20 && this.lastImpact < 1) {
      this.lastImpact = 1;
      this._spawnParticles(1020, 500, 18, 'star');
      if (onSfx) onSfx('sparkle');
    }
    if (p > 0.56 && this.lastImpact < 2) {
      this.lastImpact = 2;
      this._spawnParticles(1020, 480, 24, 'star');
      if (onSfx) onSfx('sparkle');
    }

    // Dynamic Theatrical Stage Spotlights on BOTH Cinderella (left) & Fairy Godmother (right)
    // Brighter on whoever is currently acting/speaking!
    const drawStageBeam = (bx, intensity, tint = '255, 246, 206') => {
      if (intensity <= 0.01) return;
      ctx.save();
      const grad = ctx.createLinearGradient(bx, 0, bx, 745);
      grad.addColorStop(0, `rgba(${tint}, ${(intensity * 0.55).toFixed(2)})`);
      grad.addColorStop(0.65, `rgba(${tint}, ${(intensity * 0.30).toFixed(2)})`);
      grad.addColorStop(1, `rgba(${tint}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx - 55, -120);
      ctx.lineTo(bx + 55, -120);
      ctx.lineTo(bx + 220, 745);
      ctx.lineTo(bx - 220, 745);
      ctx.closePath();
      ctx.fill();

      const pool = ctx.createRadialGradient(bx, 725, 16, bx, 725, 195);
      pool.addColorStop(0, `rgba(${tint}, ${(intensity * 0.55).toFixed(2)})`);
      pool.addColorStop(1, `rgba(${tint}, 0)`);
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(bx, 725, 195, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const cinBeamStrength = p < 0.35 ? 0.65 : lerp(0.36, 0.58, lookUp);
    const fairyBeamStrength = fairyAlpha * (p >= 0.35 && p < 0.82 ? 0.78 : 0.62);
    drawStageBeam(590, cinBeamStrength, '228, 242, 255');
    drawStageBeam(1020, fairyBeamStrength, '255, 242, 186');

    // Swirling golden stardust spiral (0-6s)
    if (spiralT > 0.02) {
      const spiralFade = 1 - smoothstep(0.68, 0.95, p) * 0.55;
      for (let i = 0; i < 14; i++) {
        const ang = this.time * 2.6 + i * 0.55;
        const rad = lerp(220, 48, spiralT) * (0.6 + (i % 4) * 0.16);
        const sx = 1020 + Math.cos(ang) * rad;
        const sy = 530 + Math.sin(ang) * rad * 0.72 - (i * 8);
        drawSparkleStar(ctx, sx, sy, 7 + (i % 3) * 4, '#fff29c', spiralT * spiralFade, ang);
      }
    }

    // 5-8s: Fairy Godmother gradually emerges with clear warm smiling face facing Cinderella!
    if (fairyAlpha > 0.02) {
      const hg = ctx.createRadialGradient(1020, 520, 20, 1020, 520, 320 * fairyAlpha);
      hg.addColorStop(0, `rgba(255, 242, 174, ${(0.58 * fairyAlpha).toFixed(2)})`);
      hg.addColorStop(1, 'rgba(255, 242, 174, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(1020, 520, 320 * fairyAlpha, 0, Math.PI * 2);
      ctx.fill();

      drawFairytaleCharacter(ctx, paper, 'fairy', {
        x: 1020,
        y: 724,
        hopY: Math.sin(this.time * 2.4) * 10,
        facing: -1,
        scale: 1.32,
        armRot: lerp(-0.35, -1.12, lookUp),
        wandGlow: 0.7 + Math.sin(this.time * 4) * 0.3,
        alpha: fairyAlpha,
        mood: 'happy',
      });
    }

    // Cinderella weeping by fountain (0-7.5s), then looking up warmly (clean bright eyes, NO stars above eyes!)
    drawCinderellaPuppet(ctx, paper, {
      x: 590,
      y: 726,
      facing: 1,
      scale: 1.3,
      headTilt: lerp(0.18, -0.06, lookUp),
      outfit: 'apron',
      eyeMode: lookUp > 0.45 ? 'open' : 'sad',
      mouthMode: lookUp > 0.45 ? 'smile' : 'sad',
      tearDrop: lookUp < 0.5,
      leftArmRot: lerp(0.3, -0.5, lookUp),
      rightArmRot: lerp(-0.2, -0.55, lookUp),
    });

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.14);
    ctx.restore();
  }
}

// ==================== CHAPTER 5 (v2 重設): 灰姑娘魔法變身與水晶鞋（第三次獨立魔法！） ====================
class Ch5PumpkinMagicScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    // 0-6s: full figure centered; 6-10s: camera glides smoothly down to highlight forming glass slippers!
    const feetFocus = smoothstep(0.58, 0.86, p);
    const camZoom = lerp(1.04, 1.24, feetFocus);
    const camPanY = lerp(0, -135, feetFocus);
    this._beginStage(ctx, W, H, camZoom, 0, camPanY);

    const sky = ctx.createLinearGradient(0, 0, 0, 780);
    sky.addColorStop(0, '#121833');
    sky.addColorStop(0.62, '#253159');
    sky.addColorStop(1, '#36436e');
    ctx.fillStyle = sky;
    ctx.fillRect(-120, -120, 1840, 1140);
    this._drawNightStars(ctx, 0.95);
    ctx.fillStyle = '#384e3c';
    ctx.fillRect(-120, 690, 1840, 290);

    // 0-2s: stardust spirals up from feet; 2-4s: sky-blue layers unfold; 4-6s: twirls in full starry gown; 6-8s: starlight condenses at feet; 8-10s: crystal slippers form!
    const riseT = smoothstep(0.0, 0.36, p);
    const gownBloom = smoothstep(0.20, 0.56, p);
    const twirlT = smoothstep(0.38, 0.62, p);
    const slipperForm = easeOutBack(smoothstep(0.70, 0.92, p));

    if (p > 0.22 && this.lastImpact < 1) {
      this.lastImpact = 1;
      this._spawnParticles(800, 560, 26, 'star');
      if (onSfx) onSfx('sparkle');
    }
    if (p > 0.76 && this.lastImpact < 2) {
      this.lastImpact = 2;
      this._spawnParticles(800, 710, 24, 'crystal');
      if (onSfx) onSfx('sparkle');
    }

    // Soft starlight pillar behind Cinderella
    const pillar = ctx.createRadialGradient(800, 560, 24, 800, 560, 280);
    pillar.addColorStop(0, 'rgba(220, 244, 255, 0.55)');
    pillar.addColorStop(0.55, 'rgba(255, 240, 178, 0.25)');
    pillar.addColorStop(1, 'rgba(220, 244, 255, 0)');
    ctx.fillStyle = pillar;
    ctx.beginPath();
    ctx.arc(800, 560, 280, 0, Math.PI * 2);
    ctx.fill();

    // Draw Cinderella's actual graceful legs, ankles & feet emerging beneath her lifted sky-blue gown hem!
    const drawCinderellaFeet = () => {
      ctx.save();
      ctx.fillStyle = '#fde2cf';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      // Left leg & foot
      ctx.beginPath();
      ctx.moveTo(748, 670);
      ctx.lineTo(742, 718);
      ctx.quadraticCurveTo(726, 732, 704, 734);
      ctx.quadraticCurveTo(698, 744, 720, 745);
      ctx.lineTo(766, 742);
      ctx.quadraticCurveTo(772, 732, 768, 718);
      ctx.lineTo(772, 670);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right leg & foot
      ctx.beginPath();
      ctx.moveTo(828, 670);
      ctx.lineTo(832, 718);
      ctx.quadraticCurveTo(828, 732, 834, 742);
      ctx.lineTo(880, 745);
      ctx.quadraticCurveTo(902, 744, 896, 734);
      ctx.quadraticCurveTo(874, 732, 858, 718);
      ctx.lineTo(852, 670);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // Show feet stepping out cleanly as camera focuses down (6-10s)
    if (p > 0.56) {
      drawCinderellaFeet();
    }

    drawCinderellaPuppet(ctx, paper, {
      x: 800,
      y: p > 0.56 ? lerp(720, 692, feetFocus) : 720,
      hopY: -Math.sin(twirlT * Math.PI) * 20,
      facing: 1,
      scale: 1.42,
      headTilt: smoothstep(0.76, 0.96, p) * 0.16,
      outfit: gownBloom > 0.15 ? 'gown' : 'apron',
      skirtBloom: gownBloom > 0.15 ? clamp(gownBloom, 0.2, 1) : 1,
      eyeMode: p > 0.78 ? 'happy' : 'open',
      mouthMode: p > 0.55 ? 'smile' : 'ooh',
      leftArmRot: -0.95 * gownBloom,
      rightArmRot: -0.95 * gownBloom,
      twirl: twirlT * 1.8,
    });

    // Rising golden stardust ribbon (0-6s)
    for (let i = 0; i < 12; i++) {
      const frac = ((i / 12) + this.time * 0.35) % 1;
      const sx = 800 + Math.cos(frac * Math.PI * 4 + i) * lerp(130, 80, frac);
      const sy = lerp(730, 360, frac * riseT);
      drawSparkleStar(ctx, sx, sy, 8 + (i % 3) * 4, i % 2 === 0 ? '#fff29c' : '#c6efff', (1 - feetFocus * 0.5) * 0.92);
    }

    // 6-10s: Starlight condenses around Cinderella's actual feet -> Sparkling Glass Slippers fitted snugly on her feet!
    if (p > 0.62) {
      const condenseGlow = smoothstep(0.62, 0.80, p);
      const fg = ctx.createRadialGradient(800, 735, 10, 800, 735, 185 * condenseGlow);
      fg.addColorStop(0, 'rgba(205, 245, 255, 0.72)');
      fg.addColorStop(1, 'rgba(205, 245, 255, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(800, 735, 185 * condenseGlow, 0, Math.PI * 2);
      ctx.fill();

      if (slipperForm > 0.02) {
        // Left glass slipper facing left onto left foot
        ctx.save();
        ctx.translate(736, 728);
        ctx.scale(-1, 1);
        drawGlassSlipperIcon(ctx, 0, 0, 0.76 * slipperForm, -0.04, 1.0, 0.65);
        ctx.restore();
        // Right glass slipper facing right onto right foot
        drawGlassSlipperIcon(ctx, 864, 728, 0.76 * slipperForm, -0.04, 1.0, 0.65);
      }
    }

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.14);
    ctx.restore();
  }
}

// ==================== CHAPTER 6 (v2 優化): 細膩情感互動的星光華爾滋 ====================
class Ch6PalaceWaltzScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    this._beginStage(ctx, W, H, lerp(1.01, 1.08, smoothstep(0, 1, p)), Math.sin(smoothstep(0.65, 1.0, p) * Math.PI * 2) * 32, 0);

    // Grand indoor candlelit palace ballroom
    const bg = ctx.createLinearGradient(0, 0, 0, 900);
    bg.addColorStop(0, '#3a335e');
    bg.addColorStop(0.58, '#6a5678');
    bg.addColorStop(1, '#d9b589');
    ctx.fillStyle = bg;
    ctx.fillRect(-120, -120, 1840, 1140);

    for (const wx of [260, 800, 1340]) {
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(wx - 125, 110, 250, 440, [125, 125, 8, 8]);
        },
        { fill: '#222f5c', lineWidth: 5, edgeWidth: 10 }
      );
      drawSparkleStar(ctx, wx - 40, 210, 8, '#fff4b0', 0.9);
      drawSparkleStar(ctx, wx + 46, 280, 10, '#fff4b0', 0.85);
    }

    ctx.fillStyle = '#e7cfa5';
    ctx.fillRect(-120, 650, 1840, 320);

    // Crystal Chandelier
    const chGlow = ctx.createRadialGradient(800, 160, 20, 800, 160, 340);
    chGlow.addColorStop(0, 'rgba(255, 240, 178, 0.55)');
    chGlow.addColorStop(1, 'rgba(255, 240, 178, 0)');
    ctx.fillStyle = chGlow;
    ctx.beginPath();
    ctx.arc(800, 160, 340, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2c95c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(800, -40);
    ctx.lineTo(800, 155);
    ctx.moveTo(640, 155);
    ctx.quadraticCurveTo(800, 210, 960, 155);
    ctx.stroke();
    for (const cx of [660, 730, 800, 870, 940]) drawSparkleStar(ctx, cx, 145, 14, '#fff9d0', 0.95);

    // 0-2s: Prince bows & extends hand; 2-4s: Cinderella shyly places hand; 4-6s: cute half-step misstep & blush; 6-8s: Prince slows & smiles encouragingly; 8-10s: relaxed twirl!
    const bowT = Math.sin(smoothstep(0.0, 0.22, p) * Math.PI);
    const joinT = smoothstep(0.18, 0.40, p);
    const misstepT = Math.sin(smoothstep(0.42, 0.60, p) * Math.PI);
    const spinT = smoothstep(0.76, 1.0, p);
    const centerX = 800 + Math.sin(spinT * Math.PI * 2) * 145;
    const gap = lerp(175, 86, joinT);

    if (p > 0.78 && this.lastImpact < 1) {
      this.lastImpact = 1;
      this._spawnParticles(800, 480, 18, 'star');
      if (onSfx) onSfx('sparkle');
    }

    drawFairytaleCharacter(ctx, paper, 'prince', {
      x: centerX + gap,
      y: 730,
      hopY: -Math.abs(Math.sin(this.time * 3.2)) * 12 * spinT,
      facing: -1,
      scale: 1.32,
      bow: -bowT,
      tilt: misstepT * -0.05,
      armRot: -0.95,
    });

    drawCinderellaPuppet(ctx, paper, {
      x: centerX - gap + misstepT * 18,
      y: 732,
      hopY: -Math.abs(Math.sin(this.time * 3.2)) * 14 * spinT,
      facing: 1,
      scale: 1.34,
      tilt: misstepT * 0.14,
      outfit: 'gown',
      eyeMode: misstepT > 0.35 ? 'shy' : p > 0.72 ? 'happy' : 'open',
      mouthMode: misstepT > 0.35 ? 'shy' : 'smile',
      blushBoost: p > 0.20 && p < 0.78 ? 0.75 : 0.2,
      leftArmRot: -0.92 * joinT,
      rightArmRot: -0.92 * joinT,
      twirl: spinT * 2.2,
    });

    for (let i = 0; i < 4; i++) {
      const np = (this.time * 0.32 + i * 0.25) % 1;
      drawMusicNote(ctx, 500 + i * 180, 540 - np * 210, 0.95, '#ffe48f', Math.sin(np * Math.PI));
    }

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.14);
    ctx.restore();
  }
}

// ==================== CHAPTER 7 (v2 重設): 奔下階梯與水晶鞋滑落（零魔法消失／王子劇透！） ====================
class Ch7MidnightSlipperScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    // 0-6s: follow stairs; 6-10s: gently zoom in onto the lone gleaming glass slipper on the marble step!
    const focusSlipper = smoothstep(0.62, 0.98, p);
    const camZoom = lerp(1.01, 1.24, focusSlipper);
    const camPanX = lerp(-15, -35, focusSlipper);
    const camPanY = lerp(0, -55, focusSlipper);
    this._beginStage(ctx, W, H, camZoom, camPanX, camPanY);

    const sky = ctx.createLinearGradient(0, 0, 0, 740);
    sky.addColorStop(0, '#131c3d');
    sky.addColorStop(1, '#314070');
    ctx.fillStyle = sky;
    ctx.fillRect(-120, -120, 1840, 1140);
    this._drawNightStars(ctx, 0.95);
    drawPaperMoon(ctx, 1340, 150, 60, this.time);

    // Grand Marble Palace Staircase
    for (let s = 0; s < 6; s++) {
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(-80, 410 + s * 68, 1760 - s * 130, 76, 8);
        },
        { fill: s % 2 === 0 ? '#f3ead8' : '#e4d7bf', lineWidth: 3.2, edgeWidth: 8 }
      );
    }

    // 0-2s: hurrying down stairs; 2-4s: slipper loosens; 4-6s: slipper slips off & tumbles lightly; 6-8s: anxious glance back; 8-10s: exits frame leaving ONLY lone gleaming slipper!
    const runFirst = smoothstep(0.0, 0.58, p);
    const exitRun = smoothstep(0.74, 0.94, p);
    const cx = lerp(290, 960, easeOutCubic(runFirst)) + exitRun * 760;
    const cy = lerp(475, 720, easeOutCubic(runFirst)) + exitRun * 140;
    const glanceBack = p >= 0.58 && p < 0.78;

    if (exitRun < 0.98) {
      drawCinderellaPuppet(ctx, paper, {
        x: cx,
        y: cy,
        hopY: glanceBack ? 0 : -Math.abs(Math.sin(this.time * 12)) * 20,
        facing: glanceBack ? -1 : 1,
        scale: 1.28,
        tilt: glanceBack ? -0.06 : 0.14,
        outfit: 'gown',
        eyeMode: 'shock',
        mouthMode: 'ooh',
        leftArmRot: -0.65,
        rightArmRot: 0.45,
      });
    }

    // Slipper detaching (2-4s) -> tumbling onto marble step (4-6s) -> gleaming alone in moonlight (6-10s)!
    if (p >= 0.24) {
      const tumbleT = easeOutCubic(smoothstep(0.36, 0.58, p));
      const sx = lerp(690, 825, tumbleT);
      const sy = lerp(635, 622, tumbleT) - Math.sin(tumbleT * Math.PI) * 34;
      const srot = lerp(-0.55, -0.06, tumbleT) + Math.sin(tumbleT * Math.PI) * 0.75;
      if (p >= 0.44 && this.lastImpact < 1) {
        this.lastImpact = 1;
        this._spawnParticles(825, 620, 20, 'crystal');
        if (onSfx) onSfx('sparkle');
      }
      drawGlassSlipperIcon(ctx, sx, sy, lerp(0.84, 1.06, focusSlipper), srot, 0.8 + focusSlipper * 0.6, focusSlipper * 0.5);
    }

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.14);
    ctx.restore();
  }
}

// ==================== CHAPTER 8: 閣樓門縫・小老鼠智送黃銅鎖匙（完整保留標竿設計） ====================
class Ch8MiceKeyRescueScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    this._beginStage(ctx, W, H, lerp(1.01, 1.08, p), 0, 0);

    const bg = ctx.createLinearGradient(0, 0, 0, 900);
    bg.addColorStop(0, '#ecd8b8');
    bg.addColorStop(0.7, '#d8bc93');
    bg.addColorStop(1, '#b48d61');
    ctx.fillStyle = bg;
    ctx.fillRect(-120, -120, 1840, 1140);
    drawWarmSunbeams(ctx, this.time, { count: 2, strength: 0.22 });
    ctx.fillStyle = '#ad8256';
    ctx.fillRect(-120, 690, 1840, 290);

    // Explicit 4-beat unlock choreography:
    // 0.25-0.60: Mice push key under door
    // 0.60-0.74: Key rises & inserts horizontally right into the brass keyhole!
    // 0.74-0.83: Key twists in keyhole (click + golden sparkles!)
    // 0.83-1.00: Wooden attic door swings wide open revealing warm golden morning sunlight!
    const pushT = easeInOutCubic(smoothstep(0.24, 0.58, p));
    const liftInsertT = easeInOutCubic(smoothstep(0.58, 0.74, p));
    const turnT = easeInOutCubic(smoothstep(0.74, 0.83, p));
    const doorOpenT = easeOutCubic(smoothstep(0.83, 0.98, p));

    if (p > 0.76 && this.lastImpact < 1) {
      this.lastImpact = 1;
      this._spawnParticles(1045, 456, 26, 'star');
      if (onSfx) onSfx('sparkle');
    }

    // Door frame + bright morning sunlight doorway behind the door
    ctx.save();
    ctx.translate(1140, 410);
    // Archway door frame
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.roundRect(-174, -304, 348, 600, [152, 152, 6, 6]);
      },
      { fill: '#6e492e', lineWidth: 5, edgeWidth: 12 }
    );
    // Warm sunlit hallway revealed as door swings open!
    const hallGrad = ctx.createLinearGradient(0, -280, 0, 290);
    hallGrad.addColorStop(0, '#fff9d8');
    hallGrad.addColorStop(1, '#ffe49e');
    ctx.fillStyle = hallGrad;
    ctx.beginPath();
    ctx.roundRect(-156, -286, 312, 574, [136, 136, 4, 4]);
    ctx.fill();

    // Swinging wooden attic door leaf (hinged on right edge x = +156!)
    ctx.save();
    ctx.translate(156, 0);
    ctx.scale(lerp(1.0, 0.16, doorOpenT), 1.0);
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.roundRect(-312, -286, 312, 574, [136, 136, 4, 4]);
      },
      { fill: '#8a5d3e', lineWidth: 5, edgeWidth: 0, shadow: false }
    );
    // Brass lock plate + crisp dark keyhole on the door!
    ctx.fillStyle = '#f2c755';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-274, 10, 42, 74, 10);
    ctx.fill();
    ctx.stroke();
    // Keyhole slot
    ctx.fillStyle = '#2d1c12';
    ctx.beginPath();
    ctx.arc(-253, 40, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-257, 44);
    ctx.lineTo(-249, 44);
    ctx.lineTo(-246, 68);
    ctx.lineTo(-260, 68);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Cinderella cheering as lock turns & door swings open!
    drawCinderellaPuppet(ctx, paper, {
      x: 540,
      y: 726,
      hopY: doorOpenT > 0.1 ? -Math.abs(Math.sin(this.time * 7)) * 18 : 0,
      facing: 1,
      scale: 1.32,
      outfit: 'apron',
      eyeMode: doorOpenT > 0.15 ? 'happy' : 'open',
      mouthMode: doorOpenT > 0.15 ? 'smile' : 'ooh',
      leftArmRot: doorOpenT > 0.15 ? -1.05 : -0.3,
      rightArmRot: liftInsertT > 0.1 && doorOpenT < 0.2 ? -0.95 : doorOpenT > 0.15 ? -1.05 : -0.5,
    });

    // Brass Key: slides under door (0.24-0.58) -> rises & inserts into keyhole (0.58-0.74) -> turns (0.74-0.83) -> swings with door!
    const baseKeyX = lerp(1240, 820, pushT);
    const keyX = liftInsertT > 0 ? lerp(baseKeyX, 995 + turnT * 18, liftInsertT) : baseKeyX;
    const keyY = liftInsertT > 0 ? lerp(690, 456, liftInsertT) : lerp(696, 690, pushT);
    if (doorOpenT < 0.72) {
      ctx.save();
      ctx.globalAlpha = clamp(1 - doorOpenT * 1.4, 0, 1);
      ctx.translate(keyX, keyY);
      ctx.rotate(turnT * Math.PI * 0.55);
      ctx.fillStyle = '#f8d05a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(-44, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-24, -6.5, 86, 13, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(34, 5, 10, 15);
      ctx.fillRect(50, 5, 10, 17);
      ctx.strokeRect(34, 5, 10, 15);
      ctx.strokeRect(50, 5, 10, 17);
      drawSparkleStar(ctx, -44, -28, 14, '#fff7b0', 0.95);
      ctx.restore();
    }

    // Little mice pushing key & cheering once unlocked!
    const mouseBaseX = lerp(1310, 895, pushT);
    drawCuteMouse(ctx, paper, mouseBaseX, 720, { scale: 1.18, facing: -1, shirt: '#e56f64', hopY: -Math.abs(Math.sin(this.time * 9)) * 14, tilt: -0.14 * (1 - liftInsertT) });
    drawCuteMouse(ctx, paper, mouseBaseX + 74, 726, { scale: 1.1, facing: -1, shirt: '#6ea278', hopY: -Math.abs(Math.sin(this.time * 9 + 1.2)) * 14, tilt: -0.12 * (1 - liftInsertT) });

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.16);
    ctx.restore();
  }
}

// ==================== CHAPTER 9 (v2 重設): 完美合腳＋掏出第二隻水晶鞋雙重滿足 ====================
class Ch9SlipperFitsScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt, onSfx) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    this._beginStage(ctx, W, H, lerp(1.06, 1.12, p), 0, lerp(-10, 16, smoothstep(0.55, 0.95, p)));

    // Warm sunlit indoor manor parlor
    const bg = ctx.createLinearGradient(0, 0, 0, 900);
    bg.addColorStop(0, '#faecc8');
    bg.addColorStop(0.68, '#f3dfb4');
    bg.addColorStop(1, '#d1ab7c');
    ctx.fillStyle = bg;
    ctx.fillRect(-120, -120, 1840, 1140);
    drawWarmSunbeams(ctx, this.time, { count: 3, strength: 0.24 });
    ctx.fillStyle = '#cfab7c';
    ctx.fillRect(-120, 680, 1840, 300);

    // 0-3s: slipper slides seamlessly onto foot; 3-5s: rainbow glow blooms; 5-7s: minister looks up astonished; 7-9s: draws 2nd slipper from pocket; 9-10s: BOTH gleam together!
    const slideT = easeOutCubic(smoothstep(0.0, 0.28, p));
    const rainbowT = smoothstep(0.28, 0.52, p);
    const ministerGasp = smoothstep(0.50, 0.68, p);
    const secondOut = easeOutBack(smoothstep(0.70, 0.90, p));
    const dualShine = smoothstep(0.86, 1.0, p);

    if (p > 0.30 && this.lastImpact < 1) {
      this.lastImpact = 1;
      this._spawnParticles(800, 585, 26, 'crystal');
      if (onSfx) onSfx('sparkle');
    }
    if (p > 0.76 && this.lastImpact < 2) {
      this.lastImpact = 2;
      this._spawnParticles(800, 420, 24, 'star');
      if (onSfx) onSfx('popup');
    }

    // Cinderella sitting gracefully on left-center
    drawCinderellaPuppet(ctx, paper, {
      x: 540,
      y: 722,
      facing: 1,
      scale: 1.36,
      outfit: 'apron',
      eyeMode: p > 0.35 ? 'happy' : 'open',
      mouthMode: 'smile',
      leftArmRot: -0.35,
      rightArmRot: secondOut > 0.05 ? lerp(-0.35, -1.35, secondOut) : -0.35,
    });

    // Royal Minister kneeling on right, looking up in delighted astonishment at 5-7s!
    drawFairytaleCharacter(ctx, paper, 'herald', {
      x: 1120,
      y: 724,
      facing: -1,
      scale: 1.3,
      tilt: lerp(0.14, -0.05, ministerGasp),
      armRot: -0.65,
      eyeSurprise: ministerGasp > 0.35,
    });

    // Velvet cushion & First Fitted Glass Slipper with rainbow moonlight glow
    ctx.save();
    ctx.translate(820, 628);
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.ellipse(0, 26, 98, 34, 0, 0, Math.PI * 2);
      },
      { fill: '#b83c54', lineWidth: 4, edgeWidth: 10 }
    );
    drawGlassSlipperIcon(ctx, lerp(64, -18, slideT), -18, 1.24, -0.05, 0.85, rainbowT);
    ctx.restore();

    // Beat 4-5 (7-10s): Second matching Glass Slipper drawn from pocket -> BOTH gleaming side by side!
    if (secondOut > 0.02) {
      const s2x = lerp(600, 880, secondOut);
      const s2y = lerp(580, 420, secondOut);
      drawGlassSlipperIcon(ctx, s2x, s2y, 1.22 * secondOut, 0.12, 1.0, 0.65 + dualShine * 0.5);
      if (dualShine > 0.05) {
        drawSparkleStar(ctx, 790, 505, 22 * dualShine, '#fff9c4', dualShine);
        drawSparkleStar(ctx, 945, 375, 18 * dualShine, '#d2f4ff', dualShine);
      }
    }

    this._updateParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.16);
    ctx.restore();
  }
}

// ==================== CHAPTER 10 (v2 重設): 溫馨星夜收尾與睡前情緒平復 ====================
class Ch10StarlitFinaleScene extends BaseCinderellaScene {
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = this._ensurePaper(ctx);
    // 7-10s: slow, peaceful camera pullback as palace & bridge melt into calm starry night
    const pullback = smoothstep(0.68, 1.0, p);
    const camZoom = lerp(1.12, 0.96, pullback);
    const camPanY = lerp(38, -24, pullback);
    this._beginStage(ctx, W, H, camZoom, 0, camPanY);

    // 3-5s: warm twilight slowly dissolves into serene deep starry blue!
    const nightT = smoothstep(0.28, 0.56, p);
    const sky = ctx.createLinearGradient(0, 0, 0, 780);
    const r0 = Math.round(lerp(82, 24, nightT));
    const g0 = Math.round(lerp(66, 36, nightT));
    const b0 = Math.round(lerp(116, 76, nightT));
    const r1 = Math.round(lerp(222, 62, nightT));
    const g1 = Math.round(lerp(168, 78, nightT));
    const b1 = Math.round(lerp(162, 126, nightT));
    sky.addColorStop(0, `rgb(${r0}, ${g0}, ${b0})`);
    sky.addColorStop(1, `rgb(${r1}, ${g1}, ${b1})`);
    ctx.fillStyle = sky;
    ctx.fillRect(-160, -160, 1920, 1220);

    // 5-7s: stars light up gently one by one & crescent paper moon rises softly!
    const starsReveal = smoothstep(0.45, 0.78, p);
    this._drawNightStars(ctx, 0.35 + starsReveal * 0.65, 0.15 + starsReveal * 0.85, true);
    const moonRise = easeOutCubic(smoothstep(0.48, 0.76, p));
    if (moonRise > 0.02) {
      drawPaperMoon(ctx, 1290, lerp(310, 155, moonRise), 66, this.time * 0.45);
    }

    // Moonlit arched bridge silhouette in distant foreground/midground
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.moveTo(80, 720);
        c.quadraticCurveTo(320, 560, 560, 720);
        c.lineTo(560, 760);
        c.lineTo(80, 760);
        c.closePath();
      },
      { fill: '#c8bfb0', lineWidth: 3.4, edgeWidth: 8 }
    );

    // Warmly glowing Fairytale Palace Spires
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.roundRect(540, 320, 520, 380, 12);
        c.moveTo(600, 320);
        c.lineTo(675, 150);
        c.lineTo(750, 320);
        c.moveTo(850, 320);
        c.lineTo(925, 150);
        c.lineTo(1000, 320);
        c.moveTo(715, 320);
        c.lineTo(800, 95);
        c.lineTo(885, 320);
        c.closePath();
      },
      { fill: '#f0e6d2', lineWidth: 4, edgeWidth: 10 }
    );
    ctx.fillStyle = '#ffe088';
    for (const wx of [625, 770, 915]) {
      ctx.beginPath();
      ctx.roundRect(wx, 420, 58, 108, [29, 29, 4, 4]);
      ctx.fill();
    }

    ctx.fillStyle = '#d9ccb4';
    ctx.fillRect(-160, 680, 1920, 320);
    drawPaperBush(ctx, paper, 200, 700, 1.3, true);
    drawPaperBush(ctx, paper, 1400, 700, 1.3, true);

    // 0-5s: Cinderella starts on the LEFT and Prince starts on the RIGHT, slowly walking toward each other!
    const approachT = easeInOutCubic(smoothstep(0.02, 0.54, p));
    const isWalking = p > 0.02 && p < 0.54;
    const walkBob = isWalking ? -Math.abs(Math.sin(this.time * 4.2)) * 8 : Math.sin(this.time * 1.3) * 3;
    const cinX = lerp(475, 732, approachT);
    const princeX = lerp(1125, 868, approachT);

    drawCinderellaPuppet(ctx, paper, {
      x: cinX,
      y: 734,
      hopY: walkBob,
      facing: 1,
      scale: 1.24,
      outfit: 'finale',
      eyeMode: 'happy',
      mouthMode: 'smile',
      leftArmRot: lerp(-0.25, -0.45, approachT),
      rightArmRot: lerp(-0.35, -0.72, approachT),
    });
    drawFairytaleCharacter(ctx, paper, 'prince', {
      x: princeX,
      y: 732,
      hopY: walkBob,
      facing: -1,
      scale: 1.22,
      armRot: lerp(-0.35, -0.72, approachT),
      mood: 'happy',
    });

    // Little mice & bluebird nestled calmly beside them (no frantic hopping!)
    const gentleBreathe = Math.sin(this.time * 1.3) * 3;
    drawCuteMouse(ctx, paper, lerp(340, 580, approachT), 738, { scale: 1.0, facing: 1, shirt: '#e56f64', hopY: gentleBreathe * 0.5 });
    drawCuteMouse(ctx, paper, lerp(1260, 1020, approachT), 738, { scale: 0.98, facing: -1, shirt: '#6ea278', hopY: gentleBreathe * 0.5 });
    drawBluebird(ctx, lerp(420, 648, approachT), 536 + gentleBreathe, { scale: 1.12, facing: 1, wingPhase: this.time * 1.4 });

    applyFullPaperPass(ctx, paper, 0.14);
    ctx.restore();
  }
}

export const PUPPET_SCENES = {
  ch1_hearth_friends: new Ch1HearthFriendsScene(),
  ch2_royal_invitation: new Ch2RoyalInvitationScene(),
  ch3_dress_and_tears: new Ch3DressAndTearsScene(),
  ch4_fairy_arrival: new Ch4FairyArrivalScene(),
  ch5_pumpkin_magic: new Ch5PumpkinMagicScene(),
  ch6_palace_waltz: new Ch6PalaceWaltzScene(),
  ch7_midnight_slipper: new Ch7MidnightSlipperScene(),
  ch8_mice_key_rescue: new Ch8MiceKeyRescueScene(),
  ch9_slipper_fits: new Ch9SlipperFitsScene(),
  ch10_starlit_finale: new Ch10StarlitFinaleScene(),
};
