// 《愛麗絲夢遊仙境》全 12 章・六大分區 3D 立體手繪水彩紙雕舞台
// 繼承共用 BasePapercraftWorld（三設備自適應、雙指縮放、暫停自由旋轉與已解鎖彩蛋探索、嚴格隱藏／未解鎖無碰撞區）
import * as THREE from '../vendor/three.module.min.js';
import { BasePapercraftWorld, easeOutBack } from '../src/engine/BaseWorld.js?v=28';
import { addPaperGrain, addWatercolorBlotches, makeTexture } from '../src/engine/textures.js?v=22';
import {
  wrapPopUp,
  createPaperTree,
  createPaperBush,
  createPaperCloud,
} from '../src/engine/papercraft.js?v=22';

const INK = '#4a3222';
const PAPER_CREAM = '#fbf3df';
const BOARD_MIN_X = -32;
const BOARD_W = 96;
const BOARD_MIN_Z = -18;
const BOARD_H = 36;

// ==================== SHARED WATERCOLOR PAPERCRAFT CUTOUT HELPERS ====================

function drawCutoutShape(ctx, drawPath, { fill = '#fff', stroke = INK, edge = 12, line = 5 } = {}) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawPath(ctx);
  if (edge > 0) {
    ctx.strokeStyle = PAPER_CREAM;
    ctx.lineWidth = edge;
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  ctx.fill();
  if (line > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = line;
    ctx.stroke();
  }
  ctx.restore();
}

function makeCutoutMesh(
  width,
  height,
  drawFn,
  { doubleSided = true, interactId = null, castShadow = true, cw = 384, alphaTest = 0.14 } = {}
) {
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
    alphaTest,
    roughness: 0.88,
    metalness: 0.04,
    side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });
  const geo = new THREE.PlaneGeometry(width, height);
  // Pivot at bottom-center (y = 0) so every actor & prop sits flush on the ground with zero floating/clipping!
  geo.translate(0, height * 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (interactId) mesh.userData.interactId = interactId;
  return mesh;
}

function createAliceBoardTexture() {
  const W = 2048;
  const H = 768;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const toU = (x) => ((x - BOARD_MIN_X) / BOARD_W) * W;
  const toV = (z) => ((z - BOARD_MIN_Z) / BOARD_H) * H;

  // Panoramic watercolor ground transition across all 6 zones
  const bg = ctx.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0.0, '#a8c678');   // Zone 0: Sunny riverbank meadow
  bg.addColorStop(0.20, '#9db976');
  bg.addColorStop(0.24, '#dfd0b4');  // Zone 1: Lamp-lit marble hallway
  bg.addColorStop(0.35, '#a9c985');  // Shore edge
  bg.addColorStop(0.45, '#7cb17e');  // Zone 2: Whispering forest
  bg.addColorStop(0.58, '#c5be7c');  // Zone 3: Six o'clock tea meadow
  bg.addColorStop(0.72, '#86b874');  // Zone 4: Rose garden & croquet lawn
  bg.addColorStop(0.86, '#d9b58d');  // Zone 5: Royal courtroom marble & crimson carpet
  bg.addColorStop(1.0, '#cfa27e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  addWatercolorBlotches(
    ctx,
    W,
    H,
    [
      'rgba(248, 232, 178, 0.22)',
      'rgba(110, 162, 108, 0.18)',
      'rgba(182, 152, 206, 0.14)',
      'rgba(232, 162, 156, 0.14)',
    ],
    54,
    512
  );

  // Zone 0: Winding blue river along the foreground-left of the riverbank
  ctx.save();
  ctx.fillStyle = '#7fc2d8';
  ctx.beginPath();
  ctx.moveTo(toU(-32), toV(7.0));
  ctx.quadraticCurveTo(toU(-24), toV(4.2), toU(-16), toV(8.6));
  ctx.lineTo(toU(-16), toV(18));
  ctx.lineTo(toU(-32), toV(18));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.58)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Zone 1: Checkered warm marble hallway floor
  ctx.save();
  const hx0 = toU(-12.5);
  const hx1 = toU(-0.5);
  const hy0 = toV(-8.5);
  const hy1 = toV(6.5);
  ctx.fillStyle = '#efe3cb';
  ctx.fillRect(hx0, hy0, hx1 - hx0, hy1 - hy0);
  const cols = 10;
  const rows = 8;
  const tw = (hx1 - hx0) / cols;
  const th = (hy1 - hy0) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillStyle = 'rgba(186, 166, 140, 0.34)';
        ctx.fillRect(hx0 + c * tw, hy0 + r * th, tw, th);
      }
    }
  }
  ctx.restore();

  // Shore path connecting Zone 1 shore -> Zone 2 forest -> Zone 3 tea party
  ctx.save();
  ctx.strokeStyle = '#e7d5af';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(toU(1.5), toV(1.6));
  ctx.quadraticCurveTo(toU(8.0), toV(2.5), toU(14.0), toV(1.5));
  ctx.quadraticCurveTo(toU(20.5), toV(0.5), toU(26.5), toV(1.5));
  ctx.stroke();
  ctx.restore();

  // Zone 4: Checkerboard croquet lawn
  ctx.save();
  const cx0 = toU(40.5);
  const cx1 = toU(50.5);
  const cy0 = toV(-5.5);
  const cy1 = toV(5.5);
  const cCols = 8;
  const cRows = 6;
  const cw2 = (cx1 - cx0) / cCols;
  const ch2 = (cy1 - cy0) / cRows;
  for (let r = 0; r < cRows; r++) {
    for (let c = 0; c < cCols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(104, 166, 94, 0.48)' : 'rgba(148, 200, 122, 0.38)';
      ctx.fillRect(cx0 + c * cw2, cy0 + r * ch2, cw2, ch2);
    }
  }
  ctx.restore();

  // Zone 5: Royal scarlet & gold courtroom carpet
  ctx.save();
  const rx0 = toU(52.5);
  const rx1 = toU(63.2);
  const ry0 = toV(-6.8);
  const ry1 = toV(6.2);
  ctx.fillStyle = '#c4464e';
  ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
  ctx.strokeStyle = '#f2cf7e';
  ctx.lineWidth = 6;
  ctx.strokeRect(rx0 + 10, ry0 + 10, rx1 - rx0 - 20, ry1 - ry0 - 20);
  ctx.restore();

  addPaperGrain(ctx, W, H, 10, 88);
  return makeTexture(canvas);
}

// ==================== CHARACTER & PROP CUTOUT PAINTERS ====================

function paintAliceCutout(ctx, w, h) {
  const cx = w * 0.5;
  // Fluffy golden hair behind shoulders
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(cx, h * 0.31, w * 0.25, h * 0.21, 0, 0, Math.PI * 2);
    },
    { fill: '#f6d173', edge: 14, line: 5 }
  );
  // Sky-blue puff-sleeve dress
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(cx - w * 0.14, h * 0.44);
      c.lineTo(cx + w * 0.14, h * 0.44);
      c.quadraticCurveTo(cx + w * 0.32, h * 0.72, cx + w * 0.30, h * 0.87);
      c.quadraticCurveTo(cx, h * 0.92, cx - w * 0.30, h * 0.87);
      c.quadraticCurveTo(cx - w * 0.32, h * 0.72, cx - w * 0.14, h * 0.44);
      c.closePath();
    },
    { fill: '#79b8e6', edge: 13, line: 5 }
  );
  // White pinafore apron
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(cx - w * 0.09, h * 0.46);
      c.lineTo(cx + w * 0.09, h * 0.46);
      c.lineTo(cx + w * 0.19, h * 0.85);
      c.quadraticCurveTo(cx, h * 0.89, cx - w * 0.19, h * 0.85);
      c.closePath();
    },
    { fill: '#fbf7ee', edge: 0, line: 4 }
  );
  // White stockings & black Mary-Jane shoes flush at bottom y = h
  ctx.fillStyle = '#fbf7ee';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillRect(cx - w * 0.11, h * 0.87, w * 0.07, h * 0.08);
  ctx.strokeRect(cx - w * 0.11, h * 0.87, w * 0.07, h * 0.08);
  ctx.fillRect(cx + w * 0.04, h * 0.87, w * 0.07, h * 0.08);
  ctx.strokeRect(cx + w * 0.04, h * 0.87, w * 0.07, h * 0.08);
  ctx.fillStyle = '#42312a';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.08, h * 0.96, w * 0.06, h * 0.032, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.08, h * 0.96, w * 0.06, h * 0.032, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(cx, h * 0.28, w * 0.18, 0, Math.PI * 2);
    },
    { fill: '#ffe5cb', edge: 0, line: 5 }
  );
  // Golden bangs + black headband bow
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(cx, h * 0.25, w * 0.19, Math.PI * 1.04, Math.PI * 1.96);
      c.quadraticCurveTo(cx + w * 0.06, h * 0.22, cx, h * 0.19);
      c.quadraticCurveTo(cx - w * 0.06, h * 0.22, cx - w * 0.19, h * 0.24);
      c.closePath();
    },
    { fill: '#f6d173', edge: 0, line: 4.5 }
  );
  // Black ribbon bow on crown
  ctx.fillStyle = '#3f2c28';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.07, h * 0.11, w * 0.06, h * 0.035, -0.3, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.07, h * 0.11, w * 0.06, h * 0.035, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Warm curious eyes, rosy cheeks, gentle smile
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - w * 0.065, h * 0.29, 7, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.065, h * 0.29, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx - w * 0.072, h * 0.282, 2.6, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.058, h * 0.282, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 148, 152, 0.5)';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.11, h * 0.33, 12, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.11, h * 0.33, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, h * 0.33, 12, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

function paintSisterCutout(ctx, w, h) {
  const cx = w * 0.5;
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(cx - w * 0.18, h * 0.42);
      c.lineTo(cx + w * 0.18, h * 0.42);
      c.quadraticCurveTo(cx + w * 0.36, h * 0.78, cx + w * 0.34, h * 0.96);
      c.lineTo(cx - w * 0.34, h * 0.96);
      c.quadraticCurveTo(cx - w * 0.36, h * 0.78, cx - w * 0.18, h * 0.42);
      c.closePath();
    },
    { fill: '#e8c796', edge: 14, line: 5 }
  );
  // Warm brown hair bun + head
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(cx, h * 0.23, w * 0.19, 0, Math.PI * 2);
    },
    { fill: '#8b5e3c', edge: 12, line: 5 }
  );
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(cx, h * 0.28, w * 0.16, 0, Math.PI * 2);
    },
    { fill: '#ffe4c8', edge: 0, line: 4.5 }
  );
  // Open thick book in lap
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.rect(cx - w * 0.22, h * 0.54, w * 0.44, h * 0.18);
    },
    { fill: '#8b4e38', edge: 0, line: 4 }
  );
  ctx.fillStyle = '#fbf4e1';
  ctx.fillRect(cx - w * 0.19, h * 0.56, w * 0.17, h * 0.14);
  ctx.fillRect(cx + w * 0.02, h * 0.56, w * 0.17, h * 0.14);
  // Gentle smile & eyes
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx - w * 0.06, h * 0.29, 6, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + w * 0.06, h * 0.29, 6, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, h * 0.34, 10, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

function paintWhiteRabbitCutout(ctx, w, h) {
  const cx = w * 0.5;
  // Long rabbit ears
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(cx - w * 0.10, h * 0.17, w * 0.075, h * 0.16, -0.14, 0, Math.PI * 2);
      c.ellipse(cx + w * 0.10, h * 0.17, w * 0.075, h * 0.16, 0.14, 0, Math.PI * 2);
    },
    { fill: '#fbf5ea', edge: 14, line: 5 }
  );
  ctx.fillStyle = '#f5b5be';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.10, h * 0.18, w * 0.036, h * 0.11, -0.14, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.10, h * 0.18, w * 0.036, h * 0.11, 0.14, 0, Math.PI * 2);
  ctx.fill();
  // Tidy red waistcoat body
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(cx, h * 0.68, w * 0.24, h * 0.26, 0, 0, Math.PI * 2);
    },
    { fill: '#d64c52', edge: 14, line: 5 }
  );
  // Collar + white belly strip
  ctx.fillStyle = '#fbf5ea';
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.68, w * 0.08, h * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(cx, h * 0.40, w * 0.18, h * 0.15, 0, 0, Math.PI * 2);
    },
    { fill: '#fbf5ea', edge: 0, line: 5 }
  );
  // Pink eyes & cute pink nose
  ctx.fillStyle = '#e56f8a';
  ctx.beginPath();
  ctx.arc(cx - w * 0.065, h * 0.39, 7, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.065, h * 0.39, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.44, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Gleaming golden pocket watch held out right
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(cx + w * 0.26, h * 0.64, w * 0.12, 0, Math.PI * 2);
    },
    { fill: '#f6d67a', edge: 8, line: 4 }
  );
  ctx.fillStyle = '#fff9eb';
  ctx.beginPath();
  ctx.arc(cx + w * 0.26, h * 0.64, w * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.26, h * 0.64);
  ctx.lineTo(cx + w * 0.26, h * 0.58);
  ctx.moveTo(cx + w * 0.26, h * 0.64);
  ctx.lineTo(cx + w * 0.31, h * 0.66);
  ctx.stroke();
}

function paintCardCharacterCutout(ctx, w, h, { suitColor = '#d4424b', rank = '2', crown = false, wig = false, heartDress = false } = {}) {
  const cx = w * 0.5;
  // Flat rectangular card body with cream border
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.roundRect(cx - w * 0.26, h * 0.24, w * 0.52, h * 0.66, 16);
    },
    { fill: heartDress ? '#d9454f' : '#fbf4e2', edge: 14, line: 5 }
  );
  if (heartDress) {
    // Royal robe gold trim
    ctx.strokeStyle = '#f5d277';
    ctx.lineWidth = 8;
    ctx.strokeRect(cx - w * 0.21, h * 0.29, w * 0.42, h * 0.56);
  }
  // Head above card
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(cx, h * 0.21, w * 0.15, 0, Math.PI * 2);
    },
    { fill: '#ffe3c6', edge: 10, line: 4.5 }
  );
  if (wig) {
    // Fluffy white judge wig for King of Hearts
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(cx - w * 0.14, h * 0.22, w * 0.09, 0, Math.PI * 2);
        c.arc(cx + w * 0.14, h * 0.22, w * 0.09, 0, Math.PI * 2);
        c.arc(cx, h * 0.14, w * 0.13, 0, Math.PI * 2);
      },
      { fill: '#f8f2e6', edge: 0, line: 4 }
    );
  }
  if (crown) {
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(cx - w * 0.13, h * 0.12);
        c.lineTo(cx - w * 0.15, h * 0.04);
        c.lineTo(cx - w * 0.05, h * 0.08);
        c.lineTo(cx, h * 0.02);
        c.lineTo(cx + w * 0.05, h * 0.08);
        c.lineTo(cx + w * 0.15, h * 0.04);
        c.lineTo(cx + w * 0.13, h * 0.12);
        c.closePath();
      },
      { fill: '#f5cc63', edge: 0, line: 4 }
    );
  }
  // Heart emblem in center of card
  ctx.fillStyle = heartDress ? '#f8e2a4' : suitColor;
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.64);
  ctx.bezierCurveTo(cx - w * 0.16, h * 0.50, cx - w * 0.12, h * 0.39, cx, h * 0.49);
  ctx.bezierCurveTo(cx + w * 0.12, h * 0.39, cx + w * 0.16, h * 0.50, cx, h * 0.64);
  ctx.fill();

  if (rank) {
    ctx.fillStyle = suitColor;
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(rank, cx - w * 0.21, h * 0.37);
  }
  // Eyes + legs flush at bottom
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - w * 0.05, h * 0.21, 5.5, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.05, h * 0.21, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.08, h * 0.90);
  ctx.lineTo(cx - w * 0.08, h * 0.98);
  ctx.moveTo(cx + w * 0.08, h * 0.90);
  ctx.lineTo(cx + w * 0.08, h * 0.98);
  ctx.stroke();
}

function paintCheshireCatCutout(ctx, w, h, grinOnly = false) {
  const cx = w * 0.5;
  if (!grinOnly) {
    // Plump pink-purple striped body & curled tail
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(cx, h * 0.62, w * 0.28, h * 0.22, 0, 0, Math.PI * 2);
      },
      { fill: '#c87cc4', edge: 14, line: 5 }
    );
    // Stripes
    ctx.strokeStyle = '#8b4d96';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.18, h * 0.50);
    ctx.lineTo(cx - w * 0.14, h * 0.74);
    ctx.moveTo(cx + w * 0.14, h * 0.50);
    ctx.lineTo(cx + w * 0.18, h * 0.74);
    ctx.stroke();
    // Pointy cat ears + round head
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(cx - w * 0.19, h * 0.34);
        c.lineTo(cx - w * 0.22, h * 0.14);
        c.lineTo(cx - w * 0.06, h * 0.26);
        c.lineTo(cx + w * 0.06, h * 0.26);
        c.lineTo(cx + w * 0.22, h * 0.14);
        c.lineTo(cx + w * 0.19, h * 0.34);
        c.closePath();
      },
      { fill: '#c87cc4', edge: 12, line: 5 }
    );
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(cx, h * 0.38, w * 0.23, h * 0.17, 0, 0, Math.PI * 2);
      },
      { fill: '#d998d6', edge: 0, line: 5 }
    );
    // Bright golden eyes
    ctx.fillStyle = '#ffe97f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx - w * 0.085, h * 0.34, 14, 0, Math.PI * 2);
    ctx.arc(cx + w * 0.085, h * 0.34, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.085, h * 0.34, 5, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + w * 0.085, h * 0.34, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Iconic broad glowing grin!
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(cx - w * 0.20, h * 0.42);
      c.quadraticCurveTo(cx, h * 0.56, cx + w * 0.20, h * 0.42);
      c.quadraticCurveTo(cx, h * 0.48, cx - w * 0.20, h * 0.42);
      c.closePath();
    },
    { fill: '#fffcf2', edge: grinOnly ? 12 : 0, line: 4.5 }
  );
}

function paintMadHatterCutout(ctx, w, h) {
  const cx = w * 0.5;
  // Coat
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(cx - w * 0.20, h * 0.52);
      c.lineTo(cx + w * 0.20, h * 0.52);
      c.lineTo(cx + w * 0.26, h * 0.94);
      c.lineTo(cx - w * 0.26, h * 0.94);
      c.closePath();
    },
    { fill: '#5f8f6b', edge: 14, line: 5 }
  );
  // Big polka-dot bow tie
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(cx - w * 0.09, h * 0.54, w * 0.09, h * 0.045, -0.2, 0, Math.PI * 2);
      c.ellipse(cx + w * 0.09, h * 0.54, w * 0.09, h * 0.045, 0.2, 0, Math.PI * 2);
    },
    { fill: '#e69852', edge: 0, line: 4 }
  );
  // Head
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(cx, h * 0.40, w * 0.16, 0, Math.PI * 2);
    },
    { fill: '#ffe5cb', edge: 10, line: 4.5 }
  );
  // Tall quirky top hat with "10/6" card!
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(cx - w * 0.28, h * 0.30);
      c.lineTo(cx + w * 0.28, h * 0.30);
      c.lineTo(cx + w * 0.24, h * 0.25);
      c.lineTo(cx + w * 0.19, h * 0.06);
      c.lineTo(cx - w * 0.19, h * 0.06);
      c.lineTo(cx - w * 0.24, h * 0.25);
      c.closePath();
    },
    { fill: '#4e7a5a', edge: 12, line: 5 }
  );
  ctx.fillStyle = '#fbf4e2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(cx + w * 0.04, h * 0.14, w * 0.13, h * 0.09);
  ctx.strokeRect(cx + w * 0.04, h * 0.14, w * 0.13, h * 0.09);
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('10/6', cx + w * 0.05, h * 0.205);
  // Cheerful eyes & smile
  ctx.beginPath();
  ctx.arc(cx - w * 0.055, h * 0.39, 6, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.055, h * 0.39, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, h * 0.44, 12, 0.15, Math.PI - 0.15);
  ctx.stroke();
}

function paintCuteAnimalCutout(ctx, w, h, kind) {
  const cx = w * 0.5;
  if (kind === 'dinah') {
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(cx, h * 0.68, w * 0.28, h * 0.22, 0, 0, Math.PI * 2);
      },
      { fill: '#e5a468', edge: 12, line: 5 }
    );
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(cx - w * 0.12, h * 0.44, w * 0.17, 0, Math.PI * 2);
      },
      { fill: '#f0b67e', edge: 10, line: 4.5 }
    );
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - w * 0.17, h * 0.44, 6, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - w * 0.07, h * 0.44, 6, 0.1, Math.PI - 0.1);
    ctx.stroke();
    return;
  }
  if (kind === 'dodo') {
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(cx, h * 0.64, w * 0.26, h * 0.24, 0, 0, Math.PI * 2);
      },
      { fill: '#8ea8b8', edge: 14, line: 5 }
    );
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(cx + w * 0.08, h * 0.34, w * 0.15, 0, Math.PI * 2);
      },
      { fill: '#a4bccb', edge: 10, line: 4.5 }
    );
    // Dodo beak + red bowtie
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(cx + w * 0.18, h * 0.30);
        c.quadraticCurveTo(cx + w * 0.40, h * 0.30, cx + w * 0.36, h * 0.42);
        c.lineTo(cx + w * 0.18, h * 0.40);
        c.closePath();
      },
      { fill: '#f2c15a', edge: 0, line: 4 }
    );
    ctx.fillStyle = '#d45259';
    ctx.beginPath();
    ctx.ellipse(cx + w * 0.06, h * 0.50, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + w * 0.11, h * 0.32, 6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (kind === 'caterpillar') {
    const segs = [
      { x: cx - w * 0.22, y: h * 0.72, r: w * 0.12 },
      { x: cx - w * 0.06, y: h * 0.70, r: w * 0.13 },
      { x: cx + w * 0.10, y: h * 0.64, r: w * 0.13 },
      { x: cx + w * 0.14, y: h * 0.46, r: w * 0.14 },
    ];
    segs.forEach((s, idx) => {
      drawCutoutShape(
        ctx,
        (c) => {
          c.beginPath();
          c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        },
        { fill: idx % 2 === 0 ? '#579fd8' : '#73b8ea', edge: 12, line: 5 }
      );
    });
    // Calm half-lidded eyes + cute antennae
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.08, h * 0.32);
    ctx.quadraticCurveTo(cx + w * 0.02, h * 0.18, cx - w * 0.02, h * 0.20);
    ctx.moveTo(cx + w * 0.19, h * 0.32);
    ctx.quadraticCurveTo(cx + w * 0.26, h * 0.18, cx + w * 0.29, h * 0.20);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + w * 0.10, h * 0.45, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + w * 0.20, h * 0.45, 5.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (kind === 'march_hare') {
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(cx - w * 0.12, h * 0.17, w * 0.07, h * 0.16, -0.26, 0, Math.PI * 2);
        c.ellipse(cx + w * 0.12, h * 0.17, w * 0.07, h * 0.16, 0.28, 0, Math.PI * 2);
      },
      { fill: '#c89b6e', edge: 12, line: 5 }
    );
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(cx, h * 0.68, w * 0.22, h * 0.26, 0, 0, Math.PI * 2);
      },
      { fill: '#c85b4c', edge: 14, line: 5 }
    );
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(cx, h * 0.40, w * 0.16, 0, Math.PI * 2);
      },
      { fill: '#d8ab7e', edge: 0, line: 5 }
    );
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - w * 0.06, h * 0.39, 6, 0, Math.PI * 2);
    ctx.arc(cx + w * 0.06, h * 0.39, 6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (kind === 'flamingo') {
    // Graceful pink flamingo mallet
    drawCutoutShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(cx, h * 0.56, w * 0.24, h * 0.17, 0, 0, Math.PI * 2);
      },
      { fill: '#f28fa2', edge: 12, line: 5 }
    );
    ctx.strokeStyle = '#f28fa2';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.14, h * 0.50);
    ctx.bezierCurveTo(cx + w * 0.30, h * 0.30, cx + w * 0.04, h * 0.20, cx + w * 0.16, h * 0.16);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.04, h * 0.72);
    ctx.lineTo(cx - w * 0.04, h * 0.96);
    ctx.moveTo(cx + w * 0.06, h * 0.72);
    ctx.lineTo(cx + w * 0.06, h * 0.96);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx + w * 0.18, h * 0.16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + w * 0.19, h * 0.16, 4.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Small cute woodland friend (mouse / duck / lory / lizard / hedgehog)
  const palette = {
    mouse: '#b8b0a8',
    duck: '#f2cf66',
    lory: '#69b88a',
    lizard: '#74b86b',
    guinea: '#d6a472',
    hedgehog: '#9b7454',
  };
  drawCutoutShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(cx, h * 0.68, w * 0.28, h * 0.24, 0, 0, Math.PI * 2);
    },
    { fill: palette[kind] || '#c9a684', edge: 12, line: 5 }
  );
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - w * 0.08, h * 0.62, 6, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.08, h * 0.62, 6, 0, Math.PI * 2);
  ctx.fill();
}

// ==================== MAIN 3D ALICE WORLD ====================

export class AliceWorld extends BasePapercraftWorld {
  constructor(canvas, opts = {}) {
    super(canvas, { ...opts, autoInit: false });
    this.propCooldownMs = 950; // Per-prop anti-spam cooldown (700-1200ms)
    this.unlockedFlags = new Set([
      'river_willow',
      'daisy_patch',
      'dinah_cat',
      'glass_table',
      'giant_mushroom',
      'blue_caterpillar',
      'wonder_signpost',
      'mad_tea_table',
      'rose_tree',
      'flamingo_croquet',
    ]);
    this.aliceTargetPos = new THREE.Vector3(-22.6, 0, 0.8);
    this.aliceTargetScale = 1.0;
    this.aliceTargetRotY = 0.18;
    this.alicePose = 'sit_bored';

    this.rabbitTargetPos = new THREE.Vector3(-19.2, 0, 1.4);
    this.rabbitMode = 'hidden';
    this.tearsTargetLevel = 0;
    this.rosesRedTarget = 0;
    this.rosesRedCurrent = 0;
    this.cheshireAlphaTarget = 0;
    this.cheshireAlphaCurrent = 0;
    this.cheshireGrinOnly = false;
    this.cardsSwirlStrength = 0;
    this.cardsSwirlTarget = 0;
    this.leavesStrength = 0;
    this.leavesTarget = 0;
    this.juryTipped = false;
    this.teaShiftOffset = 0;
    this.teaShiftTarget = 0;
    this.potPeekTimer = 0;
    this.portalWipeEl = null;

    this._initWorld();
  }

  _isInteractableUnlocked(id) {
    // Strictly enforce Storyboard v2 Item 6 unlock conditions & hide locked props from raycaster!
    if (!this.activeSceneInteractables.has(id) && !this.paused) {
      // Allow paused exploration ONLY for props unlocked so far AND visible in current zone/state
    }
    const entry = this.interactableObjects.get(id);
    if (!entry || !entry.obj || !entry.obj.visible) return false;
    // Zone 0 Ch 12 calm mode disables rabbit & rabbit_hole high-stimulation triggers
    if (this.currentSceneIndex === 11 && (id === 'white_rabbit' || id === 'rabbit_hole')) {
      return false;
    }
    // Ch 7+ revisit clears tears_pool and dodo_bird
    if (this.currentSceneIndex >= 6 && (id === 'tears_pool' || id === 'dodo_bird')) {
      return false;
    }
    return this.unlockedFlags.has(id);
  }

  _shouldBeaconBeVisible(id, baseVisible) {
    if (!this._isInteractableUnlocked(id)) return false;
    if (this.interactionMode === 'bedtime' && id !== 'moon_lantern') return false;
    return baseVisible;
  }

  _ensurePortalWipeOverlay() {
    if (this.portalWipeEl || !this.canvas || !this.canvas.parentElement) return;
    const el = document.createElement('div');
    el.style.cssText =
      'position:absolute;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity 0.45s ease;background:radial-gradient(circle at 50% 50%, rgba(255,244,202,0.96), rgba(142,188,128,0.92));';
    this.canvas.parentElement.appendChild(el);
    this.portalWipeEl = el;
  }

  _triggerPortalWipe(styleType, onMidpoint) {
    this._ensurePortalWipeOverlay();
    if (!this.portalWipeEl) {
      onMidpoint();
      return;
    }
    this.portalWipeEl.style.background =
      styleType === 'leaf'
        ? 'radial-gradient(circle at 50% 48%, rgba(164,208,132,0.96), rgba(247,226,174,0.94))'
        : 'radial-gradient(circle at 50% 50%, rgba(255,244,196,0.98), rgba(212,158,86,0.94))';
    this.portalWipeEl.style.opacity = '1';
    setTimeout(() => {
      if (this.disposed) return;
      onMidpoint();
      setTimeout(() => {
        if (!this.disposed && this.portalWipeEl) {
          this.portalWipeEl.style.opacity = '0';
        }
      }, 140);
    }, 380);
  }

  _buildDiorama() {
    // 1. Panoramic Storybook Paper Baseboard
    const boardTex = createAliceBoardTexture();
    const boardMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.92, metalness: 0.02 });
    const boardGeo = new THREE.BoxGeometry(BOARD_W, 0.7, BOARD_H);
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.set(BOARD_MIN_X + BOARD_W * 0.5, -0.35, 0);
    board.receiveShadow = true;
    this.scene.add(board);

    // Cream cardboard trim around the pop-up diorama
    const edgeMat = new THREE.MeshStandardMaterial({ color: '#e6d3ad', roughness: 0.9 });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W + 0.5, 0.55, BOARD_H + 0.5), edgeMat);
    trim.position.set(BOARD_MIN_X + BOARD_W * 0.5, -0.48, 0);
    this.scene.add(trim);

    // Floating hand-painted paper clouds across the 6 zones
    [-24, -10, 6, 22, 38, 54].forEach((cx, i) => {
      const cloud = createPaperCloud(1.1 + (i % 3) * 0.22);
      cloud.position.set(cx, 8.6 + (i % 2) * 1.1, -9.5 - (i % 3) * 1.4);
      cloud.userData.baseX = cx;
      cloud.userData.speed = 0.22 + (i % 3) * 0.08;
      this.scene.add(cloud);
      this.clouds.push(cloud);
    });

    // Build all 6 pop-up zones + shared Hero Alice + Starry Bedtime Sky
    this._buildZone0Riverbank();
    this._buildZone1HallAndPool();
    this._buildZone2ForestAndCheshire();
    this._buildZone3MadTeaParty();
    this._buildZone4RoseGardenAndCroquet();
    this._buildZone5RoyalCourtroom();
    this._buildHeroAlice();
    this._buildSkyStarsAndMoon();
  }

  // ==================== ZONE 0: RIVERBANK & RABBIT-HOLE (x ≈ -22) ====================
  _buildZone0Riverbank() {
    // Shady willow tree
    const willow = createPaperTree(1.75, '#729e5a', '#6f4c32');
    willow.position.set(-24.8, 0, -2.2);
    willow.userData.interactId = 'river_willow';
    this._registerPopUp(wrapPopUp(willow, 0));
    this._registerInteractable('river_willow', willow, new THREE.Vector3(0, 3.6, 0.4));

    const sideTree = createPaperTree(1.25, '#85b066', '#7a5438');
    sideTree.position.set(-16.8, 0, -4.5);
    this._registerPopUp(wrapPopUp(sideTree, 0));

    // Daisy meadow patch
    const daisyGroup = new THREE.Group();
    daisyGroup.position.set(-20.4, 0, 2.5);
    daisyGroup.userData.interactId = 'daisy_patch';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = 0.35 + (i % 2) * 0.48;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6),
        new THREE.MeshStandardMaterial({ color: '#6b9a50', roughness: 0.9 })
      );
      stem.position.set(Math.cos(a) * r, 0.21, Math.sin(a) * r);
      const blossom = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.16, 0.05, 8),
        new THREE.MeshStandardMaterial({ color: '#fffbf0', roughness: 0.85 })
      );
      blossom.position.set(Math.cos(a) * r, 0.44, Math.sin(a) * r);
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 8, 8),
        new THREE.MeshStandardMaterial({ color: '#f6cb52', roughness: 0.8 })
      );
      center.position.set(Math.cos(a) * r, 0.47, Math.sin(a) * r);
      daisyGroup.add(stem, blossom, center);
    }
    this._registerPopUp(wrapPopUp(daisyGroup, 0));
    this._registerInteractable('daisy_patch', daisyGroup, new THREE.Vector3(0, 1.0, 0));

    // Sister reading on riverbank blanket
    this.sisterActor = makeCutoutMesh(2.0, 2.5, paintSisterCutout);
    this.sisterActor.position.set(-23.6, 0, 0.2);
    this._registerPopUp(wrapPopUp(this.sisterActor, 0));

    // Kitten Dinah
    this.dinahActor = makeCutoutMesh(1.05, 0.9, (c, w, h) => paintCuteAnimalCutout(c, w, h, 'dinah'), {
      interactId: 'dinah_cat',
    });
    this.dinahActor.position.set(-21.7, 0, 1.35);
    this._registerPopUp(wrapPopUp(this.dinahActor, 0));
    this._registerInteractable('dinah_cat', this.dinahActor, new THREE.Vector3(0, 1.1, 0));

    // Hedge + 3D Rabbit-Hole
    const hedge = createPaperBush(1.4, '#5a8b4d');
    hedge.position.set(-16.2, 0, -0.4);
    this._registerPopUp(wrapPopUp(hedge, 0));

    const holeGroup = new THREE.Group();
    holeGroup.position.set(-16.4, 0.04, 0.85);
    holeGroup.userData.interactId = 'rabbit_hole';
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.24, 10, 22),
      new THREE.MeshStandardMaterial({ color: '#8a6848', roughness: 0.92 })
    );
    rim.rotation.x = Math.PI * 0.5;
    const voidDisk = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 22),
      new THREE.MeshBasicMaterial({ color: '#261a2e' })
    );
    voidDisk.rotation.x = -Math.PI * 0.5;
    voidDisk.position.y = 0.02;
    holeGroup.add(rim, voidDisk);
    this._registerPopUp(wrapPopUp(holeGroup, 0));
    this._registerInteractable('rabbit_hole', holeGroup, new THREE.Vector3(0, 1.2, 0));
    this.rabbitHoleGroup = holeGroup;

    // White Rabbit (shared between Zone 0 Ch 2, Zone 1 Ch 4, and Zone 5 Ch 10-11!)
    this.whiteRabbit = makeCutoutMesh(1.55, 2.25, paintWhiteRabbitCutout, { interactId: 'white_rabbit' });
    this.whiteRabbit.position.set(-19.5, 0, 1.2);
    this.whiteRabbit.visible = false;
    this.scene.add(this.whiteRabbit);
    this._registerInteractable('white_rabbit', this.whiteRabbit, new THREE.Vector3(0, 2.5, 0));

    // Distant warm cottage for Ch 12 sunset walk
    const cottage = new THREE.Group();
    cottage.position.set(-28.4, 0, -5.8);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.0, 2.0),
      new THREE.MeshStandardMaterial({ color: '#f3e5c8', roughness: 0.9 })
    );
    body.position.y = 1.0;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 1.5, 4),
      new THREE.MeshStandardMaterial({ color: '#c46348', roughness: 0.88 })
    );
    roof.rotation.y = Math.PI * 0.25;
    roof.position.y = 2.7;
    this.cottageWinMat = new THREE.MeshStandardMaterial({
      color: '#ffe599',
      emissive: '#ffbe55',
      emissiveIntensity: 0.2,
    });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.7), this.cottageWinMat);
    win.position.set(0, 1.1, 1.02);
    cottage.add(body, roof, win);
    this._registerPopUp(wrapPopUp(cottage, 0));
  }

  // ==================== ZONE 1: LAMP-LIT HALL & POOL OF TEARS (x ≈ -6) ====================
  _buildZone1HallAndPool() {
    // Arched hallway backdrop wall with locked doors & high ceiling lamps (y = 5.6 so tall Alice never clips!)
    const wallGroup = new THREE.Group();
    wallGroup.position.set(-6.0, 0, -4.6);
    const wallMat = new THREE.MeshStandardMaterial({ color: '#e6d3b3', roughness: 0.9 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.8, 0.4), wallMat);
    wall.position.y = 2.9;
    wall.receiveShadow = true;
    wallGroup.add(wall);

    // Side decorative locked doors
    [-4.2, -2.4, 2.4, 4.2].forEach((dx) => {
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 2.5, 0.16),
        new THREE.MeshStandardMaterial({ color: '#8f6240', roughness: 0.88 })
      );
      door.position.set(dx, 1.25, 0.22);
      wallGroup.add(door);
    });

    // Hanging amber pendant lamps high up at y = 5.45
    this.hallLampMats = [];
    [-3.2, 0, 3.2].forEach((lx) => {
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6),
        new THREE.MeshStandardMaterial({ color: '#4a3222' })
      );
      cord.position.set(lx, 5.65, 2.0);
      const lMat = new THREE.MeshStandardMaterial({
        color: '#ffebb2',
        emissive: '#ffbe55',
        emissiveIntensity: 0.7,
      });
      this.hallLampMats.push(lMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), lMat);
      bulb.position.set(lx, 5.15, 2.0);
      wallGroup.add(cord, bulb);
    });
    this._registerPopUp(wrapPopUp(wallGroup, 1));

    // Fifteen-inch Rose Garden Mini Door behind velvet curtain
    const miniDoorGroup = new THREE.Group();
    miniDoorGroup.position.set(-6.0, 0, -4.25);
    miniDoorGroup.userData.interactId = 'rose_mini_door';
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 1.65, 0.2),
      new THREE.MeshStandardMaterial({ color: '#c48f4a', roughness: 0.8 })
    );
    frame.position.y = 0.825;
    this.miniDoorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.35),
      new THREE.MeshBasicMaterial({ color: '#ffe89e' })
    );
    this.miniDoorGlow.position.set(0, 0.78, 0.11);
    this.miniDoorPivot = new THREE.Group();
    this.miniDoorPivot.position.set(-0.48, 0, 0.13);
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 1.38, 0.1),
      new THREE.MeshStandardMaterial({ color: '#6b8e58', roughness: 0.85 })
    );
    leaf.position.set(0.48, 0.72, 0);
    this.miniDoorPivot.add(leaf);
    // Lock badge indicator
    this.miniDoorLockBadge = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#f5cc63', emissive: '#e0a234', emissiveIntensity: 0.4 })
    );
    this.miniDoorLockBadge.position.set(0.32, 0.72, 0.22);
    miniDoorGroup.add(frame, this.miniDoorGlow, this.miniDoorPivot, this.miniDoorLockBadge);
    this._registerPopUp(wrapPopUp(miniDoorGroup, 1));
    this._registerInteractable('rose_mini_door', miniDoorGroup, new THREE.Vector3(0, 1.9, 0.3));
    this.miniDoorGroup = miniDoorGroup;

    // Central Transparent Glass Table + Golden Key + DRINK ME + EAT ME
    const tableGroup = new THREE.Group();
    tableGroup.position.set(-6.0, 0, -0.4);
    tableGroup.userData.interactId = 'glass_table';
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#d9f2fa',
      transparent: true,
      opacity: 0.68,
      roughness: 0.2,
      metalness: 0.15,
    });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 20), glassMat);
    top.position.y = 1.48;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.45, 12), glassMat);
    leg.position.y = 0.72;
    tableGroup.add(top, leg);

    // Golden Key sitting flush on glass table
    this.goldenKeyMesh = new THREE.Group();
    const kMat = new THREE.MeshStandardMaterial({ color: '#f7d265', emissive: '#d89c2a', emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.35 });
    const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), kMat);
    const kShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 8), kMat);
    kShaft.rotation.z = Math.PI * 0.5;
    kShaft.position.x = 0.32;
    this.goldenKeyMesh.add(kRing, kShaft);
    this.goldenKeyMesh.rotation.x = Math.PI * 0.5;
    this.goldenKeyMesh.position.set(-0.22, 1.58, 0.18);
    tableGroup.add(this.goldenKeyMesh);

    // DRINK ME Bottle (hidden in Ch 7 clean state!)
    this.drinkMeBottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.18, 0.52, 12),
      new THREE.MeshStandardMaterial({ color: '#78ccf0', emissive: '#4fa8d8', emissiveIntensity: 0.25, roughness: 0.25 })
    );
    this.drinkMeBottle.position.set(0.36, 1.80, -0.1);
    tableGroup.add(this.drinkMeBottle);

    // EAT ME Currant Cake beneath table (hidden in Ch 7 clean state!)
    this.eatMeCake = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.28, 0.54),
      new THREE.MeshStandardMaterial({ color: '#f4c88c', roughness: 0.85 })
    );
    this.eatMeCake.position.set(0.55, 0.14, 0.45);
    tableGroup.add(this.eatMeCake);

    this._registerPopUp(wrapPopUp(tableGroup, 1));
    this._registerInteractable('glass_table', tableGroup, new THREE.Vector3(0, 2.2, 0));

    // Pool of Tears water plane (hidden until Ch 4; cleared in Ch 7!)
    this.tearsPoolMesh = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 32),
      new THREE.MeshStandardMaterial({
        color: '#6ec4e8',
        transparent: true,
        opacity: 0.78,
        roughness: 0.22,
      })
    );
    this.tearsPoolMesh.rotation.x = -Math.PI * 0.5;
    this.tearsPoolMesh.position.set(-5.2, 0.08, 1.2);
    this.tearsPoolMesh.scale.set(0.01, 0.01, 1);
    this.tearsPoolMesh.visible = false;
    this.tearsPoolMesh.userData.interactId = 'tears_pool';
    this.scene.add(this.tearsPoolMesh);
    this._registerInteractable('tears_pool', this.tearsPoolMesh, new THREE.Vector3(0, 1.0, 0));

    // Caucus-Race Animals (Dodo, Mouse, Duck, Lory)
    this.dodoActor = makeCutoutMesh(1.4, 1.7, (c, w, h) => paintCuteAnimalCutout(c, w, h, 'dodo'), {
      interactId: 'dodo_bird',
    });
    this.dodoActor.position.set(-1.2, 0, 1.2);
    this.dodoActor.visible = false;
    this.scene.add(this.dodoActor);
    this._registerInteractable('dodo_bird', this.dodoActor, new THREE.Vector3(0, 2.0, 0));

    this.poolFriends = ['mouse', 'duck', 'lory'].map((k, idx) => {
      const m = makeCutoutMesh(0.95, 0.95, (c, w, h) => paintCuteAnimalCutout(c, w, h, k));
      m.position.set(-0.2 + idx * 1.0, 0, 2.1 - (idx % 2) * 1.1);
      m.visible = false;
      this.scene.add(m);
      return m;
    });
  }

  // ==================== ZONE 2: FOREST, GIANT MUSHROOM & CHESHIRE CAT (x ≈ 11) ====================
  _buildZone2ForestAndCheshire() {
    [
      { x: 5.5, z: -4.2, s: 1.5, c: '#5e9968' },
      { x: 11.2, z: -5.0, s: 1.7, c: '#4d8764' },
      { x: 17.5, z: -3.6, s: 1.5, c: '#6e7ca8' },
    ].forEach((t) => {
      const tree = createPaperTree(t.s, t.c, '#654531');
      tree.position.set(t.x, 0, t.z);
      this._registerPopUp(wrapPopUp(tree, 2));
    });

    // Giant Spotted Mushroom
    const mushGroup = new THREE.Group();
    mushGroup.position.set(8.6, 0, -0.6);
    mushGroup.userData.interactId = 'giant_mushroom';
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.78, 2.1, 14),
      new THREE.MeshStandardMaterial({ color: '#f5e7cb', roughness: 0.9 })
    );
    stem.position.y = 1.05;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      new THREE.MeshStandardMaterial({ color: '#d86a7a', roughness: 0.85 })
    );
    cap.position.y = 1.85;
    mushGroup.add(stem, cap);
    // Left (taller: gold) & Right (shorter: soft blue) side glow rings for Ch 5
    this.mushLeftGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#ffe57f', transparent: true, opacity: 0 })
    );
    this.mushLeftGlow.position.set(-1.35, 2.0, 0.5);
    this.mushRightGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#8ad8ff', transparent: true, opacity: 0 })
    );
    this.mushRightGlow.position.set(1.35, 2.0, 0.5);
    mushGroup.add(this.mushLeftGlow, this.mushRightGlow);
    this._registerPopUp(wrapPopUp(mushGroup, 2));
    this._registerInteractable('giant_mushroom', mushGroup, new THREE.Vector3(0, 3.3, 0));

    // Blue Caterpillar sitting atop mushroom
    this.caterpillarActor = makeCutoutMesh(1.45, 1.35, (c, w, h) => paintCuteAnimalCutout(c, w, h, 'caterpillar'), {
      interactId: 'blue_caterpillar',
    });
    this.caterpillarActor.position.set(8.6, 3.25, -0.4);
    this._registerPopUp(wrapPopUp(this.caterpillarActor, 2));
    this._registerInteractable('blue_caterpillar', this.caterpillarActor, new THREE.Vector3(0, 1.5, 0));

    // Whimsical Fork Signpost (Left = Mad Hatter, Right = March Hare)
    const signGroup = new THREE.Group();
    signGroup.position.set(14.2, 0, -0.4);
    signGroup.userData.interactId = 'wonder_signpost';
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 3.1, 8),
      new THREE.MeshStandardMaterial({ color: '#7d5638', roughness: 0.9 })
    );
    post.position.y = 1.55;
    this.signLeftMat = new THREE.MeshStandardMaterial({ color: '#e9cc92', emissive: '#000000', roughness: 0.85 });
    const leftBoard = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.12), this.signLeftMat);
    leftBoard.position.set(-0.65, 2.55, 0.1);
    leftBoard.rotation.z = 0.08;
    this.signRightMat = new THREE.MeshStandardMaterial({ color: '#dfb882', emissive: '#000000', roughness: 0.85 });
    const rightBoard = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.12), this.signRightMat);
    rightBoard.position.set(0.65, 2.0, 0.1);
    rightBoard.rotation.z = -0.08;
    signGroup.add(post, leftBoard, rightBoard);
    this._registerPopUp(wrapPopUp(signGroup, 2));
    this._registerInteractable('wonder_signpost', signGroup, new THREE.Vector3(0, 3.3, 0));

    // Cheshire Cat perch tree + Cheshire Cat (full body + grin-only mesh for smooth fade!)
    const catTree = createPaperTree(1.85, '#7e6399', '#5a3d34');
    catTree.position.set(14.5, 0, -2.6);
    this._registerPopUp(wrapPopUp(catTree, 2));

    this.cheshireGroup = new THREE.Group();
    this.cheshireGroup.position.set(14.3, 3.05, -1.6);
    this.cheshireGroup.userData.interactId = 'cheshire_cat';
    this.cheshireBodyMesh = makeCutoutMesh(1.9, 1.85, (c, w, h) => paintCheshireCatCutout(c, w, h, false));
    this.cheshireBodyMesh.material.alphaTest = 0.04;
    this.cheshireGrinMesh = makeCutoutMesh(1.9, 1.85, (c, w, h) => paintCheshireCatCutout(c, w, h, true), {
      castShadow: false,
    });
    this.cheshireGrinMesh.material.alphaTest = 0.04;
    this.cheshireGrinMesh.position.z = 0.04;
    this.cheshireGroup.add(this.cheshireBodyMesh, this.cheshireGrinMesh);
    this.cheshireGroup.visible = false;
    this.scene.add(this.cheshireGroup);
    this._registerInteractable('cheshire_cat', this.cheshireGroup, new THREE.Vector3(0, 1.8, 0));
  }

  // ==================== ZONE 3: MAD TEA-PARTY (x ≈ 27) ====================
  _buildZone3MadTeaParty() {
    const shadeTree = createPaperTree(2.0, '#6e9a59', '#6e4c32');
    shadeTree.position.set(25.2, 0, -4.4);
    this._registerPopUp(wrapPopUp(shadeTree, 3));

    // Long Tea Table with colorful teapots & row of empty chairs
    const tableGroup = new THREE.Group();
    tableGroup.position.set(26.6, 0, 0.2);
    tableGroup.userData.interactId = 'mad_tea_table';
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.15, 2.2),
      new THREE.MeshStandardMaterial({ color: '#fbf1dc', roughness: 0.88 })
    );
    cloth.position.y = 0.58;
    const runner = new THREE.Mesh(
      new THREE.BoxGeometry(7.25, 0.08, 0.85),
      new THREE.MeshStandardMaterial({ color: '#e38c6e', roughness: 0.85 })
    );
    runner.position.y = 1.18;
    tableGroup.add(cloth, runner);

    // Teapots & teacups along the long table
    const cupColors = ['#f4c668', '#78bce0', '#e88b9c', '#88c48a', '#cfa0dc'];
    for (let i = 0; i < 6; i++) {
      const cx = -2.6 + i * 1.05;
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.13, 0.24, 10),
        new THREE.MeshStandardMaterial({ color: cupColors[i % cupColors.length], roughness: 0.6 })
      );
      cup.position.set(cx, 1.32, (i % 2 === 0 ? 0.35 : -0.35));
      tableGroup.add(cup);
      // Empty chairs along the back side of the long table
      const chair = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 1.25, 0.52),
        new THREE.MeshStandardMaterial({ color: '#9f6c45', roughness: 0.9 })
      );
      chair.position.set(cx, 0.62, -1.55);
      tableGroup.add(chair);
    }
    this._registerPopUp(wrapPopUp(tableGroup, 3));
    this._registerInteractable('mad_tea_table', tableGroup, new THREE.Vector3(0, 2.1, 0));

    // Tea-party hosts (Mad Hatter & March Hare) positioned outside table edges so seat shifting never clips table!
    this.hatterActor = makeCutoutMesh(1.6, 2.55, paintMadHatterCutout);
    this.hatterActor.position.set(24.0, 0, -1.65);
    this._registerPopUp(wrapPopUp(this.hatterActor, 3));

    this.marchHareActor = makeCutoutMesh(1.45, 2.15, (c, w, h) => paintCuteAnimalCutout(c, w, h, 'march_hare'));
    this.marchHareActor.position.set(25.6, 0, -1.65);
    this._registerPopUp(wrapPopUp(this.marchHareActor, 3));

    // Giant Six O'Clock Pocket Watch Display
    const watchGroup = new THREE.Group();
    watchGroup.position.set(29.8, 0, -2.2);
    watchGroup.userData.interactId = 'six_clock_watch';
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.3, 1.4, 10),
      new THREE.MeshStandardMaterial({ color: '#c49246', roughness: 0.5 })
    );
    stand.position.y = 0.7;
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.2, 22),
      new THREE.MeshStandardMaterial({ color: '#f6d67a', roughness: 0.4, metalness: 0.25 })
    );
    dial.rotation.x = Math.PI * 0.5;
    dial.position.y = 2.05;
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 22),
      new THREE.MeshBasicMaterial({ color: '#fffaf0' })
    );
    face.position.set(0, 2.05, 0.12);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.04), new THREE.MeshBasicMaterial({ color: '#4a3222' }));
    hand.position.set(0, 2.05, 0.15);
    watchGroup.add(stand, dial, face, hand);
    this._registerPopUp(wrapPopUp(watchGroup, 3));
    this._registerInteractable('six_clock_watch', watchGroup, new THREE.Vector3(0, 3.2, 0));

    // Secret Tree-Trunk Door (unlocked on ch7_trunk_door!)
    const trunkGroup = new THREE.Group();
    trunkGroup.position.set(32.2, 0, -1.6);
    trunkGroup.userData.interactId = 'trunk_secret_door';
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.35, 4.4, 12),
      new THREE.MeshStandardMaterial({ color: '#785035', roughness: 0.92 })
    );
    trunk.position.y = 2.2;
    this.trunkDoorMat = new THREE.MeshStandardMaterial({
      color: '#b47c48',
      emissive: '#000000',
      roughness: 0.85,
    });
    const secretLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, 0.2), this.trunkDoorMat);
    secretLeaf.position.set(0, 0.85, 1.05);
    trunkGroup.add(trunk, secretLeaf);
    this._registerPopUp(wrapPopUp(trunkGroup, 3));
    this._registerInteractable('trunk_secret_door', trunkGroup, new THREE.Vector3(0, 2.4, 0.8));
    this.trunkDoorGroup = trunkGroup;
  }

  // ==================== ZONE 4: ROSE GARDEN & FLAMINGO CROQUET (x ≈ 43) ====================
  _buildZone4RoseGardenAndCroquet() {
    // Entry Rose Tree with individual paintable roses (white -> crimson red!)
    const roseGroup = new THREE.Group();
    roseGroup.position.set(40.2, 0, -1.6);
    roseGroup.userData.interactId = 'rose_tree';
    const rTrunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.35, 2.0, 10),
      new THREE.MeshStandardMaterial({ color: '#6b4832', roughness: 0.9 })
    );
    rTrunk.position.y = 1.0;
    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.65, 1),
      new THREE.MeshStandardMaterial({ color: '#5b8e52', roughness: 0.9 })
    );
    foliage.position.y = 2.6;
    roseGroup.add(rTrunk, foliage);

    this.roseBlossomMats = [];
    const roseOffsets = [
      [-0.9, 2.7, 1.1], [0.0, 3.2, 1.2], [0.95, 2.6, 1.1],
      [-0.5, 2.1, 1.3], [0.55, 2.1, 1.3], [0.0, 2.6, 1.45],
    ];
    roseOffsets.forEach(([rx, ry, rz]) => {
      const m = new THREE.MeshStandardMaterial({ color: '#fbf5e8', roughness: 0.78 });
      this.roseBlossomMats.push(m);
      const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), m);
      blossom.position.set(rx, ry, rz);
      roseGroup.add(blossom);
    });
    this._registerPopUp(wrapPopUp(roseGroup, 4));
    this._registerInteractable('rose_tree', roseGroup, new THREE.Vector3(0, 4.3, 0.4));

    // Giant Terracotta Flowerpot (wide enough for all 3 card gardeners to tuck INSIDE with zero clipping!)
    const potGroup = new THREE.Group();
    potGroup.position.set(42.2, 0, 1.1);
    potGroup.userData.interactId = 'giant_flowerpot';
    const potMat = new THREE.MeshStandardMaterial({ color: '#c86c48', roughness: 0.88 });
    const potBody = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.88, 1.65, 18), potMat);
    potBody.position.y = 0.825;
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.16, 10, 22), potMat);
    potRim.rotation.x = Math.PI * 0.5;
    potRim.position.y = 1.62;
    potGroup.add(potBody, potRim);
    this._registerPopUp(wrapPopUp(potGroup, 4));
    this._registerInteractable('giant_flowerpot', potGroup, new THREE.Vector3(0, 2.2, 0));
    this.flowerpotGroup = potGroup;

    // 3 Card Gardeners (2, 5, 7 of Hearts)
    this.gardeners = ['2', '5', '7'].map((rank, i) => {
      const g = makeCutoutMesh(1.15, 1.8, (c, w, h) => paintCardCharacterCutout(c, w, h, { rank }));
      g.position.set(39.4 + i * 1.1, 0, 0.2 + (i % 2) * 0.45);
      this._registerPopUp(wrapPopUp(g, 4));
      return g;
    });

    // Queen & King of Hearts (shared between Zone 4 Ch 8-9 and Zone 5 Ch 10-11!)
    this.queenActor = makeCutoutMesh(1.75, 2.55, (c, w, h) =>
      paintCardCharacterCutout(c, w, h, { rank: 'Q', crown: true, heartDress: true })
    );
    this.queenActor.visible = false;
    this.scene.add(this.queenActor);

    this.kingActor = makeCutoutMesh(1.7, 2.45, (c, w, h) =>
      paintCardCharacterCutout(c, w, h, { rank: 'K', crown: true, wig: true, heartDress: true })
    );
    this.kingActor.visible = false;
    this.scene.add(this.kingActor);

    // Croquet Lawn Props: Flamingo + Hedgehogs + Card-Soldier Arches
    this.flamingoGroup = new THREE.Group();
    this.flamingoGroup.position.set(45.0, 0, 1.35);
    this.flamingoGroup.userData.interactId = 'flamingo_croquet';
    const flamMesh = makeCutoutMesh(1.3, 1.9, (c, w, h) => paintCuteAnimalCutout(c, w, h, 'flamingo'));
    this.hedgehogMesh = makeCutoutMesh(0.75, 0.65, (c, w, h) => paintCuteAnimalCutout(c, w, h, 'hedgehog'));
    this.hedgehogMesh.position.set(1.25, 0, 0.45);
    this.flamingoGroup.add(flamMesh, this.hedgehogMesh);
    this._registerPopUp(wrapPopUp(this.flamingoGroup, 4));
    this._registerInteractable('flamingo_croquet', this.flamingoGroup, new THREE.Vector3(0, 2.2, 0));

    // Bending card-soldier croquet arches
    this.croquetArches = [44.2, 46.8].map((ax, idx) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.14, 8, 16, Math.PI),
        new THREE.MeshStandardMaterial({ color: '#fbf4e2', roughness: 0.85 })
      );
      arch.position.set(ax, 0.02, -1.2 + idx * 0.7);
      this._registerPopUp(wrapPopUp(arch, 4));
      return arch;
    });
  }

  // ==================== ZONE 5: ROYAL COURTROOM & 36 SWIRLING CARDS (x ≈ 58) ====================
  _buildZone5RoyalCourtroom() {
    // Heart-arched Royal Courtroom Backdrop & Dais
    const courtGroup = new THREE.Group();
    courtGroup.position.set(58.0, 0, -4.4);
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(11.0, 5.4, 0.5),
      new THREE.MeshStandardMaterial({ color: '#8f303c', roughness: 0.88 })
    );
    wall.position.y = 2.7;
    const dais = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.65, 2.2),
      new THREE.MeshStandardMaterial({ color: '#e8c47a', roughness: 0.75 })
    );
    dais.position.set(0, 0.325, 1.5);
    courtGroup.add(wall, dais);
    this._registerPopUp(wrapPopUp(courtGroup, 5));

    // Central Courtroom Table + Gleaming Jam Tarts Tray (unlocked on ch10_tarts_table!)
    const tartsGroup = new THREE.Group();
    tartsGroup.position.set(58.0, 0, 0.4);
    tartsGroup.userData.interactId = 'jam_tarts_tray';
    const cTable = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.15, 1.5),
      new THREE.MeshStandardMaterial({ color: '#8c5838', roughness: 0.88 })
    );
    cTable.position.y = 0.575;
    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.78, 0.1, 18),
      new THREE.MeshStandardMaterial({ color: '#f5d47a', roughness: 0.4, metalness: 0.3 })
    );
    tray.position.y = 1.2;
    tartsGroup.add(cTable, tray);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const crust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.18, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: '#e6b873', roughness: 0.8 })
      );
      crust.position.set(Math.cos(a) * 0.42, 1.32, Math.sin(a) * 0.42);
      const jam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.05, 10),
        new THREE.MeshStandardMaterial({ color: '#d43a4d', emissive: '#66111c', emissiveIntensity: 0.2, roughness: 0.35 })
      );
      jam.position.set(Math.cos(a) * 0.42, 1.40, Math.sin(a) * 0.42);
      tartsGroup.add(crust, jam);
    }
    this._registerPopUp(wrapPopUp(tartsGroup, 5));
    this._registerInteractable('jam_tarts_tray', tartsGroup, new THREE.Vector3(0, 2.2, 0));

    // Knave of Hearts
    this.knaveActor = makeCutoutMesh(1.3, 2.0, (c, w, h) => paintCardCharacterCutout(c, w, h, { rank: 'J' }));
    this.knaveActor.position.set(54.8, 0, -1.2);
    this._registerPopUp(wrapPopUp(this.knaveActor, 5));

    // Jury Box + Bill the Lizard & Guinea-Pigs (tips gently in Ch 11 and gets righted!)
    this.juryBoxGroup = new THREE.Group();
    this.juryBoxGroup.position.set(61.4, 0, 1.2);
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.95, 1.15),
      new THREE.MeshStandardMaterial({ color: '#a26b42', roughness: 0.9 })
    );
    boxMesh.position.y = 0.475;
    this.juryBoxGroup.add(boxMesh);
    this.juryAnimals = ['lizard', 'guinea', 'guinea'].map((k, idx) => {
      const m = makeCutoutMesh(0.75, 0.82, (c, w, h) => paintCuteAnimalCutout(c, w, h, k));
      m.position.set(-0.55 + idx * 0.55, 0.52, 0.05);
      this.juryBoxGroup.add(m);
      return m;
    });
    this._registerPopUp(wrapPopUp(this.juryBoxGroup, 5));

    // 36 Double-Sided Hand-Painted Playing Cards for Ch 11 Dreamy Floating Swirl (graceful, bedtime-safe!)
    this.swirlCards = [];
    const cardSuits = ['#d4424b', '#3b3342', '#d4424b', '#3b3342'];
    const cardGeo = new THREE.PlaneGeometry(0.68, 0.96);
    for (let i = 0; i < 36; i++) {
      const cCanvas = document.createElement('canvas');
      cCanvas.width = 96;
      cCanvas.height = 136;
      const g = cCanvas.getContext('2d');
      g.fillStyle = '#fbf4e2';
      g.fillRect(0, 0, 96, 136);
      g.strokeStyle = '#4a3222';
      g.lineWidth = 6;
      g.strokeRect(5, 5, 86, 126);
      g.fillStyle = cardSuits[i % 4];
      g.beginPath();
      g.arc(48, 68, 18, 0, Math.PI * 2);
      g.fill();
      const mat = new THREE.MeshStandardMaterial({
        map: makeTexture(cCanvas),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        roughness: 0.8,
      });
      const card = new THREE.Mesh(cardGeo, mat);
      card.visible = false;
      card.userData = {
        angle: (i / 36) * Math.PI * 2,
        radius: 2.8 + (i % 4) * 0.85,
        height: 1.2 + (i % 6) * 0.65,
        speed: 0.65 + (i % 3) * 0.18, // Calm graceful orbital speed (never crashes into camera!)
      };
      this.scene.add(card);
      this.swirlCards.push(card);
    }

    // 24 Soft Green Paper Leaves for Ch 12 Gentle Awakening Transition
    this.greenLeaves = [];
    const leafGeo = new THREE.PlaneGeometry(0.42, 0.24);
    for (let i = 0; i < 24; i++) {
      const lMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#8bc26e' : '#a7d684',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        roughness: 0.85,
      });
      const leaf = new THREE.Mesh(leafGeo, lMat);
      leaf.visible = false;
      leaf.userData = {
        offsetX: (Math.random() - 0.5) * 9,
        offsetZ: (Math.random() - 0.5) * 5,
        phase: Math.random() * Math.PI * 2,
        y: 1.5 + Math.random() * 4.5,
      };
      this.scene.add(leaf);
      this.greenLeaves.push(leaf);
    }
  }

  _buildHeroAlice() {
    this.aliceGroup = new THREE.Group();
    this.aliceMesh = makeCutoutMesh(1.68, 2.48, paintAliceCutout);
    this.aliceGroup.add(this.aliceMesh);
    this.aliceGroup.position.set(-22.6, 0, 0.8);
    this.scene.add(this.aliceGroup);
  }

  _buildSkyStarsAndMoon() {
    // Twinkling bedtime stars
    const starPositions = [];
    for (let i = 0; i < 160; i++) {
      starPositions.push(-34 + Math.random() * 100, 9.5 + Math.random() * 12, -16 - Math.random() * 12);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    this.starMat = new THREE.PointsMaterial({ color: '#fff6cc', size: 0.32, transparent: true, opacity: 0 });
    this.starField = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.starField);

    // Paper Crescent Moon (ONLY visible & unlocked in Ch 12 starry night!)
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(-21.8, 7.6, -7.2);
    this.moonGroup.userData.interactId = 'moon_lantern';
    this.moonMat = new THREE.MeshBasicMaterial({ color: '#fff3b8', transparent: true, opacity: 0 });
    const moonMesh = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.34, 10, 24, Math.PI * 1.35), this.moonMat);
    moonMesh.rotation.z = 0.65;
    this.moonGroup.add(moonMesh);
    this.moonGroup.visible = false;
    this.scene.add(this.moonGroup);
    this._registerInteractable('moon_lantern', this.moonGroup, new THREE.Vector3(0, 1.3, 0));
  }

  // ==================== SCENE STAGING & AUDIO-SYNCED CUES ====================

  _onApplyScene(sceneCfg, sceneIndex) {
    const st = sceneCfg.sceneState || {};
    this.alicePose = st.alicePose || 'stand';
    if (st.alicePos) {
      this.aliceTargetPos.set(st.alicePos.x, st.alicePos.y || 0, st.alicePos.z);
      this.aliceTargetRotY = st.alicePos.rotY || 0;
      this.aliceGroup.position.copy(this.aliceTargetPos);
      this.aliceGroup.rotation.y = this.aliceTargetRotY;
    }
    this.aliceTargetScale = st.aliceScale ?? 1.0;
    this.aliceGroup.scale.setScalar(this.aliceTargetScale);
    this.aliceGroup.visible = true;

    // Instant camera snap on Ch 12 return to Zone 0 (no wild cross-map pan!)
    if (st.instantPortal) {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const cam = aspect < 0.85 && sceneCfg.portraitCamera ? sceneCfg.portraitCamera : sceneCfg.camera;
      this.setCameraTarget(cam, { instant: true });
    }

    // Zone 0 actors
    if (this.sisterActor) this.sisterActor.visible = Boolean(st.sisterVisible);
    if (this.dinahActor) this.dinahActor.visible = Boolean(st.dinahVisible);

    // White Rabbit visibility & position
    this.rabbitMode = st.rabbitMode || 'hidden';
    if (this.rabbitMode === 'court_herald') {
      this.whiteRabbit.visible = true;
      this.whiteRabbit.position.set(56.4, 0, -1.5);
      this.rabbitTargetPos.set(56.4, 0, -1.5);
    } else {
      this.whiteRabbit.visible = false;
      this.whiteRabbit.position.set(-18.2, 0, 1.3);
      this.rabbitTargetPos.set(-18.2, 0, 1.3);
    }

    // Zone 1 Hall clean state (Ch 7 revisit hides used bottle, cake, pool & animals!)
    this.miniDoorPivot.rotation.y = st.hallDoorOpen ? -1.15 : 0;
    this.miniDoorLockBadge.visible = Boolean(st.hallDoorLocked);
    this.goldenKeyMesh.visible = Boolean(st.hallKeyOnTable);
    const showItems = st.hallItemsMode === 'full';
    this.drinkMeBottle.visible = showItems;
    this.eatMeCake.visible = showItems;

    this.tearsTargetLevel = st.tearsPoolLevel || 0;
    this.tearsPoolMesh.visible = this.tearsTargetLevel > 0.01;
    if (!this.tearsPoolMesh.visible) {
      this.tearsPoolMesh.scale.set(0.01, 0.01, 1);
    }

    const showAnimals = st.animalsMode === 'shore';
    this.dodoActor.visible = showAnimals;
    this.poolFriends.forEach((m) => {
      m.visible = showAnimals;
    });

    // Zone 2 Caterpillar & Cheshire Cat
    this.caterpillarActor.visible = st.caterpillarMode === 'mushroom';
    this.mushLeftGlow.material.opacity = 0;
    this.mushRightGlow.material.opacity = 0;
    this.signLeftMat.emissive.set('#000000');
    this.signRightMat.emissive.set('#000000');

    this.cheshireGroup.visible = false;
    this.cheshireAlphaTarget = 0;
    this.cheshireAlphaCurrent = 0;
    this.cheshireGrinOnly = false;
    this.cheshireGroup.position.set(14.3, 3.05, -1.6);

    // Zone 3 Tea Party
    this.teaShiftTarget = 0;
    this.teaShiftOffset = 0;
    this.trunkDoorMat.emissive.set('#000000');

    // Zone 4 Roses, Gardeners & Croquet
    this.rosesRedTarget = st.rosesRed || 0;
    this.rosesRedCurrent = this.rosesRedTarget;
    this._applyRoseTint(this.rosesRedCurrent);
    if (st.gardenersMode === 'hidden_in_pot') {
      this.gardeners.forEach((g) => {
        g.visible = false;
        g.position.set(42.2, 0.25, 1.1);
      });
    } else {
      this.gardeners.forEach((g, i) => {
        g.visible = true;
        g.position.set(39.4 + i * 1.1, 0, 0.2 + (i % 2) * 0.45);
      });
    }

    // Queen & King placement
    if (st.queenMode === 'croquet') {
      this.queenActor.visible = true;
      this.kingActor.visible = true;
      this.queenActor.position.set(46.4, 0, 0.6);
      this.kingActor.position.set(48.0, 0, -0.4);
    } else if (st.queenMode === 'court') {
      this.queenActor.visible = true;
      this.kingActor.visible = true;
      this.queenActor.position.set(59.2, 0.65, -2.9);
      this.kingActor.position.set(57.0, 0.65, -2.9);
    } else {
      this.queenActor.visible = false;
      this.kingActor.visible = false;
    }

    // Zone 5 Courtroom & Jury Box reset
    this.juryTipped = false;
    this.juryBoxGroup.rotation.z = 0;
    this.cardsSwirlTarget = st.cardsSwirl || 0;
    this.cardsSwirlStrength = this.cardsSwirlTarget;
    this.leavesTarget = st.leavesMode || 0;
    this.leavesStrength = this.leavesTarget;

    // Moon hidden until Ch 12 starry night cue!
    if (sceneIndex < 11) {
      this.moonGroup.visible = false;
      this.moonMat.opacity = 0;
    }

    // Re-lock chapter-gated props when jumping backwards so story never spoils ahead
    if (sceneIndex < 1) {
      this.unlockedFlags.delete('white_rabbit');
      this.unlockedFlags.delete('rabbit_hole');
    }
    if (sceneIndex < 2) this.unlockedFlags.delete('rose_mini_door');
    if (sceneIndex < 3) {
      this.unlockedFlags.delete('tears_pool');
      this.unlockedFlags.delete('dodo_bird');
    }
    if (sceneIndex < 5) this.unlockedFlags.delete('cheshire_cat');
    if (sceneIndex < 6) {
      this.unlockedFlags.delete('six_clock_watch');
      this.unlockedFlags.delete('trunk_secret_door');
    }
    if (sceneIndex < 7) this.unlockedFlags.delete('giant_flowerpot');
    if (sceneIndex < 9) this.unlockedFlags.delete('jam_tarts_tray');
    if (sceneIndex < 11) this.unlockedFlags.delete('moon_lantern');
  }

  _applyRoseTint(t) {
    const white = new THREE.Color('#fbf5e8');
    const red = new THREE.Color('#d63f4a');
    const c = white.clone().lerp(red, THREE.MathUtils.clamp(t, 0, 1));
    this.roseBlossomMats.forEach((m) => m.color.copy(c));
  }

  executeCue(cue) {
    if (!cue || !cue.type) return;
    switch (cue.type) {
      // Ch 1
      case 'alice_peek_book':
        this.alicePose = 'peek';
        this.aliceTargetRotY = -0.35;
        break;
      case 'alice_drowsy':
        this.alicePose = 'drowsy';
        this.aliceTargetRotY = 0.12;
        break;

      // Ch 2
      case 'rabbit_dash':
        this.unlockedFlags.add('white_rabbit');
        this.whiteRabbit.visible = true;
        this.whiteRabbit.position.set(-17.8, 0, 1.5);
        this.rabbitTargetPos.set(-19.8, 0, 1.3);
        this.rabbitMode = 'dash';
        this._refreshBeacons();
        break;
      case 'rabbit_check_watch':
        this.rabbitMode = 'watch_hop';
        this.spawnSparkleBurst(new THREE.Vector3(-19.8, 1.6, 1.3), 8);
        break;
      case 'alice_chase_rabbit':
        this.unlockedFlags.add('rabbit_hole');
        this.alicePose = 'run';
        this.aliceTargetPos.set(-17.2, 0, 1.0);
        this.rabbitTargetPos.set(-16.4, 0, 0.85);
        this._refreshBeacons();
        break;
      case 'dive_rabbit_hole':
        this.aliceTargetPos.set(-16.4, -1.6, 0.85);
        this.rabbitTargetPos.set(-16.4, -1.8, 0.85);
        this.spawnSparkleBurst(new THREE.Vector3(-16.4, 0.9, 0.85), 14);
        break;

      // Ch 3
      case 'hall_open_door':
        this.unlockedFlags.add('rose_mini_door');
        this.miniDoorPivot.rotation.y = -1.2;
        this.miniDoorLockBadge.visible = false;
        this.goldenKeyMesh.visible = false;
        this.aliceTargetPos.set(-6.0, 0, -2.5);
        this.spawnSparkleBurst(new THREE.Vector3(-6.0, 1.0, -4.0), 12);
        this._refreshBeacons();
        break;
      case 'hall_door_auto_lock':
        this.goldenKeyMesh.visible = true;
        this.miniDoorPivot.rotation.y = 0;
        this.miniDoorLockBadge.visible = true;
        this.aliceTargetPos.set(-7.1, 0, 0.4);
        break;
      case 'hall_bottle_glow':
        this.spawnSparkleBurst(new THREE.Vector3(-5.6, 1.9, -0.5), 10);
        break;
      case 'alice_shrink_ten_inch':
        this.aliceTargetScale = 0.36;
        this.aliceTargetPos.set(-6.9, 0, 0.1);
        this.drinkMeBottle.visible = false;
        break;
      case 'alice_eat_cake_grow':
        this.aliceTargetScale = 1.82; // Safely beneath y = 5.15 pendant lamps!
        this.aliceTargetPos.set(-6.9, 0, 0.6);
        this.eatMeCake.visible = false;
        this.spawnSparkleBurst(new THREE.Vector3(-6.9, 2.4, 0.6), 14);
        break;

      // Ch 4
      case 'tears_pool_rise':
        this.unlockedFlags.add('tears_pool');
        this.tearsPoolMesh.visible = true;
        this.tearsTargetLevel = 1.0;
        this._refreshBeacons();
        break;
      case 'rabbit_drop_fan':
        this.whiteRabbit.visible = true;
        this.whiteRabbit.position.set(-3.2, 0, 2.1);
        this.rabbitTargetPos.set(-1.0, 0, 2.4);
        this.spawnSparkleBurst(new THREE.Vector3(-4.0, 1.2, 1.8), 10);
        break;
      case 'alice_fan_splash':
        this.whiteRabbit.visible = false;
        this.aliceTargetScale = 0.48;
        this.aliceTargetPos.set(-4.6, 0.08, 1.2);
        this.spawnSparkleBurst(new THREE.Vector3(-4.6, 0.8, 1.2), 12);
        break;
      case 'animals_swim_ashore':
        this.unlockedFlags.add('dodo_bird');
        this.aliceTargetPos.set(-2.2, 0, 1.4);
        this.dodoActor.visible = true;
        this.poolFriends.forEach((m) => (m.visible = true));
        this._refreshBeacons();
        break;
      case 'animals_celebrate_shore':
        this.aliceTargetPos.set(-1.9, 0, 1.4);
        this.spawnSparkleBurst(new THREE.Vector3(-1.2, 1.4, 1.4), 12);
        break;

      // Ch 5
      case 'alice_walk_to_mushroom':
        this.aliceTargetPos.set(6.8, 0, 0.8);
        break;
      case 'caterpillar_magic_bubbles':
        this.spawnSparkleBurst(new THREE.Vector3(8.6, 4.1, -0.3), 14);
        break;
      case 'mushroom_glow_sides':
        this.mushLeftGlow.material.opacity = 0.78;
        this.mushRightGlow.material.opacity = 0.78;
        this.caterpillarActor.visible = false;
        break;
      case 'alice_normal_size_forest':
        this.aliceTargetScale = 1.0;
        this.aliceTargetPos.set(9.8, 0, 1.1);
        this.mushLeftGlow.material.opacity = 0;
        this.mushRightGlow.material.opacity = 0;
        break;

      // Ch 6
      case 'cheshire_appear_tree':
        this.unlockedFlags.add('cheshire_cat');
        this.cheshireGroup.visible = true;
        this.cheshireGrinOnly = false;
        this.cheshireAlphaTarget = 1.0;
        this._refreshBeacons();
        break;
      case 'signpost_highlight_left':
        this.signLeftMat.emissive.set('#b8892a');
        break;
      case 'signpost_highlight_right':
        this.signRightMat.emissive.set('#b8892a');
        break;
      case 'cheshire_grin_only':
        this.cheshireGroup.visible = true;
        this.cheshireGrinOnly = true;
        this.cheshireAlphaTarget = 0.0;
        break;

      // Ch 7 (9-step strict order + masked trunk portal wipe!)
      case 'tea_no_room':
        this.spawnSparkleBurst(new THREE.Vector3(24.8, 2.2, -1.2), 10);
        break;
      case 'alice_seated_tea':
        this.aliceTargetPos.set(27.6, 0, -1.4);
        this.aliceTargetRotY = -0.3;
        break;
      case 'tea_watch_six':
        this.unlockedFlags.add('six_clock_watch');
        this.spawnSparkleBurst(new THREE.Vector3(29.8, 2.2, -2.0), 10);
        this._refreshBeacons();
        break;
      case 'tea_shift_seats':
        this.teaShiftTarget = 1.05;
        break;
      case 'tea_trunk_portal':
        this.unlockedFlags.add('trunk_secret_door');
        this.trunkDoorMat.emissive.set('#d49a38');
        this._refreshBeacons();
        // Masked warm gold portal transition straight back to clean Zone 1 Hall (zero wild forest pan!)
        this._triggerPortalWipe('gold', () => {
          this.tearsPoolMesh.visible = false;
          this.dodoActor.visible = false;
          this.poolFriends.forEach((m) => (m.visible = false));
          this.drinkMeBottle.visible = false;
          this.eatMeCake.visible = false;
          this.goldenKeyMesh.visible = true;
          this.miniDoorPivot.rotation.y = 0;
          this.miniDoorLockBadge.visible = true;
          this.aliceGroup.position.set(-7.1, 0, 0.8);
          this.aliceTargetPos.set(-7.1, 0, 0.8);
          this.aliceGroup.scale.setScalar(1.0);
          this.aliceTargetScale = 1.0;
          const aspect = window.innerWidth / Math.max(1, window.innerHeight);
          this.setCameraTarget(
            aspect < 0.85
              ? { x: -6.0, y: 8.6, z: 11.2, lookX: -6.0, lookY: 1.5, lookZ: 0.0 }
              : { x: -6.0, y: 10.6, z: 13.8, lookX: -6.0, lookY: 1.5, lookZ: -0.3 },
            { instant: true }
          );
        });
        break;
      case 'hall_key_then_shrink_enter':
        // Step 1: Take golden key & unlock 15-inch rose door first!
        this.goldenKeyMesh.visible = false;
        this.miniDoorLockBadge.visible = false;
        this.miniDoorPivot.rotation.y = -1.25;
        // Step 2: Nibble mushroom to shrink & glide joyfully toward the open rose door!
        this.aliceTargetScale = 0.42;
        this.aliceTargetPos.set(-6.0, 0, -3.5);
        this.spawnSparkleBurst(new THREE.Vector3(-6.0, 1.0, -3.8), 14);
        break;

      // Ch 8
      case 'paint_roses_red':
        this.rosesRedTarget = 1.0;
        this.spawnSparkleBurst(new THREE.Vector3(40.2, 2.7, -1.0), 10);
        break;
      case 'queen_garden_enter':
        this.queenActor.visible = true;
        this.kingActor.visible = true;
        this.queenActor.position.set(44.2, 0, -0.3);
        this.kingActor.position.set(45.6, 0, -1.0);
        break;
      case 'queen_scold_roses':
        this.queenActor.position.set(43.2, 0, -0.2);
        this.spawnSparkleBurst(new THREE.Vector3(43.2, 2.4, -0.2), 8);
        break;
      case 'gardeners_hidden_pot':
        this.unlockedFlags.add('giant_flowerpot');
        this.gardeners.forEach((g) => {
          g.visible = false; // Completely tucked inside terracotta pot with zero clipping!
          g.position.set(42.2, 0.25, 1.1);
        });
        this.aliceTargetPos.set(41.2, 0, 1.4);
        this._refreshBeacons();
        break;

      // Ch 9
      case 'croquet_play':
        this.aliceTargetPos.set(44.5, 0, 1.2);
        break;
      case 'queen_croquet_stomp':
        this.queenActor.position.set(46.2, 0, 0.8);
        break;
      case 'cheshire_croquet_comfort':
        this.unlockedFlags.add('cheshire_cat');
        this.cheshireGroup.position.set(45.0, 3.6, -1.2);
        this.cheshireGroup.visible = true;
        this.cheshireGrinOnly = true;
        this.cheshireAlphaTarget = 0.45;
        this.spawnSparkleBurst(new THREE.Vector3(45.0, 3.8, -1.2), 8);
        this._refreshBeacons();
        break;

      // Ch 10
      case 'court_focus_tarts':
        this.unlockedFlags.add('jam_tarts_tray');
        this.spawnSparkleBurst(new THREE.Vector3(58.0, 1.7, 0.4), 12);
        this._refreshBeacons();
        break;
      case 'court_rabbit_scroll':
        this.spawnSparkleBurst(new THREE.Vector3(56.4, 2.0, -1.5), 10);
        break;
      case 'court_alice_grow':
        // Strictly starts growing ONLY when narration reaches sleeve tightening!
        this.aliceTargetScale = 1.48;
        this.spawnSparkleBurst(new THREE.Vector3(55.2, 2.4, 2.0), 12);
        break;

      // Ch 11
      case 'court_tip_jury':
        this.juryTipped = true;
        break;
      case 'court_help_jury':
        this.juryTipped = false;
        this.spawnSparkleBurst(new THREE.Vector3(61.4, 1.4, 1.2), 8);
        break;
      case 'court_queen_unfair':
        this.alicePose = 'tall_brave';
        break;
      case 'court_cards_swirl':
        this.cardsSwirlTarget = 1.0;
        break;

      // Ch 12 (Bedtime calm wind-down)
      case 'cards_dissolve_to_leaves':
        this._triggerPortalWipe('leaf', () => {
          this.cardsSwirlTarget = 0;
          this.cardsSwirlStrength = 0;
          this.leavesTarget = 1.0;
          this.alicePose = 'nap_lap';
          this.aliceGroup.position.set(-22.5, 0, 0.78);
          this.aliceTargetPos.set(-22.5, 0, 0.78);
        });
        break;
      case 'sister_brush_leaf':
        this.leavesTarget = 0.35;
        this.alicePose = 'wake';
        break;
      case 'alice_share_dream_bubbles':
        this.alicePose = 'happy_share';
        this.aliceTargetPos.set(-22.2, 0, 1.0);
        break;
      case 'riverbank_starry_goodnight':
        this.unlockedFlags.add('moon_lantern');
        this.leavesTarget = 0;
        this.moonGroup.visible = true;
        this.lightTarget.skyTop = '#1f2e4f';
        this.lightTarget.fog.set('#28395e');
        this.lightTarget.sunIntensity = 0.62;
        this.lightTarget.ambientIntensity = 0.52;
        this.lightTarget.starsOpacity = 0.92;
        if (this.canvas && this.canvas.parentElement) {
          this.canvas.parentElement.style.setProperty('--sky-top', '#1e2c4d');
          this.canvas.parentElement.style.setProperty('--sky-bottom', '#3b4e73');
        }
        this._refreshBeacons();
        break;
      default:
        break;
    }
  }

  _onPropEffect(id, worldPos) {
    if (id === 'giant_flowerpot' && this.unlockedFlags.has('giant_flowerpot')) {
      this.potPeekTimer = 1.4;
    } else if (id === 'blue_caterpillar' || id === 'giant_mushroom') {
      this.spawnSmokeBurst(worldPos, 5, true);
    } else if (id === 'mad_tea_table') {
      this.spawnSmokeBurst(worldPos, 4, true);
    }
  }

  _onUpdate(dt) {
    const t = this.elapsed;

    // Smooth Alice locomotion & ground-flush scaling
    this.aliceGroup.position.lerp(this.aliceTargetPos, Math.min(1, dt * 3.8));
    const curS = this.aliceGroup.scale.x;
    const nextS = THREE.MathUtils.lerp(curS, this.aliceTargetScale, Math.min(1, dt * 3.2));
    this.aliceGroup.scale.setScalar(nextS);
    this.aliceGroup.rotation.y = THREE.MathUtils.lerp(this.aliceGroup.rotation.y, this.aliceTargetRotY, Math.min(1, dt * 4));
    const breathe = this.bedtimeCalmActive ? Math.sin(t * 1.1) * 0.02 : Math.sin(t * 2.2) * 0.04;
    this.aliceMesh.position.y = Math.max(0, breathe);

    // White Rabbit locomotion
    if (this.whiteRabbit && this.whiteRabbit.visible) {
      this.whiteRabbit.position.lerp(this.rabbitTargetPos, Math.min(1, dt * 4.2));
      if (this.rabbitMode === 'watch_hop') {
        this.whiteRabbit.position.y = Math.abs(Math.sin(t * 6.5)) * 0.35;
      } else {
        this.whiteRabbit.position.y = 0;
      }
    }

    // Pool of Tears scale
    if (this.tearsPoolMesh && this.tearsPoolMesh.visible) {
      const s = THREE.MathUtils.lerp(this.tearsPoolMesh.scale.x, this.tearsTargetLevel, Math.min(1, dt * 2.5));
      this.tearsPoolMesh.scale.set(s, s, 1);
    }

    // Rose red tint interpolation
    if (Math.abs(this.rosesRedCurrent - this.rosesRedTarget) > 0.005) {
      this.rosesRedCurrent = THREE.MathUtils.lerp(this.rosesRedCurrent, this.rosesRedTarget, Math.min(1, dt * 1.8));
      this._applyRoseTint(this.rosesRedCurrent);
    }

    // Cheshire Cat body fade leaving glowing grin!
    if (this.cheshireGroup && this.cheshireGroup.visible) {
      this.cheshireAlphaCurrent = THREE.MathUtils.lerp(
        this.cheshireAlphaCurrent,
        this.cheshireAlphaTarget,
        Math.min(1, dt * 2.2)
      );
      this.cheshireBodyMesh.material.opacity = this.cheshireAlphaCurrent;
      this.cheshireBodyMesh.visible = this.cheshireAlphaCurrent > 0.03;
      this.cheshireGrinMesh.material.opacity = this.cheshireGrinOnly ? 0.92 : Math.max(0.2, this.cheshireAlphaCurrent);
      this.cheshireGroup.position.y += Math.sin(t * 1.6) * 0.002;
    }

    // Tea party seat shift (stays safely outside table bounds!)
    if (Math.abs(this.teaShiftOffset - this.teaShiftTarget) > 0.01) {
      this.teaShiftOffset = THREE.MathUtils.lerp(this.teaShiftOffset, this.teaShiftTarget, Math.min(1, dt * 2.4));
      this.hatterActor.position.x = 24.0 + this.teaShiftOffset;
      this.marchHareActor.position.x = 25.6 + this.teaShiftOffset;
    }

    // Flowerpot peek-out Easter egg (ONLY after gardeners are safely hidden!)
    if (this.potPeekTimer > 0) {
      this.potPeekTimer = Math.max(0, this.potPeekTimer - dt);
      const lift = Math.sin((this.potPeekTimer / 1.4) * Math.PI) * 0.95;
      this.gardeners.forEach((g, idx) => {
        g.visible = lift > 0.08;
        g.position.set(41.8 + idx * 0.4, 0.25 + lift, 1.1);
      });
    }

    // Croquet hedgehog playful gentle roll
    if (this.hedgehogMesh && this.currentSceneIndex === 8) {
      this.hedgehogMesh.position.x = 1.25 + Math.sin(t * 1.4) * 0.65;
    }

    // Jury box tip & gentle righting
    const targetTip = this.juryTipped ? -0.58 : 0;
    this.juryBoxGroup.rotation.z = THREE.MathUtils.lerp(this.juryBoxGroup.rotation.z, targetTip, Math.min(1, dt * 4.5));

    // Ch 11 Dreamy Floating Card Swirl (soft orbital arcs, gradual deceleration, zero camera-smashing!)
    this.cardsSwirlStrength = THREE.MathUtils.lerp(this.cardsSwirlStrength, this.cardsSwirlTarget, Math.min(1, dt * 1.6));
    const swirlCenter = this.currentSceneIndex === 11 ? new THREE.Vector3(-22.2, 0.5, 0.8) : new THREE.Vector3(56.4, 0.8, 1.2);
    for (const card of this.swirlCards) {
      if (this.cardsSwirlStrength > 0.03) {
        card.visible = true;
        card.userData.angle += dt * card.userData.speed * (0.4 + 0.6 * this.cardsSwirlStrength);
        const r = card.userData.radius;
        card.position.set(
          swirlCenter.x + Math.cos(card.userData.angle) * r,
          swirlCenter.y + card.userData.height + Math.sin(t * 1.6 + card.userData.angle) * 0.35,
          swirlCenter.z + Math.sin(card.userData.angle) * r * 0.65
        );
        card.rotation.set(Math.sin(t + card.userData.angle) * 0.4, card.userData.angle, Math.cos(t * 0.8) * 0.25);
        card.material.opacity = Math.min(0.95, this.cardsSwirlStrength);
      } else {
        card.visible = false;
      }
    }

    // Ch 12 Soft Fluttering Green Paper Leaves
    this.leavesStrength = THREE.MathUtils.lerp(this.leavesStrength, this.leavesTarget, Math.min(1, dt * 1.4));
    for (const leaf of this.greenLeaves) {
      if (this.leavesStrength > 0.03) {
        leaf.visible = true;
        leaf.userData.y -= dt * 0.65;
        if (leaf.userData.y < 0.25) leaf.userData.y = 5.4;
        leaf.position.set(
          -22.2 + leaf.userData.offsetX + Math.sin(t * 1.1 + leaf.userData.phase) * 0.65,
          leaf.userData.y,
          0.4 + leaf.userData.offsetZ
        );
        leaf.rotation.set(0.3, t * 0.7 + leaf.userData.phase, Math.sin(t + leaf.userData.phase) * 0.4);
        leaf.material.opacity = Math.min(0.9, this.leavesStrength);
      } else {
        leaf.visible = false;
      }
    }

    // Bedtime starlight & paper crescent moon fade-in
    if (this.starMat) {
      this.starMat.opacity = this.currentStarsOpacity;
    }
    if (this.moonGroup && this.moonGroup.visible) {
      this.moonMat.opacity = THREE.MathUtils.lerp(this.moonMat.opacity, 0.96, Math.min(1, dt * 1.2));
      this.moonGroup.position.y = 7.6 + Math.sin(t * 0.7) * 0.16;
    }
    if (this.cottageWinMat) {
      this.cottageWinMat.emissiveIntensity = 0.2 + this.currentWindowGlow * 0.9;
    }
  }

  dispose() {
    if (this.portalWipeEl) {
      this.portalWipeEl.remove();
      this.portalWipeEl = null;
    }
    super.dispose();
  }
}
