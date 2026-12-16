// 《愛麗絲夢遊仙境》全 12 章約 10 秒 60fps 手繪水彩紙雕 2D 重點動畫集
// 嚴格對應 Storyboard v2 單一焦點分工（零劇透、零與 3D 重複、與 3D 結局無縫銜接；暖棕墨線＋奶油紙邊＋水彩棉紙肌理）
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
  drawPaperTree,
  drawPaperBush,
  drawPaperMoon,
} from '../src/ui/puppetKit.js?v=27';

// ==================== SHARED WATERCOLOR PUPPET PRIMITIVES ====================

function withVirtualStage(ctx, W, H, drawFn) {
  const scale = Math.min(W / 1600, H / 900);
  const ox = (W - 1600 * scale) * 0.5;
  const oy = (H - 900 * scale) * 0.5;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  drawFn(ctx, 1600, 900);
  ctx.restore();
}

function fillSky(ctx, top, bottom, w = 1600, h = 900) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawSparkle(ctx, x, y, r, color = '#fff2a8', alpha = 1, rot = 0) {
  if (alpha <= 0.02 || r <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.5, r * 0.14);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawAlicePuppet(
  ctx,
  paper,
  {
    x = 800,
    y = 700,
    scale = 1,
    facing = 1,
    hopY = 0,
    eyeMode = 'open', // 'open' | 'sleepy' | 'closed' | 'happy' | 'curious' | 'brave'
    mouthMode = 'smile', // 'smile' | 'o' | 'pout' | 'brave'
    armLift = 0,
    skirtFlare = 0,
  } = {}
) {
  ctx.save();
  ctx.translate(x, y - hopY);
  ctx.scale(scale * facing, scale);

  // Back golden hair
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.ellipse(0, -238, 72, 66, 0, 0, Math.PI * 2);
    },
    { fill: '#f6d272', edgeWidth: 11 }
  );

  // Sky-blue puff-sleeve dress
  const flare = 92 + skirtFlare * 28;
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.moveTo(-42, -182);
      c.lineTo(42, -182);
      c.quadraticCurveTo(flare + 10, -82, flare, -26);
      c.quadraticCurveTo(0, -8, -flare, -26);
      c.quadraticCurveTo(-(flare + 10), -82, -42, -182);
      c.closePath();
    },
    { fill: '#79b8e6', edgeWidth: 11 }
  );

  // White pinafore apron
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.moveTo(-26, -174);
      c.lineTo(26, -174);
      c.lineTo(54, -34);
      c.quadraticCurveTo(0, -20, -54, -34);
      c.closePath();
    },
    { fill: '#fcf7ec', edgeWidth: 0, lineWidth: 3.2 }
  );

  // Legs & Mary-Jane shoes
  ctx.fillStyle = '#fcf7ec';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.fillRect(-26, -32, 16, 26);
  ctx.strokeRect(-26, -32, 16, 26);
  ctx.fillRect(10, -32, 16, 26);
  ctx.strokeRect(10, -32, 16, 26);
  ctx.fillStyle = '#3f2e28';
  ctx.beginPath();
  ctx.ellipse(-18, -5, 16, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(18, -5, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  ctx.save();
  ctx.translate(38, -162);
  ctx.rotate(-0.3 - armLift * 1.45);
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.roundRect(-8, -10, 68, 20, 10);
    },
    { fill: '#ffe5cb', edgeWidth: 6, lineWidth: 3.2 }
  );
  ctx.restore();

  ctx.save();
  ctx.translate(-38, -162);
  ctx.rotate(0.3 + armLift * 1.25);
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.roundRect(-60, -10, 68, 20, 10);
    },
    { fill: '#ffe5cb', edgeWidth: 6, lineWidth: 3.2 }
  );
  ctx.restore();

  // Head
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.arc(0, -242, 54, 0, Math.PI * 2);
    },
    { fill: '#ffe5cb', edgeWidth: 0, lineWidth: 4 }
  );

  // Golden bangs + black hairband bow
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.arc(0, -248, 56, Math.PI * 1.05, Math.PI * 1.95);
      c.quadraticCurveTo(18, -264, 0, -276);
      c.quadraticCurveTo(-18, -264, -55, -252);
      c.closePath();
    },
    { fill: '#f6d272', edgeWidth: 0, lineWidth: 3.5 }
  );
  ctx.fillStyle = '#3f2c28';
  ctx.beginPath();
  ctx.ellipse(-20, -298, 18, 10, -0.35, 0, Math.PI * 2);
  ctx.ellipse(20, -298, 18, 10, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 148, 152, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-30, -228, 11, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(30, -228, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = 3.5;
  if (eyeMode === 'closed') {
    [-18, 18].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -238, 8, 0.15, Math.PI - 0.15);
      ctx.stroke();
    });
  } else if (eyeMode === 'happy') {
    [-18, 18].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -236, 8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    });
  } else {
    const r = eyeMode === 'curious' ? 7 : 5.8;
    [-18, 18].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -240, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex - 2, -242, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      if (eyeMode === 'sleepy') {
        ctx.fillStyle = '#ffe5cb';
        ctx.fillRect(ex - 8, -248, 16, 6);
        ctx.fillStyle = INK;
      }
    });
    if (eyeMode === 'brave') {
      ctx.beginPath();
      ctx.moveTo(-26, -252);
      ctx.lineTo(-10, -248);
      ctx.moveTo(26, -252);
      ctx.lineTo(10, -248);
      ctx.stroke();
    }
  }

  // Mouth
  ctx.beginPath();
  if (mouthMode === 'o') {
    ctx.arc(0, -220, 6, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mouthMode === 'pout') {
    ctx.arc(0, -214, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (mouthMode === 'brave') {
    ctx.moveTo(-10, -220);
    ctx.quadraticCurveTo(0, -214, 10, -220);
    ctx.stroke();
  } else {
    ctx.arc(0, -225, 10, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlayingCard2D(ctx, paper, x, y, w, h, rot, suitColor = '#d4424b', rank = '♥', alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = clamp(alpha, 0, 1);
  drawHandPaintedCutout(
    ctx,
    paper,
    (c) => {
      c.beginPath();
      c.roundRect(-w * 0.5, -h * 0.5, w, h, 10);
    },
    { fill: '#fbf4e2', edgeWidth: 6, lineWidth: 3 }
  );
  ctx.fillStyle = suitColor;
  ctx.font = `bold ${Math.round(w * 0.45)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rank, 0, 0);
  ctx.restore();
}

// ==================== 12 STORYBOARD-ALIGNED PUPPET SCENES ====================

// Ch 1: Focused ONLY on petting Dinah & drifting off in the breezy daisy meadow
class Ch1RiverbankDaydreamScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#f7e5bc', '#fef6e4');
      drawWarmSunbeams(ctx, 1320, 140, 0.36);
      drawPaperCloud(ctx, paper, 320 + this.time * 10, 170, 1.05);
      drawPaperCloud(ctx, paper, 1180 + this.time * 8, 150, 0.92);

      // Soft rolling daisy hill
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.moveTo(-40, 920);
          c.lineTo(-40, 560);
          c.quadraticCurveTo(460, 490, 860, 548);
          c.quadraticCurveTo(1240, 596, 1640, 535);
          c.lineTo(1640, 920);
          c.closePath();
        },
        { fill: '#a5c578', edgeWidth: 12 }
      );
      drawPaperTree(ctx, paper, 260, 620, 1.45, '#729f5c');

      // Swaying white daisies in breeze
      const sway = Math.sin(this.time * 1.8) * 14;
      [420, 560, 1080, 1210, 1340].forEach((dx, i) => {
        const dy = 670 + (i % 2) * 45;
        ctx.strokeStyle = '#5c8a48';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(dx, dy + 65);
        ctx.quadraticCurveTo(dx + sway * 0.5, dy + 30, dx + sway, dy);
        ctx.stroke();
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.arc(dx + sway, dy, 22, 0, Math.PI * 2);
          },
          { fill: '#fffcf2', edgeWidth: 6, lineWidth: 3 }
        );
        ctx.fillStyle = '#f6cb52';
        ctx.beginPath();
        ctx.arc(dx + sway, dy, 9, 0, Math.PI * 2);
        ctx.fill();
      });

      // Alice petting drowsy Dinah -> eyes gradually closing in warm sun
      const eyeMode = p > 0.78 ? 'closed' : p > 0.55 ? 'sleepy' : 'happy';
      const petBob = Math.sin(this.time * 2.8) * 0.14 * (1 - smoothstep(0.68, 0.9, p));
      drawAlicePuppet(ctx, paper, {
        x: 780,
        y: 760,
        scale: 1.32,
        eyeMode,
        mouthMode: 'smile',
        armLift: 0.15 + petBob,
      });

      // Cute orange-striped kitten Dinah curled cozily beside Alice
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.ellipse(920, 700, 64, 42, 0, 0, Math.PI * 2);
        },
        { fill: '#eaa96c', edgeWidth: 10 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.arc(872, 672, 34, 0, Math.PI * 2);
        },
        { fill: '#f2ba82', edgeWidth: 0, lineWidth: 3.5 }
      );
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(862, 674, 6, 0.1, Math.PI - 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(882, 674, 6, 0.1, Math.PI - 0.1);
      ctx.stroke();

      // Floating warm golden pollen & purr sparkles
      for (let i = 0; i < 6; i++) {
        const sx = 680 + i * 110 + Math.sin(this.time + i) * 28;
        const sy = 420 - ((this.time * 26 + i * 70) % 240);
        drawSparkle(ctx, sx, sy, 12, '#fff4b2', 0.65, this.time + i);
      }
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 2: Floating slowly like a feather down the deep well lined with bookshelves, maps & marmalade jars -> safe landing
class Ch2RabbitHoleFallScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#3a2d4f', '#6b537a');

      // Scrolling well walls (bookshelves, vintage map, marmalade jar scrolling upward!)
      const scrollY = easeInOutCubic(clamp(p / 0.82)) * 960;
      const wallItems = [
        { x: 240, y: 260, label: '📚', bg: '#b87d52', w: 220, h: 150 },
        { x: 1350, y: 420, label: '🗺️', bg: '#e8d4a2', w: 220, h: 160 },
        { x: 250, y: 680, label: '🍊', bg: '#f2b866', w: 180, h: 160 },
        { x: 1340, y: 880, label: '☕', bg: '#90c2d8', w: 190, h: 150 },
        { x: 240, y: 1120, label: '🕰️', bg: '#f4d37c', w: 190, h: 160 },
      ];
      wallItems.forEach((it) => {
        const yy = it.y - scrollY;
        if (yy < -220 || yy > 1120) return;
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.roundRect(it.x - it.w * 0.5, yy - it.h * 0.5, it.w, it.h, 18);
          },
          { fill: it.bg, edgeWidth: 10 }
        );
        ctx.font = '68px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.label, it.x, yy);
      });

      // Soft pile of dry leaves rising from below in Beat 3 (0.78..1.0)
      const landT = smoothstep(0.75, 0.98, p);
      if (landT > 0.01) {
        const floorY = lerp(1060, 740, easeOutCubic(landT));
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.ellipse(800, floorY + 70, 460, 120, 0, 0, Math.PI * 2);
          },
          { fill: '#d6a45e', edgeWidth: 12 }
        );
      }

      // Alice floating gently like a feather with billowing dress!
      const swayX = Math.sin(this.time * 2.1) * 44 * (1 - landT);
      const aliceY = lerp(470, 735, landT) + Math.sin(this.time * 2.6) * 14 * (1 - landT);
      drawAlicePuppet(ctx, paper, {
        x: 800 + swayX,
        y: aliceY,
        scale: 1.18,
        eyeMode: landT > 0.7 ? 'happy' : 'curious',
        mouthMode: landT > 0.7 ? 'smile' : 'o',
        armLift: 0.45 * (1 - landT),
        skirtFlare: 1 - landT,
      });

      for (let i = 0; i < 8; i++) {
        drawSparkle(ctx, 480 + i * 95, (860 - (this.time * 90 + i * 110) % 860), 11, '#fff3b0', 0.75, this.time + i);
      }
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 3: Focused ONLY on drinking potion -> shrinking to 10 inches -> tiptoeing to reach golden key on high glass table (NO cake spoiler!)
class Ch3ShrinkKeyReachScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#4b4673', '#8c7ba0');
      drawWarmSunbeams(ctx, 800, 80, 0.28);

      // Warm checkered hallway floor
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.rect(-20, 680, 1640, 240);
        },
        { fill: '#e8d8bc', edgeWidth: 0, lineWidth: 4 }
      );

      // Tall transparent glass table towering above tiny Alice!
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(740, 290, 440, 34, 14);
        },
        { fill: 'rgba(210, 242, 252, 0.86)', edgeWidth: 10 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.rect(942, 324, 36, 376);
        },
        { fill: 'rgba(196, 234, 248, 0.82)', edgeWidth: 6 }
      );

      // Gleaming Golden Key sitting high on glass tabletop
      ctx.save();
      ctx.translate(980, 255);
      drawSparkle(ctx, 0, -10, 44, '#fff4ad', 0.55 + Math.sin(this.time * 4) * 0.2, this.time);
      ctx.strokeStyle = '#f6cc56';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(-42, 0, 22, 0, Math.PI * 2);
      ctx.moveTo(-20, 0);
      ctx.lineTo(54, 0);
      ctx.moveTo(32, 0);
      ctx.lineTo(32, 22);
      ctx.moveTo(48, 0);
      ctx.lineTo(48, 18);
      ctx.stroke();
      ctx.restore();

      // Alice shrinks in Beat 1 (0..0.35), runs to table & reaches up in Beat 2 (0.35..0.75), ponders in Beat 3 (0.75..1)
      const shrinkT = easeInOutCubic(smoothstep(0.05, 0.34, p));
      const runT = easeInOutCubic(smoothstep(0.35, 0.62, p));
      const scale = lerp(1.18, 0.44, shrinkT);
      const ax = lerp(520, 820, runT);
      const reachWave = p > 0.55 && p < 0.82 ? Math.abs(Math.sin(this.time * 5.2)) * 22 : 0;

      drawAlicePuppet(ctx, paper, {
        x: ax,
        y: 720,
        hopY: reachWave,
        scale,
        facing: 1,
        eyeMode: p > 0.78 ? 'curious' : 'open',
        mouthMode: p > 0.78 ? 'pout' : 'o',
        armLift: p > 0.45 && p < 0.82 ? 0.92 : 0.12,
      });

      // Shrinking magic sparkle ring during Beat 1
      if (p < 0.4) {
        const spA = Math.sin(clamp(p / 0.4) * Math.PI);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + this.time * 3;
          drawSparkle(ctx, ax + Math.cos(a) * 110, 560 + Math.sin(a) * 110, 16, '#9be2ff', spA, a);
        }
      }
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 4: Caucus-Race & Alice sharing colorful fruit candies with Dodo, Mouse, Duck & Lory
class Ch4CaucusRaceScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#8ec6e0', '#e3f4fa');
      // Sunny shore + blue pool edge
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.moveTo(-20, 920);
          c.lineTo(-20, 580);
          c.quadraticCurveTo(800, 515, 1620, 590);
          c.lineTo(1620, 920);
          c.closePath();
        },
        { fill: '#a6c97a', edgeWidth: 12 }
      );

      // Dodo proudly raising cane in center
      const dodoBob = Math.abs(Math.sin(this.time * 4.2)) * 18;
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.ellipse(800, 620 - dodoBob, 82, 74, 0, 0, Math.PI * 2);
        },
        { fill: '#8fa9ba', edgeWidth: 12 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.arc(822, 525 - dodoBob, 46, 0, Math.PI * 2);
        },
        { fill: '#a6becc', edgeWidth: 8 }
      );
      ctx.fillStyle = '#f2c15a';
      ctx.beginPath();
      ctx.ellipse(882, 535 - dodoBob, 38, 16, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Friends & Alice running playfully around in circles (Beats 1-2), then catching colorful candies (Beat 3)!
      const racePhase = this.time * 2.4 * (1 - smoothstep(0.68, 0.85, p));
      const friends = [
        { color: '#b8b0a8', r: 340, a0: 0.2 },
        { color: '#f2cf66', r: 380, a0: 2.2 },
        { color: '#69b88a', r: 320, a0: 4.1 },
      ];
      friends.forEach((f, idx) => {
        const fx = 800 + Math.cos(racePhase + f.a0) * f.r;
        const fy = 695 + Math.sin(racePhase + f.a0) * 58;
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.ellipse(fx, fy, 46, 36, 0, 0, Math.PI * 2);
          },
          { fill: f.color, edgeWidth: 9 }
        );
        // Candy prizes flying to each friend in Beat 3!
        const candyT = smoothstep(0.7, 0.96, p);
        if (candyT > 0.02) {
          const cx = lerp(520, fx, easeOutCubic(candyT));
          const cy = lerp(580, fy - 42, easeOutCubic(candyT)) - Math.sin(candyT * Math.PI) * 140;
          const cols = ['#f26d7d', '#f5cb5c', '#74c69d'];
          drawHandPaintedCutout(
            ctx,
            paper,
            (c) => {
              c.beginPath();
              c.arc(cx, cy, 18, 0, Math.PI * 2);
            },
            { fill: cols[idx], edgeWidth: 5, lineWidth: 3 }
          );
        }
      });

      const ax = p < 0.68 ? 800 + Math.cos(racePhase + 3.1) * 320 : lerp(520, 500, smoothstep(0.68, 0.85, p));
      drawAlicePuppet(ctx, paper, {
        x: ax,
        y: 745,
        hopY: Math.abs(Math.sin(this.time * 5)) * 18 * (1 - smoothstep(0.72, 0.88, p)),
        scale: 0.96,
        facing: 1,
        eyeMode: 'happy',
        mouthMode: 'smile',
        armLift: p > 0.7 ? 0.55 : 0.25,
      });
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 5: Focused ONLY on nibbling both sides of mushroom -> playfully shorter -> taller -> just right height!
class Ch5MushroomSizeAdjustScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#8ecba8', '#e8f6da');
      drawPaperTree(ctx, paper, 240, 660, 1.35, '#599466');
      drawPaperTree(ctx, paper, 1360, 660, 1.4, '#4c8662');

      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.rect(-20, 670, 1640, 250);
        },
        { fill: '#88ba72', edgeWidth: 10 }
      );

      // Giant mushroom beside Alice
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(1040, 440, 140, 260, 30);
        },
        { fill: '#f5e8cc', edgeWidth: 12 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.arc(1110, 460, 210, Math.PI, 0);
          c.closePath();
        },
        { fill: '#d86a7a', edgeWidth: 12 }
      );

      // Smooth playful shrink (Beat 1) -> grow back to just-right height (Beat 2) -> happy confident smile (Beat 3)
      const dip = Math.sin(clamp(p / 0.42) * Math.PI) * 0.34;
      const boost = smoothstep(0.42, 0.74, p) * 0.28;
      const aliceScale = 0.92 - dip + boost;

      drawAlicePuppet(ctx, paper, {
        x: 680,
        y: 740,
        scale: aliceScale,
        eyeMode: p > 0.72 ? 'happy' : 'curious',
        mouthMode: p > 0.72 ? 'smile' : 'o',
        armLift: p > 0.72 ? 0.45 : 0.22,
      });

      // Shimmering colorful magic bubbles floating around!
      const bColors = ['#9be4ff', '#f7b8e8', '#ffe88a', '#9bf0c2'];
      for (let i = 0; i < 10; i++) {
        const bx = 380 + i * 105 + Math.sin(this.time * 1.4 + i) * 30;
        const by = 640 - ((this.time * 48 + i * 85) % 520);
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.fillStyle = bColors[i % bColors.length];
        ctx.strokeStyle = PAPER_EDGE;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(bx, by, 18 + (i % 3) * 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 6: Cheshire Cat fading progressively from tail tip until ONLY its glowing curved grin remains!
class Ch6CheshireVanishScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#8772a8', '#e6cff0');
      // Thick gnarled branch across upper-middle frame
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.moveTo(120, 470);
          c.quadraticCurveTo(760, 410, 1480, 485);
          c.lineTo(1480, 545);
          c.quadraticCurveTo(760, 475, 120, 535);
          c.closePath();
        },
        { fill: '#6d4b3c', edgeWidth: 12 }
      );

      // Progressive fade: tail (0..0.35), body (0.28..0.68), head (0.50..0.78), grin stays glowing 100%!
      const tailAlpha = 1 - smoothstep(0.05, 0.36, p);
      const bodyAlpha = 1 - smoothstep(0.28, 0.68, p);
      const headAlpha = 1 - smoothstep(0.48, 0.78, p);

      // Curled striped tail
      if (tailAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = tailAlpha;
        ctx.strokeStyle = '#c87cc4';
        ctx.lineWidth = 34;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(950, 410);
        ctx.quadraticCurveTo(1080, 390, 1050, 540);
        ctx.stroke();
        ctx.restore();
      }
      // Plump striped body
      if (bodyAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = bodyAlpha;
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.ellipse(810, 385, 150, 88, 0, 0, Math.PI * 2);
          },
          { fill: '#c87cc4', edgeWidth: 11 }
        );
        ctx.restore();
      }
      // Head & ears
      if (headAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = headAlpha;
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.ellipse(790, 290, 118, 92, 0, 0, Math.PI * 2);
          },
          { fill: '#d896d4', edgeWidth: 11 }
        );
        ctx.fillStyle = '#ffe97f';
        ctx.beginPath();
        ctx.arc(746, 268, 18, 0, Math.PI * 2);
        ctx.arc(834, 268, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Iconic glowing floating curved grin (remains clearly visible in midair!)
      const grinGlow = 0.65 + Math.sin(this.time * 3.5) * 0.2;
      drawSparkle(ctx, 790, 326, 86, '#fff5c8', grinGlow * 0.55, this.time * 0.4);
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.moveTo(695, 312);
          c.quadraticCurveTo(790, 392, 885, 312);
          c.quadraticCurveTo(790, 344, 695, 312);
          c.closePath();
        },
        { fill: '#fffcf2', edgeWidth: 10, lineWidth: 4.5 }
      );

      // Alice laughing with delight below
      drawAlicePuppet(ctx, paper, {
        x: 500,
        y: 860,
        scale: 1.05,
        facing: 1,
        eyeMode: 'happy',
        mouthMode: 'smile',
        armLift: p > 0.72 ? 0.52 : 0.18,
      });
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 7: Strict Steps 1-5 order — "No room!" -> camera pans across empty chairs -> Alice sits -> Raven & Writing-Desk Riddle + "?" shrugs!
class Ch7MadTeaPartyScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#f0b97e', '#fce7c1');
      drawWarmSunbeams(ctx, 1380, 140, 0.34);

      // Gentle horizontal pan in Beat 1 to reveal the long row of empty chairs!
      const panX = lerp(0, -260, easeInOutCubic(smoothstep(0.08, 0.36, p)));
      ctx.save();
      ctx.translate(panX, 0);

      // Long checkered tea table & empty chairs stretching right
      for (let i = 0; i < 6; i++) {
        const cx = 360 + i * 240;
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.roundRect(cx - 56, 470, 112, 165, 16);
          },
          { fill: '#a87048', edgeWidth: 8 }
        );
      }

      // Mad Hatter & March Hare crowded at the far left corner
      const wave = Math.sin(this.time * 7) * 14 * (1 - smoothstep(0.32, 0.45, p));
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(260, 410 - wave, 140, 180, 24);
        },
        { fill: '#5f8f6b', edgeWidth: 10 }
      );
      // Hatter's tall 10/6 hat
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(275, 215 - wave, 110, 145, 12);
        },
        { fill: '#4b7858', edgeWidth: 9 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.ellipse(510, 455 + wave * 0.7, 72, 92, 0, 0, Math.PI * 2);
        },
        { fill: '#d6a476', edgeWidth: 10 }
      );

      // Alice arrives & happily takes an empty seat (Beat 2: 0.32..0.62)
      const sitT = easeOutCubic(smoothstep(0.32, 0.56, p));
      drawAlicePuppet(ctx, paper, {
        x: lerp(1280, 1080, sitT),
        y: lerp(740, 690, sitT),
        scale: 0.96,
        facing: -1,
        eyeMode: 'happy',
        mouthMode: 'smile',
        armLift: 0.2,
      });

      // Foreground tabletop + teacups
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(140, 580, 1620, 180, 20);
        },
        { fill: '#fbf2dd', edgeWidth: 12 }
      );
      for (let i = 0; i < 6; i++) {
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.roundRect(300 + i * 240, 530, 74, 54, 12);
          },
          { fill: ['#f4c668', '#78bce0', '#e88b9c', '#88c48a', '#cfa0dc', '#f2a46f'][i], edgeWidth: 6 }
        );
      }

      // Beat 3 (0.62..1.0): Raven & Writing-Desk riddle "?" papercraft bubbles floating up!
      const ridT = smoothstep(0.62, 0.94, p);
      if (ridT > 0.02) {
        [
          { x: 460, y: 270, s: 1.1 },
          { x: 640, y: 215, s: 0.95 },
          { x: 820, y: 255, s: 1.05 },
        ].forEach((q, idx) => {
          const bounce = easeOutBack(clamp((ridT - idx * 0.14) / 0.45));
          if (bounce <= 0.01) return;
          ctx.save();
          ctx.translate(q.x, q.y - Math.sin(this.time * 3 + idx) * 10);
          ctx.scale(bounce * q.s, bounce * q.s);
          drawHandPaintedCutout(
            ctx,
            paper,
            (c) => {
              c.beginPath();
              c.arc(0, 0, 48, 0, Math.PI * 2);
            },
            { fill: '#fff5c8', edgeWidth: 8 }
          );
          ctx.fillStyle = '#c8504b';
          ctx.font = 'bold 58px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', 0, 4);
          ctx.restore();
        });
      }
      ctx.restore();
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 8: Focused ONLY on Alice gently guiding 3 trembling card gardeners into the giant terracotta flowerpot & reassuring them!
class Ch8HideInFlowerpotScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#f6dfb8', '#fef3df');
      drawPaperBush(ctx, paper, 320, 620, 1.35, '#5b9054');
      drawPaperBush(ctx, paper, 1280, 620, 1.35, '#5b9054');
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.rect(-20, 640, 1640, 280);
        },
        { fill: '#88b874', edgeWidth: 10 }
      );

      // 3 little playing-card gardeners (2, 5, 7) tucking smoothly INTO the giant flowerpot (Beats 1-2)
      const hideT = easeInOutCubic(smoothstep(0.18, 0.68, p));
      ['2', '5', '7'].forEach((rank, idx) => {
        const startX = 430 + idx * 145;
        const gx = lerp(startX, 945 + (idx - 1) * 46, hideT);
        const gy = lerp(575, 625, hideT) - Math.sin(hideT * Math.PI) * 90;
        const gScale = lerp(1.0, 0.72, hideT);
        if (hideT < 0.92) {
          drawPlayingCard2D(ctx, paper, gx, gy, 92 * gScale, 134 * gScale, (idx - 1) * 0.12, '#d4424b', rank);
        }
      });

      // Giant terracotta flowerpot drawn in front so gardeners tuck completely inside!
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.moveTo(815, 560);
          c.lineTo(1075, 560);
          c.lineTo(1035, 785);
          c.lineTo(855, 785);
          c.closePath();
        },
        { fill: '#cc6e4a', edgeWidth: 12 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(795, 535, 300, 44, 14);
        },
        { fill: '#d87d58', edgeWidth: 10 }
      );

      // Kind Alice leaning gently toward flowerpot with warm reassuring smile (Beat 3)
      drawAlicePuppet(ctx, paper, {
        x: 650,
        y: 780,
        scale: 1.15,
        facing: 1,
        eyeMode: 'happy',
        mouthMode: 'smile',
        armLift: 0.35,
      });

      if (p > 0.66) {
        const glowA = smoothstep(0.66, 0.9, p);
        for (let i = 0; i < 5; i++) {
          drawSparkle(ctx, 880 + i * 35, 505 - Math.sin(this.time * 3 + i) * 14, 15, '#fff0a4', glowA, this.time + i);
        }
      }
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 9: Focused ONLY on comic flamingo blinking, plump hedgehog scurrying off & card-soldier arches wandering (NO Cheshire Cat spoiler!)
class Ch9FlamingoCroquetScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#f2dab5', '#fceed6');
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.rect(-20, 560, 1640, 360);
        },
        { fill: '#87b874', edgeWidth: 10 }
      );

      // Card-soldier croquet arch standing up & strolling away in Beat 3!
      const archShift = easeInOutCubic(smoothstep(0.65, 0.98, p)) * 260;
      ctx.save();
      ctx.translate(1120 + archShift, 620);
      ctx.strokeStyle = PAPER_EDGE;
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.arc(0, 0, 96, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 112, Math.PI, 0);
      ctx.stroke();
      ctx.restore();

      // Alice holding playful pink flamingo that twists its head to blink right at her!
      drawAlicePuppet(ctx, paper, {
        x: 520,
        y: 775,
        scale: 1.15,
        facing: 1,
        eyeMode: 'curious',
        mouthMode: 'smile',
        armLift: 0.25,
      });

      // Pink flamingo body + twisting curious neck
      const twist = Math.sin(clamp(p / 0.5) * Math.PI) * 45;
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.ellipse(655, 615, 68, 44, -0.2, 0, Math.PI * 2);
        },
        { fill: '#f28fa2', edgeWidth: 10 }
      );
      ctx.strokeStyle = '#f28fa2';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(695, 610);
      ctx.bezierCurveTo(750, 740, 660 - twist, 720, 610 - twist, 575);
      ctx.stroke();
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.arc(602 - twist, 565, 28, 0, Math.PI * 2);
        },
        { fill: '#f6a2b2', edgeWidth: 6 }
      );

      // Plump hedgehog uncurling & rolling far away in Beat 2!
      const rollT = easeInOutCubic(smoothstep(0.34, 0.84, p));
      const hx = lerp(820, 1380, rollT);
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.ellipse(hx, 742 - Math.abs(Math.sin(rollT * 18)) * 12, 46, 36, 0, 0, Math.PI * 2);
        },
        { fill: '#9d7656', edgeWidth: 9 }
      );
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 10: Focused ONLY on nervous Mad Hatter testifying with teacup & bread + Bill the Lizard & guinea-pigs scribbling slates (NO Alice growing!)
class Ch10MadHatterTestimonyScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#9c3c48', '#d9a48a');
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.rect(-20, 650, 1640, 270);
        },
        { fill: '#cfa078', edgeWidth: 0, lineWidth: 4 }
      );

      // Nervous trembling Mad Hatter with rattling teacup & bread-and-butter
      const shake = Math.sin(this.time * 28) * 6;
      ctx.save();
      ctx.translate(540 + shake, 690);
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(-95, -240, 190, 240, 26);
        },
        { fill: '#5f8f6b', edgeWidth: 12 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.arc(0, -295, 68, 0, Math.PI * 2);
        },
        { fill: '#ffe4c8', edgeWidth: 8 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(-72, -460, 144, 130, 14);
        },
        { fill: '#4b7858', edgeWidth: 10 }
      );
      // Teacup & bread slice
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(102, -210 + shake * 0.5, 64, 52, 10);
        },
        { fill: '#88c6e8', edgeWidth: 6 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(-170, -205 - shake * 0.5, 68, 56, 10);
        },
        { fill: '#f2cf8c', edgeWidth: 6 }
      );
      ctx.restore();

      // Wooden jury box with Bill the Lizard & guinea-pigs scribbling away on slates!
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(960, 495, 420, 210, 18);
        },
        { fill: '#a26b42', edgeWidth: 12 }
      );
      const scribble = Math.sin(this.time * 20) * 10;
      [
        { x: 1060, color: '#74b86b' },
        { x: 1180, color: '#d8a674' },
        { x: 1300, color: '#c99464' },
      ].forEach((a, idx) => {
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.arc(a.x, 455 + (idx % 2) * 8, 44, 0, Math.PI * 2);
          },
          { fill: a.color, edgeWidth: 8 }
        );
        // Slate & squeaky chalk zigzag
        drawHandPaintedCutout(
          ctx,
          paper,
          (c) => {
            c.beginPath();
            c.roundRect(a.x - 32, 488, 64, 48, 6);
          },
          { fill: '#4e5964', edgeWidth: 0, lineWidth: 3 }
        );
        drawSparkle(ctx, a.x + scribble, 400 - (idx * 14), 12, '#fff5b8', 0.8, this.time);
      });
      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 11: Standing tall against unfairness -> "Nothing but a pack of cards!" -> graceful bedtime-safe floating card swirl!
class Ch11PackOfCardsScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      fillSky(ctx, '#c88878', '#f8dcb9');
      drawWarmSunbeams(ctx, 800, 120, 0.36);

      // Gentle orbiting floating cards (outer arcs so Alice's brave face is NEVER occluded and ZERO jump-scare camera smash!)
      const liftT = smoothstep(0.36, 0.92, p);
      const decel = 1 - smoothstep(0.82, 1.0, p) * 0.55;
      const suits = [
        { s: '♥', c: '#d4424b' },
        { s: '♠', c: '#3f3546' },
        { s: '♦', c: '#d4424b' },
        { s: '♣', c: '#3f3546' },
      ];
      for (let i = 0; i < 32; i++) {
        const baseAngle = (i / 32) * Math.PI * 2 + this.time * (0.95 * decel);
        const rx = lerp(480, 560 + (i % 3) * 75, liftT);
        const ry = lerp(240, 290 + (i % 4) * 36, liftT);
        const cx = 800 + Math.cos(baseAngle) * rx;
        const cy = lerp(820, 420 + Math.sin(baseAngle) * ry, easeOutCubic(liftT));
        const st = suits[i % 4];
        if (liftT > 0.02) {
          drawPlayingCard2D(ctx, paper, cx, cy, 74, 102, baseAngle * 0.45, st.c, st.s, clamp(liftT * 1.4, 0, 0.92));
        }
      }

      // Tall, brave, clear-eyed Alice standing centered in warm golden light
      drawAlicePuppet(ctx, paper, {
        x: 800,
        y: 790,
        scale: 1.32,
        eyeMode: 'brave',
        mouthMode: 'brave',
        armLift: 0.35 + liftT * 0.35,
      });

      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

// Ch 12: Strictly starts at "夕陽染紅咗成條河岸" — Sunset walk with Sister & Dinah -> Cozy Cottage & Cloud Silhouettes -> Starry Night Paper Moon Goodnight!
class Ch12SunsetGoodnightScene {
  constructor() { this.time = 0; }
  reset() { this.time = 0; }
  render(ctx, W, H, p, dt) {
    this.time += dt;
    const paper = ctx.createPattern(getSharedPaperCanvas(), 'repeat');
    withVirtualStage(ctx, W, H, () => {
      // Smooth sky color transition: warm orange sunset (0..0.65) -> calm starry blue night (0.65..1.0)
      const nightT = easeInOutCubic(smoothstep(0.62, 0.96, p));
      const lerpHex = (c1, c2, t) => {
        const a = [parseInt(c1.slice(1, 3), 16), parseInt(c1.slice(3, 5), 16), parseInt(c1.slice(5, 7), 16)];
        const b = [parseInt(c2.slice(1, 3), 16), parseInt(c2.slice(3, 5), 16), parseInt(c2.slice(5, 7), 16)];
        return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
      };
      fillSky(ctx, lerpHex('#ea9f6e', '#1c2b4d', nightT), lerpHex('#fde1b8', '#3c4f78', nightT));

      // Gentle blinking stars fading in during Beat 3
      if (nightT > 0.08) {
        for (let i = 0; i < 24; i++) {
          const sx = 120 + ((i * 197) % 1360);
          const sy = 75 + ((i * 113) % 340);
          const tw = 0.55 + 0.45 * Math.sin(this.time * 1.8 + i);
          drawSparkle(ctx, sx, sy, 8 + (i % 3) * 4, '#fff6c8', nightT * tw, 0);
        }
      }

      // Beat 2 (0.35..0.72): Dreamy cloud silhouettes hinting at White Rabbit ears & Cheshire smile, then softly fading!
      const cloudDreamA = Math.sin(clamp((p - 0.32) / 0.42) * Math.PI) * 0.55;
      if (cloudDreamA > 0.02) {
        ctx.save();
        ctx.globalAlpha = cloudDreamA;
        drawPaperCloud(ctx, paper, 520, 210, 1.15);
        // Subtle rabbit ears cloud silhouette
        ctx.fillStyle = '#fff5e4';
        ctx.beginPath();
        ctx.ellipse(500, 145, 14, 42, -0.18, 0, Math.PI * 2);
        ctx.ellipse(535, 145, 14, 42, 0.18, 0, Math.PI * 2);
        ctx.fill();
        // Subtle Cheshire curved smile cloud silhouette
        drawPaperCloud(ctx, paper, 1080, 220, 1.12);
        ctx.strokeStyle = '#fff9ea';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(1080, 215, 42, 0.25, Math.PI - 0.25);
        ctx.stroke();
        ctx.restore();
      }

      // Beat 3 (0.70..1.0): Rising Paper Crescent Moon
      if (nightT > 0.1) {
        drawPaperMoon(ctx, paper, 1260, lerp(300, 195, nightT), 1.05 * nightT);
      }

      // Gentle riverbank hill darkening softly into night
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.moveTo(-20, 920);
          c.lineTo(-20, 610);
          c.quadraticCurveTo(780, 540, 1620, 620);
          c.lineTo(1620, 920);
          c.closePath();
        },
        { fill: lerpHex('#97b86e', '#3a544c', nightT), edgeWidth: 10 }
      );

      // Warm lit cottage in distance (Beat 2-3)
      const zoomOut = easeInOutCubic(smoothstep(0.32, 0.75, p));
      const cotScale = lerp(0.75, 1.0, zoomOut);
      ctx.save();
      ctx.translate(1240, 620);
      ctx.scale(cotScale, cotScale);
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.rect(-95, -120, 190, 130);
        },
        { fill: lerpHex('#f3e3c2', '#8c837c', nightT), edgeWidth: 9 }
      );
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.moveTo(-115, -115);
          c.lineTo(0, -210);
          c.lineTo(115, -115);
          c.closePath();
        },
        { fill: lerpHex('#c46248', '#5c4146', nightT), edgeWidth: 9 }
      );
      ctx.fillStyle = '#ffe28a';
      ctx.fillRect(-30, -82, 60, 56);
      ctx.restore();

      // Alice & Sister walking hand in hand with Dinah slowly toward home (slowing to peaceful stillness)
      const walkT = easeOutCubic(clamp(p / 0.82));
      const groupX = lerp(420, 880, walkT);
      const groupScale = lerp(1.06, 0.76, zoomOut);
      const stepBob = Math.sin(this.time * 2.2) * 5 * (1 - nightT);

      // Sister walking beside Alice
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.roundRect(groupX - 135 * groupScale, 755 - 260 * groupScale - stepBob, 96 * groupScale, 250 * groupScale, 36);
        },
        { fill: lerpHex('#e8c694', '#7f7a88', nightT), edgeWidth: 9 }
      );
      drawAlicePuppet(ctx, paper, {
        x: groupX + 35 * groupScale,
        y: 760,
        hopY: stepBob,
        scale: groupScale,
        facing: 1,
        eyeMode: 'happy',
        mouthMode: 'smile',
        armLift: 0.12,
      });
      // Little kitten Dinah trotting peacefully beside them
      drawHandPaintedCutout(
        ctx,
        paper,
        (c) => {
          c.beginPath();
          c.ellipse(groupX + 145 * groupScale, 735 - stepBob * 0.5, 36 * groupScale, 24 * groupScale, 0, 0, Math.PI * 2);
        },
        { fill: lerpHex('#eaa96c', '#8c7266', nightT), edgeWidth: 7 }
      );

      applyFullPaperPass(ctx, paper, 0.14);
    });
  }
}

export const PUPPET_SCENES = {
  ch1_riverbank_daydream: new Ch1RiverbankDaydreamScene(),
  ch2_rabbit_hole_fall: new Ch2RabbitHoleFallScene(),
  ch3_shrink_key_reach: new Ch3ShrinkKeyReachScene(),
  ch4_caucus_race: new Ch4CaucusRaceScene(),
  ch5_mushroom_size_adjust: new Ch5MushroomSizeAdjustScene(),
  ch6_cheshire_vanish: new Ch6CheshireVanishScene(),
  ch7_mad_tea_party: new Ch7MadTeaPartyScene(),
  ch8_hide_in_flowerpot: new Ch8HideInFlowerpotScene(),
  ch9_flamingo_croquet: new Ch9FlamingoCroquetScene(),
  ch10_mad_hatter_testimony: new Ch10MadHatterTestimonyScene(),
  ch11_pack_of_cards: new Ch11PackOfCardsScene(),
  ch12_sunset_goodnight: new Ch12SunsetGoodnightScene(),
};
