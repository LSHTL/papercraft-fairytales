// 《三隻小豬》全 10 章專屬 10 秒手繪水彩紙雕 60fps 單幕動畫集
// 每一章均聚焦於單一核心高光情節、與 3D 紙雕繪本完全一致的可愛溫馨手繪風格、流暢彈性物理與真實水彩紙紋
import {
  INK,
  PAPER_EDGE,
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
  dampedSpring,
  springImpulse,
  getSharedPaperCanvas,
  drawHandPaintedCutout,
  drawPencilHatching,
  applyFullPaperPass,
  drawWarmSunbeams,
  drawPaperCloud,
  drawPaperTree,
  drawPineTree,
  drawPaperBush,
  drawCuteMushroom,
  drawPaperMoon,
  drawCutePig,
  drawCuteWolf,
  drawFarmhouse,
  drawStickCabin,
  drawBrickHouse,
  drawWindGusts,
  drawInhaleLines,
} from '../../ui/puppetKit.js?v=20';

// Shared hand-painted watercolor straw bundle sprite (loaded once for Ch 3 & Ch 6!)
const SHARED_STRAW_BUNDLE = new Image();
SHARED_STRAW_BUNDLE.src = './assets/cutscenes/three-little-pigs/ch3/straw_bundle.png';

function drawStrawBundleImg(ctx, paperPat, w = 104, rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  if (SHARED_STRAW_BUNDLE.complete && SHARED_STRAW_BUNDLE.naturalWidth > 0) {
    const h = w * (SHARED_STRAW_BUNDLE.naturalHeight / SHARED_STRAW_BUNDLE.naturalWidth);
    ctx.shadowColor = 'rgba(84, 54, 28, 0.22)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.drawImage(SHARED_STRAW_BUNDLE, -w * 0.5, -h * 0.5, w, h);
  } else {
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.ellipse(0, 0, w * 0.44, w * 0.2, 0, 0, Math.PI * 2);
      },
      { fill: '#f3cb5e', lineWidth: 3, edgeWidth: 8 }
    );
  }
  ctx.restore();
}

// Reusable Straw Cottage renderer supporting both building (Ch 3) and blowing apart (Ch 6)!
function drawStrawCottage(ctx, paperPat, {
  cx,
  groundY,
  buildLevel = 1,
  roofDrop = 1,
  doorPop = 1,
  squashX = 1,
  squashY = 1,
  shakeX = 0,
  collapse = 0,
  time = 0,
}) {
  if (buildLevel <= 0.01 && roofDrop <= 0.01) return;
  ctx.save();
  ctx.translate(cx + shakeX, groundY);

  const sh = clamp(buildLevel * 1.4, 0, 1) * (1 - collapse * 0.65);
  ctx.fillStyle = 'rgba(92, 62, 36, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 162 * sh, 24 * sh, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(squashX, squashY);

  const wallW = 256;
  const maxWallH = 158;
  const curH = maxWallH * clamp(buildLevel, 0, 1);

  if (curH > 6) {
    ctx.save();
    ctx.translate(collapse * 82, collapse * 32);
    ctx.rotate(collapse * 0.58);
    ctx.globalAlpha = clamp(1 - collapse * 0.65);

    const wg = ctx.createLinearGradient(-wallW * 0.4, -curH, wallW * 0.4, 0);
    wg.addColorStop(0, '#fce699');
    wg.addColorStop(0.55, '#ecc45d');
    wg.addColorStop(1, '#d39f3d');
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.roundRect(-wallW * 0.5, -curH, wallW, curH, [12, 12, 6, 6]);
      },
      { fill: wg, lineWidth: 4.2, edgeWidth: 14, shadow: true, paperAlpha: 0.34 }
    );
    ctx.strokeStyle = 'rgba(132, 82, 28, 0.38)';
    ctx.lineWidth = 2.0;
    for (let sx = -wallW * 0.43; sx <= wallW * 0.43; sx += 14) {
      ctx.beginPath();
      ctx.moveTo(sx, -8);
      ctx.quadraticCurveTo(sx + Math.sin(sx * 0.3) * 3, -curH * 0.5, sx + Math.cos(sx) * 2.5, -curH + 8);
      ctx.stroke();
    }
    if (curH > 60) {
      ctx.strokeStyle = '#a86b34';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-wallW * 0.48, -56);
      ctx.lineTo(wallW * 0.48, -56);
      ctx.stroke();
    }
    ctx.fillStyle = '#9f6c43';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-wallW * 0.5 + 2, -curH + 2, 15, curH - 4, 4);
    ctx.roundRect(wallW * 0.5 - 17, -curH + 2, 15, curH - 4, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (doorPop > 0.01 && collapse < 0.7) {
    const ds = easeOutBack(doorPop, 1.55);
    ctx.save();
    ctx.globalAlpha = clamp(1 - collapse * 1.5);
    ctx.translate(-42 + collapse * 40, collapse * 16);
    ctx.rotate(collapse * 0.45);
    ctx.scale(ds, ds);
    const dg = ctx.createLinearGradient(0, -106, 0, 0);
    dg.addColorStop(0, '#c28654');
    dg.addColorStop(1, '#8d562f');
    ctx.fillStyle = dg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(-34, -70);
    ctx.arc(0, -70, 34, Math.PI, 0, false);
    ctx.lineTo(34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8d774';
    ctx.beginPath();
    ctx.arc(20, -46, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp(1 - collapse * 1.5);
    ctx.translate(58 + collapse * 65, -78 - collapse * 22);
    ctx.rotate(collapse * 0.7);
    ctx.scale(ds, ds);
    const wg = ctx.createRadialGradient(-5, -5, 4, 0, 0, 30);
    wg.addColorStop(0, '#fff9d6');
    wg.addColorStop(0.7, '#fbd273');
    wg.addColorStop(1, '#e09d42');
    ctx.fillStyle = wg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8b5732';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.moveTo(0, -26);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.fillStyle = '#b47747';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-24, 24, 48, 12, 5);
    ctx.fill();
    ctx.stroke();
    for (const [fx, col] of [[-13, '#f38c84'], [0, '#ffe378'], [13, '#f38c84']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx, 21, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (roofDrop > 0.01) {
    const rt = clamp(roofDrop, 0, 1);
    const dropY = (1 - easeOutCubic(rt)) * -185;
    const bounce = rt > 0.68 ? springImpulse((rt - 0.68) / 0.32, 16, 6) * -12 : 0;
    ctx.save();
    ctx.translate(collapse * 220, -maxWallH + dropY + bounce - Math.sin(collapse * Math.PI) * 95 + collapse * 135);
    ctx.rotate(collapse * 1.1);
    ctx.globalAlpha = clamp(1 - collapse * 0.55);

    const rfG = ctx.createLinearGradient(-90, -135, 90, 24);
    rfG.addColorStop(0, '#fff5b8');
    rfG.addColorStop(0.45, '#f5ce5c');
    rfG.addColorStop(1, '#d6972e');
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(0, -130);
        c.quadraticCurveTo(86, -66, 164, 16);
        for (let i = 6; i >= -6; i--) {
          const ex = (i / 6) * 158;
          const ey = 16 + (Math.abs(i) % 2 === 0 ? 11 : 1);
          c.lineTo(ex, ey);
        }
        c.quadraticCurveTo(-86, -66, 0, -130);
        c.closePath();
      },
      { fill: rfG, lineWidth: 4.4, edgeWidth: 14, shadow: true, paperAlpha: 0.35 }
    );
    ctx.strokeStyle = 'rgba(130, 80, 24, 0.42)';
    ctx.lineWidth = 2.0;
    for (let k = -6; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 5, -112 + Math.abs(k) * 4);
      ctx.quadraticCurveTo(k * 13, -46, k * 23, 13);
      ctx.stroke();
    }
    const tuftSway = Math.sin(time * 3.5) * 3;
    ctx.fillStyle = '#fae178';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-14, -124);
    ctx.quadraticCurveTo(tuftSway, -156, 14, -124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc6047';
    ctx.beginPath();
    ctx.roundRect(-16, -131, 32, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Base class providing shared 1600x900 virtual stage, watercolor paper pattern, particles & camera helper
class BasePuppetScene {
  constructor() {
    this.paperPat = null;
    this.time = 0;
    this.lastImpactId = -1;
    this.particles = [];
  }

  reset() {
    this.time = 0;
    this.lastImpactId = -1;
    this.particles = [];
  }

  _ensurePaper(ctx) {
    if (!this.paperPat) {
      this.paperPat = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    }
    return this.paperPat;
  }

  _spawnParticles(x, y, count, kind, vxBias = 0) {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
      const spd = 110 + Math.random() * 230;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd + vxBias + (Math.random() - 0.5) * 70,
        vy: Math.sin(ang) * spd - 45,
        life: 1.0,
        decay: kind === 'steam' ? 0.55 + Math.random() * 0.35 : 0.85 + Math.random() * 0.65,
        size: kind === 'steam' ? 28 + Math.random() * 34 : kind === 'wood' ? 14 + Math.random() * 14 : 9 + Math.random() * 10,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        kind,
      });
    }
  }

  _updateAndDrawParticles(ctx, dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const b = this.particles[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.kind === 'steam') {
        b.vy -= 140 * dt;
        b.size += 28 * dt;
      } else if (b.kind === 'heart' || b.kind === 'star' || b.kind === 'zzz') {
        b.vy -= 22 * dt;
      } else {
        b.vy += 340 * dt;
      }
      b.rot += b.vrot * dt;
      b.life -= b.decay * dt;
      if (b.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.globalAlpha = clamp(b.life);
      if (b.kind === 'steam') {
        const sg = ctx.createRadialGradient(0, 0, b.size * 0.2, 0, 0, b.size);
        sg.addColorStop(0, 'rgba(255, 250, 238, 0.92)');
        sg.addColorStop(0.65, 'rgba(255, 224, 190, 0.55)');
        sg.addColorStop(1, 'rgba(255, 210, 175, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, b.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.kind === 'star') {
        ctx.rotate(b.rot);
        ctx.fillStyle = '#ffe56e';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.size, b.size * 0.34, 0, 0, Math.PI * 2);
        ctx.ellipse(0, 0, b.size * 0.34, b.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (b.kind === 'heart') {
        ctx.fillStyle = '#f28b8c';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        const s = b.size * 0.65;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.8, -s * 1.3, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.8, -s * 1.3, s * 1.4, -s * 0.2, 0, s);
        ctx.fill();
        ctx.stroke();
      } else if (b.kind === 'wood') {
        ctx.rotate(b.rot);
        ctx.fillStyle = '#bd8352';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-b.size * 0.55, -b.size * 0.22, b.size * 1.1, b.size * 0.44, 3);
        ctx.fill();
        ctx.stroke();
      } else if (b.kind === 'brick_dust') {
        ctx.rotate(b.rot);
        ctx.fillStyle = '#e5886c';
        ctx.beginPath();
        ctx.arc(0, 0, b.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Golden straw confetti
        ctx.rotate(b.rot);
        ctx.fillStyle = '#f8d568';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-b.size * 0.5, -b.size * 0.18, b.size, b.size * 0.36, 3);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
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

  _drawPastoralBackdrop(ctx, paperPat, { skyTop, skyBot, hillFar, hillNear, dusk = false, camPanX = 0 }) {
    const skyG = ctx.createLinearGradient(0, 0, 0, 740);
    skyG.addColorStop(0, skyTop);
    skyG.addColorStop(1, skyBot);
    ctx.fillStyle = skyG;
    ctx.fillRect(-160, -160, 1920, 1220);

    const drift = this.time * 11;
    const cloudTint = dusk ? 'dusk' : 'day';
    drawPaperCloud(ctx, paperPat, ((240 + drift) % 1800) - 100, 148, 1.0, cloudTint);
    drawPaperCloud(ctx, paperPat, ((860 + drift * 0.7) % 1800) - 100, 118, 0.85, cloudTint);
    drawPaperCloud(ctx, paperPat, ((1390 + drift * 0.9) % 1800) - 100, 174, 0.96, cloudTint);

    ctx.save();
    ctx.translate(-camPanX * 0.25, 0);
    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(-160, 760);
        c.bezierCurveTo(220, 445, 620, 455, 980, 520);
        c.bezierCurveTo(1300, 580, 1500, 450, 1780, 495);
        c.lineTo(1780, 780);
        c.lineTo(-160, 780);
        c.closePath();
      },
      { fill: hillFar, stroke: 'rgba(84, 62, 42, 0.34)', lineWidth: 2.8, edgeWidth: 12, shadow: true }
    );
    ctx.restore();

    drawHandPaintedCutout(
      ctx,
      paperPat,
      (c) => {
        c.beginPath();
        c.moveTo(-160, 650);
        c.quadraticCurveTo(800, 592, 1760, 655);
        c.lineTo(1760, 980);
        c.lineTo(-160, 980);
        c.closePath();
      },
      { fill: hillNear, stroke: 'rgba(84, 62, 38, 0.4)', lineWidth: 3.0, edgeWidth: 14, shadow: true }
    );
  }
}

// =========================================================================
// CHAPTER 1: 山谷裡的小農舍 — 溫馨農舍與三兄弟迥異性格 (10s)
// =========================================================================
class Ch1ValleyMorningScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const camZoom = lerp(1.01, 1.06, smoothstep(0.0, 0.85, p));
    const camPanX = lerp(22, -24, smoothstep(0.0, 1.0, p));

    this._beginStage(ctx, W, H, camZoom, camPanX, 0);
    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#f5e2b4',
      skyBot: '#fdf6e4',
      hillFar: '#d2df9e',
      hillNear: '#b4cc72',
      camPanX,
    });

    const groundY = 735;
    const sway = Math.sin(this.time * 1.5) * 0.025;
    drawPaperTree(ctx, paper, 185, 635, 0.92, 'blossom', sway);
    drawPaperTree(ctx, paper, 1410, 620, 0.88, 'meadow', -sway);

    // Warm farmhouse centered-back with rising smoke
    drawFarmhouse(ctx, paper, { cx: 790, groundY: 660, scale: 0.92, time: this.time });
    drawPaperBush(ctx, paper, 120, groundY - 12, 0.88, true);
    drawPaperBush(ctx, paper, 1470, groundY - 10, 0.92, true);

    // Mother Pig smiling warmly by the porch waving gently!
    drawCutePig(ctx, paper, 'mom', {
      x: 645,
      y: 668,
      scale: 0.84,
      facing: 1,
      eyeMode: 'happy',
      mouthMode: 'smile',
      leftArmRot: -1.7 + Math.sin(this.time * 3.5) * 0.35,
      rightArmRot: 0.4,
      boil,
    });

    // --- PIG 1 (Left, under blossom tree): Napping cozily with floating "Zzz"! ---
    const napBreath = Math.sin(this.time * 2.6);
    drawCutePig(ctx, paper, 0, {
      x: 330,
      y: groundY + 12,
      scale: 1.15,
      facing: 1,
      squashY: 1 + napBreath * 0.04,
      squashX: 1 - napBreath * 0.03,
      tilt: -0.14,
      eyeMode: 'sleep',
      mouthMode: 'ooh',
      hatTilt: -0.18 + napBreath * 0.04,
      boil,
    });
    // Floating watercolor Zzz letters
    for (let k = 0; k < 3; k++) {
      const zt = (this.time * 0.55 + k * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = Math.sin(zt * Math.PI) * 0.85;
      ctx.fillStyle = '#6f4e37';
      ctx.font = `700 ${Math.round(18 + zt * 14)}px Georgia, serif`;
      ctx.fillText('Z', 375 + Math.sin(zt * 5) * 14 + zt * 32, groundY - 115 - zt * 88);
      ctx.restore();
    }

    // --- PIG 2 (Center): Lively hopping & chasing a fluttering pastel butterfly! ---
    const hopCycle = this.time * 6.5;
    const p2X = 760 + Math.sin(this.time * 1.6) * 115;
    const p2Facing = Math.cos(this.time * 1.6) >= 0 ? 1 : -1;
    const p2Hop = Math.abs(Math.sin(hopCycle));
    drawCutePig(ctx, paper, 1, {
      x: p2X,
      y: groundY + 16,
      hopY: -p2Hop * 42,
      facing: p2Facing,
      scale: 1.15,
      squashY: 1 + (p2Hop - 0.3) * 0.14,
      squashX: 1 - (p2Hop - 0.3) * 0.09,
      legPhase: hopCycle,
      leftArmRot: -2.0 + Math.sin(hopCycle) * 0.5,
      rightArmRot: 1.8 - Math.sin(hopCycle) * 0.5,
      eyeMode: 'happy',
      mouthMode: 'laugh',
      boil,
    });
    // Cute fluttering butterfly ahead of Pig 2
    const bfX = p2X + p2Facing * 92;
    const bfY = groundY - 135 + Math.sin(this.time * 5.2) * 28;
    const wingFlap = Math.abs(Math.sin(this.time * 16));
    ctx.save();
    ctx.translate(bfX, bfY);
    ctx.fillStyle = '#ffe082';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-8, -4, 13 * wingFlap + 3, 10, -0.3, 0, Math.PI * 2);
    ctx.ellipse(8, -4, 13 * wingFlap + 3, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // --- PIG 3 (Right): Carefully stacking wooden toy blocks into a neat little house! ---
    const blocksBuilt = clamp(Math.floor(p * 4.5), 0, 4);
    const blockColors = ['#d97458', '#f2cf69', '#799f62', '#6a8eb8'];
    for (let b = 0; b < blocksBuilt; b++) {
      const bx = 1260 + (b % 2 === 0 ? -18 : 18) * (b < 2 ? 1 : 0);
      const by = groundY + 12 - Math.floor(b / 2) * 32 - (b === 3 ? 28 : 0);
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          if (b === 3) {
            // Little triangle roof block!
            c.moveTo(bx, by - 36);
            c.lineTo(bx + 36, by);
            c.lineTo(bx - 36, by);
            c.closePath();
          } else {
            c.roundRect(bx - 20, by - 30, 40, 30, 5);
          }
        },
        { fill: blockColors[b], lineWidth: 3.0, edgeWidth: 7, shadow: true }
      );
      if (this.lastImpactId < b + 1) {
        this.lastImpactId = b + 1;
        this._spawnParticles(bx, by - 20, 7, 'star');
        if (onSfx) onSfx('sparkle');
      }
    }
    const p3Bob = Math.sin(this.time * 4.2) * 0.06;
    drawCutePig(ctx, paper, 2, {
      x: 1140,
      y: groundY + 16,
      scale: 1.15,
      facing: 1,
      tilt: p3Bob,
      leftArmRot: -1.1 + Math.sin(this.time * 4.2) * 0.45,
      rightArmRot: -0.6,
      eyeMode: p > 0.78 ? 'happy' : 'sparkle',
      mouthMode: 'smile',
      boil,
    });

    this._updateAndDrawParticles(ctx, dt);
    drawWarmSunbeams(ctx, this.time, { strength: 0.22 });
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 2: 告別媽媽，踏上旅程 — 揮手道別與快樂啟程 (10s)
// =========================================================================
class Ch2FarewellJourneyScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const camZoom = lerp(1.04, 1.0, smoothstep(0.15, 0.95, p));
    const camPanX = lerp(35, -35, smoothstep(0.1, 0.95, p));

    this._beginStage(ctx, W, H, camZoom, camPanX, 0);
    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#f5e1af',
      skyBot: '#fcf3db',
      hillFar: '#cddc99',
      hillNear: '#b0c96f',
      camPanX,
    });

    const groundY = 735;
    const sway = Math.sin(this.time * 1.4) * 0.025;
    drawPaperTree(ctx, paper, 115, 630, 0.9, 'blossom', sway);
    drawPaperTree(ctx, paper, 1465, 610, 0.85, 'warm', -sway);

    // Winding cream country lane stretching to right
    ctx.fillStyle = '#f3e1b9';
    ctx.beginPath();
    ctx.moveTo(260, 748);
    ctx.quadraticCurveTo(820, 680, 1740, 738);
    ctx.lineTo(1740, 825);
    ctx.quadraticCurveTo(820, 760, 220, 820);
    ctx.closePath();
    ctx.fill();

    // Mother Pig's farmhouse on the left
    drawFarmhouse(ctx, paper, { cx: 300, groundY: 695, scale: 0.98, time: this.time });
    drawPaperBush(ctx, paper, 108, groundY + 18, 0.85, true);

    // Mother Pig waving warm handkerchief + floating hearts!
    const wave = Math.sin(this.time * 5.2);
    if (p > 0.12 && this.lastImpactId < 1) {
      this.lastImpactId = 1;
      this._spawnParticles(455, 590, 5, 'heart');
      if (onSfx) onSfx('sparkle');
    }
    if (p > 0.55 && this.lastImpactId < 2) {
      this.lastImpactId = 2;
      this._spawnParticles(455, 590, 6, 'heart');
    }
    drawCutePig(ctx, paper, 'mom', {
      x: 420,
      y: groundY + 8,
      scale: 1.12,
      facing: 1,
      eyeMode: 'happy',
      mouthMode: 'smile',
      leftArmRot: -2.2 + wave * 0.45,
      rightArmRot: 0.45,
      prop: 'hanky',
      boil,
    });

    // All 3 Brothers with polka-dot travel packs: Pause to wave goodbye (0..0.38), then hop happily down the road (0.38..1.0)!
    const walkT = smoothstep(0.32, 1.0, p);
    const waveMode = p < 0.46;
    const baseXs = [690, 845, 1000];
    for (let idx = 0; idx < 3; idx++) {
      const px = baseXs[idx] + walkT * 460;
      const hopPhase = this.time * 7.2 + idx * 1.1;
      const hop = waveMode ? Math.abs(Math.sin(this.time * 3.5 + idx)) * 14 : Math.abs(Math.sin(hopPhase)) * 32;
      const lookBack = p < 0.44 || (p > 0.62 && p < 0.78);
      drawCutePig(ctx, paper, idx, {
        x: px,
        y: groundY + 22 + (idx % 2) * 8,
        hopY: -hop,
        facing: lookBack ? -1 : 1,
        scale: 1.14,
        squashY: 1 + (hop / 34) * 0.1,
        squashX: 1 - (hop / 34) * 0.06,
        legPhase: waveMode ? 0 : hopPhase,
        leftArmRot: lookBack ? -2.3 + Math.sin(this.time * 6 + idx) * 0.45 : -0.7,
        rightArmRot: -0.5,
        hatBounce: hop * 0.25,
        eyeMode: 'happy',
        mouthMode: 'laugh',
        prop: 'travel_pack',
        boil,
      });
    }

    this._updateAndDrawParticles(ctx, dt);
    drawWarmSunbeams(ctx, this.time, { strength: 0.22 });
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 3: 越過木橋與稻草屋 — 豬大哥用稻草起房子 (10s)
// =========================================================================
class Ch3StrawBuildScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const camZoom = lerp(1.01, 1.055, smoothstep(0.0, 0.72, p)) - lerp(0, 0.035, smoothstep(0.76, 1.0, p));
    const camPanX = lerp(24, -18, smoothstep(0.05, 0.85, p));

    this._beginStage(ctx, W, H, camZoom, camPanX, 0);
    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#f3dda6',
      skyBot: '#fdf6e4',
      hillFar: '#d2df9e',
      hillNear: '#b7ce73',
      camPanX,
    });

    const groundY = 724;
    const hayX = 365;
    const houseX = 1045;
    const treeSway = Math.sin(this.time * 1.5) * 0.025;
    drawPaperTree(ctx, paper, 165, 595, 0.82, 'blossom', treeSway);
    drawPaperTree(ctx, paper, 695, 580, 0.72, 'meadow', -treeSway * 0.9);
    drawPaperTree(ctx, paper, 1425, 585, 0.86, 'warm', treeSway * 1.1);

    // Sunny cream dirt clearing
    ctx.fillStyle = '#f3e1b9';
    ctx.beginPath();
    ctx.ellipse(800, groundY + 26, 680, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPaperBush(ctx, paper, 145, groundY - 18, 0.9, true);
    drawPaperBush(ctx, paper, 1455, groundY - 16, 0.95, true);

    // Golden Haystack + genuine hand-painted watercolor straw bundles
    const hayRemain = lerp(1.0, 0.65, smoothstep(0.18, 0.6, p));
    const hayBob = p > 0.18 && p < 0.62 ? Math.sin(this.time * 13) * 0.025 : 0;
    ctx.save();
    ctx.translate(hayX, groundY + 4);
    ctx.scale(hayRemain + hayBob, hayRemain - hayBob);
    const hayG = ctx.createRadialGradient(-30, -100, 18, 0, -55, 190);
    hayG.addColorStop(0, '#fff5ba');
    hayG.addColorStop(0.55, '#f2c85b');
    hayG.addColorStop(1, '#d59932');
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.moveTo(-148, 0);
        c.bezierCurveTo(-150, -96, -78, -188, 0, -194);
        c.bezierCurveTo(84, -188, 150, -96, 148, 0);
        c.closePath();
      },
      { fill: hayG, lineWidth: 4.0, edgeWidth: 13, shadow: true, paperAlpha: 0.36 }
    );
    ctx.save();
    ctx.translate(100, -18);
    drawStrawBundleImg(ctx, paper, 102, 0.14);
    ctx.restore();
    ctx.save();
    ctx.translate(-92, -16);
    drawStrawBundleImg(ctx, paper, 92, -0.15);
    ctx.restore();
    ctx.restore();

    let buildLevel = 0;
    let roofDrop = 0;
    let doorPop = 0;
    let houseSquashX = 1;
    let houseSquashY = 1;
    let flyingBundle = null;

    const pig = {
      x: 240,
      y: groundY + 6,
      hopY: 0,
      facing: 1,
      scale: 1.24,
      squashX: 1,
      squashY: 1,
      tilt: 0,
      legPhase: 0,
      leftArmRot: 0.35,
      rightArmRot: -0.35,
      hatBounce: 0,
      hatTilt: 0,
      earBounce: 0,
      eyeMode: this.time % 3.1 > 2.95 ? 'blink' : 'open',
      mouthMode: 'smile',
      prop: null,
      propImg: SHARED_STRAW_BUNDLE,
      ideaGlow: 0,
      boil,
    };

    if (p < 0.18) {
      const t = p / 0.18;
      const moveT = smoothstep(0.0, 0.55, t);
      pig.x = lerp(210, 520, moveT);
      const hop = Math.abs(Math.sin(moveT * Math.PI * 2));
      pig.hopY = -hop * 38 * (1 - smoothstep(0.5, 0.6, t));
      pig.legPhase = moveT * Math.PI * 5;
      pig.hatBounce = hop * 7;
      if (t >= 0.52) {
        const it = (t - 0.52) / 0.48;
        pig.facing = it < 0.55 ? -1 : 1;
        pig.eyeMode = 'sparkle';
        pig.mouthMode = 'laugh';
        pig.ideaGlow = Math.sin(clamp(it * 1.15) * Math.PI);
        if (this.lastImpactId < 0) {
          this.lastImpactId = 0;
          if (onSfx) onSfx('sparkle');
        }
      }
    } else if (p < 0.58) {
      const tripFloat = ((p - 0.18) / 0.4) * 2;
      const tripIdx = Math.min(1, Math.floor(tripFloat));
      const lt = tripFloat - tripIdx;
      const baseWalls = tripIdx * 0.5;
      if (lt < 0.46) {
        const rt = easeInOutCubic(lt / 0.46);
        pig.x = lerp(505, houseX - 195, rt);
        pig.legPhase = rt * Math.PI * 6;
        const stride = Math.abs(Math.sin(pig.legPhase));
        pig.hopY = -stride * 22;
        pig.tilt = 0.1;
        pig.leftArmRot = -1.1;
        pig.rightArmRot = -0.8;
        pig.prop = 'bundle';
        pig.mouthMode = 'laugh';
        buildLevel = baseWalls;
      } else if (lt < 0.74) {
        const tt = (lt - 0.46) / 0.28;
        pig.x = houseX - 195;
        pig.tilt = lerp(0.1, -0.14, easeOutCubic(tt));
        pig.leftArmRot = lerp(-1.1, -2.4, easeOutCubic(tt));
        pig.rightArmRot = lerp(-0.8, 2.2, easeOutCubic(tt));
        pig.eyeMode = 'happy';
        pig.mouthMode = 'laugh';
        if (tt < 0.55) {
          const at = tt / 0.55;
          flyingBundle = {
            x: lerp(houseX - 150, houseX, at),
            y: lerp(groundY - 82, groundY - 58 - tripIdx * 62, at) - Math.sin(at * Math.PI) * 120,
            rot: at * 4.2,
          };
          buildLevel = baseWalls;
        } else {
          const impT = (tt - 0.55) / 0.45;
          buildLevel = baseWalls + 0.5 * dampedSpring(impT, 12, 4.5);
          const imp = springImpulse(impT, 16, 6);
          houseSquashY = 1 - imp * 0.12;
          houseSquashX = 1 + imp * 0.09;
          if (this.lastImpactId < 10 + tripIdx) {
            this.lastImpactId = 10 + tripIdx;
            this._spawnParticles(houseX, groundY - 56 - tripIdx * 58, 16, 'straw');
            if (onSfx) onSfx('hammer');
          }
        }
      } else {
        buildLevel = (tripIdx + 1) * 0.5;
        const bt = easeInOutCubic((lt - 0.74) / 0.26);
        if (tripIdx === 0) {
          pig.x = lerp(houseX - 195, 505, bt);
          pig.facing = -1;
          pig.legPhase = bt * Math.PI * 5;
          pig.hopY = -Math.abs(Math.sin(pig.legPhase)) * 18;
        } else {
          pig.x = lerp(houseX - 195, houseX - 215, bt);
        }
      }
    } else if (p < 0.8) {
      buildLevel = 1.0;
      const t = (p - 0.58) / 0.22;
      if (t < 0.4) {
        const lt = t / 0.4;
        pig.x = lerp(houseX - 215, houseX - 168, easeInOutCubic(lt));
        const jump = lt >= 0.26 ? Math.sin(((lt - 0.26) / 0.74) * Math.PI) : 0;
        pig.hopY = -jump * 105;
        pig.leftArmRot = -2.5;
        pig.rightArmRot = 2.5;
        pig.prop = 'roof';
        pig.eyeMode = 'sparkle';
        pig.mouthMode = 'ooh';
      } else {
        const dtRoof = (t - 0.4) / 0.6;
        roofDrop = smoothstep(0.0, 0.5, dtRoof);
        doorPop = smoothstep(0.35, 0.9, dtRoof);
        pig.x = lerp(houseX - 168, houseX - 245, easeOutCubic(dtRoof));
        pig.eyeMode = 'happy';
        pig.mouthMode = 'laugh';
        if (dtRoof > 0.34) {
          const impT = (dtRoof - 0.34) / 0.66;
          const imp = springImpulse(impT, 15, 5.2);
          houseSquashY = 1 - imp * 0.15;
          houseSquashX = 1 + imp * 0.12;
          if (this.lastImpactId < 20) {
            this.lastImpactId = 20;
            this._spawnParticles(houseX, groundY - 155, 22, 'straw');
            this._spawnParticles(houseX, groundY - 170, 12, 'star');
            if (onSfx) onSfx('popup');
          }
        }
      }
    } else {
      buildLevel = 1.0;
      roofDrop = 1.0;
      doorPop = 1.0;
      const t = (p - 0.8) / 0.2;
      if (this.lastImpactId < 30) {
        this.lastImpactId = 30;
        this._spawnParticles(houseX - 255, groundY - 135, 10, 'star');
        if (onSfx) onSfx('sparkle');
      }
      const beat = t * Math.PI * 4;
      const bounce = Math.abs(Math.sin(beat));
      pig.x = lerp(houseX - 245, houseX - 270, easeOutCubic(t)) + Math.sin(beat * 0.5) * 14;
      pig.hopY = -bounce * 32;
      pig.tilt = Math.sin(beat) * 0.1;
      pig.legPhase = beat * 1.4;
      pig.leftArmRot = -2.1 + Math.sin(beat) * 0.5;
      pig.rightArmRot = 2.1 + Math.sin(beat) * 0.5;
      pig.hatBounce = bounce * 12;
      pig.eyeMode = 'happy';
      pig.mouthMode = 'laugh';
    }

    drawStrawCottage(ctx, paper, {
      cx: houseX,
      groundY: groundY + 12,
      buildLevel,
      roofDrop,
      doorPop,
      squashX: houseSquashX,
      squashY: houseSquashY,
      time: this.time,
    });
    if (flyingBundle) {
      ctx.save();
      ctx.translate(flyingBundle.x, flyingBundle.y);
      drawStrawBundleImg(ctx, paper, 108, flyingBundle.rot);
      ctx.restore();
    }
    drawCutePig(ctx, paper, 0, pig);
    this._updateAndDrawParticles(ctx, dt);
    drawWarmSunbeams(ctx, this.time, { strength: 0.22 });
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 4: 松林中的木頭屋 — 豬二哥叮噹築木屋與開心共舞 (10s)
// =========================================================================
class Ch4StickBuildScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const camZoom = lerp(1.01, 1.055, smoothstep(0.0, 0.72, p)) - lerp(0, 0.035, smoothstep(0.76, 1.0, p));
    const camPanX = lerp(24, -16, smoothstep(0.0, 0.9, p));

    this._beginStage(ctx, W, H, camZoom, camPanX, 0);
    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#eed6a3',
      skyBot: '#faf0d6',
      hillFar: '#b6c982',
      hillNear: '#8faf5e',
      camPanX,
    });

    const groundY = 728;
    const logX = 330;
    const houseX = 1045;
    const sway = Math.sin(this.time * 1.4) * 0.025;

    // Fragrant watercolor pine forest backdrop!
    drawPineTree(ctx, paper, 145, 650, 1.05, sway);
    drawPineTree(ctx, paper, 495, 625, 0.85, -sway);
    drawPineTree(ctx, paper, 765, 615, 0.78, sway * 0.8);
    drawPineTree(ctx, paper, 1390, 635, 1.02, -sway);
    drawPineTree(ctx, paper, 1520, 665, 0.9, sway);

    ctx.fillStyle = '#ebdab4';
    ctx.beginPath();
    ctx.ellipse(800, groundY + 22, 650, 58, 0, 0, Math.PI * 2);
    ctx.fill();

    drawCuteMushroom(ctx, paper, 195, groundY + 20, 1.05);
    drawCuteMushroom(ctx, paper, 250, groundY + 28, 0.72);
    drawCuteMushroom(ctx, paper, 1375, groundY + 24, 0.95);

    // Neat stacked pine log pile on left
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3 - row; col++) {
        const lx = logX - (2 - row) * 26 + col * 52;
        const ly = groundY - row * 24;
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.roundRect(lx - 42, ly - 13, 84, 24, 10);
          },
          { fill: '#a97349', lineWidth: 3, edgeWidth: 7, shadow: true }
        );
      }
    }

    let buildLevel = 0;
    let roofDrop = 0;
    let doorPop = 0;
    let houseSqX = 1;
    let houseSqY = 1;

    const pig2 = {
      x: 540,
      y: groundY + 8,
      hopY: 0,
      facing: 1,
      scale: 1.22,
      squashX: 1,
      squashY: 1,
      tilt: 0,
      legPhase: 0,
      leftArmRot: -0.6,
      rightArmRot: 0.4,
      eyeMode: 'open',
      mouthMode: 'smile',
      prop: 'hammer',
      boil,
    };

    if (p < 0.56) {
      // Beat 1 & 2: Pig 2 hammers tap-tap-tap! Stick Cabin walls stack up with wood chips flying!
      const t = p / 0.56;
      const hammerBeat = Math.floor(t * 4); // 4 brisk hammer hits!
      const localH = (t * 4) % 1;
      pig2.x = lerp(660, houseX - 188, smoothstep(0.0, 0.16, t));
      const swing = Math.sin(localH * Math.PI * 2);
      pig2.leftArmRot = -1.6 + swing * 1.15;
      pig2.tilt = swing * 0.14;
      pig2.hopY = -Math.max(0, -swing) * 16;
      pig2.eyeMode = 'sparkle';
      pig2.mouthMode = 'laugh';

      const stepH = (hammerBeat + smoothstep(0.35, 0.7, localH)) / 4;
      buildLevel = clamp(stepH, 0.08, 1.0);
      if (localH > 0.42 && this.lastImpactId < hammerBeat) {
        this.lastImpactId = hammerBeat;
        this._spawnParticles(houseX - 60, groundY - 35 - hammerBeat * 34, 12, 'wood');
        this._spawnParticles(houseX - 60, groundY - 35 - hammerBeat * 34, 6, 'star');
        if (onSfx) onSfx('hammer');
      }
      if (localH > 0.42) {
        const imp = springImpulse((localH - 0.42) / 0.58, 16, 6);
        houseSqY = 1 - imp * 0.09;
        houseSqX = 1 + imp * 0.07;
      }
    } else if (p < 0.76) {
      // Beat 3: Timber roof drops on with spring bounce + door/window pop in!
      buildLevel = 1.0;
      const t = (p - 0.56) / 0.2;
      roofDrop = smoothstep(0.0, 0.55, t);
      doorPop = smoothstep(0.38, 0.92, t);
      pig2.x = lerp(houseX - 188, houseX - 240, easeOutCubic(t));
      pig2.leftArmRot = -2.2;
      pig2.eyeMode = 'happy';
      pig2.mouthMode = 'laugh';
      if (t > 0.35) {
        const imp = springImpulse((t - 0.35) / 0.65, 16, 5.5);
        houseSqY = 1 - imp * 0.14;
        houseSqX = 1 + imp * 0.11;
        if (this.lastImpactId < 10) {
          this.lastImpactId = 10;
          this._spawnParticles(houseX, groundY - 160, 16, 'wood');
          this._spawnParticles(houseX, groundY - 170, 12, 'star');
          if (onSfx) onSfx('popup');
        }
      }
    } else {
      // Beat 4: Pig 1 rushes over & BOTH Pig 2 and Pig 1 dance joyfully together!
      buildLevel = 1.0;
      roofDrop = 1.0;
      doorPop = 1.0;
      const t = (p - 0.76) / 0.24;
      const beat = t * Math.PI * 4.5;
      const bounce = Math.abs(Math.sin(beat));
      pig2.x = houseX - 235 + Math.sin(beat * 0.5) * 14;
      pig2.hopY = -bounce * 34;
      pig2.tilt = Math.sin(beat) * 0.12;
      pig2.legPhase = beat * 1.4;
      pig2.leftArmRot = -2.1 + Math.sin(beat) * 0.55;
      pig2.rightArmRot = 2.0 + Math.sin(beat) * 0.5;
      pig2.prop = null;
      pig2.eyeMode = 'happy';
      pig2.mouthMode = 'laugh';

      // Pig 1 hops in from left to dance with Pig 2!
      const p1X = lerp(470, houseX - 365, easeOutCubic(clamp(t * 2.2)));
      drawCutePig(ctx, paper, 0, {
        x: p1X,
        y: groundY + 12,
        hopY: -Math.abs(Math.sin(beat + 0.6)) * 34,
        facing: 1,
        scale: 1.18,
        tilt: -Math.sin(beat) * 0.12,
        legPhase: beat * 1.4,
        leftArmRot: -2.1 - Math.sin(beat) * 0.5,
        rightArmRot: 2.0 - Math.sin(beat) * 0.5,
        hatBounce: bounce * 10,
        eyeMode: 'happy',
        mouthMode: 'laugh',
        boil,
      });
      if (this.lastImpactId < 20) {
        this.lastImpactId = 20;
        this._spawnParticles(houseX - 300, groundY - 120, 12, 'star');
        if (onSfx) onSfx('sparkle');
      }
    }

    drawStickCabin(ctx, paper, {
      cx: houseX,
      groundY: groundY + 12,
      buildLevel,
      roofDrop,
      doorPop,
      squashX: houseSqX,
      squashY: houseSqY,
    });
    drawCutePig(ctx, paper, 1, pig2);
    this._updateAndDrawParticles(ctx, dt);
    drawWarmSunbeams(ctx, this.time, { strength: 0.22 });
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 5: 一磚一瓦的紅磚屋 — 豬三弟細心砌磚與堅固紅磚屋落成 (10s)
// =========================================================================
class Ch5BrickBuildScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const camZoom = lerp(1.01, 1.055, smoothstep(0.0, 0.72, p)) - lerp(0, 0.035, smoothstep(0.76, 1.0, p));
    const camPanX = lerp(22, -16, smoothstep(0.0, 0.9, p));

    this._beginStage(ctx, W, H, camZoom, camPanX, 0);
    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#ecc78d',
      skyBot: '#f8e5c3',
      hillFar: '#c8d68d',
      hillNear: '#9ab65f',
      camPanX,
    });

    const groundY = 730;
    const brickPileX = 330;
    const houseX = 1040;
    const sway = Math.sin(this.time * 1.4) * 0.025;
    drawPaperTree(ctx, paper, 145, 620, 0.9, 'warm', sway);
    drawPaperTree(ctx, paper, 1455, 615, 0.92, 'meadow', -sway);
    drawPaperBush(ctx, paper, 155, groundY + 4, 0.9, true);
    drawPaperBush(ctx, paper, 1440, groundY + 2, 0.95, true);

    // Neat stack of heavy red bricks on left
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3 - r; c++) {
        const bx = brickPileX - (2 - r) * 28 + c * 56;
        const by = groundY - r * 26;
        drawHandPaintedCutout(
          ctx,
          paper,
          (cc) => {
            cc.beginPath();
            cc.roundRect(bx - 24, by - 12, 48, 24, 4);
          },
          { fill: '#c8583c', lineWidth: 3.0, edgeWidth: 7, shadow: true }
        );
      }
    }

    let buildLevel = 0;
    let roofDrop = 0;
    let chimneyPop = 0;
    let doorPop = 0;
    let windowGlow = 0.25;
    let houseSqX = 1;
    let houseSqY = 1;

    const pig3 = {
      x: 640,
      y: groundY + 10,
      hopY: 0,
      facing: 1,
      scale: 1.22,
      squashX: 1,
      squashY: 1,
      tilt: 0,
      legPhase: 0,
      leftArmRot: -1.1,
      rightArmRot: 0.4,
      eyeMode: 'open',
      mouthMode: 'smile',
      prop: 'trowel',
      sweatDrop: p < 0.78,
      boil,
    };

    if (p < 0.56) {
      // Beat 1 & 2: Careful, steady row-by-row red brick masonry!
      const t = p / 0.56;
      const stepIdx = Math.floor(t * 4);
      const lt = (t * 4) % 1;
      pig3.x = lerp(660, houseX - 205, smoothstep(0.0, 0.14, t));
      const trowelWave = Math.sin(lt * Math.PI * 2);
      pig3.leftArmRot = -1.4 + trowelWave * 0.75;
      pig3.tilt = trowelWave * 0.08;
      pig3.eyeMode = 'open';

      buildLevel = clamp((stepIdx + smoothstep(0.25, 0.75, lt)) / 4, 0.1, 1.0);
      if (lt > 0.45 && this.lastImpactId < stepIdx) {
        this.lastImpactId = stepIdx;
        this._spawnParticles(houseX - 65, groundY - 38 - stepIdx * 38, 10, 'brick_dust');
        this._spawnParticles(houseX - 65, groundY - 38 - stepIdx * 38, 5, 'star');
        if (onSfx) onSfx('hammer');
      }
    } else if (p < 0.8) {
      // Beat 3: Terracotta roof + tall brick chimney + oak door & glowing windows settle solidly!
      buildLevel = 1.0;
      const t = (p - 0.56) / 0.24;
      roofDrop = smoothstep(0.0, 0.48, t);
      chimneyPop = smoothstep(0.28, 0.78, t);
      doorPop = smoothstep(0.35, 0.88, t);
      windowGlow = lerp(0.25, 0.75, smoothstep(0.5, 1.0, t));

      pig3.x = lerp(houseX - 205, houseX - 260, easeOutCubic(t));
      pig3.leftArmRot = -1.9;
      pig3.eyeMode = 'sparkle';
      if (t > 0.36 && this.lastImpactId < 10) {
        this.lastImpactId = 10;
        this._spawnParticles(houseX, groundY - 180, 14, 'star');
        if (onSfx) onSfx('brick_chord');
      }
      if (t > 0.36) {
        const imp = springImpulse((t - 0.36) / 0.64, 14, 6);
        houseSqY = 1 - imp * 0.08;
        houseSqX = 1 + imp * 0.06;
      }
    } else {
      // Beat 4: Pig 3 wipes brow, smiles proudly up at his sturdy glowing red brick house as warm smoke rises!
      buildLevel = 1.0;
      roofDrop = 1.0;
      chimneyPop = 1.0;
      doorPop = 1.0;
      windowGlow = 0.85;
      const t = (p - 0.8) / 0.2;
      pig3.x = houseX - 260;
      pig3.prop = null;
      pig3.leftArmRot = lerp(-2.3, -0.4, easeInOutCubic(t));
      pig3.rightArmRot = 0.5;
      pig3.hopY = -Math.sin(t * Math.PI) * 14;
      pig3.eyeMode = 'happy';
      pig3.mouthMode = 'laugh';
      if (this.lastImpactId < 20) {
        this.lastImpactId = 20;
        this._spawnParticles(houseX + 92, groundY - 340, 8, 'steam');
        if (onSfx) onSfx('sparkle');
      }
    }

    drawBrickHouse(ctx, paper, {
      cx: houseX,
      groundY: groundY + 12,
      buildLevel,
      roofDrop,
      chimneyPop,
      doorPop,
      windowGlow,
      squashX: houseSqX,
      squashY: houseSqY,
      time: this.time,
    });
    drawCutePig(ctx, paper, 2, pig3);
    this._updateAndDrawParticles(ctx, dt);
    drawWarmSunbeams(ctx, this.time, { color: [255, 226, 165], strength: 0.24 });
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 6: 大灰狼與吹倒的稻草屋 — 呼呼大風吹散草屋、豬大哥急忙逃跑 (10s)
// =========================================================================
class Ch6WolfStrawScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const houseX = 1040;
    const groundY = 730;

    // Dramatic subtle camera shake during big blow!
    const blowing = p > 0.22 && p < 0.72;
    const camShake = blowing ? Math.sin(this.time * 36) * 4 : 0;
    this._beginStage(ctx, W, H, lerp(1.01, 1.06, smoothstep(0.0, 0.55, p)), camShake, 0);

    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#be95a2',
      skyBot: '#f0b892',
      hillFar: '#a8968f',
      hillNear: '#949c5e',
      dusk: true,
    });
    drawPaperTree(ctx, paper, 145, 620, 0.85, 'dusk', blowing ? 0.14 : 0.02);
    drawPaperTree(ctx, paper, 1450, 625, 0.88, 'dusk', blowing ? 0.18 : -0.02);

    // Natural 2-Phase Acting: Deep Inhale leaning BACK (0..0.26) -> Lunge FORWARD & Blow (0.26..0.72) -> Straw Cottage collapses (0.48..0.84) -> Pig 1 flees!
    const inhaleAmt = smoothstep(0.02, 0.18, p) * (1 - smoothstep(0.22, 0.30, p));
    const blowAmt = smoothstep(0.25, 0.34, p) * (1 - smoothstep(0.68, 0.78, p));
    const houseShake = p > 0.28 && p < 0.56 ? Math.sin(this.time * 48) * 14 * smoothstep(0.28, 0.45, p) : 0;
    const collapse = smoothstep(0.48, 0.84, p);

    if (p > 0.26 && this.lastImpactId < 1) {
      this.lastImpactId = 1;
      if (onSfx) onSfx('wolf_blow');
    }
    if (p > 0.48 && this.lastImpactId < 2) {
      this.lastImpactId = 2;
      this._spawnParticles(houseX, groundY - 120, 32, 'straw', 220);
      if (onSfx) onSfx('collapse');
    }

    drawStrawCottage(ctx, paper, {
      cx: houseX,
      groundY: groundY + 12,
      buildLevel: 1,
      roofDrop: 1,
      doorPop: 1,
      shakeX: houseShake,
      collapse,
      time: this.time,
    });

    // Flying hand-painted straw bundles swirling off the collapsing cottage!
    if (collapse > 0.05) {
      for (let k = 0; k < 3; k++) {
        const ct = clamp((collapse - k * 0.08) * 1.25);
        const bx = houseX + ct * (260 + k * 90);
        const by = groundY - 110 - Math.sin(ct * Math.PI) * (140 + k * 35) + k * 25;
        ctx.save();
        ctx.translate(bx, by);
        ctx.globalAlpha = clamp(1 - ct * 0.65);
        drawStrawBundleImg(ctx, paper, 90, ct * (4 + k));
        ctx.restore();
      }
    }

    // Frightened Pig 1 sprints out of the blown straw house to the right!
    if (p > 0.56) {
      const runT = smoothstep(0.56, 1.0, p);
      const px = lerp(houseX + 20, 1620, runT);
      const runPhase = this.time * 18;
      drawCutePig(ctx, paper, 0, {
        x: px,
        y: groundY + 16,
        hopY: -Math.abs(Math.sin(runPhase)) * 34,
        facing: 1,
        scale: 1.16,
        tilt: 0.16,
        legPhase: runPhase,
        leftArmRot: -2.4,
        rightArmRot: 2.3,
        hatBounce: 12,
        eyeMode: 'scared',
        mouthMode: 'scared',
        sweatDrop: true,
        boil,
      });
    }

    // Natural Big Bad Wolf: leans back inhaling -> lunges forward blowing straight from snout tip!
    const wolfX = 415 - inhaleAmt * 22 + blowAmt * 38;
    const wolfY = groundY + 14;
    const wolfTilt = -inhaleAmt * 0.16 + blowAmt * 0.21;
    drawCuteWolf(ctx, paper, {
      x: wolfX,
      y: wolfY,
      scale: 1.22,
      facing: 1,
      tilt: wolfTilt,
      inhaleAmount: inhaleAmt,
      blowAmount: blowAmt,
      faceRed: blowAmt * 0.35,
      time: this.time,
    });

    drawInhaleLines(ctx, wolfX + 52, wolfY - 108, inhaleAmt, this.time);
    drawWindGusts(ctx, wolfX + 86, wolfY - 98, houseX + 210, groundY - 120, blowAmt, this.time);
    this._updateAndDrawParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 7: 木頭屋也轟然倒塌 — 狂風吹散木屋、大哥二哥攜手奔逃 (10s)
// =========================================================================
class Ch7WolfStickScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const houseX = 1045;
    const groundY = 730;

    const blowing = p > 0.2 && p < 0.72;
    const camShake = blowing ? Math.sin(this.time * 40) * 5 : 0;
    this._beginStage(ctx, W, H, lerp(1.01, 1.06, smoothstep(0.0, 0.55, p)), camShake, 0);

    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#8e789c',
      skyBot: '#d9a18e',
      hillFar: '#8a7e8f',
      hillNear: '#6d7e58',
      dusk: true,
    });
    drawPineTree(ctx, paper, 150, 645, 0.96, blowing ? 0.16 : 0.02, true);
    drawPineTree(ctx, paper, 1455, 640, 0.98, blowing ? 0.2 : -0.02, true);

    // Natural Two-Pulse Huff & Puff ("呼——呼——!"):
    // Pulse 1 (0.00..0.34): Inhale -> Strong Blow rattling cabin
    // Pulse 2 (0.34..0.74): Bigger Inhale -> Mighty Gale collapsing logs!
    const inh1 = smoothstep(0.01, 0.11, p) * (1 - smoothstep(0.13, 0.18, p));
    const blw1 = smoothstep(0.15, 0.21, p) * (1 - smoothstep(0.31, 0.36, p));
    const inh2 = smoothstep(0.34, 0.44, p) * (1 - smoothstep(0.46, 0.51, p));
    const blw2 = smoothstep(0.48, 0.54, p) * (1 - smoothstep(0.71, 0.78, p));
    const inhaleAmt = Math.max(inh1, inh2);
    const blowAmt = Math.max(blw1 * 0.85, blw2);
    const houseShake =
      (blw1 > 0.1 ? Math.sin(this.time * 48) * 11 * blw1 : 0) +
      (p > 0.48 && p < 0.62 ? Math.sin(this.time * 54) * 16 : 0);
    const collapse = smoothstep(0.54, 0.84, p);

    if (p > 0.16 && this.lastImpactId < 1) {
      this.lastImpactId = 1;
      if (onSfx) onSfx('wolf_blow');
    }
    if (p > 0.54 && this.lastImpactId < 2) {
      this.lastImpactId = 2;
      this._spawnParticles(houseX, groundY - 120, 28, 'wood', 240);
      if (onSfx) onSfx('collapse');
    }

    drawStickCabin(ctx, paper, {
      cx: houseX,
      groundY: groundY + 12,
      buildLevel: 1,
      roofDrop: 1,
      doorPop: 1,
      shakeX: houseShake,
      collapse,
    });

    // Both Pig 1 & Pig 2 scramble out and race uphill together!
    if (p > 0.6) {
      const runT = smoothstep(0.6, 1.0, p);
      const runPhase = this.time * 19;
      for (let i = 0; i < 2; i++) {
        const px = lerp(houseX + i * 75, 1650 + i * 70, runT);
        drawCutePig(ctx, paper, i, {
          x: px,
          y: groundY + 16 + i * 8,
          hopY: -Math.abs(Math.sin(runPhase + i)) * 36,
          facing: 1,
          scale: 1.14,
          tilt: 0.18,
          legPhase: runPhase + i,
          leftArmRot: -2.4,
          rightArmRot: 2.2,
          hatBounce: 12,
          eyeMode: 'scared',
          mouthMode: 'scared',
          sweatDrop: true,
          boil,
        });
      }
    }

    const wolfX = 412 - inhaleAmt * 26 + blowAmt * 42;
    const wolfY = groundY + 14;
    const wolfTilt = -inhaleAmt * 0.18 + blowAmt * 0.22;
    drawCuteWolf(ctx, paper, {
      x: wolfX,
      y: wolfY,
      scale: 1.24,
      facing: 1,
      tilt: wolfTilt,
      inhaleAmount: inhaleAmt,
      blowAmount: blowAmt,
      faceRed: blowAmt * 0.55,
      time: this.time,
    });

    drawInhaleLines(ctx, wolfX + 52, wolfY - 110, inhaleAmt, this.time);
    drawWindGusts(ctx, wolfX + 88, wolfY - 98, houseX + 220, groundY - 120, blowAmt, this.time);
    this._updateAndDrawParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 8: 紋絲不動的紅磚屋 — 大灰狼吹到臉紅頭暈眼冒金星 (10s)
// =========================================================================
class Ch8WolfBrickScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const houseX = 1065;
    const groundY = 735;

    const blowing = p > 0.16 && p < 0.66;
    this._beginStage(ctx, W, H, lerp(1.01, 1.05, smoothstep(0.0, 0.6, p)), 0, 0);

    this._drawPastoralBackdrop(ctx, paper, {
      skyTop: '#67618a',
      skyBot: '#bf8d92',
      hillFar: '#706a8a',
      hillNear: '#5e7356',
      dusk: true,
    });
    drawPaperTree(ctx, paper, 130, 620, 0.86, 'dusk', blowing ? 0.12 : 0.01);

    // Two Escalating Mighty Blow Attempts ("呼——呼——呼——!") -> Exhausted Dizzy Collapse!
    const inh1 = smoothstep(0.01, 0.12, p) * (1 - smoothstep(0.14, 0.19, p));
    const blw1 = smoothstep(0.16, 0.22, p) * (1 - smoothstep(0.32, 0.37, p));
    const inh2 = smoothstep(0.35, 0.45, p) * (1 - smoothstep(0.47, 0.52, p));
    const blw2 = smoothstep(0.49, 0.55, p) * (1 - smoothstep(0.65, 0.70, p));
    const inhaleAmt = Math.max(inh1, inh2);
    const blowAmt = Math.max(blw1 * 0.9, blw2);
    const dizzy = p >= 0.70;
    const tinyQuiver = blowAmt > 0.15 ? Math.sin(this.time * 55) * 2.2 * blowAmt : 0;

    if (p > 0.18 && this.lastImpactId < 1) {
      this.lastImpactId = 1;
      if (onSfx) onSfx('wolf_blow');
    }
    if (dizzy && this.lastImpactId < 2) {
      this.lastImpactId = 2;
      this._spawnParticles(375, groundY - 175, 10, 'star');
      if (onSfx) onSfx('dizzy');
    }

    drawBrickHouse(ctx, paper, {
      cx: houseX,
      groundY: groundY + 12,
      buildLevel: 1,
      roofDrop: 1,
      chimneyPop: 1,
      doorPop: 1,
      windowGlow: 0.92,
      shakeX: tinyQuiver,
      time: this.time,
    });

    // Cute tiny Pig 3 smiling calmly from INSIDE the warm glowing brick house window!
    if (dizzy) {
      drawCutePig(ctx, paper, 2, {
        x: houseX - 92,
        y: groundY - 46,
        scale: 0.42,
        facing: -1,
        eyeMode: 'happy',
        mouthMode: 'laugh',
        leftArmRot: -2.1 + Math.sin(this.time * 6) * 0.4,
        boil,
      });
    }

    const wolfX = dizzy
      ? lerp(455, 345, easeOutCubic((p - 0.70) / 0.18))
      : 415 - inhaleAmt * 28 + blowAmt * 44;
    const wolfY = groundY + 14 + (dizzy ? 12 : 0);
    const wolfTilt = dizzy
      ? -0.2 + Math.sin(this.time * 5.2) * 0.16
      : -inhaleAmt * 0.19 + blowAmt * 0.24;
    drawCuteWolf(ctx, paper, {
      x: wolfX,
      y: wolfY,
      scale: 1.24,
      facing: 1,
      tilt: wolfTilt,
      inhaleAmount: dizzy ? 0 : inhaleAmt,
      blowAmount: dizzy ? 0 : blowAmt,
      faceRed: dizzy ? 0.35 : clamp(blw1 * 0.55 + inh2 * 0.65 + blw2 * 1.0),
      dizzy,
      time: this.time,
    });

    drawInhaleLines(ctx, wolfX + 52, wolfY - 110, dizzy ? 0 : inhaleAmt, this.time);
    drawWindGusts(ctx, wolfX + 88, wolfY - 98, houseX - 150, groundY - 120, dizzy ? 0 : blowAmt, this.time);
    this._updateAndDrawParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.2);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 9: 煙囪裡的智慧反擊 — 爬煙囪被滾燙蒸氣彈飛逃入森林 (10s)
// =========================================================================
class Ch9ChimneySteamScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const houseX = 800;
    const groundY = 795;
    const chimX = houseX + 92;
    const chimTopY = groundY - 322;

    this._beginStage(ctx, W, H, lerp(1.03, 1.0, smoothstep(0.45, 0.9, p)), 0, lerp(30, -18, smoothstep(0.3, 0.8, p)));

    // Evening twilight starry sky
    const skyG = ctx.createLinearGradient(0, 0, 0, 800);
    skyG.addColorStop(0, '#3e446b');
    skyG.addColorStop(0.6, '#766384');
    skyG.addColorStop(1, '#b88386');
    ctx.fillStyle = skyG;
    ctx.fillRect(-160, -160, 1920, 1220);

    // Twinkling early stars
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 197) % 1540) + 30;
      const sy = ((i * 89) % 320) + 30;
      const tw = 0.45 + Math.sin(this.time * 3 + i) * 0.45;
      ctx.fillStyle = `rgba(255, 245, 200, ${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.moveTo(-160, 710);
        c.quadraticCurveTo(800, 655, 1760, 715);
        c.lineTo(1760, 1020);
        c.lineTo(-160, 1020);
        c.closePath();
      },
      { fill: '#4e634a', stroke: 'rgba(42, 34, 30, 0.4)', lineWidth: 3, edgeWidth: 12, shadow: true }
    );
    drawPineTree(ctx, paper, 200, 725, 0.95, 0.02, true);
    drawPineTree(ctx, paper, 1410, 720, 0.98, -0.02, true);

    // Beat 1 (0..0.34): Sneaky Wolf tiptoes up roof & slides down chimney
    // Beat 2 (0.34..0.52): Bright warm hearth glow + sizzling steam builds!
    // Beat 3 (0.52..1.0): POOF! Giant bubbly steam pillar blasts startled Wolf high into sky & off to right!

    const steamErupt = p >= 0.48;
    if (p > 0.32 && this.lastImpactId < 1) {
      this.lastImpactId = 1;
      this._spawnParticles(chimX, chimTopY, 8, 'steam');
      if (onSfx) onSfx('knock');
    }
    if (steamErupt && this.lastImpactId < 2) {
      this.lastImpactId = 2;
      this._spawnParticles(chimX, chimTopY - 10, 26, 'steam');
      this._spawnParticles(chimX, chimTopY - 25, 14, 'star');
      if (onSfx) onSfx('steam_pop');
    }

    // Draw Wolf behind chimney mouth when sliding in, or rocketing high above after blast!
    let drawWolfFront = true;
    let wolfRig = null;
    if (p < 0.34) {
      const ct = p / 0.34;
      wolfRig = {
        x: lerp(houseX - 150, chimX, easeInOutCubic(ct)),
        y: lerp(groundY - 190, chimTopY + 12, easeInOutCubic(ct)) - Math.sin(ct * Math.PI) * 32,
        scale: 0.92,
        facing: 1,
        tilt: 0.14,
        legPhase: this.time * 10,
        time: this.time,
      };
    } else if (p < 0.48) {
      // Sliding feet-first down into the chimney!
      drawWolfFront = false;
      const st = (p - 0.34) / 0.14;
      wolfRig = {
        x: chimX,
        y: lerp(chimTopY + 18, chimTopY + 115, easeInOutCubic(st)),
        scale: 0.88,
        facing: 1,
        tilt: Math.sin(st * 12) * 0.08,
        time: this.time,
      };
    } else {
      // BLASTED HIGH INTO THE SKY, SPINNING & ZIPPING AWAY INTO THE FOREST!
      const bt = (p - 0.48) / 0.52;
      const arcX = lerp(chimX, 1680, easeOutCubic(bt));
      const arcY = chimTopY - Math.sin(clamp(bt * 1.15) * Math.PI) * 340 + bt * 120;
      wolfRig = {
        x: arcX,
        y: arcY,
        scale: lerp(0.95, 0.55, bt),
        facing: 1,
        tilt: bt * Math.PI * 5,
        startled: true,
        faceRed: 0.85,
        time: this.time,
      };
    }

    if (!drawWolfFront && wolfRig) {
      drawCuteWolf(ctx, paper, wolfRig);
    }

    drawBrickHouse(ctx, paper, {
      cx: houseX,
      groundY: groundY + 12,
      buildLevel: 1,
      roofDrop: 1,
      chimneyPop: 1,
      doorPop: 1,
      windowGlow: steamErupt ? 1.25 : 0.92,
      shakeX: steamErupt && p < 0.62 ? Math.sin(this.time * 48) * 5 : 0,
      time: this.time,
    });

    // Billowing continuous steam column rising from chimney!
    if (steamErupt && p < 0.88 && Math.random() < 0.45) {
      this._spawnParticles(chimX, chimTopY - 8, 2, 'steam');
    }

    if (drawWolfFront && wolfRig) {
      drawCuteWolf(ctx, paper, wolfRig);
    }

    // All 3 happy little pigs cheering joyfully outside once Wolf rockets away!
    if (p > 0.65) {
      const ct = smoothstep(0.65, 1.0, p);
      for (let i = 0; i < 3; i++) {
        const beat = this.time * 7 + i;
        drawCutePig(ctx, paper, i, {
          x: houseX - 270 + i * 95,
          y: groundY + 18,
          hopY: -Math.abs(Math.sin(beat)) * 32 * ct,
          facing: 1,
          scale: 0.92 * easeOutBack(clamp(ct * 2.2)),
          leftArmRot: -2.2 + Math.sin(beat) * 0.45,
          rightArmRot: 2.1 - Math.sin(beat) * 0.45,
          eyeMode: 'happy',
          mouthMode: 'laugh',
          boil,
        });
      }
    }

    this._updateAndDrawParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.18);
    ctx.restore();
  }
}

// =========================================================================
// CHAPTER 10: 星夜暖爐與新的開始 — 滿天星光、紙燈籠與三兄弟暖湯團圓 (10s)
// =========================================================================
class Ch10StarryReunionScene extends BasePuppetScene {
  render(ctx, W, H, p, dt, onSfx) {
    const paper = this._ensurePaper(ctx);
    this.time += dt;
    const boil = ((Math.floor(this.time * 8) % 3) - 1) * 0.45;
    const houseX = 800;
    const groundY = 735;

    this._beginStage(ctx, W, H, lerp(1.0, 1.055, smoothstep(0.0, 0.9, p)), 0, 0);

    // Deep peaceful cozy storybook starry night sky
    const skyG = ctx.createLinearGradient(0, 0, 0, 740);
    skyG.addColorStop(0, '#1e2847');
    skyG.addColorStop(0.58, '#334168');
    skyG.addColorStop(1, '#4c587c');
    ctx.fillStyle = skyG;
    ctx.fillRect(-160, -160, 1920, 1220);

    // Twinkling storybook stars + glowing paper crescent moon!
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 173) % 1540) + 30;
      const sy = ((i * 97) % 380) + 25;
      const tw = 0.45 + Math.sin(this.time * 2.8 + i * 1.1) * 0.5;
      ctx.fillStyle = `rgba(255, 246, 206, ${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    drawPaperMoon(ctx, 250, 155, 58, this.time);
    drawPaperCloud(ctx, paper, 520 + Math.sin(this.time * 0.4) * 18, 175, 0.82, 'night');
    drawPaperCloud(ctx, paper, 1260 - Math.sin(this.time * 0.35) * 18, 155, 0.9, 'night');

    // Soft moonlit hillside
    drawHandPaintedCutout(
      ctx,
      paper,
      (c) => {
        c.beginPath();
        c.moveTo(-160, 650);
        c.quadraticCurveTo(800, 595, 1760, 655);
        c.lineTo(1760, 980);
        c.lineTo(-160, 980);
        c.closePath();
      },
      { fill: '#3d5247', stroke: 'rgba(220, 232, 255, 0.25)', lineWidth: 2.6, edgeWidth: 10, shadow: true }
    );

    // Warm golden ambient glow radiating from the Red Brick House!
    const homeGlow = ctx.createRadialGradient(houseX, groundY - 80, 30, houseX, groundY - 80, 480);
    homeGlow.addColorStop(0, 'rgba(255, 204, 112, 0.38)');
    homeGlow.addColorStop(0.55, 'rgba(255, 178, 92, 0.14)');
    homeGlow.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = homeGlow;
    ctx.fillRect(-100, 100, 1800, 850);

    drawBrickHouse(ctx, paper, {
      cx: houseX,
      groundY: groundY - 12,
      buildLevel: 1,
      roofDrop: 1,
      chimneyPop: 1,
      doorPop: 1,
      windowGlow: 1.35,
      garland: true,
      time: this.time,
    });

    // Gentle cozy chimney smoke under starry sky
    for (let i = 0; i < 3; i++) {
      const st = (this.time * 0.4 + i * 0.33) % 1;
      ctx.fillStyle = `rgba(255, 246, 224, ${((1 - st) * 0.38).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(houseX + 92 + st * 24, groundY - 340 - st * 85, 14 + st * 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // All 3 Cute Brothers gathered warmly outside holding steaming bowls of soup, smiling happily together!
    const positions = [610, 800, 990];
    const facings = [1, 1, -1];
    if (p > 0.25 && this.lastImpactId < 1) {
      this.lastImpactId = 1;
      this._spawnParticles(800, groundY - 165, 8, 'heart');
      this._spawnParticles(800, groundY - 180, 12, 'star');
      if (onSfx) onSfx('sparkle');
    }

    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(this.time * 2.8 + i * 0.9);
      const cheer = smoothstep(0.25, 0.85, p);
      drawCutePig(ctx, paper, i, {
        x: positions[i],
        y: groundY + 34 + (i === 1 ? 10 : 0),
        hopY: -Math.abs(sway) * 14 * cheer,
        facing: facings[i],
        scale: 1.18,
        tilt: sway * 0.06,
        leftArmRot: -1.2 - cheer * 0.45 + sway * 0.15,
        rightArmRot: 0.45,
        eyeMode: 'happy',
        mouthMode: i === 1 ? 'laugh' : 'smile',
        prop: 'soup',
        boil,
      });

      // Tiny warm rising soup steam curls above each pig's bowl!
      const sx = positions[i] + facings[i] * 24;
      const sy = groundY - 26;
      ctx.strokeStyle = 'rgba(255, 248, 228, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.sin(this.time * 4 + i) * 8, sy - 16, sx, sy - 32);
      ctx.stroke();
    }

    // Floating warm golden fireflies!
    for (let k = 0; k < 16; k++) {
      const fx = ((k * 137 + this.time * 24) % 1520) + 40;
      const fy = 460 + Math.sin(this.time * 1.8 + k * 1.7) * 140;
      const tw = 0.45 + Math.sin(this.time * 4.2 + k) * 0.55;
      const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
      fg.addColorStop(0, `rgba(255, 240, 152, ${tw.toFixed(2)})`);
      fg.addColorStop(1, 'rgba(255, 224, 120, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    this._updateAndDrawParticles(ctx, dt);
    applyFullPaperPass(ctx, paper, 0.16);
    ctx.restore();
  }
}

export const PUPPET_SCENES = {
  ch1_valley_morning: new Ch1ValleyMorningScene(),
  ch2_farewell_journey: new Ch2FarewellJourneyScene(),
  ch3_straw_build: new Ch3StrawBuildScene(),
  ch4_stick_build: new Ch4StickBuildScene(),
  ch5_brick_build: new Ch5BrickBuildScene(),
  ch6_wolf_straw: new Ch6WolfStrawScene(),
  ch7_wolf_stick: new Ch7WolfStickScene(),
  ch8_wolf_brick: new Ch8WolfBrickScene(),
  ch9_chimney_steam: new Ch9ChimneySteamScene(),
  ch10_starry_reunion: new Ch10StarryReunionScene(),
};
