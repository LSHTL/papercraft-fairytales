// 《長髮公主》— 四大分區手繪水彩 3D 立體紙雕舞台
// 繼承共用 BasePapercraftWorld（三設備自適應、雙指縮放、暫停 3D 鏡頭微調與彩蛋隔離互動、三級互動模式、GPU 資源釋放）
import * as THREE from '../vendor/three.module.min.js';
import { BasePapercraftWorld } from '../src/engine/BaseWorld.js?v=34';
import { addPaperGrain, addWatercolorBlotches, makeTexture } from '../src/engine/textures.js?v=22';
import {
  wrapPopUp,
  createPaperTree,
  createPaperBush,
  createPaperCloud,
} from '../src/engine/papercraft.js?v=22';

const INK = '#4a3222';
const PAPER_CREAM = '#fbf3df';

// Shared helper to paint crisp cream-bordered watercolor papercraft sprite cutouts on Canvas
function makeCutoutMesh(width, height, drawFn, { doubleSided = true, interactId = null, castShadow = true } = {}) {
  const cw = 384;
  const ch = Math.max(192, Math.round((height / Math.max(0.1, width)) * cw));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, cw, ch);
  addPaperGrain(ctx, cw, ch, 8, Math.floor(width * 41 + height * 23));

  const tex = makeTexture(canvas);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.14,
    roughness: 0.88,
    metalness: 0.04,
    side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });
  const geo = new THREE.PlaneGeometry(width, height);
  // Pivot at bottom-center so cutouts sit flush on ground, bridge, dock, or boat deck without clipping!
  geo.translate(0, height * 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (interactId) mesh.userData.interactId = interactId;
  return mesh;
}

function drawCutoutStroke(ctx, drawPath, { fill = '#fff', stroke = INK, edge = 12, line = 4.6 } = {}) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawPath(ctx);
  ctx.strokeStyle = PAPER_CREAM;
  ctx.lineWidth = edge;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = line;
  ctx.stroke();
  ctx.restore();
}

// Reusable Golden Sun Emblem (identical visual motif across Ch 1 cradle/palace & Ch 6/8/9 castle banner!)
function drawGoldenSunEmblem(ctx, cx, cy, r, { rays = 12, fill = '#f8d264', stroke = '#8f5a1e' } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.5, r * 0.1);
  // Alternating wavy/pointed sun rays
  ctx.beginPath();
  for (let i = 0; i < rays * 2; i++) {
    const a = (i * Math.PI) / rays - Math.PI / 2;
    const rad = i % 2 === 0 ? r * 1.45 : r * 0.72;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Warm sun center disc
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = '#fff0a6';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Hand-painted panoramic fairytale board texture (64 x 28 world units, x in [-28, 36], z in [-14, 14])
function createRapunzelBoardTexture() {
  const W = 2048;
  const H = 896;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Lush mossy meadow -> blooming forest -> warm cobblestone square -> mirror lake & castle hill
  const bg = ctx.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0.0, '#96b36c');   // Zone 0: Wildflower meadow around Hidden Tower
  bg.addColorStop(0.28, '#84a664');  // Zone 1: Blooming Forest
  bg.addColorStop(0.46, '#a9be78');  // Meadow edge
  bg.addColorStop(0.57, '#e4d5b2');  // Zone 2: Warm cobblestone Royal Square
  bg.addColorStop(0.68, '#a6bd79');  // Lakeside green bank
  bg.addColorStop(0.84, '#6aa6bf');  // Zone 3: Royal Lantern Lake
  bg.addColorStop(1.0, '#b5c682');   // Castle headland
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  addWatercolorBlotches(
    ctx,
    W,
    H,
    [
      'rgba(196, 214, 128, 0.24)',
      'rgba(122, 158, 92, 0.18)',
      'rgba(247, 224, 168, 0.18)',
      'rgba(182, 146, 184, 0.10)',
    ],
    52,
    31
  );

  // Helper to map world (x, z) -> canvas (px, py)
  const wx = (x) => ((x + 28) / 64) * W;
  const wz = (z) => ((z + 14) / 28) * H;

  // 2. Winding sandy fairytale trail from Tower (Zone 0) across Bridge (Zone 1) to Royal Square (Zone 2) & Dock (Zone 3)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx(-20), wz(1.8));
  ctx.bezierCurveTo(wx(-14), wz(2.4), wx(-10), wz(0.8), wx(-6), wz(0.8));
  ctx.bezierCurveTo(wx(-2), wz(0.8), wx(2), wz(1.4), wx(7), wz(1.2));
  ctx.bezierCurveTo(wx(11), wz(1.0), wx(12.5), wz(2.0), wx(14.6), wz(2.2));
  ctx.strokeStyle = '#ead8ae';
  ctx.lineWidth = 78;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 248, 228, 0.55)';
  ctx.lineWidth = 88;
  ctx.globalCompositeOperation = 'destination-over';
  ctx.restore();

  // Soft trail border pebbles
  ctx.save();
  ctx.strokeStyle = 'rgba(138, 108, 72, 0.22)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 16]);
  ctx.beginPath();
  ctx.moveTo(wx(-19.5), wz(1.8));
  ctx.bezierCurveTo(wx(-14), wz(2.4), wx(-10), wz(0.8), wx(-6), wz(0.8));
  ctx.bezierCurveTo(wx(-2), wz(0.8), wx(2), wz(1.4), wx(7), wz(1.2));
  ctx.stroke();
  ctx.restore();

  // 3. Sparkling Forest Brook running under Zone 1 Stone Arch Bridge (x = -6.0)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx(-7.6), wz(-13.5));
  ctx.bezierCurveTo(wx(-6.8), wz(-5), wx(-5.2), wz(2), wx(-6.5), wz(13.5));
  ctx.lineWidth = 104;
  ctx.strokeStyle = '#f2e6c4';
  ctx.stroke();
  ctx.lineWidth = 88;
  const brookGrad = ctx.createLinearGradient(wx(-8), 0, wx(-4), 0);
  brookGrad.addColorStop(0, '#6db6cc');
  brookGrad.addColorStop(0.5, '#9ce0ec');
  brookGrad.addColorStop(1, '#5ca3bd');
  ctx.strokeStyle = brookGrad;
  ctx.stroke();
  ctx.restore();

  // 4. Warm Cobblestone Plaza Circle in Zone 2 (x = 7.0, z = 0.8)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(wx(7.0), wz(0.8), 165, 138, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#efe2c3';
  ctx.fill();
  ctx.strokeStyle = '#c8b087';
  ctx.lineWidth = 7;
  ctx.stroke();
  // Subtle concentric cobblestone arcs
  ctx.strokeStyle = 'rgba(164, 138, 102, 0.35)';
  ctx.lineWidth = 3;
  for (const r of [46, 86, 126]) {
    ctx.beginPath();
    ctx.ellipse(wx(7.0), wz(0.8), r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Royal Mirror Lantern Lake in Zone 3 (centered around x = 19.2, z = 2.4)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(wx(19.6), wz(2.8), 268, 224, -0.06, 0, Math.PI * 2);
  ctx.fillStyle = '#e7d9b4';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(wx(19.6), wz(2.8), 252, 208, -0.06, 0, Math.PI * 2);
  const lakeGrad = ctx.createRadialGradient(wx(19.2), wz(2.2), 20, wx(19.6), wz(2.8), 258);
  lakeGrad.addColorStop(0, '#9bd6e8');
  lakeGrad.addColorStop(0.58, '#5f9eb9');
  lakeGrad.addColorStop(1, '#447896');
  ctx.fillStyle = lakeGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.65)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // Castle stone terrace headland behind the lake (x = 22.8, z = -4.2)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(wx(22.8), wz(-4.4), 192, 132, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d7caab';
  ctx.fill();
  ctx.strokeStyle = '#b49e79';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  // Delicate wildflower dots across Zone 0 & Zone 1 meadows
  const flowerCols = ['#fff4d2', '#f7b8c4', '#f8d678', '#d7b8e8'];
  for (let i = 0; i < 160; i++) {
    const fx = ((i * 73) % 1000) / 1000;
    const fz = ((i * 197 + 41) % 1000) / 1000;
    const x = -25 + fx * 30;
    const z = -10 + fz * 20;
    if (Math.abs(x - -6) < 2.2) continue; // skip brook
    ctx.fillStyle = flowerCols[i % flowerCols.length];
    ctx.beginPath();
    ctx.arc(wx(x), wz(z), 3.4 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  addPaperGrain(ctx, W, H, 10, 88);
  return makeTexture(canvas);
}

// Create tower stone wall texture + interior flower-bird mural texture
function createTowerStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7dcc5';
  ctx.fillRect(0, 0, 512, 512);
  addWatercolorBlotches(ctx, 512, 512, ['rgba(202,184,154,0.34)', 'rgba(248,238,214,0.34)'], 24, 12);

  // Hand-drawn stone courses
  ctx.strokeStyle = 'rgba(116, 92, 68, 0.38)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 12; row++) {
    const y = row * 44;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const off = (row % 2) * 36;
    for (let x = off; x < 512; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 44);
      ctx.stroke();
    }
  }
  // Climbing green vines & soft lavender-pink roses
  ctx.strokeStyle = '#5c8450';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(76, 512);
  ctx.bezierCurveTo(118, 390, 52, 270, 104, 120);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(410, 512);
  ctx.bezierCurveTo(372, 360, 444, 240, 396, 90);
  ctx.stroke();
  for (const [rx, ry, col] of [
    [94, 420, '#eb9fb0'],
    [76, 300, '#f7d87c'],
    [98, 175, '#d5a8dc'],
    [392, 380, '#eb9fb0'],
    [418, 250, '#f7d87c'],
    [398, 140, '#d5a8dc'],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(rx, ry, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  addPaperGrain(ctx, 512, 512, 9, 17);
  return makeTexture(c);
}

function createTowerMuralTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#fdf0cf');
  g.addColorStop(1, '#f4dfc0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Hand-painted Rapunzel wall murals: golden sun, floating lanterns, flowers, songbirds!
  drawGoldenSunEmblem(ctx, 256, 120, 42, { fill: '#f7d46c', stroke: '#9f6a28' });
  for (const [lx, ly] of [[112, 168], [392, 152], [156, 236], [358, 224]]) {
    ctx.fillStyle = '#ffe284';
    ctx.strokeStyle = '#9a6828';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(lx - 14, ly - 18, 28, 36, 7);
    ctx.fill();
    ctx.stroke();
  }
  // Painted garland of colorful blooms along bottom
  const cols = ['#ec98a8', '#f6d26c', '#b797cf', '#8db982'];
  for (let i = 0; i < 8; i++) {
    const fx = 52 + i * 58;
    const fy = 390 + Math.sin(i * 1.1) * 24;
    ctx.strokeStyle = '#6c9258';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fx, 488);
    ctx.quadraticCurveTo(fx + 10, 435, fx, fy);
    ctx.stroke();
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  // Cute painted flying songbirds
  for (const [bx, by] of [[130, 300], [374, 292]]) {
    ctx.fillStyle = '#8ec5df';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(bx, by, 22, 14, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  addPaperGrain(ctx, 512, 512, 8, 53);
  return makeTexture(c);
}

// Create Rapunzel 3D papercraft puppet in 4 exact visual modes (baby / long_loose / flower_braid / short_hair)
function createRapunzelSprite(mode = 'long_loose') {
  return makeCutoutMesh(
    1.75,
    2.45,
    (ctx, W, H) => {
      const cx = W * 0.5;
      if (mode === 'baby') {
        // Golden-sun swaddled baby princess
        drawCutoutStroke(
          ctx,
          (c) => {
            c.beginPath();
            c.ellipse(cx, H * 0.66, 72, 86, 0, 0, Math.PI * 2);
          },
          { fill: '#fdf2d4', edge: 14, line: 5 }
        );
        drawGoldenSunEmblem(ctx, cx, H * 0.72, 24);
        // Cute baby head + glowing golden tuft
        drawCutoutStroke(
          ctx,
          (c) => {
            c.beginPath();
            c.arc(cx, H * 0.44, 48, 0, Math.PI * 2);
          },
          { fill: '#fde2c8', edge: 12, line: 4.5 }
        );
        ctx.fillStyle = '#f8d25a';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx - 26, H * 0.34);
        ctx.quadraticCurveTo(cx, H * 0.22, cx + 28, H * 0.34);
        ctx.quadraticCurveTo(cx, H * 0.38, cx - 26, H * 0.34);
        ctx.fill();
        ctx.stroke();
        // Happy smiling eyes
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        for (const dx of [-15, 15]) {
          ctx.beginPath();
          ctx.arc(cx + dx, H * 0.44, 7, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
        ctx.fillStyle = '#f3a4a8';
        ctx.beginPath();
        ctx.arc(cx - 24, H * 0.48, 7, 0, Math.PI * 2);
        ctx.arc(cx + 24, H * 0.48, 7, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      // Back hair silhouette depending on mode
      if (mode === 'long_loose') {
        drawCutoutStroke(
          ctx,
          (c) => {
            c.beginPath();
            c.moveTo(cx - 54, H * 0.28);
            c.bezierCurveTo(cx - 92, H * 0.52, cx - 84, H * 0.86, cx - 54, H * 0.96);
            c.lineTo(cx + 68, H * 0.96);
            c.bezierCurveTo(cx + 96, H * 0.84, cx + 88, H * 0.50, cx + 54, H * 0.28);
            c.closePath();
          },
          { fill: '#f6d25a', edge: 14, line: 4.5 }
        );
      } else if (mode === 'short_hair') {
        // Fresh warm chestnut-gold trimmed bob (Ch 7 cut -> Ch 10)
        drawCutoutStroke(
          ctx,
          (c) => {
            c.beginPath();
            c.arc(cx, H * 0.30, 62, Math.PI * 0.86, Math.PI * 2.14);
            c.quadraticCurveTo(cx + 56, H * 0.44, cx + 44, H * 0.47);
            c.quadraticCurveTo(cx, H * 0.42, cx - 44, H * 0.47);
            c.quadraticCurveTo(cx - 56, H * 0.44, cx - 56, H * 0.33);
            c.closePath();
          },
          { fill: '#8e613e', edge: 13, line: 4.5 }
        );
      }

      // Lavender-violet storybook gown
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(cx - 32, H * 0.44);
          c.lineTo(cx + 32, H * 0.44);
          c.quadraticCurveTo(cx + 78, H * 0.72, cx + 72, H * 0.94);
          c.quadraticCurveTo(cx, H * 0.98, cx - 72, H * 0.94);
          c.quadraticCurveTo(cx - 78, H * 0.72, cx - 32, H * 0.44);
          c.closePath();
        },
        { fill: '#a97cb3', edge: 14, line: 4.8 }
      );

      // Soft cream apron/lace bodice panel
      ctx.fillStyle = '#f8e6f2';
      ctx.strokeStyle = '#795182';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 22, H * 0.47);
      ctx.lineTo(cx + 22, H * 0.47);
      ctx.lineTo(cx + 32, H * 0.92);
      ctx.lineTo(cx - 32, H * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute puff sleeves
      for (const s of [-1, 1]) {
        drawCutoutStroke(
          ctx,
          (c) => {
            c.beginPath();
            c.ellipse(cx + s * 44, H * 0.51, 20, 24, s * 0.3, 0, Math.PI * 2);
          },
          { fill: '#c89fd0', edge: 10, line: 4 }
        );
      }

      // Head & friendly storybook face
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.arc(cx, H * 0.31, 48, 0, Math.PI * 2);
        },
        { fill: '#fde2c8', edge: 12, line: 4.5 }
      );

      // Front hair fringe
      const hairFill = mode === 'short_hair' ? '#9a6b44' : '#f8d45c';
      ctx.fillStyle = hairFill;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, H * 0.29, 50, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(cx + 16, H * 0.26, cx, H * 0.22);
      ctx.quadraticCurveTo(cx - 18, H * 0.27, cx - 50, H * 0.29);
      ctx.fill();
      ctx.stroke();

      // Warm sparkling eyes, rosy cheeks & sweet smile
      ctx.fillStyle = '#3b2b20';
      for (const dx of [-16, 16]) {
        ctx.beginPath();
        ctx.arc(cx + dx, H * 0.32, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx + dx + 2, H * 0.312, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3b2b20';
      }
      ctx.fillStyle = 'rgba(242, 146, 152, 0.58)';
      ctx.beginPath();
      ctx.ellipse(cx - 26, H * 0.355, 8.5, 5.5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26, H * 0.355, 8.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, H * 0.355, 11, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      // Flower-woven golden braid draped across shoulder in 'flower_braid' mode!
      if (mode === 'flower_braid') {
        ctx.save();
        for (let k = 0; k < 7; k++) {
          const bx = cx + 38 + Math.sin(k * 0.7) * 8;
          const by = H * 0.42 + k * 34;
          drawCutoutStroke(
            ctx,
            (c) => {
              c.beginPath();
              c.ellipse(bx, by, 18, 22, 0.18, 0, Math.PI * 2);
            },
            { fill: '#f8d45c', edge: 9, line: 3.5 }
          );
          if (k % 2 === 1) {
            const fCol = k === 3 ? '#fff3a8' : '#f5a5b8';
            ctx.fillStyle = fCol;
            ctx.strokeStyle = INK;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(bx + 2, by, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    },
    { castShadow: true }
  );
}

function createPrinceSprite(mode = 'normal') {
  return makeCutoutMesh(
    1.8,
    2.55,
    (ctx, W, H) => {
      const cx = W * 0.5;
      // Cozy teal-blue storybook tunic & warm cloak
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(cx - 42, H * 0.44);
          c.lineTo(cx + 42, H * 0.44);
          c.lineTo(cx + 62, H * 0.86);
          c.lineTo(cx - 62, H * 0.86);
          c.closePath();
        },
        { fill: '#4e7c8c', edge: 14, line: 4.6 }
      );
      // Boots
      for (const s of [-22, 22]) {
        drawCutoutStroke(
          ctx,
          (c) => {
            c.beginPath();
            c.roundRect(cx + s - 14, H * 0.82, 28, H * 0.14, 8);
          },
          { fill: '#6b4730', edge: 10, line: 4 }
        );
      }
      // Warm cream collar & golden belt buckle
      ctx.fillStyle = '#f8efd8';
      ctx.beginPath();
      ctx.moveTo(cx - 24, H * 0.44);
      ctx.lineTo(cx, H * 0.54);
      ctx.lineTo(cx + 24, H * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f4cb66';
      ctx.fillRect(cx - 46, H * 0.66, 92, 12);

      // Head & friendly brown hair
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.arc(cx, H * 0.30, 46, 0, Math.PI * 2);
        },
        { fill: '#f8d9bd', edge: 12, line: 4.5 }
      );
      ctx.fillStyle = '#6c4932';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, H * 0.27, 48, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(cx + 12, H * 0.25, cx - 18, H * 0.22);
      ctx.quadraticCurveTo(cx - 34, H * 0.27, cx - 48, H * 0.27);
      ctx.fill();
      ctx.stroke();

      // Eyes (mist_veiled = gently closed eyes with soft violet wisp; normal = clear warm smile)
      if (mode === 'mist_veiled') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        for (const dx of [-15, 15]) {
          ctx.beginPath();
          ctx.moveTo(cx + dx - 8, H * 0.31);
          ctx.quadraticCurveTo(cx + dx, H * 0.33, cx + dx + 8, H * 0.31);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(155, 134, 188, 0.42)';
        ctx.beginPath();
        ctx.ellipse(cx, H * 0.31, 36, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#38271d';
        for (const dx of [-15, 15]) {
          ctx.beginPath();
          ctx.arc(cx + dx, H * 0.31, 5.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(cx + dx + 2, H * 0.302, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#38271d';
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, H * 0.35, 10, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    },
    { castShadow: true }
  );
}

function createWitchSprite(holdingDimBraid = false) {
  return makeCutoutMesh(
    1.95,
    2.65,
    (ctx, W, H) => {
      const cx = W * 0.5;
      // Deep plum-burgundy storybook witch cloak (kid-friendly theatrical, never scary!)
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(cx - 38, H * 0.38);
          c.lineTo(cx + 38, H * 0.38);
          c.quadraticCurveTo(cx + 84, H * 0.68, cx + 76, H * 0.95);
          c.quadraticCurveTo(cx, H * 0.98, cx - 76, H * 0.95);
          c.quadraticCurveTo(cx - 84, H * 0.68, cx - 38, H * 0.38);
          c.closePath();
        },
        { fill: '#4e3357', edge: 14, line: 4.8 }
      );
      // High collar
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(cx - 48, H * 0.42);
          c.lineTo(cx - 56, H * 0.24);
          c.lineTo(cx + 56, H * 0.24);
          c.lineTo(cx + 48, H * 0.42);
          c.closePath();
        },
        { fill: '#6c426e', edge: 10, line: 4 }
      );
      // Face & wavy dark curls
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.arc(cx, H * 0.30, 44, 0, Math.PI * 2);
        },
        { fill: '#f3d8c4', edge: 12, line: 4.4 }
      );
      ctx.fillStyle = '#332436';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, H * 0.26, 48, Math.PI * 0.94, Math.PI * 2.06);
      ctx.fill();
      ctx.stroke();

      // Storybook expressive eyebrows (startled when holding dimmed braid, sly otherwise)
      ctx.fillStyle = '#2e202c';
      for (const dx of [-14, 14]) {
        ctx.beginPath();
        ctx.arc(cx + dx, H * 0.31, 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      if (holdingDimBraid) {
        // Surprised "O" mouth & raised brows
        ctx.beginPath();
        ctx.arc(cx, H * 0.37, 6.5, 0, Math.PI * 2);
        ctx.stroke();
        // Clutching completely dimmed brown-grey braid in arms!
        drawCutoutStroke(
          ctx,
          (c) => {
            c.beginPath();
            c.ellipse(cx + 22, H * 0.62, 22, 54, -0.35, 0, Math.PI * 2);
          },
          { fill: '#8e7c6a', edge: 10, line: 3.8 }
        );
      } else {
        ctx.beginPath();
        ctx.moveTo(cx - 12, H * 0.365);
        ctx.quadraticCurveTo(cx, H * 0.35, cx + 12, H * 0.365);
        ctx.stroke();
      }
    },
    { castShadow: true }
  );
}

function createRoyalsSprite(role = 'king') {
  return makeCutoutMesh(
    1.8,
    2.55,
    (ctx, W, H) => {
      const cx = W * 0.5;
      const robe = role === 'king' ? '#9e474b' : '#c66b7c';
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(cx - 38, H * 0.44);
          c.lineTo(cx + 38, H * 0.44);
          c.quadraticCurveTo(cx + 76, H * 0.72, cx + 72, H * 0.95);
          c.lineTo(cx - 72, H * 0.95);
          c.quadraticCurveTo(cx - 76, H * 0.72, cx - 38, H * 0.44);
          c.closePath();
        },
        { fill: robe, edge: 14, line: 4.6 }
      );
      // Golden sun clasp on chest
      drawGoldenSunEmblem(ctx, cx, H * 0.58, 16);

      // Head
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.arc(cx, H * 0.31, 44, 0, Math.PI * 2);
        },
        { fill: '#fadcc2', edge: 12, line: 4.4 }
      );
      // Golden crown
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(cx - 32, H * 0.21);
          c.lineTo(cx - 36, H * 0.10);
          c.lineTo(cx - 14, H * 0.16);
          c.lineTo(cx, H * 0.08);
          c.lineTo(cx + 14, H * 0.16);
          c.lineTo(cx + 36, H * 0.10);
          c.lineTo(cx + 32, H * 0.21);
          c.closePath();
        },
        { fill: '#f6cf5e', edge: 9, line: 3.6 }
      );
      // Warm gentle eyes & smile
      ctx.fillStyle = '#3c2a1e';
      for (const dx of [-14, 14]) {
        ctx.beginPath();
        ctx.arc(cx + dx, H * 0.31, 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, H * 0.35, 10, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    },
    { castShadow: true }
  );
}

function createSongbirdSprite(asleep = false) {
  return makeCutoutMesh(
    1.15,
    1.0,
    (ctx, W, H) => {
      const cx = W * 0.5;
      const cy = H * 0.56;
      // Cute plump woodland songbird (warm sunny yellow & soft sky-blue wings)
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.ellipse(cx, cy, 78, 62, -0.08, 0, Math.PI * 2);
        },
        { fill: '#f9db78', edge: 14, line: 4.8 }
      );
      // Soft sky-blue wing
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.ellipse(cx - 12, cy + 6, 44, 28, -0.25, 0, Math.PI * 2);
        },
        { fill: '#8cc7df', edge: 9, line: 4 }
      );
      // Beak
      ctx.fillStyle = '#ef9a56';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx + 68, cy - 12);
      ctx.lineTo(cx + 98, cy - 2);
      ctx.lineTo(cx + 68, cy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye: closed peaceful curve when asleep (Ch 10 bedtime), bright sparkle when awake!
      if (asleep) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx + 34, cy - 12, 11, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#33241a';
        ctx.beginPath();
        ctx.arc(cx + 34, cy - 14, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx + 37, cy - 17, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(244, 152, 150, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx + 24, cy + 4, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    },
    { interactId: 'woodland_songbird', castShadow: true }
  );
}

function createSquirrelSprite() {
  return makeCutoutMesh(
    1.2,
    1.25,
    (ctx, W, H) => {
      const cx = W * 0.5;
      // Fluffy curled tail
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(cx - 18, H * 0.78);
          c.bezierCurveTo(cx - 108, H * 0.72, cx - 104, H * 0.18, cx - 34, H * 0.28);
          c.bezierCurveTo(cx - 56, H * 0.44, cx - 44, H * 0.62, cx - 10, H * 0.66);
          c.closePath();
        },
        { fill: '#c67d4b', edge: 12, line: 4.5 }
      );
      // Body & head
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.ellipse(cx + 12, H * 0.68, 42, 54, 0.12, 0, Math.PI * 2);
        },
        { fill: '#d6905c', edge: 12, line: 4.5 }
      );
      drawCutoutStroke(
        ctx,
        (c) => {
          c.beginPath();
          c.arc(cx + 22, H * 0.36, 36, 0, Math.PI * 2);
        },
        { fill: '#dc9a68', edge: 11, line: 4.5 }
      );
      // Acorn in paws
      ctx.fillStyle = '#9a6838';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(cx + 46, H * 0.62, 14, 18, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#342318';
      ctx.beginPath();
      ctx.arc(cx + 34, H * 0.34, 6, 0, Math.PI * 2);
      ctx.fill();
    },
    { interactId: 'forest_squirrel', castShadow: true }
  );
}

export class RapunzelWorld extends BasePapercraftWorld {
  constructor(canvas, opts = {}) {
    super(canvas, { ...opts, autoInit: false });
    this.isCompactDevice = Math.min(window.innerWidth, window.innerHeight) < 620;

    // Scene state variables
    this.towerOpenTarget = 0;
    this.towerOpenProgress = 0;
    this.palaceOpenTarget = 0;
    this.palaceOpenProgress = 0;
    this.hairLengthTarget = 0;
    this.hairLengthCurrent = 0;
    this.lanternIntensityTarget = 0;
    this.lanternIntensity = 0;
    this.mistOpacityTarget = 0;
    this.mistOpacity = 0;
    this.sunBannerGlowTarget = 0;
    this.sunBannerGlow = 0;
    this.songbirdAsleep = false;
    this.rapunzelSpinning = false;
    this.rapunzelMode = 'long_loose';
    this.witchMode = 'hidden';
    this.princeMode = 'hidden';

    // Motion targets
    this.rapunzelTarget = new THREE.Vector3(-17.8, 4.9, -1.6);
    this.princeTarget = new THREE.Vector3(-12.5, 0.05, 1.5);
    this.witchTarget = new THREE.Vector3(-17.8, 0.05, 0.4);
    this.boatTarget = new THREE.Vector3(15.6, 0.08, 2.2);
    this.songbirdTarget = new THREE.Vector3(-16.2, 5.2, -1.1);
    this.actorMoveSpeed = 3.2;
    this.climbAnim = null;
    this.crossingBridgeAnim = null;

    // Collections
    this.skyLanterns = [];
    this.castleWindowMats = [];
    this.petalParticles = [];
    this.mistMeshes = [];
    this.specialLanterns = [];

    this._initWorld();
  }

  // Exact parabolic height formula over Zone 1 Stone Arch Bridge (x in [-8.8, -3.2], z near 0.8) -> ZERO clipping!
  getGroundHeight(x, z = 0.8) {
    if (x >= -8.8 && x <= -3.2 && Math.abs(z - 0.8) < 2.2) {
      const t = (x - -8.8) / 5.6; // 0..1
      return 0.16 + Math.sin(t * Math.PI) * 1.08;
    }
    if (x >= 13.4 && x <= 16.0 && Math.abs(z - 2.2) < 1.6) {
      return 0.24; // Lakeside wooden dock height
    }
    return 0.06;
  }

  _buildDiorama() {
    this._buildBoardBase();
    this._buildZone0TowerAndFlower();
    this._buildZone1ForestAndBridge();
    this._buildZone2RoyalSquare();
    this._buildZone3LakeAndCastle();
    this._buildActors();
    this._buildAtmosphereAndLanterns();
  }

  _buildBoardBase() {
    const tex = createRapunzelBoardTexture();
    const topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 });
    const sideMat = new THREE.MeshStandardMaterial({ color: '#c49d70', roughness: 0.94 });
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(64, 0.85, 28),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    board.position.set(4, -0.425, 0);
    board.receiveShadow = true;
    this.scene.add(board);

    // Subtle book spine crease line in center
    const spine = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 28),
      new THREE.MeshBasicMaterial({ color: '#9c7850', transparent: true, opacity: 0.25 })
    );
    spine.rotation.x = -Math.PI / 2;
    spine.position.set(1.5, 0.02, 0);
    this.scene.add(spine);
  }

  _buildZone0TowerAndFlower() {
    // 1. Magic Golden Flower on soft mossy hillock (x = -21.2, z = 2.0)
    const flowerGroup = new THREE.Group();
    const mound = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 1.05, 0.36, 14),
      new THREE.MeshStandardMaterial({ color: '#8ab067', roughness: 0.9 })
    );
    mound.position.y = 0.18;
    mound.receiveShadow = true;
    flowerGroup.add(mound);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.95, 8),
      new THREE.MeshStandardMaterial({ color: '#588248', roughness: 0.88 })
    );
    stem.position.y = 0.72;
    flowerGroup.add(stem);

    this.flowerBloom = new THREE.Group();
    this.flowerBloom.position.y = 1.25;
    const petalMat = new THREE.MeshStandardMaterial({
      color: '#ffdc64',
      emissive: '#f5b832',
      emissiveIntensity: 0.55,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 5), petalMat);
      petal.position.set(Math.cos(a) * 0.26, 0.06, Math.sin(a) * 0.26);
      petal.rotation.z = -Math.cos(a) * 0.82;
      petal.rotation.x = Math.sin(a) * 0.82;
      this.flowerBloom.add(petal);
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#fff6be' })
    );
    this.flowerBloom.add(core);
    flowerGroup.add(this.flowerBloom);
    flowerGroup.userData.interactId = 'magic_golden_flower';
    flowerGroup.traverse((c) => { c.userData.interactId = 'magic_golden_flower'; });

    const flowerPop = wrapPopUp(flowerGroup, { zone: 0, delay: 0.05, sway: 0.025 });
    flowerPop.position.set(-21.2, 0, 2.0);
    flowerPop.userData.interactId = 'magic_golden_flower';
    this._registerPopUp(flowerPop);
    this._registerInteractable('magic_golden_flower', flowerPop, new THREE.Vector3(0, 1.9, 0));
    this.magicFlowerProp = flowerPop;

    // 2. Hidden Doorless Stone Tower (x = -17.8, z = -2.2)
    const towerRoot = new THREE.Group();
    const stoneTex = createTowerStoneTexture();
    const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 });
    const muralMat = new THREE.MeshStandardMaterial({ map: createTowerMuralTexture(), roughness: 0.88, side: THREE.DoubleSide });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#7d567c', roughness: 0.85 });

    // Lower solid doorless cylindrical base (y = 0..4.2)
    const lowerShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.72, 4.2, 18), stoneMat);
    lowerShaft.position.y = 2.1;
    lowerShaft.castShadow = true;
    lowerShaft.receiveShadow = true;
    towerRoot.add(lowerShaft);

    // Upper chamber back shell (open in front so hinged front wall reveals mural interior!)
    const upperBack = new THREE.Mesh(
      new THREE.CylinderGeometry(1.72, 1.56, 2.35, 18, 1, true, Math.PI * 0.55, Math.PI * 1.9),
      stoneMat
    );
    upperBack.position.y = 5.35;
    upperBack.castShadow = true;
    towerRoot.add(upperBack);

    const interiorMural = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.44, 2.25, 16, 1, true, Math.PI * 0.6, Math.PI * 1.8),
      muralMat
    );
    interiorMural.position.y = 5.35;
    towerRoot.add(interiorMural);

    // Chamber wooden floor & warm glow lamp
    const chamberFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.55, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: '#c4986a', roughness: 0.88 })
    );
    chamberFloor.position.y = 4.22;
    towerRoot.add(chamberFloor);

    // Hinged Front Tower Wall with arched window + wooden window post!
    this.towerFrontHinge = new THREE.Group();
    this.towerFrontHinge.position.set(-1.35, 5.35, 0.95);
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.28, 0.18), stoneMat);
    frontWall.position.set(1.35, 0, 0);
    frontWall.castShadow = true;
    this.towerFrontHinge.add(frontWall);

    // Arched window cutout look + warm glowing pane
    this.towerWindowMat = new THREE.MeshStandardMaterial({
      color: '#fff1b8',
      emissive: '#ffcf68',
      emissiveIntensity: 0.45,
      roughness: 0.4,
    });
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.22), this.towerWindowMat);
    winPane.position.set(1.35, 0.1, 0.11);
    this.towerFrontHinge.add(winPane);

    // Wooden window frame & post (where Rapunzel loops her hair!)
    const woodMat = new THREE.MeshStandardMaterial({ color: '#7a5032', roughness: 0.86 });
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.3), woodMat);
    sill.position.set(1.35, -0.52, 0.16);
    this.towerFrontHinge.add(sill);
    const winPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.24, 8), woodMat);
    winPost.position.set(0.84, 0.08, 0.16);
    this.towerFrontHinge.add(winPost);
    towerRoot.add(this.towerFrontHinge);

    // Lavender conical storybook roof + golden finial
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.7, 18), roofMat);
    roof.position.y = 7.75;
    roof.castShadow = true;
    towerRoot.add(roof);
    const roofRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.1, 8, 24),
      new THREE.MeshStandardMaterial({ color: '#f2d38a', roughness: 0.7 })
    );
    roofRim.rotation.x = Math.PI / 2;
    roofRim.position.y = 6.52;
    towerRoot.add(roofRim);

    towerRoot.traverse((c) => { c.userData.interactId = 'hidden_tower'; });
    const towerPop = wrapPopUp(towerRoot, { zone: 0, delay: 0.12, sway: 0.008 });
    towerPop.position.set(-17.8, 0, -2.2);
    towerPop.userData.interactId = 'hidden_tower';
    this._registerPopUp(towerPop);
    this._registerInteractable('hidden_tower', towerPop, new THREE.Vector3(0, 7.6, 0.5));
    this.towerProp = towerPop;

    // 3. Animatable Golden Hair Ribbon hanging cleanly outside tower window (x = -17.8, z = -0.82, y = 4.9 -> 0.08)
    const hairGroup = new THREE.Group();
    const hairMat = new THREE.MeshStandardMaterial({
      color: '#f8d254',
      emissive: '#f5b832',
      emissiveIntensity: 0.35,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    this.goldenHairRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.9, 0.12), hairMat);
    // Anchor top of ribbon at y = 0 so scaling Y extends strictly downward from the window!
    this.goldenHairRibbon.geometry.translate(0, -2.45, 0);
    this.goldenHairRibbon.castShadow = true;
    hairGroup.add(this.goldenHairRibbon);
    hairGroup.position.set(-17.8, 4.92, -0.78);
    hairGroup.scale.set(1, 0.01, 1);
    hairGroup.visible = false;
    hairGroup.traverse((c) => { c.userData.interactId = 'golden_hair_braid'; });
    this.scene.add(hairGroup);
    this.goldenHairGroup = hairGroup;
    this._registerInteractable('golden_hair_braid', hairGroup, new THREE.Vector3(0, -1.6, 0.35));

    // Wildflower bushes & trees around Zone 0
    for (const [tx, tz, sc, d] of [
      [-23.5, -3.5, 1.15, 0.16],
      [-21.8, -5.8, 1.0, 0.22],
      [-14.2, -5.4, 1.05, 0.25],
      [-23.6, 3.8, 0.95, 0.28],
    ]) {
      const t = createPaperTree('blossom', sc, 0, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }
    for (const [bx, bz, sc] of [[-19.8, 0.4, 0.9], [-15.8, -1.2, 0.85], [-16.6, 3.6, 0.9]]) {
      const b = createPaperBush(true, sc, 0, 0.2);
      b.position.set(bx, 0, bz);
      this._registerPopUp(b);
    }
  }

  _buildZone1ForestAndBridge() {
    // 1. Stone Arch Bridge spanning forest brook (x in [-8.8, -3.2], z = 0.8)
    const bridgeGroup = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#ddd2be', roughness: 0.9 });
    const railMat = new THREE.MeshStandardMaterial({ color: '#c4b49a', roughness: 0.88 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: '#f4a8ba', roughness: 0.7 });
    const segments = 11;
    const span = 5.6;
    const segLen = span / segments;

    for (let i = 0; i < segments; i++) {
      const t = (i + 0.5) / segments;
      const lx = (t - 0.5) * span;
      const ly = Math.sin(t * Math.PI) * 1.08;
      const slope = Math.cos(t * Math.PI) * 0.56;

      const stoneSlab = new THREE.Mesh(new THREE.BoxGeometry(segLen * 1.12, 0.2, 2.55), stoneMat);
      stoneSlab.position.set(lx, ly, 0);
      stoneSlab.rotation.z = slope * 0.42;
      stoneSlab.castShadow = true;
      stoneSlab.receiveShadow = true;
      bridgeGroup.add(stoneSlab);

      for (const side of [-1.18, 1.18]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.16), railMat);
        post.position.set(lx, ly + 0.34, side);
        bridgeGroup.add(post);
        if (i % 2 === 1) {
          const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), flowerMat);
          bloom.position.set(lx, ly + 0.62, side);
          bridgeGroup.add(bloom);
        }
      }
    }
    bridgeGroup.traverse((c) => { c.userData.interactId = 'stone_arch_bridge'; });
    const bridgePop = wrapPopUp(bridgeGroup, { zone: 1, delay: 0.08, sway: 0.004 });
    bridgePop.position.set(-6.0, 0.04, 0.8);
    bridgePop.userData.interactId = 'stone_arch_bridge';
    this._registerPopUp(bridgePop);
    this._registerInteractable('stone_arch_bridge', bridgePop, new THREE.Vector3(0, 1.9, 0));

    // 2. Blooming Forest Trees (clickable group 'blooming_trees')
    const heroTree = createPaperTree('blossom', 1.32, 1, 0.12);
    heroTree.position.set(-10.8, 0, -2.6);
    heroTree.traverse((c) => { c.userData.interactId = 'blooming_trees'; });
    heroTree.userData.interactId = 'blooming_trees';
    this._registerPopUp(heroTree);
    this._registerInteractable('blooming_trees', heroTree, new THREE.Vector3(0, 3.4, 0));

    for (const [tx, tz, variant, sc, d] of [
      [-11.8, 3.8, 'blossom', 1.05, 0.15],
      [-9.2, -5.2, 'pine', 1.1, 0.18],
      [-2.2, -4.6, 'blossom', 1.18, 0.2],
      [-1.4, 4.2, 'blossom', 1.0, 0.24],
      [-4.2, -6.5, 'oak', 1.12, 0.22],
    ]) {
      const tr = createPaperTree(variant, sc, 1, d);
      tr.position.set(tx, 0, tz);
      this._registerPopUp(tr);
    }

    // 3. Cute Forest Squirrel holding an acorn (x = -3.4, z = 2.6)
    const sqMesh = createSquirrelSprite();
    const sqPop = wrapPopUp(sqMesh, { zone: 1, delay: 0.22, sway: 0.025 });
    sqPop.position.set(-3.4, 0.04, 2.6);
    sqPop.userData.interactId = 'forest_squirrel';
    this._registerPopUp(sqPop);
    this._registerInteractable('forest_squirrel', sqPop, new THREE.Vector3(0, 1.5, 0));
  }

  _buildZone2RoyalSquare() {
    // 1. Sparkling Village Fountain (x = 7.0, z = 0.2)
    const fountain = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#e6dbc6', roughness: 0.86 });
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#88d2e6',
      emissive: '#3e849e',
      emissiveIntensity: 0.22,
      roughness: 0.25,
    });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.35, 0.55, 16), stoneMat);
    basin.position.y = 0.28;
    basin.castShadow = true;
    basin.receiveShadow = true;
    fountain.add(basin);

    const waterDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.08, 16), waterMat);
    waterDisc.position.y = 0.52;
    fountain.add(waterDisc);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.35, 12), stoneMat);
    pillar.position.y = 1.1;
    fountain.add(pillar);

    const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.32, 0.28, 14), stoneMat);
    topBowl.position.y = 1.65;
    fountain.add(topBowl);

    this.fountainJet = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 10), waterMat);
    this.fountainJet.position.y = 2.08;
    fountain.add(this.fountainJet);

    fountain.traverse((c) => { c.userData.interactId = 'village_fountain'; });
    const fountainPop = wrapPopUp(fountain, { zone: 2, delay: 0.08, sway: 0.004 });
    fountainPop.position.set(7.0, 0.02, 0.2);
    fountainPop.userData.interactId = 'village_fountain';
    this._registerPopUp(fountainPop);
    this._registerInteractable('village_fountain', fountainPop, new THREE.Vector3(0, 2.55, 0));

    // 2. Cozy Storybook Village Cottages framing the square
    const buildCottage = (wallCol, roofCol, x, z, rotY) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 2.2, 2.1),
        new THREE.MeshStandardMaterial({ color: wallCol, roughness: 0.9 })
      );
      body.position.y = 1.1;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(2.05, 1.65, 4),
        new THREE.MeshStandardMaterial({ color: roofCol, roughness: 0.85 })
      );
      roof.position.y = 3.0;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      g.add(roof);

      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 0.65),
        new THREE.MeshStandardMaterial({ color: '#fff2bc', emissive: '#f7c862', emissiveIntensity: 0.38 })
      );
      win.position.set(0, 1.35, 1.07);
      g.add(win);
      this.castleWindowMats.push(win.material);

      const p = wrapPopUp(g, { zone: 2, delay: 0.14, sway: 0.008 });
      p.position.set(x, 0, z);
      p.rotation.y = rotY;
      this._registerPopUp(p);
    };
    buildCottage('#f8edd6', '#b86858', 3.4, -4.0, 0.28);
    buildCottage('#f4e6d4', '#7d5b82', 10.6, -4.2, -0.25);

    // 3. Festival Banners & Flower Garland Arch (x = 7.0, z = -3.6)
    const bannerGroup = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: '#9c7450', roughness: 0.88 });
    for (const px of [-2.8, 2.8]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), poleMat);
      pole.position.set(px, 1.8, 0);
      bannerGroup.add(pole);
    }
    const pennantCols = ['#f4a5b4', '#f8d36c', '#98c4d8', '#b894cc', '#94bf7e'];
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const bx = -2.4 + t * 4.8;
      const sag = Math.sin(t * Math.PI) * 0.62;
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.5, 3),
        new THREE.MeshStandardMaterial({ color: pennantCols[i % pennantCols.length], roughness: 0.78 })
      );
      flag.rotation.x = Math.PI;
      flag.position.set(bx, 3.35 - sag, 0);
      bannerGroup.add(flag);
    }
    bannerGroup.traverse((c) => { c.userData.interactId = 'festival_banners'; });
    const bannerPop = wrapPopUp(bannerGroup, { zone: 2, delay: 0.18, sway: 0.025 });
    bannerPop.position.set(7.0, 0, -3.5);
    bannerPop.userData.interactId = 'festival_banners';
    this._registerPopUp(bannerPop);
    this._registerInteractable('festival_banners', bannerPop, new THREE.Vector3(0, 3.8, 0));

    // Friendly background villager cutouts
    const villagerA = makeCutoutMesh(1.3, 1.9, (ctx, W, H) => {
      const cx = W * 0.5;
      drawCutoutStroke(ctx, (c) => {
        c.beginPath();
        c.moveTo(cx - 32, H * 0.45);
        c.lineTo(cx + 32, H * 0.45);
        c.lineTo(cx + 52, H * 0.94);
        c.lineTo(cx - 52, H * 0.94);
        c.closePath();
      }, { fill: '#88ad7e', edge: 12, line: 4 });
      drawCutoutStroke(ctx, (c) => { c.beginPath(); c.arc(cx, H * 0.30, 38, 0, Math.PI * 2); }, { fill: '#f8dcc2', edge: 10, line: 4 });
      ctx.fillStyle = '#3c2a1e';
      ctx.beginPath();
      ctx.arc(cx - 12, H * 0.30, 4.5, 0, Math.PI * 2);
      ctx.arc(cx + 12, H * 0.30, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    const vPop = wrapPopUp(villagerA, { zone: 2, delay: 0.24, sway: 0.015 });
    vPop.position.set(4.9, 0.04, 1.4);
    this._registerPopUp(vPop);
  }

  _buildZone3LakeAndCastle() {
    // 1. Lakeside wooden dock (x = 14.6, z = 2.2)
    const dock = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.24, 2.2),
      new THREE.MeshStandardMaterial({ color: '#b88b5e', roughness: 0.9 })
    );
    dock.position.set(14.7, 0.12, 2.2);
    dock.receiveShadow = true;
    dock.castShadow = true;
    this.scene.add(dock);

    // Shimmering Golden Lantern Reflection layer on mirror lake!
    const reflCanvas = document.createElement('canvas');
    reflCanvas.width = 512;
    reflCanvas.height = 512;
    const rctx = reflCanvas.getContext('2d');
    const rg = rctx.createRadialGradient(256, 256, 16, 256, 256, 240);
    rg.addColorStop(0, 'rgba(255, 224, 122, 0.72)');
    rg.addColorStop(0.55, 'rgba(246, 192, 92, 0.34)');
    rg.addColorStop(1, 'rgba(246, 192, 92, 0)');
    rctx.fillStyle = rg;
    rctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42; i++) {
      const rx = 80 + ((i * 89) % 350);
      const ry = 80 + ((i * 137) % 350);
      rctx.fillStyle = 'rgba(255, 244, 178, 0.62)';
      rctx.beginPath();
      rctx.ellipse(rx, ry, 14 + (i % 10), 4, 0, 0, Math.PI * 2);
      rctx.fill();
    }
    this.lakeReflectionMat = new THREE.MeshBasicMaterial({
      map: makeTexture(reflCanvas),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const lakeRefl = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 11.2), this.lakeReflectionMat);
    lakeRefl.rotation.x = -Math.PI / 2;
    lakeRefl.position.set(19.6, 0.03, 2.8);
    this.scene.add(lakeRefl);

    // 2. Wooden Lake Rowboat (interactive 'lake_rowboat')
    const boat = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: '#9c6842', roughness: 0.88 });
    const rimMat = new THREE.MeshStandardMaterial({ color: '#c48f60', roughness: 0.85 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, 1.35), hullMat);
    hull.position.y = 0.21;
    hull.castShadow = true;
    boat.add(hull);
    for (const endX of [-1.45, 1.45]) {
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.7, 4), rimMat);
      prow.rotation.z = endX < 0 ? Math.PI / 2 : -Math.PI / 2;
      prow.rotation.x = Math.PI / 4;
      prow.position.set(endX, 0.26, 0);
      boat.add(prow);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 1.24), rimMat);
    bench.position.set(0, 0.42, 0);
    boat.add(bench);

    boat.traverse((c) => { c.userData.interactId = 'lake_rowboat'; });
    boat.position.set(15.6, 0.06, 2.2);
    this.scene.add(boat);
    this.lakeBoat = boat;
    this._registerInteractable('lake_rowboat', boat, new THREE.Vector3(0, 1.6, 0));

    // 3. Sun-Banner Grand Royal Castle (x = 22.8, z = -4.6)
    const castle = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: '#f8efdc', roughness: 0.88 });
    const spireMat = new THREE.MeshStandardMaterial({ color: '#7d567c', roughness: 0.82 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f4ce6a', roughness: 0.45, metalness: 0.18 });

    // Castle main keep + warm golden interior hall (visible when gates unfold in Ch 9!)
    const keepBack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.4, 2.4), wallMat);
    keepBack.position.set(0, 2.2, -1.0);
    keepBack.castShadow = true;
    keepBack.receiveShadow = true;
    castle.add(keepBack);

    const hallFloor = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.16, 2.8),
      new THREE.MeshStandardMaterial({ color: '#e8c486', roughness: 0.82 })
    );
    hallFloor.position.set(0, 0.08, 0.8);
    castle.add(hallFloor);

    // Golden sun tapestry inside Royal Hall!
    const tapCanvas = document.createElement('canvas');
    tapCanvas.width = 256;
    tapCanvas.height = 256;
    const tctx = tapCanvas.getContext('2d');
    tctx.fillStyle = '#7d4d7e';
    tctx.fillRect(0, 0, 256, 256);
    drawGoldenSunEmblem(tctx, 128, 128, 56);
    const hallTapestry = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshStandardMaterial({ map: makeTexture(tapCanvas), roughness: 0.82 })
    );
    hallTapestry.position.set(0, 2.35, 0.25);
    castle.add(hallTapestry);

    // Hinged Left & Right Palace Gates that unfold wide in Chapter 9!
    this.palaceGateLeft = new THREE.Group();
    this.palaceGateLeft.position.set(-2.6, 0, 1.5);
    const gateL = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.6, 0.22), wallMat);
    gateL.position.set(1.28, 1.8, 0);
    gateL.castShadow = true;
    this.palaceGateLeft.add(gateL);
    castle.add(this.palaceGateLeft);

    this.palaceGateRight = new THREE.Group();
    this.palaceGateRight.position.set(2.6, 0, 1.5);
    const gateR = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.6, 0.22), wallMat);
    gateR.position.set(-1.28, 1.8, 0);
    gateR.castShadow = true;
    this.palaceGateRight.add(gateR);
    castle.add(this.palaceGateRight);

    // Three fairytale castle turrets with glowing windows
    const turretSpecs = [
      [-3.4, 0.4, 1.05, 5.4, 2.6],
      [3.4, 0.4, 1.05, 5.4, 2.6],
      [0, -1.2, 1.35, 6.8, 3.3],
    ];
    for (const [tx, tz, rad, th, rh] of turretSpecs) {
      const tMesh = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.9, rad, th, 14), wallMat);
      tMesh.position.set(tx, th * 0.5, tz);
      tMesh.castShadow = true;
      castle.add(tMesh);

      const spire = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.25, rh, 14), spireMat);
      spire.position.set(tx, th + rh * 0.5 - 0.1, tz);
      spire.castShadow = true;
      castle.add(spire);

      const winMat = new THREE.MeshStandardMaterial({
        color: '#fff1b5',
        emissive: '#ffca58',
        emissiveIntensity: 0.42,
        roughness: 0.4,
      });
      this.castleWindowMats.push(winMat);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.95), winMat);
      win.position.set(tx, th * 0.65, tz + rad * 0.96);
      castle.add(win);
    }

    // Iconic Golden Sun Banner waving high atop the central spire (matches Ch 1 baby cradle sun!)
    const bannerCanvas = document.createElement('canvas');
    bannerCanvas.width = 256;
    bannerCanvas.height = 192;
    const bctx = bannerCanvas.getContext('2d');
    bctx.fillStyle = '#73487c';
    bctx.fillRect(0, 0, 256, 192);
    bctx.strokeStyle = '#f5d27a';
    bctx.lineWidth = 10;
    bctx.strokeRect(8, 8, 240, 176);
    drawGoldenSunEmblem(bctx, 128, 96, 42);
    this.sunBannerMat = new THREE.MeshStandardMaterial({
      map: makeTexture(bannerCanvas),
      emissive: '#f5c452',
      emissiveIntensity: 0.18,
      side: THREE.DoubleSide,
      roughness: 0.65,
    });
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), goldMat);
    flagPole.position.set(0, 10.6, -1.2);
    castle.add(flagPole);
    this.sunBannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.55), this.sunBannerMat);
    this.sunBannerMesh.position.set(1.08, 10.9, -1.2);
    castle.add(this.sunBannerMesh);

    castle.traverse((c) => { c.userData.interactId = 'sun_banner_castle'; });
    const castlePop = wrapPopUp(castle, { zone: 3, delay: 0.08, sway: 0.004 });
    castlePop.position.set(22.8, 0, -4.6);
    castlePop.userData.interactId = 'sun_banner_castle';
    this._registerPopUp(castlePop);
    this._registerInteractable('sun_banner_castle', castlePop, new THREE.Vector3(0, 11.4, -1.0));
    this.castleProp = castlePop;

    // 4. Golden Sun Royal Cradle (visible in Ch 1 inside palace terrace, x = 22.8, z = -2.2)
    const cradle = new THREE.Group();
    const cradleBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.62, 1.05),
      new THREE.MeshStandardMaterial({ color: '#f6e8c8', roughness: 0.85 })
    );
    cradleBody.position.y = 0.56;
    cradle.add(cradleBody);
    const sunPatchCanvas = document.createElement('canvas');
    sunPatchCanvas.width = 160;
    sunPatchCanvas.height = 160;
    const sctx = sunPatchCanvas.getContext('2d');
    sctx.fillStyle = '#fdf2d4';
    sctx.fillRect(0, 0, 160, 160);
    drawGoldenSunEmblem(sctx, 80, 80, 38);
    const sunPatch = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.62),
      new THREE.MeshStandardMaterial({ map: makeTexture(sunPatchCanvas), roughness: 0.78 })
    );
    sunPatch.position.set(0, 0.58, 0.54);
    cradle.add(sunPatch);

    cradle.traverse((c) => { c.userData.interactId = 'royal_cradle_sun'; });
    cradle.position.set(21.2, 0.05, -2.0);
    this.scene.add(cradle);
    this.royalCradle = cradle;
    this._registerInteractable('royal_cradle_sun', cradle, new THREE.Vector3(0, 1.5, 0));

    // Shady lakeside trees (Zone 3)
    for (const [tx, tz, sc] of [[12.6, -1.8, 1.1], [13.2, 4.8, 1.0], [27.5, -2.4, 1.15]]) {
      const tr = createPaperTree('blossom', sc, 3, 0.16);
      tr.position.set(tx, 0, tz);
      this._registerPopUp(tr);
    }
  }

  _buildActors() {
    // 1. Rapunzel group with 4 switchable sprite meshes (zero visual regression!)
    this.rapunzelGroup = new THREE.Group();
    this.rapunzelSprites = {
      baby: createRapunzelSprite('baby'),
      long_loose: createRapunzelSprite('long_loose'),
      flower_braid: createRapunzelSprite('flower_braid'),
      short_hair: createRapunzelSprite('short_hair'),
    };
    for (const [k, mesh] of Object.entries(this.rapunzelSprites)) {
      mesh.visible = k === 'long_loose';
      this.rapunzelGroup.add(mesh);
    }
    this.rapunzelGroup.position.copy(this.rapunzelTarget);
    this.scene.add(this.rapunzelGroup);

    // 2. Prince group with normal + mist_veiled sprites
    this.princeGroup = new THREE.Group();
    this.princeSprites = {
      normal: createPrinceSprite('normal'),
      mist_veiled: createPrinceSprite('mist_veiled'),
    };
    this.princeSprites.mist_veiled.visible = false;
    this.princeGroup.add(this.princeSprites.normal, this.princeSprites.mist_veiled);
    this.princeGroup.position.copy(this.princeTarget);
    this.princeGroup.visible = false;
    this.scene.add(this.princeGroup);

    // 3. Witch group with normal + holding dimmed braid sprites
    this.witchGroup = new THREE.Group();
    this.witchSprites = {
      normal: createWitchSprite(false),
      dim_braid: createWitchSprite(true),
    };
    this.witchSprites.dim_braid.visible = false;
    this.witchGroup.add(this.witchSprites.normal, this.witchSprites.dim_braid);
    this.witchGroup.position.copy(this.witchTarget);
    this.witchGroup.visible = false;
    this.scene.add(this.witchGroup);

    // 4. King & Queen
    this.kingGroup = new THREE.Group();
    this.kingGroup.add(createRoyalsSprite('king'));
    this.kingGroup.position.set(21.8, 0.14, -3.5);
    this.scene.add(this.kingGroup);

    this.queenGroup = new THREE.Group();
    this.queenGroup.add(createRoyalsSprite('queen'));
    this.queenGroup.position.set(23.8, 0.14, -3.5);
    this.scene.add(this.queenGroup);

    // 5. Woodland Songbird (awake + bedtime asleep sprites, interactive 'woodland_songbird')
    this.songbirdGroup = new THREE.Group();
    this.songbirdAwake = createSongbirdSprite(false);
    this.songbirdSleep = createSongbirdSprite(true);
    this.songbirdSleep.visible = false;
    this.songbirdGroup.add(this.songbirdAwake, this.songbirdSleep);
    this.songbirdGroup.position.copy(this.songbirdTarget);
    this.scene.add(this.songbirdGroup);
    this._registerInteractable('woodland_songbird', this.songbirdGroup, new THREE.Vector3(0, 1.35, 0));

    // 6. Soft violet-blue Dark Mist clouds (Ch 7–8, gentle kid-safe aesthetic)
    const mistGeo = new THREE.SphereGeometry(1.35, 10, 10);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        mistGeo,
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? '#5c4b7d' : '#736094',
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      m.position.set(14.0 + (i - 2.5) * 0.85, 0.75 + (i % 2) * 0.45, 2.0 + Math.sin(i) * 0.7);
      this.scene.add(m);
      this.mistMeshes.push(m);
    }
  }

  _buildAtmosphereAndLanterns() {
    // 1. Floating Paper Clouds
    for (const [cx, cy, cz, sc] of [
      [-18, 10.5, -10, 1.2],
      [-5, 11.4, -11, 1.35],
      [9, 10.8, -10.5, 1.25],
      [23, 11.8, -11.5, 1.4],
    ]) {
      const cloud = createPaperCloud(sc);
      cloud.position.set(cx, cy, cz);
      cloud.userData.baseX = cx;
      cloud.userData.speed = 0.14 + Math.random() * 0.08;
      this.clouds.push(cloud);
      this.scene.add(cloud);
    }

    // 2. Twinkling Starfield
    const starCount = this.isCompactDevice ? 110 : 190;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = -32 + Math.random() * 72;
      starPos[i * 3 + 1] = 8.5 + Math.random() * 14;
      starPos[i * 3 + 2] = -16 + Math.random() * 10;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#fff6d2',
      size: 0.24,
      transparent: true,
      opacity: 0,
    });
    this.starField = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starField);

    // 3. Crescent Paper Moon (interactive 'paper_moon')
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 256;
    moonCanvas.height = 256;
    const mctx = moonCanvas.getContext('2d');
    mctx.fillStyle = '#fff2be';
    mctx.beginPath();
    mctx.arc(128, 128, 86, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(166, 104, 72, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'source-over';
    this.moonMat = new THREE.MeshBasicMaterial({
      map: makeTexture(moonCanvas),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const moonMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), this.moonMat);
    moonMesh.userData.interactId = 'paper_moon';
    this.moonGroup = new THREE.Group();
    this.moonGroup.add(moonMesh);
    this.moonGroup.position.set(24.5, 9.2, -10.0);
    this.moonGroup.userData.interactId = 'paper_moon';
    this.scene.add(this.moonGroup);
    this._registerInteractable('paper_moon', this.moonGroup, new THREE.Vector3(0, 0.2, 0.5));

    // 4. Adaptive-budget Floating Warm Paper Lanterns Swarm (silky 60fps on Phone & iPad!)
    const lanternCount = this.isCompactDevice ? 36 : 64;
    const lanternGeo = new THREE.CylinderGeometry(0.22, 0.16, 0.42, 6);
    const lanternMat = new THREE.MeshBasicMaterial({
      color: '#ffd974',
      transparent: true,
      opacity: 0.92,
    });
    const lanternCoreMat = new THREE.MeshBasicMaterial({
      color: '#fff6cc',
      transparent: true,
      opacity: 0.96,
    });

    this.lanternClusterAnchor = new THREE.Group();
    this.lanternClusterAnchor.position.set(19.6, 3.6, 0.4);
    this.scene.add(this.lanternClusterAnchor);

    for (let i = 0; i < lanternCount; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(lanternGeo, lanternMat.clone());
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), lanternCoreMat.clone());
      core.position.y = -0.04;
      g.add(body, core);
      const baseX = 11.5 + Math.random() * 19.5;
      const baseY = 1.6 + Math.random() * 10.5;
      const baseZ = -8.5 + Math.random() * 12.5;
      g.position.set(baseX, baseY, baseZ);
      g.visible = false;
      g.userData = {
        baseX,
        baseY,
        baseZ,
        speed: 0.28 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        bodyMat: body.material,
        coreMat: core.material,
        interactId: 'floating_lanterns',
      };
      body.userData.interactId = 'floating_lanterns';
      this.scene.add(g);
      this.skyLanterns.push(g);
    }
    // Invisible easy-tap lantern halo at anchor so tapping the lantern sky always responds cleanly
    const tapSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 8, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    tapSphere.userData.interactId = 'floating_lanterns';
    this.lanternClusterAnchor.add(tapSphere);
    this.lanternClusterAnchor.userData.interactId = 'floating_lanterns';
    this._registerInteractable('floating_lanterns', this.lanternClusterAnchor, new THREE.Vector3(0, 1.4, 0));
  }

  // Shared Golden Petal Healing Glow emitter (identical visual signature in Ch 1 & Ch 8!)
  spawnGoldenPetalGlow(origin, count = 20) {
    const cap = this.isCompactDevice ? Math.min(count, 14) : count;
    const budget = Math.max(0, this.maxParticles - this.particles.length);
    const actual = Math.min(cap, budget);
    if (actual <= 0) return;

    const petalGeo = new THREE.CircleGeometry(0.18, 5);
    const colors = ['#ffe98a', '#ffd55e', '#fff6c6', '#f9c854'];
    for (let i = 0; i < actual; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(petalGeo, mat);
      const a = (i / actual) * Math.PI * 2;
      mesh.position.copy(origin).add(new THREE.Vector3(Math.cos(a) * 0.35, 0.35 + Math.random() * 0.4, Math.sin(a) * 0.35));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(a) * 1.15, 0.85 + Math.random() * 1.05, Math.sin(a) * 1.15),
        life: 0,
        maxLife: 1.7 + Math.random() * 0.7,
        grow: 0.25,
        spin: 2.2,
      });
    }
  }

  // Release 1–3 gentle individual floating lanterns (used on couple/family release & prop taps)
  spawnFloatingLantern(origin, { count = 1, slow = false } = {}) {
    const geo = new THREE.CylinderGeometry(0.24, 0.18, 0.48, 6);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#ffe182', transparent: true, opacity: 0.95 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin).add(new THREE.Vector3((i - (count - 1) / 2) * 0.7, 0.4, (Math.random() - 0.5) * 0.4));
      this.scene.add(mesh);
      this.specialLanterns.push({
        mesh,
        speed: slow ? 0.32 : 0.72 + Math.random() * 0.28,
        driftX: (Math.random() - 0.5) * 0.2,
        life: 0,
        maxLife: slow ? 12.0 : 8.5,
      });
    }
  }

  _setRapunzelMode(mode) {
    this.rapunzelMode = mode || 'long_loose';
    for (const [k, mesh] of Object.entries(this.rapunzelSprites)) {
      mesh.visible = k === this.rapunzelMode;
    }
  }

  _setPrinceMode(mode) {
    this.princeMode = mode || 'hidden';
    this.princeGroup.visible = this.princeMode !== 'hidden';
    this.princeSprites.normal.visible = this.princeMode !== 'mist_veiled';
    this.princeSprites.mist_veiled.visible = this.princeMode === 'mist_veiled';
  }

  _setWitchMode(mode) {
    this.witchMode = mode || 'hidden';
    this.witchGroup.visible = this.witchMode !== 'hidden';
    this.witchSprites.normal.visible = this.witchMode !== 'dim_braid';
    this.witchSprites.dim_braid.visible = this.witchMode === 'dim_braid';
    this.witchGroup.scale.setScalar(1);
  }

  _setSongbirdState(asleep) {
    this.songbirdAsleep = Boolean(asleep);
    this.songbirdAwake.visible = !this.songbirdAsleep;
    this.songbirdSleep.visible = this.songbirdAsleep;
  }

  _onApplyScene(sceneCfg) {
    const st = sceneCfg.sceneState || {};
    this.climbAnim = null;
    this.crossingBridgeAnim = null;
    this.rapunzelSpinning = Boolean(st.rapunzelSpinning);

    this.towerOpenTarget = st.towerOpen ? 1 : 0;
    this.palaceOpenTarget = st.palaceOpen ? 1 : 0;
    this.hairLengthTarget = typeof st.hairLength === 'number' ? st.hairLength : 0;
    this.lanternIntensityTarget = typeof st.lanternIntensity === 'number' ? st.lanternIntensity : 0;
    this.mistOpacityTarget = typeof st.mistOpacity === 'number' ? st.mistOpacity : 0;
    this.sunBannerGlowTarget = typeof st.sunBannerGlow === 'number' ? st.sunBannerGlow : 0.18;

    this._setRapunzelMode(st.rapunzelMode || 'long_loose');
    this.rapunzelGroup.visible = st.rapunzelVisible !== false;
    if (st.rapunzelPos) {
      this.rapunzelTarget.set(st.rapunzelPos.x, st.rapunzelPos.y, st.rapunzelPos.z);
      this.rapunzelGroup.position.copy(this.rapunzelTarget);
      this.rapunzelGroup.rotation.y = st.rapunzelPos.rotY || 0;
    }

    this._setPrinceMode(st.princeMode || 'hidden');
    if (st.princePos) {
      this.princeTarget.set(st.princePos.x, st.princePos.y, st.princePos.z);
      this.princeGroup.position.copy(this.princeTarget);
      this.princeGroup.rotation.y = st.princePos.rotY || 0;
    }

    this._setWitchMode(st.witchMode || 'hidden');
    if (st.witchPos) {
      this.witchTarget.set(st.witchPos.x, st.witchPos.y, st.witchPos.z);
      this.witchGroup.position.copy(this.witchTarget);
    }

    const showRoyals = Boolean(st.royalsVisible);
    this.kingGroup.visible = showRoyals;
    this.queenGroup.visible = showRoyals;
    if (st.kingPos) this.kingGroup.position.set(st.kingPos.x, st.kingPos.y, st.kingPos.z);
    if (st.queenPos) this.queenGroup.position.set(st.queenPos.x, st.queenPos.y, st.queenPos.z);

    this.royalCradle.visible = Boolean(st.cradleVisible);
    this.magicFlowerProp.visible = st.flowerVisible !== false;

    if (st.boatPos) {
      this.boatTarget.set(st.boatPos.x, st.boatPos.y, st.boatPos.z);
      this.lakeBoat.position.copy(this.boatTarget);
    }

    this._setSongbirdState(Boolean(st.songbirdAsleep));
    this.songbirdGroup.visible = st.songbirdVisible !== false;
    if (st.songbirdPos) {
      this.songbirdTarget.set(st.songbirdPos.x, st.songbirdPos.y, st.songbirdPos.z);
      this.songbirdGroup.position.copy(this.songbirdTarget);
    }
  }

  executeCue(cue) {
    if (!cue || !cue.type) return;
    if (cue.camera || cue.portraitCamera) {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const usePortrait = aspect < 0.85 && cue.portraitCamera;
      this.setCameraTarget(usePortrait ? cue.portraitCamera : cue.camera);
    }

    switch (cue.type) {
      // Chapter 1
      case 'flower_heal_petals':
        this.spawnGoldenPetalGlow(new THREE.Vector3(-21.2, 1.3, 2.0), 22);
        this.royalCradle.visible = true;
        break;
      case 'witch_take_to_tower':
        this._setWitchMode('normal');
        this.witchTarget.set(-17.8, 0.06, 0.2);
        this.witchGroup.position.set(-14.2, 0.06, 1.0);
        this._setRapunzelMode('baby');
        this.rapunzelTarget.set(-17.8, 4.35, -1.6);
        break;
      case 'royal_first_lanterns':
        this.lightTarget.skyTop = '#182448';
        this.lightTarget.fog.set('#223059');
        this.lightTarget.sunIntensity = 0.45;
        this.lightTarget.ambientIntensity = 0.52;
        this.lightTarget.starsOpacity = 0.92;
        this.lanternIntensityTarget = 0.82;
        this.kingGroup.visible = true;
        this.queenGroup.visible = true;
        this.kingGroup.position.set(21.8, 0.16, -2.5);
        this.queenGroup.position.set(23.8, 0.16, -2.5);
        this.spawnFloatingLantern(new THREE.Vector3(22.8, 1.8, -1.5), { count: 3 });
        break;
      case 'set_lantern_night_hold':
        this.lanternIntensityTarget = 0.92;
        this.lightTarget.starsOpacity = 0.95;
        break;

      // Chapter 2
      case 'hair_let_down_witch':
        this.hairLengthTarget = 1.0;
        this._setWitchMode('normal');
        this.witchGroup.position.set(-17.8, 0.06, -0.35);
        this.climbAnim = { actor: 'witch', t: 0, duration: 2.8, fromY: 0.06, toY: 4.35, fadeAfter: true };
        break;
      case 'tower_wall_open':
        this.hairLengthTarget = 0.0;
        this._setWitchMode('hidden');
        this.towerOpenTarget = 1.0;
        this._setRapunzelMode('long_loose');
        this.rapunzelGroup.position.set(-17.8, 4.32, -1.85);
        this.rapunzelTarget.set(-17.8, 4.32, -1.85);
        this.songbirdTarget.set(-16.5, 5.25, -1.15);
        break;
      case 'tower_birthday_night_gaze':
        this.towerOpenTarget = 1.0;
        this.lanternIntensityTarget = 0.65;
        this.lightTarget.fog.set('#263258');
        this.lightTarget.sunIntensity = 0.48;
        this.lightTarget.starsOpacity = 0.9;
        break;

      // Chapter 3
      case 'prince_follow_song':
        this._setPrinceMode('normal');
        this.princeTarget.set(-14.6, 0.06, 1.4);
        break;
      case 'witch_brief_visit':
        this._setWitchMode('normal');
        this.hairLengthTarget = 1.0;
        this.witchGroup.position.set(-17.8, 0.06, -0.35);
        this.climbAnim = { actor: 'witch', t: 0, duration: 2.2, fromY: 0.06, toY: 4.35, fadeAfter: true };
        break;
      case 'prince_climb_tower':
        this._setWitchMode('hidden');
        this.hairLengthTarget = 1.0;
        this.towerOpenTarget = 1.0;
        this.princeGroup.position.set(-17.8, 0.06, -0.35);
        this.climbAnim = { actor: 'prince', t: 0, duration: 2.6, fromY: 0.06, toY: 4.32, fadeAfter: false };
        break;
      case 'window_trusted_chat':
        this.climbAnim = null;
        this.towerOpenTarget = 1.0;
        this._setPrinceMode('normal');
        this.princeTarget.set(-16.9, 4.32, -1.45);
        this.princeGroup.position.copy(this.princeTarget);
        this.rapunzelTarget.set(-18.4, 4.32, -1.65);
        this.rapunzelGroup.position.copy(this.rapunzelTarget);
        break;

      // Chapter 4
      case 'lantern_story_hint':
        this.spawnFloatingLantern(new THREE.Vector3(-16.0, 5.2, -3.5), { count: 2, slow: true });
        break;
      case 'loop_hair_window_post':
        this.hairLengthTarget = 1.0;
        break;
      case 'rapunzel_on_meadow_spin':
        // Post-2D seamless state: Rapunzel & Prince already down on soft wildflower meadow (no duplicate slide!)
        this.hairLengthTarget = 0.0;
        this.towerOpenTarget = 0.0;
        this._setRapunzelMode('long_loose');
        this.rapunzelTarget.set(-14.6, 0.06, 1.8);
        this.rapunzelGroup.position.copy(this.rapunzelTarget);
        this.rapunzelSpinning = true;
        this._setPrinceMode('normal');
        this.princeTarget.set(-16.4, 0.06, 2.0);
        this.princeGroup.position.copy(this.princeTarget);
        break;

      // Chapter 5
      case 'cross_blooming_bridge':
        this.rapunzelSpinning = false;
        this.crossingBridgeAnim = { t: 0, duration: 5.5, fromX: -10.8, toX: 2.2 };
        break;
      case 'enter_royal_square':
        this.crossingBridgeAnim = null;
        this.rapunzelTarget.set(6.1, 0.06, 1.4);
        this.princeTarget.set(7.9, 0.06, 1.5);
        break;
      case 'apply_flower_braid_square':
        this.crossingBridgeAnim = null;
        this._setRapunzelMode('flower_braid');
        this.rapunzelTarget.set(6.3, 0.06, 1.4);
        this.rapunzelGroup.position.copy(this.rapunzelTarget);
        this.princeTarget.set(8.0, 0.06, 1.5);
        this.princeGroup.position.copy(this.princeTarget);
        break;
      case 'witch_discover_chase':
        this._setWitchMode('normal');
        this.towerOpenTarget = 1.0;
        this.witchGroup.position.set(-17.2, 0.06, 0.8);
        this.witchTarget.set(-11.4, 0.06, 1.2);
        break;

      // Chapter 6
      case 'boat_glide_lake':
        this.boatTarget.set(18.6, 0.06, 2.4);
        this.rapunzelTarget.set(18.1, 0.44, 2.35);
        this.princeTarget.set(19.2, 0.44, 2.45);
        break;
      case 'full_lantern_sky_active':
        this.boatTarget.set(18.8, 0.06, 2.4);
        this.lakeBoat.position.copy(this.boatTarget);
        this.rapunzelTarget.set(18.3, 0.44, 2.35);
        this.rapunzelGroup.position.copy(this.rapunzelTarget);
        this.princeTarget.set(19.4, 0.44, 2.45);
        this.princeGroup.position.copy(this.princeTarget);
        this.lanternIntensityTarget = 1.0;
        break;
      case 'couple_release_lantern':
        this.spawnFloatingLantern(new THREE.Vector3(18.8, 2.1, 2.4), { count: 1, slow: true });
        break;
      case 'sun_banner_glint':
        this.sunBannerGlowTarget = 0.85;
        this.spawnSparkleBurst(new THREE.Vector3(23.8, 10.9, -5.6), 8);
        break;

      // Chapter 7
      case 'witch_mist_ambush':
        this._setWitchMode('normal');
        this.witchTarget.set(13.2, 0.24, 2.0);
        this.mistOpacityTarget = 0.42;
        break;
      case 'prince_shield_mist':
        this._setPrinceMode('mist_veiled');
        this.princeTarget.set(14.3, 0.24, 2.1);
        this.mistOpacityTarget = 0.56;
        break;
      case 'witch_raise_shears':
        this.witchTarget.set(15.2, 0.24, 1.9);
        break;
      case 'apply_short_hair_dim_braid':
        // Post-2D seamless lock: short_hair + dimmed braid in witch's arms (ZERO regression!)
        this._setRapunzelMode('short_hair');
        this._setWitchMode('dim_braid');
        this._setPrinceMode('mist_veiled');
        this.rapunzelTarget.set(15.4, 0.24, 2.25);
        this.rapunzelGroup.position.copy(this.rapunzelTarget);
        this.witchTarget.set(13.2, 0.24, 1.95);
        this.witchGroup.position.copy(this.witchTarget);
        break;

      // Chapter 8
      case 'run_to_prince':
        this._setRapunzelMode('short_hair');
        this.rapunzelTarget.set(15.0, 0.24, 2.2);
        break;
      case 'prince_healed_mist_gone':
        // Post-2D seamless lock: mist completely cleared, prince clear_sight!
        this.mistOpacityTarget = 0.0;
        this.mistOpacity = 0.0;
        this._setPrinceMode('normal');
        this._setRapunzelMode('short_hair');
        this.spawnGoldenPetalGlow(new THREE.Vector3(14.6, 1.4, 2.1), 16);
        break;
      case 'witch_realize_vanish':
        this.spawnSmokeBurst(new THREE.Vector3(12.8, 1.2, 1.9), 8, false);
        this._setWitchMode('hidden');
        break;
      case 'realize_sun_banner':
        this.sunBannerGlowTarget = 0.92;
        this.lanternIntensityTarget = 0.55;
        break;
      case 'prince_invite_palace':
        this.princeTarget.set(15.8, 0.24, 2.1);
        this.rapunzelTarget.set(15.0, 0.24, 2.15);
        break;

      // Chapter 9
      case 'palace_gates_unfold':
        this.palaceOpenTarget = 1.0;
        break;
      case 'walk_into_palace':
        this.palaceOpenTarget = 1.0;
        this.rapunzelTarget.set(22.2, 0.16, -2.5);
        this.princeTarget.set(20.6, 0.16, -2.1);
        break;
      case 'family_reunited_hall':
        this.palaceOpenTarget = 1.0;
        this.rapunzelTarget.set(22.8, 0.16, -3.1);
        this.rapunzelGroup.position.copy(this.rapunzelTarget);
        this.kingGroup.position.set(21.9, 0.16, -3.3);
        this.queenGroup.position.set(23.7, 0.16, -3.3);
        this.princeTarget.set(20.5, 0.16, -2.3);
        this.princeGroup.position.copy(this.princeTarget);
        break;
      case 'kingdom_petal_celebration':
        this.spawnGoldenPetalGlow(new THREE.Vector3(22.8, 3.2, -2.5), 24);
        this.songbirdTarget.set(21.2, 3.2, -1.6);
        break;

      // Chapter 10
      case 'calm_family_lanterns':
        this.lanternIntensityTarget = 0.72;
        break;
      case 'family_release_together':
        this.spawnFloatingLantern(new THREE.Vector3(21.4, 2.0, -0.6), { count: 2, slow: true });
        break;
      case 'songbird_asleep_bedtime':
        this._setSongbirdState(true);
        this.enterBedtimeCalm();
        break;
      default:
        break;
    }
  }

  _onBedtimeCalm() {
    this._setSongbirdState(true);
    this.lanternIntensityTarget = 0.55;
  }

  _onPropEffect(id, worldPos) {
    const isBedtime = this.interactionMode === 'bedtime' || this.bedtimeCalmActive;
    if (id === 'magic_golden_flower') {
      this.spawnGoldenPetalGlow(worldPos, isBedtime ? 4 : 14);
      return;
    }
    if (id === 'floating_lanterns') {
      this.spawnFloatingLantern(worldPos, { count: isBedtime ? 1 : 3, slow: isBedtime });
      return;
    }
    if (id === 'woodland_songbird' && isBedtime) {
      // Strictly keep songbird asleep — only a tiny gentle breathing glow, NEVER jump or spin!
      return;
    }
    if (id === 'sun_banner_castle' && !isBedtime && this.interactionMode === 'normal') {
      this.spawnGoldenPetalGlow(worldPos, 10);
    }
  }

  _onUpdate(dt) {
    const isBedtime = this.interactionMode === 'bedtime' || this.bedtimeCalmActive;
    const t = this.elapsed;

    // 1. Tower hinged front wall & palace unfolding gates
    this.towerOpenProgress = THREE.MathUtils.lerp(this.towerOpenProgress, this.towerOpenTarget, Math.min(1, dt * 3.0));
    if (this.towerFrontHinge) {
      this.towerFrontHinge.rotation.y = -this.towerOpenProgress * Math.PI * 0.74;
    }
    this.palaceOpenProgress = THREE.MathUtils.lerp(this.palaceOpenProgress, this.palaceOpenTarget, Math.min(1, dt * 2.6));
    if (this.palaceGateLeft && this.palaceGateRight) {
      this.palaceGateLeft.rotation.y = -this.palaceOpenProgress * Math.PI * 0.68;
      this.palaceGateRight.rotation.y = this.palaceOpenProgress * Math.PI * 0.68;
    }

    // 2. Golden hair ribbon hanging animation
    this.hairLengthCurrent = THREE.MathUtils.lerp(this.hairLengthCurrent, this.hairLengthTarget, Math.min(1, dt * 3.2));
    if (this.goldenHairGroup) {
      this.goldenHairGroup.visible = this.hairLengthCurrent > 0.03;
      this.goldenHairGroup.scale.set(1, Math.max(0.01, this.hairLengthCurrent), 1);
      this.goldenHairGroup.rotation.z = Math.sin(t * 2.2) * 0.04;
    }

    // 3. Climbing animation (strictly aligned along outer golden hair path)
    if (this.climbAnim) {
      this.climbAnim.t += dt;
      const p = Math.min(1, this.climbAnim.t / this.climbAnim.duration);
      const y = THREE.MathUtils.lerp(this.climbAnim.fromY, this.climbAnim.toY, p);
      const actorGrp = this.climbAnim.actor === 'witch' ? this.witchGroup : this.princeGroup;
      actorGrp.position.set(-17.8, y, -0.35);
      actorGrp.position.x = -17.8 + Math.sin(p * Math.PI * 6) * 0.08;
      if (p >= 1) {
        if (this.climbAnim.fadeAfter) {
          this._setWitchMode('hidden');
        } else {
          this.princeTarget.set(-16.9, 4.32, -1.45);
        }
        this.climbAnim = null;
      }
    }

    // 4. Crossing Stone Arch Bridge animation (ZERO clipping using exact parabolic getGroundHeight!)
    if (this.crossingBridgeAnim) {
      this.crossingBridgeAnim.t += dt;
      const p = Math.min(1, this.crossingBridgeAnim.t / this.crossingBridgeAnim.duration);
      const rx = THREE.MathUtils.lerp(this.crossingBridgeAnim.fromX, this.crossingBridgeAnim.toX, p);
      const px = rx - 1.45;
      const ry = this.getGroundHeight(rx, 0.85) + Math.abs(Math.sin(t * 6.5)) * 0.08;
      const py = this.getGroundHeight(px, 0.85) + Math.abs(Math.sin(t * 6.5 + 1.1)) * 0.08;
      this.rapunzelTarget.set(rx, ry, 0.85);
      this.princeTarget.set(px, py, 0.85);
      this.rapunzelGroup.position.copy(this.rapunzelTarget);
      this.princeGroup.position.copy(this.princeTarget);
      if (p >= 1) this.crossingBridgeAnim = null;
    } else {
      // Smooth normal actor positioning
      this.rapunzelGroup.position.lerp(this.rapunzelTarget, Math.min(1, dt * this.actorMoveSpeed));
      if (!this.climbAnim || this.climbAnim.actor !== 'prince') {
        this.princeGroup.position.lerp(this.princeTarget, Math.min(1, dt * this.actorMoveSpeed));
      }
      if (!this.climbAnim || this.climbAnim.actor !== 'witch') {
        this.witchGroup.position.lerp(this.witchTarget, Math.min(1, dt * this.actorMoveSpeed));
      }
    }

    // Joyful meadow spin in Ch 4
    if (this.rapunzelSpinning) {
      this.rapunzelGroup.rotation.y += dt * 2.1;
      this.rapunzelGroup.position.y = 0.06 + Math.abs(Math.sin(t * 4.2)) * 0.14;
    } else {
      this.rapunzelGroup.rotation.y = THREE.MathUtils.lerp(this.rapunzelGroup.rotation.y, 0, Math.min(1, dt * 4));
    }

    // 5. Lake boat gentle bobbing
    this.lakeBoat.position.lerp(this.boatTarget, Math.min(1, dt * 1.4));
    this.lakeBoat.rotation.z = Math.sin(t * (isBedtime ? 0.55 : 1.3)) * (isBedtime ? 0.015 : 0.032);

    // 6. Woodland Songbird gentle idle (or ultra-gentle sleeping breath in bedtime mode!)
    this.songbirdGroup.position.lerp(this.songbirdTarget, Math.min(1, dt * 2.5));
    if (this.songbirdAsleep || isBedtime) {
      const breath = 1 + Math.sin(t * 1.15) * 0.028;
      this.songbirdGroup.scale.set(1, breath, 1);
    } else {
      this.songbirdGroup.scale.setScalar(1);
      this.songbirdGroup.position.y = this.songbirdTarget.y + Math.sin(t * 3.4) * 0.08;
    }

    // 7. Magic Golden Flower & Fountain Jet subtle motion
    if (this.flowerBloom) {
      this.flowerBloom.rotation.y = t * 0.45;
    }
    if (this.fountainJet) {
      this.fountainJet.scale.y = 0.88 + Math.sin(t * 6.0) * 0.14;
    }

    // 8. Golden Sun Banner waving & subtle glow
    this.sunBannerGlow = THREE.MathUtils.lerp(this.sunBannerGlow, this.sunBannerGlowTarget, Math.min(1, dt * 2.0));
    if (this.sunBannerMesh && this.sunBannerMat) {
      this.sunBannerMesh.rotation.y = Math.sin(t * (isBedtime ? 0.6 : 1.8)) * 0.14;
      this.sunBannerMat.emissiveIntensity = this.sunBannerGlow;
    }

    // 9. Castle window glow interpolation
    this.currentWindowGlow = THREE.MathUtils.lerp(this.currentWindowGlow, this.lightTarget.windowGlow, dt * 2.0);
    for (const m of this.castleWindowMats) {
      m.emissiveIntensity = this.currentWindowGlow;
    }
    if (this.towerWindowMat) {
      this.towerWindowMat.emissiveIntensity = Math.max(0.25, this.currentWindowGlow);
    }

    // 10. Soft Dark Mist (Ch 7–8)
    this.mistOpacity = THREE.MathUtils.lerp(this.mistOpacity, this.mistOpacityTarget, Math.min(1, dt * 2.2));
    for (let i = 0; i < this.mistMeshes.length; i++) {
      const m = this.mistMeshes[i];
      m.visible = this.mistOpacity > 0.02;
      m.material.opacity = this.mistOpacity * (0.65 + Math.sin(t * 1.4 + i) * 0.2);
      m.position.x = 14.2 + (i - 2.5) * 0.9 + Math.sin(t * 0.9 + i) * 0.35;
    }

    // 11. Floating Warm Paper Lanterns Swarm + Lake Golden Reflection!
    this.lanternIntensity = THREE.MathUtils.lerp(this.lanternIntensity, this.lanternIntensityTarget, Math.min(1, dt * 1.6));
    if (this.lakeReflectionMat) {
      this.lakeReflectionMat.opacity = this.lanternIntensity * (0.72 + Math.sin(t * 1.1) * 0.08);
    }
    const speedScale = isBedtime ? 0.32 : 1.0;
    for (let i = 0; i < this.skyLanterns.length; i++) {
      const l = this.skyLanterns[i];
      const active = this.lanternIntensity > 0.04;
      l.visible = active;
      if (!active) continue;
      const u = l.userData;
      l.position.y += u.speed * speedScale * dt;
      if (l.position.y > 14.5) l.position.y = 1.4;
      l.position.x = u.baseX + Math.sin(t * 0.55 * speedScale + u.phase) * 0.55;
      const fade = Math.min(1, (l.position.y - 1.4) / 2.2) * Math.min(1, (14.5 - l.position.y) / 2.2);
      const alpha = this.lanternIntensity * fade;
      u.bodyMat.opacity = alpha * 0.92;
      u.coreMat.opacity = alpha * 0.98;
    }

    // 12. Special released lanterns (couple/family/tap)
    for (let i = this.specialLanterns.length - 1; i >= 0; i--) {
      const sl = this.specialLanterns[i];
      sl.life += dt;
      if (sl.life >= sl.maxLife) {
        this.scene.remove(sl.mesh);
        sl.mesh.geometry.dispose();
        sl.mesh.material.dispose();
        this.specialLanterns.splice(i, 1);
        continue;
      }
      sl.mesh.position.y += sl.speed * dt;
      sl.mesh.position.x += sl.driftX * dt;
      const r = sl.life / sl.maxLife;
      sl.mesh.material.opacity = r > 0.75 ? (1 - r) * 4 : 0.95;
    }
  }
}
