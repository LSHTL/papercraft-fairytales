// 《灰姑娘》v3 專屬 3D 紙雕舞台（繼承共用 BasePapercraftWorld 引擎）
// 全面落實全部逐章精修：
// - Ch 1: 灰姑娘殘破沾爐灰灰布裙 vs 繼母／繼姐華麗蕾絲寶石禮服
// - Ch 3: 灰姑娘頭頂 3D 忙碌家務回憶氣泡（抹地／洗碗／梳頭）
// - Ch 4: 銀白色花園月光光束＋舞台劇追光＋修復仙女教母正臉樣貌＋先面向灰姑娘、挑南瓜才轉身
// - Ch 5: 3D 流星式金色星光弧線由左至右＋南瓜於金色光柱照耀下變馬車
// - Ch 6: 灰姑娘從馬車下車步行進皇宮＋舞台追光鎖定焦點＋水晶鞋永久不旋轉
// - Ch 7: 保留全部配角不消失＋移動舞台追光＋追出門外時鏡頭同步移到王子身上
// - Ch 8: 開場同 Ch 1 莊園＋3D 真實皇家車隊駛抵莊園、大臣下車走到門前＋說到鎖閣樓灰姑娘才移入閣樓
// - Ch 10: 鏡頭從莊園跟拍王子接灰姑娘同乘馬車駛過長橋赴皇宮＋舞台追光＋睡前靜謐收尾
import * as THREE from '../vendor/three.module.min.js';
import { BasePapercraftWorld } from '../src/engine/BaseWorld.js?v=27';
import { addPaperGrain, addWatercolorBlotches, makeTexture } from '../src/engine/textures.js?v=22';
import {
  wrapPopUp,
  createPaperTree,
  createPaperBush,
  createPaperCloud,
} from '../src/engine/papercraft.js?v=22';

const PAPER_EDGE_COLOR = '#f7eed9';
const INK_COLOR = '#4a3222';
const BOARD_MIN_X = -16;
const BOARD_W = 78;
const BOARD_MIN_Z = -20;
const BOARD_H = 40;

const BRIDGE_X = 28.5;
const BRIDGE_Z = 1.6;
const BRIDGE_SPAN = 6.6;
const BRIDGE_HALF_W = 1.75;

function getRiverCenterX(z) {
  return BRIDGE_X + Math.sin((z - BRIDGE_Z) * 0.17) * 1.45;
}

function getRoadCenterZ(x) {
  if (x < 8) return 1.8 + Math.sin(x * 0.25) * 0.35;
  if (x < 24) return 1.6 + Math.sin((x - 8) * 0.2) * 0.45;
  if (x < 34) return BRIDGE_Z;
  return 1.6 + Math.sin((x - 34) * 0.2) * 0.55;
}

// ==================== HAND-PAINTED WATERCOLOR CANVAS TEXTURES ====================

function createCinderellaGroundTexture() {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const toU = (x) => ((x - BOARD_MIN_X) / BOARD_W) * W;
  const toV = (z) => ((z - BOARD_MIN_Z) / BOARD_H) * H;

  const bg = ctx.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0.0, '#c7cf88');
  bg.addColorStop(0.32, '#b3c67c');
  bg.addColorStop(0.58, '#95b27a');
  bg.addColorStop(1.0, '#9eb784');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  addWatercolorBlotches(
    ctx,
    W,
    H,
    [
      'rgba(246, 230, 174, 0.25)',
      'rgba(128, 162, 96, 0.22)',
      'rgba(176, 198, 224, 0.16)',
      'rgba(232, 186, 182, 0.14)',
    ],
    44,
    314
  );

  // Zone 0: Manor cobblestone courtyard
  ctx.save();
  ctx.fillStyle = '#e6d8bd';
  ctx.beginPath();
  ctx.ellipse(toU(0.2), toV(0.4), 195, 130, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 102, 74, 0.28)';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 42; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt(i / 42) * 168;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(204, 184, 152, 0.45)' : 'rgba(245, 236, 214, 0.5)';
    ctx.beginPath();
    ctx.ellipse(toU(0.2) + Math.cos(a) * r, toV(0.4) + Math.sin(a) * r * 0.65, 14, 9, a * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Zone 1: Pumpkin garden circular bed & rich soil patch
  ctx.save();
  ctx.fillStyle = '#cbb38a';
  ctx.beginPath();
  ctx.ellipse(toU(15.6), toV(0.6), 175, 118, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8b6848';
  ctx.beginPath();
  ctx.ellipse(toU(18.6), toV(-1.6), 88, 56, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#688547';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(toU(18.6), toV(-1.6), 92, 60, 0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Zone 3: Palace royal marble terrace plaza
  ctx.save();
  ctx.fillStyle = '#efe6d4';
  ctx.beginPath();
  ctx.ellipse(toU(42.5), toV(0.2), 235, 165, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(182, 152, 102, 0.48)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(toU(42.5), toV(0.2), 180, 120, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Cobblestone road
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let x = -4; x <= 48; x += 0.6) {
    const u = toU(x);
    const v = toV(getRoadCenterZ(x));
    if (x === -4) ctx.moveTo(u, v);
    else ctx.lineTo(u, v);
  }
  ctx.strokeStyle = '#c8b18c';
  ctx.lineWidth = 66;
  ctx.stroke();
  ctx.strokeStyle = '#ebdec3';
  ctx.lineWidth = 50;
  ctx.stroke();
  ctx.restore();

  // Zone 2: Moonlit curved river
  ctx.save();
  ctx.beginPath();
  for (let z = BOARD_MIN_Z; z <= BOARD_MIN_Z + BOARD_H; z += 0.5) {
    const x = getRiverCenterX(z);
    const u = toU(x);
    const v = toV(z);
    if (z === BOARD_MIN_Z) ctx.moveTo(u, v);
    else ctx.lineTo(u, v);
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d7c89f';
  ctx.lineWidth = 148;
  ctx.stroke();
  ctx.strokeStyle = '#6f9ec4';
  ctx.lineWidth = 122;
  ctx.stroke();
  ctx.strokeStyle = '#97c1df';
  ctx.lineWidth = 76;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 248, 224, 0.55)';
  ctx.lineWidth = 3.2;
  for (let z = -17; z <= 17; z += 1.9) {
    const u = toU(getRiverCenterX(z) + Math.sin(z * 1.4) * 0.45);
    const v = toV(z);
    ctx.beginPath();
    ctx.moveTo(u - 20, v);
    ctx.quadraticCurveTo(u, v - 5, u + 20, v);
    ctx.stroke();
  }
  ctx.restore();

  let seed = 777;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const petalCols = ['#f8d8e0', '#fff3c4', '#c9d9f8', '#f5b5c0'];
  for (let i = 0; i < 160; i++) {
    const fx = BOARD_MIN_X + 4 + rand() * (BOARD_W - 8);
    const fz = BOARD_MIN_Z + 4 + rand() * (BOARD_H - 8);
    if (Math.abs(fx - getRiverCenterX(fz)) < 3.4) continue;
    if (Math.abs(fz - getRoadCenterZ(fx)) < 2.2) continue;
    ctx.fillStyle = petalCols[i % petalCols.length];
    ctx.beginPath();
    ctx.arc(toU(fx), toV(fz), 4 + rand() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  addPaperGrain(ctx, W, H, 13, 99);
  return makeTexture(canvas);
}

function makeStandeeCanvas(drawFn) {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, S);
  return makeTexture(canvas);
}

function drawPaperSilhouette(ctx, drawPath) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = PAPER_EDGE_COLOR;
  ctx.fillStyle = PAPER_EDGE_COLOR;
  ctx.lineWidth = 26;
  drawPath(ctx);
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

// Fixed drawCuteFace: hood is ALWAYS drawn BEHIND the face so Fairy Godmother's kind face is 100% visible!
function drawCuteFace(
  ctx,
  cx,
  cy,
  r = 46,
  { smile = 'warm', hairColor = '#e9bd62', blush = '#f5a5a5', tiara = false, hat = null, sootCheek = false } = {}
) {
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 5;

  // Draw Fairy Godmother's outer lavender cloak hood BEHIND her head & face!
  if (hat === 'hood') {
    ctx.fillStyle = '#9c86cc';
    ctx.beginPath();
    ctx.arc(cx, cy - 2, r + 24, Math.PI * 0.78, Math.PI * 2.22);
    ctx.quadraticCurveTo(cx + r + 22, cy + 46, cx + r + 8, cy + 54);
    ctx.lineTo(cx - r - 8, cy + 54);
    ctx.quadraticCurveTo(cx - r - 22, cy + 46, cx - r - 18, cy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Soft inner hood lining framing her face
    ctx.fillStyle = '#ddd2f5';
    ctx.beginPath();
    ctx.arc(cx, cy - 2, r + 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Back hair
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(cx, cy - 4, r + 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face skin
  const skinG = ctx.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, r);
  skinG.addColorStop(0, '#fff4e8');
  skinG.addColorStop(1, '#f7d2b8');
  ctx.fillStyle = skinG;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bangs
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(cx, cy - 12, r + 2, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(cx + 12, cy - 18, cx, cy - 24);
  ctx.quadraticCurveTo(cx - 16, cy - 14, cx - r, cy - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = blush;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(cx - 24, cy + 12, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 24, cy + 12, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Tiny hearth cinder smudge on cheek for ragged Cinderella!
  if (sootCheek) {
    ctx.fillStyle = 'rgba(72, 68, 66, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx + 18, cy + 18, 9, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clear expressive eyes
  ctx.fillStyle = INK_COLOR;
  for (const dx of [-16, 16]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + 2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + dx - 1.8, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK_COLOR;
  }

  // Mouth
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (smile === 'warm') {
    ctx.arc(cx, cy + 14, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (smile === 'sad') {
    ctx.arc(cx, cy + 24, 8, Math.PI * 1.15, Math.PI * 1.85);
  } else if (smile === 'smirk') {
    ctx.moveTo(cx - 10, cy + 20);
    ctx.quadraticCurveTo(cx + 2, cy + 16, cx + 12, cy + 14);
  } else {
    ctx.arc(cx, cy + 15, 7, 0.2 * Math.PI, 0.8 * Math.PI);
  }
  ctx.stroke();

  // Headpieces drawn ONLY on top of head (never covering face!)
  if (tiara) {
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(cx, cy - r - 10, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe585';
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy - r + 4);
    ctx.lineTo(cx - 12, cy - r - 14);
    ctx.lineTo(cx, cy - r - 22);
    ctx.lineTo(cx + 12, cy - r - 14);
    ctx.lineTo(cx + 24, cy - r + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'kerchief') {
    ctx.fillStyle = '#bab5ae';
    ctx.beginPath();
    ctx.arc(cx, cy - 10, r + 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.quadraticCurveTo(cx, cy - 30, cx - r - 4, cy - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'crown') {
    ctx.fillStyle = '#f5cb5c';
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - r + 8);
    ctx.lineTo(cx - 22, cy - r - 18);
    ctx.lineTo(cx - 8, cy - r - 4);
    ctx.lineTo(cx, cy - r - 22);
    ctx.lineTo(cx + 8, cy - r - 4);
    ctx.lineTo(cx + 22, cy - r - 18);
    ctx.lineTo(cx + 28, cy - r + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'feather_hat') {
    // Lavish aristocratic feather & jewel headdress for Stepmother / Stepsisters!
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.ellipse(cx, cy - r - 2, 38, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7889e';
    ctx.beginPath();
    ctx.ellipse(cx + 24, cy - r - 26, 14, 28, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6ce0d8';
    ctx.beginPath();
    ctx.arc(cx, cy - r - 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'big_bow') {
    ctx.fillStyle = '#ffdf78';
    ctx.beginPath();
    ctx.ellipse(cx - 24, cy - r - 8, 22, 14, -0.3, 0, Math.PI * 2);
    ctx.ellipse(cx + 24, cy - r - 8, 22, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff6d8d';
    ctx.beginPath();
    ctx.arc(cx, cy - r - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

// 5 Unified Cinderella Costumes — Ch 1 'apron' is genuinely tattered grey & cinder-smudged!
function createCinderellaTexture(outfit = 'apron') {
  return makeStandeeCanvas((ctx) => {
    const isBall = outfit === 'gown' || outfit === 'finale_gown';
    const isPink = outfit === 'pink_dress' || outfit === 'pink_dress_torn';
    const isTorn = outfit === 'pink_dress_torn';
    const halfW = isBall ? 152 : isPink ? 124 : 92;

    drawPaperSilhouette(ctx, (c) => {
      c.beginPath();
      c.arc(256, 152, 54, 0, Math.PI * 2);
      c.moveTo(212, 206);
      c.lineTo(256 - halfW, 456);
      c.lineTo(256 + halfW, 456);
      c.lineTo(300, 206);
      c.closePath();
    });

    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 6;

    if (outfit === 'gown' || outfit === 'finale_gown') {
      const g = ctx.createLinearGradient(130, 200, 380, 460);
      if (outfit === 'finale_gown') {
        g.addColorStop(0, '#fffcf2');
        g.addColorStop(0.5, '#f6e7c4');
        g.addColorStop(1, '#d8e9fa');
      } else {
        g.addColorStop(0, '#c8ecff');
        g.addColorStop(0.5, '#7ec2f2');
        g.addColorStop(1, '#4c8ed0');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(222, 204);
      ctx.quadraticCurveTo(132, 310, 108, 452);
      ctx.quadraticCurveTo(256, 480, 404, 452);
      ctx.quadraticCurveTo(380, 310, 290, 204);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = outfit === 'finale_gown' ? '#fff4d2' : '#dcf4ff';
      ctx.beginPath();
      ctx.ellipse(190, 310, 44, 24, -0.2, 0, Math.PI * 2);
      ctx.ellipse(322, 310, 44, 24, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff9d6';
      for (const [sx, sy, sr] of [[184, 378, 7], [258, 406, 9], [326, 370, 7], [224, 434, 6], [296, 430, 6]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#dff6ff';
      ctx.beginPath();
      ctx.ellipse(226, 462, 18, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(286, 462, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isPink) {
      const g = ctx.createLinearGradient(140, 200, 370, 455);
      g.addColorStop(0, isTorn ? '#efc5cf' : '#ffdbe5');
      g.addColorStop(0.55, isTorn ? '#d68ea0' : '#f29cb2');
      g.addColorStop(1, isTorn ? '#b76c81' : '#d86e89');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(220, 204);
      ctx.quadraticCurveTo(156, 312, 134, 452);
      if (isTorn) {
        ctx.lineTo(256, 462);
        ctx.lineTo(318, 428);
        ctx.lineTo(348, 452);
        ctx.lineTo(376, 444);
      } else {
        ctx.quadraticCurveTo(256, 474, 378, 452);
      }
      ctx.quadraticCurveTo(356, 312, 292, 204);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!isTorn) {
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath();
        ctx.roundRect(216, 266, 80, 18, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f57696';
        ctx.beginPath();
        ctx.ellipse(228, 275, 22, 13, -0.25, 0, Math.PI * 2);
        ctx.ellipse(284, 275, 22, 13, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#ea6c88';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(272, 280);
        ctx.quadraticCurveTo(314, 314, 336, 356);
        ctx.stroke();
      }
    } else {
      // TATTERED, DUSTY GREY SERVANT DRESS SMUDGED WITH HEARTH CINDERS (explaining "灰姑娘"!)
      const g = ctx.createLinearGradient(160, 200, 350, 455);
      g.addColorStop(0, '#8d8a86');
      g.addColorStop(0.55, '#6e6b68');
      g.addColorStop(1, '#524f4d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(222, 205);
      ctx.lineTo(166, 444);
      // Ragged frayed jagged hem!
      ctx.lineTo(192, 434);
      ctx.lineTo(222, 454);
      ctx.lineTo(256, 438);
      ctx.lineTo(288, 456);
      ctx.lineTo(316, 434);
      ctx.lineTo(346, 448);
      ctx.lineTo(290, 205);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Worn, dusty grey-beige patched apron
      ctx.fillStyle = '#c8c1b6';
      ctx.beginPath();
      ctx.moveTo(224, 286);
      ctx.lineTo(198, 422);
      ctx.lineTo(234, 412);
      ctx.lineTo(268, 428);
      ctx.lineTo(314, 418);
      ctx.lineTo(288, 286);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Stitched cloth patches on skirt & apron!
      ctx.fillStyle = '#7c766f';
      ctx.strokeStyle = '#4a3d33';
      ctx.lineWidth = 3.5;
      for (const [px, py, pw, ph, rot] of [
        [208, 366, 34, 28, -0.14],
        [292, 344, 30, 26, 0.16],
      ]) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
        ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph);
        ctx.restore();
      }

      // Charcoal / hearth cinder ash smudges on dress & apron!
      ctx.fillStyle = 'rgba(54, 52, 50, 0.48)';
      for (const [ax, ay, rx, ry] of [
        [244, 336, 22, 13],
        [278, 392, 26, 15],
        [214, 412, 18, 12],
        [258, 430, 20, 10],
        [232, 304, 14, 9],
      ]) {
        ctx.beginPath();
        ctx.ellipse(ax, ay, rx, ry, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawCuteFace(ctx, 256, 152, 48, {
      smile: isTorn ? 'sad' : 'warm',
      hairColor: outfit === 'apron' ? '#d8b263' : '#f0c467',
      tiara: isBall,
      hat: outfit === 'apron' ? 'kerchief' : null,
      sootCheek: outfit === 'apron',
    });
  });
}

// Lavish aristocratic outfits for Stepmother & Stepsisters (clear luxury contrast vs Cinderella!)
function createNobleCharacterTexture(role) {
  return makeStandeeCanvas((ctx) => {
    const cfg = {
      stepmother: { dress0: '#9e2b5c', dress1: '#4c1031', trim: '#f8d264', hair: '#5d4a58', smile: 'smirk', wide: 150, hat: 'feather_hat', luxury: true },
      sister1: { dress0: '#ff7fa0', dress1: '#c63b64', trim: '#ffe68c', hair: '#a85a3a', smile: 'smirk', wide: 152, hat: 'big_bow', luxury: true },
      sister2: { dress0: '#96df7c', dress1: '#489652', trim: '#fff08a', hair: '#6b4730', smile: 'smirk', wide: 152, hat: 'feather_hat', luxury: true },
      fairy: { dress0: '#c8b4ec', dress1: '#7e6bb2', trim: '#ffe98a', hair: '#f0ecf7', smile: 'warm', wide: 142, hat: 'hood', luxury: false },
      prince: { dress0: '#fcf6e8', dress1: '#3d588a', trim: '#f5cb5c', hair: '#64442e', smile: 'warm', wide: 96, hat: 'crown', luxury: false },
      herald: { dress0: '#d45a4e', dress1: '#8d2f2b', trim: '#f5cb5c', hair: '#d8d2c6', smile: 'warm', wide: 102, hat: null, luxury: false },
    }[role];

    drawPaperSilhouette(ctx, (c) => {
      c.beginPath();
      c.arc(256, 150, 56, 0, Math.PI * 2);
      c.moveTo(208, 198);
      c.lineTo(256 - cfg.wide, 458);
      c.lineTo(256 + cfg.wide, 458);
      c.lineTo(304, 198);
      c.closePath();
    });

    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 6;
    if (role === 'prince') {
      ctx.fillStyle = cfg.dress1;
      ctx.beginPath();
      ctx.roundRect(204, 336, 44, 122, 10);
      ctx.roundRect(264, 336, 44, 122, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = cfg.dress0;
      ctx.beginPath();
      ctx.roundRect(194, 202, 124, 152, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f5cb5c';
      ctx.beginPath();
      ctx.moveTo(202, 212);
      ctx.lineTo(312, 334);
      ctx.lineTo(294, 348);
      ctx.lineTo(188, 228);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      const g = ctx.createLinearGradient(140, 200, 380, 460);
      g.addColorStop(0, cfg.dress0);
      g.addColorStop(1, cfg.dress1);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(214, 202);
      ctx.quadraticCurveTo(256 - cfg.wide * 0.92, 316, 256 - cfg.wide, 454);
      ctx.quadraticCurveTo(256, 478, 256 + cfg.wide, 454);
      ctx.quadraticCurveTo(256 + cfg.wide * 0.92, 316, 298, 202);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lavish ruffled overskirt, gold lace embroidery, puffed shoulders, pearl necklace & jewel brooch!
      if (cfg.luxury) {
        // Puffed aristocratic silk sleeves
        ctx.fillStyle = cfg.dress0;
        ctx.beginPath();
        ctx.arc(192, 232, 32, 0, Math.PI * 2);
        ctx.arc(320, 232, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Scalloped gold-trimmed lace overskirt
        ctx.fillStyle = cfg.trim;
        ctx.beginPath();
        ctx.ellipse(190, 324, 52, 24, -0.22, 0, Math.PI * 2);
        ctx.ellipse(322, 324, 52, 24, 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Gold embroidery border along hem
        ctx.strokeStyle = cfg.trim;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(256 - cfg.wide + 18, 434);
        ctx.quadraticCurveTo(256, 456, 256 + cfg.wide - 18, 434);
        ctx.stroke();

        // Pearl necklace & glittering gem brooch!
        ctx.fillStyle = '#fff9ee';
        ctx.strokeStyle = INK_COLOR;
        ctx.lineWidth = 3;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.arc(256 + i * 11, 208 + Math.abs(i) * -2, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#5ee6e0';
        ctx.beginPath();
        ctx.arc(256, 236, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (role === 'fairy') {
        ctx.strokeStyle = '#d9a441';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(324, 290);
        ctx.lineTo(418, 178);
        ctx.stroke();
        ctx.fillStyle = '#ffe97a';
        ctx.strokeStyle = INK_COLOR;
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 28 : 12;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const px = 422 + Math.cos(a) * r;
          const py = 172 + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (role === 'herald') {
        ctx.fillStyle = '#f5cb5c';
        ctx.beginPath();
        ctx.moveTo(316, 240);
        ctx.lineTo(426, 184);
        ctx.lineTo(442, 222);
        ctx.lineTo(322, 258);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    drawCuteFace(ctx, 256, 150, 46, {
      smile: cfg.smile,
      hairColor: cfg.hair,
      hat: cfg.hat,
    });
  });
}

// Chapter 3 Busy Chore Thought Bubble Texture (3 scenes: 'mop' | 'dishes' | 'hair')
function createChoreBubbleTexture(mode = 'mop') {
  const W = 512;
  const H = 360;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Fluffy watercolor cloud bubble
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(140, 165, 92, 0, Math.PI * 2);
  ctx.arc(256, 130, 110, 0, Math.PI * 2);
  ctx.arc(372, 165, 92, 0, Math.PI * 2);
  ctx.arc(210, 215, 78, 0, Math.PI * 2);
  ctx.arc(312, 215, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Clean interior fill over overlap strokes
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.ellipse(256, 170, 186, 102, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trailing little thought dots at bottom
  for (const [dx, dy, r] of [[256, 304, 18], [244, 338, 11]]) {
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (mode === 'mop') {
    // Scrubbing floor: broom + soapy wooden bucket + sparkling bubbles!
    ctx.strokeStyle = '#9a683e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(150, 95);
    ctx.lineTo(235, 222);
    ctx.stroke();
    ctx.fillStyle = '#e6be60';
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(212, 198);
    ctx.lineTo(258, 192);
    ctx.lineTo(276, 246);
    ctx.lineTo(194, 248);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wooden bucket with bubbly water
    ctx.fillStyle = '#b48254';
    ctx.beginPath();
    ctx.moveTo(295, 160);
    ctx.lineTo(368, 160);
    ctx.lineTo(356, 244);
    ctx.lineTo(306, 244);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a8e0ff';
    for (const [bx, by, br] of [[316, 142, 16], [344, 134, 13], [362, 118, 10], [286, 132, 10]]) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (mode === 'dishes') {
    // Washing stacked plates & soapy foam!
    ctx.fillStyle = '#f2f6fa';
    ctx.strokeStyle = INK_COLOR;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(225, 228 - i * 24, 62, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.roundRect(306, 152, 62, 46, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#bfe8ff';
    for (const [bx, by, br] of [[292, 132, 16], [332, 118, 14], [368, 136, 12]]) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Helping stepsisters: hairbrush + ribbon + silk gown!
    ctx.fillStyle = '#ff9cb5';
    ctx.strokeStyle = INK_COLOR;
    ctx.beginPath();
    ctx.moveTo(222, 128);
    ctx.lineTo(182, 242);
    ctx.lineTo(278, 242);
    ctx.lineTo(242, 128);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Golden hairbrush
    ctx.fillStyle = '#f5cb5c';
    ctx.beginPath();
    ctx.ellipse(332, 148, 34, 24, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(322, 168, 16, 68, 8);
    ctx.fill();
    ctx.stroke();
  }
  return makeTexture(c);
}

function createCuteMouseTexture() {
  return makeStandeeCanvas((ctx) => {
    drawPaperSilhouette(ctx, (c) => {
      c.beginPath();
      c.arc(204, 176, 52, 0, Math.PI * 2);
      c.arc(308, 176, 52, 0, Math.PI * 2);
      c.arc(256, 296, 114, 0, Math.PI * 2);
    });
    for (const ex of [204, 308]) {
      ctx.fillStyle = '#c8b29b';
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex, 176, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f6b8bc';
      ctx.beginPath();
      ctx.arc(ex, 180, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d4bfaa';
    ctx.beginPath();
    ctx.arc(256, 298, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e56f64';
    ctx.beginPath();
    ctx.arc(256, 336, 78, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(224, 272, 9, 0, Math.PI * 2);
    ctx.arc(288, 272, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f28c96';
    ctx.beginPath();
    ctx.ellipse(256, 296, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

function createBluebirdTexture() {
  return makeStandeeCanvas((ctx) => {
    drawPaperSilhouette(ctx, (c) => {
      c.beginPath();
      c.ellipse(256, 276, 118, 92, -0.1, 0, Math.PI * 2);
      c.arc(326, 206, 62, 0, Math.PI * 2);
    });
    const g = ctx.createRadialGradient(240, 230, 20, 256, 270, 140);
    g.addColorStop(0, '#9bd6fa');
    g.addColorStop(1, '#4b8ec9');
    ctx.fillStyle = g;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(250, 276, 112, 86, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5df';
    ctx.beginPath();
    ctx.ellipse(268, 304, 68, 48, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#73b5ea';
    ctx.beginPath();
    ctx.arc(326, 206, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6bc4f';
    ctx.beginPath();
    ctx.moveTo(376, 198);
    ctx.lineTo(418, 212);
    ctx.lineTo(376, 224);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(342, 198, 8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function createWhiteHorseTexture() {
  return makeStandeeCanvas((ctx) => {
    drawPaperSilhouette(ctx, (c) => {
      c.beginPath();
      c.ellipse(230, 286, 128, 72, 0, 0, Math.PI * 2);
      c.ellipse(342, 194, 58, 74, -0.35, 0, Math.PI * 2);
      c.roundRect(140, 326, 36, 124, 12);
      c.roundRect(290, 326, 36, 124, 12);
    });
    ctx.fillStyle = '#fdfaf2';
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 6;
    for (const lx of [146, 194, 276, 316]) {
      ctx.beginPath();
      ctx.roundRect(lx, 320, 28, 126, 10);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(232, 284, 120, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(298, 260);
    ctx.quadraticCurveTo(324, 166, 366, 152);
    ctx.lineTo(418, 186);
    ctx.quadraticCurveTo(382, 228, 344, 294);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e5b248';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(212, 228);
    ctx.lineTo(298, 288);
    ctx.stroke();
    ctx.fillStyle = '#a8d5f7';
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(358, 134, 22, 34, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(366, 178, 6.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function createManorWallTexture(withDoor = true) {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f5ebd8');
  g.addColorStop(1, '#e2cfb4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  addWatercolorBlotches(ctx, W, H, ['rgba(202, 166, 132, 0.16)', 'rgba(255, 250, 236, 0.28)'], 18, 55);
  ctx.fillStyle = '#d4bfa0';
  ctx.fillRect(0, H * 0.48, W, 16);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  const drawWin = (wx, wy, ww, wh) => {
    ctx.fillStyle = '#53627a';
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, wh, [ww * 0.45, ww * 0.45, 4, 4]);
    ctx.fill();
    ctx.strokeStyle = '#fff5df';
    ctx.lineWidth = 6;
    ctx.stroke();
  };
  drawWin(64, 72, 92, 118);
  drawWin(356, 72, 92, 118);
  if (withDoor) {
    drawWin(64, 294, 88, 108);
    drawWin(360, 294, 88, 108);
    ctx.fillStyle = '#7e523a';
    ctx.beginPath();
    ctx.roundRect(198, 272, 116, 232, [58, 58, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  addPaperGrain(ctx, W, H, 10, 21);
  return makeTexture(c);
}

function createPalaceWallTexture() {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#fcf7ea');
  g.addColorStop(1, '#e9dcc4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (const wx of [66, 198, 330]) {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.roundRect(wx, 110, 116, 250, [58, 58, 6, 6]);
    ctx.fill();
    ctx.strokeStyle = '#caa04e';
    ctx.lineWidth = 7;
    ctx.stroke();
  }
  addPaperGrain(ctx, W, H, 9, 44);
  return makeTexture(c);
}

function createClockDialTexture() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff9e6';
  ctx.beginPath();
  ctx.arc(128, 128, 116, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4a648';
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.fillStyle = '#4a3222';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90, i % 3 === 0 ? 7 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTexture(c);
}

// ==================== 3D PAPERCRAFT WORLD CLASS (v3) ====================

export class CinderellaWorld extends BasePapercraftWorld {
  constructor(canvas, opts = {}) {
    super(canvas, { ...opts, autoInit: false });

    this.actors = {};
    this.cinderellaTextures = {};
    this.choreTextures = {};
    this.windowGlowMats = [];
    this.lanternGlowMats = [];
    this.atticGlowMat = null;
    this.atticDoorPivot = null;
    this.manorLeftDoor = null;
    this.manorRightDoor = null;
    this.manorParlorOpen = 0;
    this.targetManorOpen = 0;

    this.palaceLeftDoor = null;
    this.palaceRightDoor = null;
    this.palaceRoofGroup = null;
    this.palaceBallroomOpen = 0;
    this.targetPalaceOpen = 0;

    this.clockSilhouette = null;
    this.clockSilhouetteGlowMat = null;
    this.clockForeshadowPulse = 0;
    this.clockMinuteHand = null;
    this.clockHourHand = null;
    this.targetClockHour = 9;
    this.currentClockHour = 9;

    // Theatrical Stage Spotlights + Garden Silver Moonbeams + Ch 5 Shooting-Star Arc + Pumpkin Glow + Ch 3 Chore Bubble + Ch 8 Royal Convoy!
    this.stageSpotGroup = null;
    this.stageSpotLight = null;
    this.stageSpotTarget = new THREE.Vector3(0, 0, 0);
    this.stageSpotTrackActor = null;
    this.stageSpotEnabled = false;
    this.stageSpotWideGroup = null;
    this.dualGardenSpotlights = false;
    this.cinSpotGroup = null;
    this.fairySpotGroup = null;

    this.moonBeamGroup = null;
    this.meteorArcGroup = null;
    this.meteorState = null;
    this.pumpkinGlowBeam = null;
    this.pumpkinGlowTimer = 0;

    this.choreBubble = null;
    this.choreBubbleActive = false;
    this.choreBubbleTimer = 0;
    this.choreBubbleIdx = 0;

    this.royalConvoyGroup = null;
    this.convoyWheels = [];
    this.convoyAnim = null;

    this.pumpkinMesh = null;
    this.carriageGroup = null;
    this.carriageWheels = [];
    this.horsesGroup = null;
    this.slipperGroup = null;
    this.secondSlipperMesh = null;
    this.slipperState = 'hidden';

    this.chimneyTop = new THREE.Vector3(1.1, 5.4, -3.4);
    this.fountainOrigin = new THREE.Vector3(14.8, 1.5, -2.0);

    this.carriageMode = 'pumpkin';
    this.carriageProgress = 0;
    this.ch10JourneyActive = false;
    this.ch10JourneyProgress = 0;
    this.cinderellaDancing = false;
    this.cinderellaStairWalk = null;
    this.waltzActive = false;
    this.waltzTime = 0;
    this.petalTimer = 0;
    this.smokeTimer = 0;
    this.petalsActive = false;
    this.animalsCelebrate = false;
    this.atticUnlockedFlash = 0;

    this._initWorld();
  }

  getTerrainHeight(x, z) {
    const dx = x - BRIDGE_X;
    const dz = z - BRIDGE_Z;
    if (Math.abs(dx) <= BRIDGE_SPAN * 0.5 && Math.abs(dz) <= BRIDGE_HALF_W + 0.5) {
      const t = THREE.MathUtils.clamp((dx + BRIDGE_SPAN * 0.5) / BRIDGE_SPAN, 0, 1);
      return Math.sin(t * Math.PI) * 1.18 + 0.16;
    }
    return 0;
  }

  getBridgeSlope(x, z) {
    const dx = x - BRIDGE_X;
    const dz = z - BRIDGE_Z;
    if (Math.abs(dx) <= BRIDGE_SPAN * 0.5 && Math.abs(dz) <= BRIDGE_HALF_W + 0.5) {
      const t = THREE.MathUtils.clamp((dx + BRIDGE_SPAN * 0.5) / BRIDGE_SPAN, 0, 1);
      return Math.cos(t * Math.PI) * 0.46;
    }
    return 0;
  }

  _makeStandee(tex, { w = 1.7, h = 1.85, interactId = null } = {}) {
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.85,
    });
    const root = new THREE.Group();
    const body = new THREE.Group();
    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate(0, h * 0.48, 0);

    const front = new THREE.Mesh(geo, mat);
    front.position.z = 0.03;
    front.castShadow = true;
    front.receiveShadow = true;

    const back = new THREE.Mesh(geo, mat);
    back.position.z = -0.03;
    back.castShadow = true;

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.3, w * 0.34, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: '#cbb089', roughness: 0.92 })
    );
    base.position.y = 0.04;
    base.receiveShadow = true;

    body.add(front, back);
    root.add(base, body);

    if (interactId) {
      root.userData.interactId = interactId;
      front.userData.interactId = interactId;
      back.userData.interactId = interactId;
    }
    root.userData.body = body;
    root.userData.front = front;
    root.userData.back = back;
    root.userData.targetPos = new THREE.Vector3();
    root.userData.targetRotY = 0;
    root.userData.hopPhase = Math.random() * 6;
    root.userData.bounceBoost = 0;
    root.userData.speed = 5.2;
    root.userData.customY = null;
    return root;
  }

  _buildDiorama() {
    const groundMat = new THREE.MeshStandardMaterial({
      map: createCinderellaGroundTexture(),
      roughness: 0.93,
    });
    const edgeMat = new THREE.MeshStandardMaterial({ color: '#c8a67c', roughness: 0.95 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W, 0.9, BOARD_H), [
      edgeMat, edgeMat, groundMat, edgeMat, edgeMat, edgeMat,
    ]);
    board.position.set(BOARD_MIN_X + BOARD_W * 0.5, -0.45, 0);
    board.receiveShadow = true;
    this.scene.add(board);

    this._buildManorZone();
    this._buildGardenZone();
    this._buildStoneBridge();
    this._buildPalaceZone();
    this._buildActors();
    this._buildTheatricalEffects();
    this._buildRoyalConvoy();
    this._buildSkyElements();
  }

  // Theatrical Stage Spotlights, Silver-White Moonlight Beams, Ch 5 Shooting-Star Arc & Pumpkin Glow, Ch 3 Chore Bubble
  _buildTheatricalEffects() {
    // 1. Primary Moving Theatrical Focus Spotlight (illuminates active hero/speaker clearly!)
    const spotGroup = new THREE.Group();
    const coneMat = new THREE.MeshBasicMaterial({
      color: '#fff6d8',
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 2.35, 9.5, 20, 1, true), coneMat);
    cone.position.y = 4.75;
    const poolMat = new THREE.MeshBasicMaterial({
      color: '#fff3c4',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.25, 24), poolMat);
    pool.rotation.x = -Math.PI * 0.5;
    pool.position.y = 0.06;

    const pLight = new THREE.PointLight('#fff4d4', 2.4, 14, 1.4);
    pLight.position.set(0, 3.8, 1.4);

    spotGroup.add(cone, pool, pLight);
    spotGroup.visible = false;
    this.scene.add(spotGroup);
    this.stageSpotGroup = spotGroup;
    this.stageSpotLight = pLight;

    // 2. Wide Soft Stage Wash Spotlight (keeps all characters gently lit during Ch 6 & Ch 7!)
    const wideGroup = new THREE.Group();
    const wideLight = new THREE.PointLight('#ffe8bd', 1.45, 20, 1.2);
    wideLight.position.set(0, 5.4, 2.0);
    wideGroup.add(wideLight);
    wideGroup.visible = false;
    this.scene.add(wideGroup);
    this.stageSpotWideGroup = wideGroup;

    // 3. Ch 4 & Ch 5 Dedicated Dual Spotlights (ONLY 2 beams: one on Cinderella, one on Fairy Godmother!)
    const makeSingleBeam = (coneColor, poolColor, lightColor) => {
      const grp = new THREE.Group();
      const cMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 1.55, 9.2, 18, 1, true),
        new THREE.MeshBasicMaterial({
          color: coneColor,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      cMesh.position.y = 4.6;
      const pMesh = new THREE.Mesh(
        new THREE.CircleGeometry(1.55, 22),
        new THREE.MeshBasicMaterial({
          color: poolColor,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      pMesh.rotation.x = -Math.PI * 0.5;
      pMesh.position.y = 0.05;
      const ptLight = new THREE.PointLight(lightColor, 1.45, 7.2, 1.8);
      ptLight.position.set(0, 3.2, 1.1);
      grp.add(cMesh, pMesh, ptLight);
      grp.visible = false;
      this.scene.add(grp);
      return grp;
    };
    this.cinSpotGroup = makeSingleBeam('#dcebff', '#d4e8ff', '#e4f0ff');
    this.fairySpotGroup = makeSingleBeam('#fff3c4', '#ffe9a6', '#fff2c2');
    this.moonBeamGroup = null;

    // 4. Ch 5 Shooting-Star Golden Meteor Arc (Left -> Right across Zone 1!)
    const meteorGroup = new THREE.Group();
    const head = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: '#fff8c4' })
    );
    const headGlow = new THREE.PointLight('#ffe57a', 2.6, 10, 1.4);
    meteorGroup.add(head, headGlow);
    // Glowing ribbon arc trail
    const curvePts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      curvePts.push(new THREE.Vector3(THREE.MathUtils.lerp(13.0, 20.5, t), 1.8 + Math.sin(t * Math.PI) * 3.2, -0.2));
    }
    const arcGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 32, 0.09, 8, false);
    const arcMat = new THREE.MeshBasicMaterial({
      color: '#ffe885',
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.meteorRibbon = new THREE.Mesh(arcGeo, arcMat);
    this.meteorRibbon.visible = false;
    this.scene.add(this.meteorRibbon);
    meteorGroup.visible = false;
    this.scene.add(meteorGroup);
    this.meteorArcGroup = meteorGroup;

    // 5. Ch 5 Radiant Golden Beam Bathing Pumpkin During Transformation
    const pBeam = new THREE.Group();
    const pCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 2.2, 8.0, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#ffe27a',
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    pCone.position.y = 4.0;
    const pGlow = new THREE.PointLight('#ffd966', 2.8, 12, 1.3);
    pGlow.position.y = 2.2;
    pBeam.add(pCone, pGlow);
    pBeam.position.set(18.2, 0, -0.6);
    pBeam.visible = false;
    this.scene.add(pBeam);
    this.pumpkinGlowBeam = pBeam;

    // 6. Ch 3 Busy Chore Thought Bubble Floating Above Cinderella!
    this.choreTextures = {
      mop: createChoreBubbleTexture('mop'),
      dishes: createChoreBubbleTexture('dishes'),
      hair: createChoreBubbleTexture('hair'),
    };
    const bubbleMat = new THREE.SpriteMaterial({
      map: this.choreTextures.mop,
      transparent: true,
      depthWrite: false,
    });
    const bubble = new THREE.Sprite(bubbleMat);
    bubble.scale.set(2.55, 1.8, 1);
    bubble.visible = false;
    this.scene.add(bubble);
    this.choreBubble = bubble;
  }

  // Chapter 8 Real 3D Royal Convoy (Royal Coach + Horses + Guards driving up to Manor Gate!)
  _buildRoyalConvoy() {
    const convoy = new THREE.Group();
    const crimsonMat = new THREE.MeshStandardMaterial({ color: '#a82c3e', roughness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f2c95c', roughness: 0.4, metalness: 0.35 });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#fff5df', roughness: 0.75 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.5, 1.45), crimsonMat);
    body.position.set(0, 1.3, 0);
    body.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.24, 1.6), goldMat);
    roof.position.set(0, 2.15, 0);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 6), goldMat);
    crown.position.set(0, 2.48, 0);
    const winF = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.55), creamMat);
    winF.position.set(0, 1.4, 0.74);
    const winB = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.55), creamMat);
    winB.position.set(0, 1.4, -0.74);
    winB.rotation.y = Math.PI;
    convoy.add(body, roof, crown, winF, winB);

    this.convoyWheels = [];
    for (const [wx, wz, r] of [[-0.8, 0.82, 0.52], [-0.8, -0.82, 0.52], [0.82, 0.8, 0.44], [0.82, -0.8, 0.44]]) {
      const wheel = new THREE.Group();
      wheel.position.set(wx, r, wz);
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 8, 16), goldMat));
      for (let s = 0; s < 4; s++) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 1.85, 0.04, 0.04), goldMat);
        sp.rotation.z = (s * Math.PI) / 4;
        wheel.add(sp);
      }
      convoy.add(wheel);
      this.convoyWheels.push(wheel);
    }

    // Two white horses leading the royal convoy (facing LEFT toward Manor Gate!)
    const hTex = createWhiteHorseTexture();
    for (const [hx, hz] of [[-2.35, -0.4], [-2.35, 0.4]]) {
      const h = this._makeStandee(hTex, { w: 1.48, h: 1.38 });
      h.position.set(hx, 0, hz);
      h.rotation.y = Math.PI;
      convoy.add(h);
    }
    // Two royal guards walking alongside the coach
    const gTex = createNobleCharacterTexture('herald');
    for (const [gx, gz] of [[1.95, -0.55], [1.95, 0.55]]) {
      const g = this._makeStandee(gTex, { w: 1.45, h: 1.65 });
      g.position.set(gx, 0, gz);
      g.rotation.y = -0.35;
      convoy.add(g);
    }

    convoy.position.set(17.5, 0, 1.9);
    convoy.visible = false;
    this.scene.add(convoy);
    this.royalConvoyGroup = convoy;
  }

  _buildManorZone() {
    const wallFrontMat = new THREE.MeshStandardMaterial({ map: createManorWallTexture(true), roughness: 0.88 });
    const wallSideMat = new THREE.MeshStandardMaterial({ map: createManorWallTexture(false), roughness: 0.88 });
    const parlorWallMat = new THREE.MeshStandardMaterial({ color: '#f7ebd2', roughness: 0.9 });
    const floorMat = new THREE.MeshStandardMaterial({ color: '#c49664', roughness: 0.88 });
    const slateRoofMat = new THREE.MeshStandardMaterial({ color: '#5b6f8f', roughness: 0.84 });
    const brickMat = new THREE.MeshStandardMaterial({ color: '#b45a46', roughness: 0.9 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#f3e7ce', roughness: 0.9 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#9c6b43', roughness: 0.88 });

    const manor = new THREE.Group();
    const tag = (m, id = 'manor_house') => {
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.interactId = id;
      return m;
    };

    const W = 5.4;
    const H = 3.7;
    const D = 3.6;

    const backWall = tag(new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.16), parlorWallMat));
    backWall.position.set(0, H * 0.5, -D * 0.5);
    const leftWall = tag(new THREE.Mesh(new THREE.BoxGeometry(0.16, H, D), wallSideMat));
    leftWall.position.set(-W * 0.5, H * 0.5, 0);
    const rightWall = tag(new THREE.Mesh(new THREE.BoxGeometry(0.16, H, D), wallSideMat));
    rightWall.position.set(W * 0.5, H * 0.5, 0);
    const parlorFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.1, D - 0.1), floorMat));
    parlorFloor.position.set(0, 0.05, 0);
    const atticFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, D - 0.2), woodMat));
    atticFloor.position.set(-1.5, 2.05, -0.1);
    manor.add(backWall, leftWall, rightWall, parlorFloor, atticFloor);

    for (let s = 0; s < 7; s++) {
      const step = tag(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.95), woodMat));
      step.position.set(-0.35 + s * 0.28, 1.9 - s * 0.29, -0.85);
      manor.add(step);
    }

    const chairMat = new THREE.MeshStandardMaterial({ color: '#c45b6d', roughness: 0.82 });
    const seat = tag(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.72), chairMat));
    seat.position.set(0.35, 0.28, 0.25);
    const chairBack = tag(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.14), chairMat));
    chairBack.position.set(0.35, 0.72, -0.06);
    manor.add(seat, chairBack);

    this.atticDoorPivot = new THREE.Group();
    this.atticDoorPivot.position.set(-0.55, 2.12, -0.4);
    const atticDoor = tag(new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.32, 0.84), woodMat));
    atticDoor.position.set(0, 0.66, 0.42);
    this.atticDoorPivot.add(atticDoor);
    manor.add(this.atticDoorPivot);

    this.manorLeftDoor = new THREE.Group();
    this.manorLeftDoor.position.set(-W * 0.5, 0, D * 0.5);
    const lfMesh = tag(new THREE.Mesh(new THREE.BoxGeometry(W * 0.5, H, 0.14), wallFrontMat));
    lfMesh.position.set(W * 0.25, H * 0.5, 0);
    this.manorLeftDoor.add(lfMesh);

    this.manorRightDoor = new THREE.Group();
    this.manorRightDoor.position.set(W * 0.5, 0, D * 0.5);
    const rfMesh = tag(new THREE.Mesh(new THREE.BoxGeometry(W * 0.5, H, 0.14), wallFrontMat));
    rfMesh.position.set(-W * 0.25, H * 0.5, 0);
    this.manorRightDoor.add(rfMesh);
    manor.add(this.manorLeftDoor, this.manorRightDoor);

    const roof = tag(new THREE.Mesh(new THREE.ConeGeometry(4.0, 1.9, 4), slateRoofMat));
    roof.rotation.y = Math.PI * 0.25;
    roof.position.set(0, H + 0.92, 0);
    manor.add(roof);

    const turret = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 4.4, 8), wallSideMat));
    turret.position.set(-2.95, 2.2, 0.1);
    const turretRoof = tag(new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.65, 8), slateRoofMat));
    turretRoof.position.set(-2.95, 5.2, 0.1);
    manor.add(turret, turretRoof);

    this.atticGlowMat = new THREE.MeshBasicMaterial({ color: '#ffe082', transparent: true, opacity: 0.25 });
    const atticWin = tag(new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.78), this.atticGlowMat));
    atticWin.position.set(-2.95, 3.55, 1.15);
    manor.add(atticWin);

    const chimney = tag(new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.1, 0.74), brickMat), 'hearth_chimney');
    chimney.position.set(1.7, H + 1.1, -0.4);
    const chimRim = tag(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.92), trimMat), 'hearth_chimney');
    chimRim.position.set(1.7, H + 2.2, -0.4);
    manor.add(chimney, chimRim);

    const manorPop = wrapPopUp(manor, { zone: 0, delay: 0.08, sway: 0 });
    manorPop.position.set(-0.6, 0, -2.8);
    this._registerPopUp(manorPop);
    this._registerInteractable('manor_house', manorPop, new THREE.Vector3(-2.8, 5.4, 0.8));
    this._registerInteractable('hearth_chimney', chimney, new THREE.Vector3(1.1, 6.2, -3.2));
    this.chimneyTop.set(1.1, 6.1, -3.2);

    const gate = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: '#3b4252', roughness: 0.65, metalness: 0.25 });
    const roseMat = new THREE.MeshStandardMaterial({ color: '#f398a6', roughness: 0.85 });
    for (const sx of [-1.45, 1.45]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.3, 0.32), trimMat);
      pillar.position.set(sx, 1.15, 0);
      pillar.castShadow = true;
      pillar.userData.interactId = 'manor_gate';
      gate.add(pillar);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.07, 8, 18, Math.PI), ironMat);
    arch.position.set(0, 2.15, 0);
    arch.userData.interactId = 'manor_gate';
    gate.add(arch);
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * Math.PI;
      const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), roseMat);
      rose.position.set(Math.cos(a) * 1.48, 2.18 + Math.sin(a) * 1.48, 0.08);
      rose.userData.interactId = 'manor_gate';
      gate.add(rose);
    }
    const gatePop = wrapPopUp(gate, { zone: 0, delay: 0.16, sway: 0.01 });
    gatePop.position.set(5.6, 0, 2.0);
    gatePop.rotation.y = Math.PI * 0.45;
    this._registerPopUp(gatePop);
    this._registerInteractable('manor_gate', gatePop, new THREE.Vector3(0, 3.6, 0));

    const bluebird = this._makeStandee(createBluebirdTexture(), { w: 1.15, h: 1.15, interactId: 'bluebird_perch' });
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 1.5, 8),
      new THREE.MeshStandardMaterial({ color: '#7b5539', roughness: 0.9 })
    );
    branch.position.y = 0.75;
    bluebird.position.set(0, 1.4, 0);
    const perchGroup = new THREE.Group();
    perchGroup.add(branch, bluebird);
    perchGroup.userData.interactId = 'bluebird_perch';
    const perchPop = wrapPopUp(perchGroup, { zone: 0, delay: 0.22, sway: 0.03 });
    perchPop.position.set(3.2, 0, -1.6);
    this._registerPopUp(perchPop);
    this._registerInteractable('bluebird_perch', perchPop, new THREE.Vector3(0, 2.6, 0));
    this.actors.bluebird = bluebird;

    for (const [tx, tz, v, sc, d] of [
      [-6.8, -5.2, 'blossom', 1.2, 0.06],
      [-5.6, 4.4, 'meadow', 1.0, 0.14],
      [4.0, -5.8, 'blossom', 1.15, 0.12],
      [6.4, -4.4, 'meadow', 0.95, 0.18],
      [-7.8, 0.8, 'blossom', 1.05, 0.1],
    ]) {
      const t = createPaperTree(v, sc, 0, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }
    for (const [bx, bz, fl] of [
      [-4.6, -1.8, true],
      [2.8, -3.6, true],
      [-2.2, 4.4, true],
      [4.2, 4.4, false],
    ]) {
      const b = createPaperBush(fl, 0.95, 0, 0.2);
      b.position.set(bx, 0, bz);
      this._registerPopUp(b);
    }
  }

  _buildGardenZone() {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#dfd6c7', roughness: 0.86 });
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#9ad0f0',
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.86,
    });

    const fountain = new THREE.Group();
    const tagF = (m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.interactId = 'stone_fountain';
      return m;
    };
    const basin = tagF(new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.35, 0.45, 14), stoneMat));
    basin.position.y = 0.22;
    const pool = tagF(new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.12, 14), waterMat));
    pool.position.y = 0.42;
    const stem = tagF(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.2, 10), stoneMat));
    stem.position.y = 0.92;
    const topBowl = tagF(new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.45, 0.3, 12), stoneMat));
    topBowl.position.y = 1.48;
    const finial = tagF(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), waterMat));
    finial.position.y = 1.78;
    fountain.add(basin, pool, stem, topBowl, finial);

    const fountainPop = wrapPopUp(fountain, { zone: 1, delay: 0.1, sway: 0 });
    fountainPop.position.set(14.8, 0, -2.0);
    this._registerPopUp(fountainPop);
    this._registerInteractable('stone_fountain', fountainPop, new THREE.Vector3(0, 2.3, 0));

    const pumpkinGroup = new THREE.Group();
    const pumpMat = new THREE.MeshStandardMaterial({ color: '#ec8b38', roughness: 0.78 });
    const pumpRibMat = new THREE.MeshStandardMaterial({ color: '#d97324', roughness: 0.82 });
    const stemMat = new THREE.MeshStandardMaterial({ color: '#5c7c41', roughness: 0.88 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), i % 2 === 0 ? pumpMat : pumpRibMat);
      lobe.scale.set(0.62, 0.82, 1.0);
      lobe.rotation.y = a;
      lobe.position.y = 0.76;
      lobe.castShadow = true;
      lobe.userData.interactId = 'pumpkin_patch';
      pumpkinGroup.add(lobe);
    }
    const pStem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.42, 8), stemMat);
    pStem.position.set(0, 1.62, 0);
    pStem.rotation.z = 0.22;
    pStem.userData.interactId = 'pumpkin_patch';
    pumpkinGroup.add(pStem);

    const pumpkinPop = wrapPopUp(pumpkinGroup, { zone: 1, delay: 0.14, sway: 0.01 });
    pumpkinPop.position.set(18.4, 0, -1.5);
    this._registerPopUp(pumpkinPop);
    this._registerInteractable('pumpkin_patch', pumpkinPop, new THREE.Vector3(0, 2.1, 0));
    this.pumpkinMesh = pumpkinPop;

    this._buildGoldenCarriageAndHorses();

    for (const [tx, tz, v, sc, d] of [
      [11.2, -5.8, 'blossom', 1.15, 0.08],
      [16.8, -6.2, 'meadow', 1.2, 0.12],
      [21.6, -5.2, 'blossom', 1.05, 0.16],
      [12.4, 5.2, 'meadow', 1.0, 0.18],
      [20.4, 5.0, 'blossom', 1.1, 0.2],
    ]) {
      const t = createPaperTree(v, sc, 1, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }
    for (const [bx, bz, fl] of [
      [12.4, -3.2, true],
      [17.4, -3.8, true],
      [21.0, -2.6, false],
      [15.4, 4.2, true],
    ]) {
      const b = createPaperBush(fl, 0.95, 1, 0.22);
      b.position.set(bx, 0, bz);
      this._registerPopUp(b);
    }
  }

  _buildGoldenCarriageAndHorses() {
    const carriage = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f3cb68', roughness: 0.42, metalness: 0.35 });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#fff4d4', roughness: 0.75 });
    const cabinGlow = new THREE.MeshBasicMaterial({ color: '#ffe58c', transparent: true, opacity: 0.85 });
    this.windowGlowMats.push(cabinGlow);

    const tagC = (m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.interactId = 'pumpkin_carriage';
      return m;
    };

    for (let i = 0; i < 6; i++) {
      const rib = tagC(new THREE.Mesh(new THREE.SphereGeometry(1.18, 12, 10), i % 2 === 0 ? goldMat : creamMat));
      rib.scale.set(0.75, 0.9, 1.05);
      rib.rotation.y = (i / 6) * Math.PI;
      rib.position.set(0, 1.48, 0);
      carriage.add(rib);
    }
    const winFront = tagC(new THREE.Mesh(new THREE.CircleGeometry(0.46, 16), cabinGlow));
    winFront.position.set(0, 1.54, 1.15);
    const winBack = tagC(new THREE.Mesh(new THREE.CircleGeometry(0.46, 16), cabinGlow));
    winBack.position.set(0, 1.54, -1.15);
    winBack.rotation.y = Math.PI;
    carriage.add(winFront, winBack);

    const crown = tagC(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 6), goldMat));
    crown.position.set(0, 2.75, 0);
    carriage.add(crown);

    const chassis = tagC(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 1.5), goldMat));
    chassis.position.set(0, 0.56, 0);
    carriage.add(chassis);

    this.carriageWheels = [];
    for (const [wx, wz, r] of [[-0.85, 0.88, 0.58], [-0.85, -0.88, 0.58], [0.92, 0.84, 0.46], [0.92, -0.84, 0.46]]) {
      const wheel = new THREE.Group();
      wheel.position.set(wx, r, wz);
      const rim = tagC(new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 18), goldMat));
      wheel.add(rim);
      for (let s = 0; s < 4; s++) {
        const spoke = tagC(new THREE.Mesh(new THREE.BoxGeometry(r * 1.9, 0.04, 0.04), goldMat));
        spoke.rotation.z = (s * Math.PI) / 4;
        wheel.add(spoke);
      }
      carriage.add(wheel);
      this.carriageWheels.push(wheel);
    }

    carriage.position.set(17.8, 0, 1.5);
    carriage.visible = false;
    this.scene.add(carriage);
    this.carriageGroup = carriage;
    this._registerInteractable('pumpkin_carriage', carriage, new THREE.Vector3(0, 3.0, 0));

    const horsesGroup = new THREE.Group();
    const horseTex = createWhiteHorseTexture();
    for (const [hx, hz] of [[2.5, -0.45], [2.5, 0.45], [4.0, -0.45], [4.0, 0.45]]) {
      const h = this._makeStandee(horseTex, { w: 1.55, h: 1.45, interactId: 'white_horses' });
      h.position.set(hx, 0, hz);
      horsesGroup.add(h);
    }
    horsesGroup.position.copy(carriage.position);
    horsesGroup.visible = false;
    this.scene.add(horsesGroup);
    this.horsesGroup = horsesGroup;
    this._registerInteractable('white_horses', horsesGroup, new THREE.Vector3(3.2, 2.0, 0));
  }

  _buildStoneBridge() {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#ddd4c5', roughness: 0.88 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#e9dfc9', roughness: 0.86 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#394154', roughness: 0.65 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: '#ffd978', transparent: true, opacity: 0.4 });
    this.lanternGlowMats.push(lanternMat);

    const group = new THREE.Group();
    const segments = 11;
    const segLen = BRIDGE_SPAN / segments;
    const width = BRIDGE_HALF_W * 2;

    for (let i = 0; i < segments; i++) {
      const t = (i + 0.5) / segments;
      const x = (t - 0.5) * BRIDGE_SPAN;
      const archH = Math.sin(t * Math.PI) * 1.18;
      const slope = Math.cos(t * Math.PI) * 0.46;

      const plank = new THREE.Mesh(new THREE.BoxGeometry(segLen * 1.1, 0.2, width), [
        stoneMat, stoneMat, deckMat, stoneMat, stoneMat, stoneMat,
      ]);
      plank.position.set(x, archH + 0.08, 0);
      plank.rotation.z = slope;
      plank.castShadow = true;
      plank.receiveShadow = true;
      plank.userData.interactId = 'stone_bridge';
      group.add(plank);

      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen * 1.14, 0.36, 0.16), stoneMat);
        rail.position.set(x, archH + 0.36, side * (BRIDGE_HALF_W - 0.08));
        rail.rotation.z = slope;
        rail.castShadow = true;
        rail.userData.interactId = 'stone_bridge';
        group.add(rail);

        if (i === 1 || i === 5 || i === 9) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 6), ironMat);
          post.position.set(x, archH + 0.92, side * (BRIDGE_HALF_W - 0.08));
          const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), lanternMat);
          lamp.position.set(x, archH + 1.44, side * (BRIDGE_HALF_W - 0.08));
          post.userData.interactId = 'stone_bridge';
          lamp.userData.interactId = 'stone_bridge';
          group.add(post, lamp);
        }
      }
    }

    const bridgePop = wrapPopUp(group, { zone: 2, delay: 0.06, sway: 0 });
    bridgePop.position.set(BRIDGE_X, 0, BRIDGE_Z);
    this._registerPopUp(bridgePop);
    this._registerInteractable('stone_bridge', bridgePop, new THREE.Vector3(0, 2.7, 0));
  }

  _buildPalaceZone() {
    const wallMat = new THREE.MeshStandardMaterial({ map: createPalaceWallTexture(), roughness: 0.84 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: '#f7f0e2', roughness: 0.86 });
    const ballroomFloorMat = new THREE.MeshStandardMaterial({ color: '#ebd2a4', roughness: 0.45, metalness: 0.12 });
    const spireBlueMat = new THREE.MeshStandardMaterial({ color: '#587eb5', roughness: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f2c95c', roughness: 0.45, metalness: 0.35 });
    const flagMat = new THREE.MeshStandardMaterial({ color: '#e57c8c', roughness: 0.8, side: THREE.DoubleSide });
    const ballroomGlow = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.65 });
    this.windowGlowMats.push(ballroomGlow);

    // Ch 5 Distant Soft Clock Tower Silhouette
    const silGroup = new THREE.Group();
    const silMat = new THREE.MeshBasicMaterial({ color: '#2b3966', transparent: true, opacity: 0.58 });
    this.clockSilhouetteGlowMat = new THREE.MeshBasicMaterial({ color: '#ffe48f', transparent: true, opacity: 0.0 });
    const silTower = new THREE.Mesh(new THREE.BoxGeometry(1.75, 5.8, 0.3), silMat);
    silTower.position.y = 2.9;
    const silSpire = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.1, 4), silMat);
    silSpire.rotation.y = Math.PI * 0.25;
    silSpire.position.y = 6.8;
    const silDial = new THREE.Mesh(new THREE.CircleGeometry(0.68, 18), this.clockSilhouetteGlowMat);
    silDial.position.set(0, 4.75, 0.22);
    silGroup.add(silTower, silSpire, silDial);
    silGroup.position.set(37.4, 0, -5.2);
    silGroup.visible = false;
    this.scene.add(silGroup);
    this.clockSilhouette = silGroup;

    const palace = new THREE.Group();
    const tagP = (m, id = 'palace_castle') => {
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.interactId = id;
      return m;
    };

    const PW = 6.4;
    const PH = 4.4;
    const PD = 4.2;

    for (let s = 0; s < 4; s++) {
      const step = tagP(new THREE.Mesh(new THREE.BoxGeometry(3.8 + s * 0.45, 0.22, 0.55), ivoryMat));
      step.position.set(0, 0.11 + (3 - s) * 0.2, PD * 0.5 + 0.35 + s * 0.48);
      palace.add(step);
    }

    const pBack = tagP(new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.18), wallMat));
    pBack.position.set(0, PH * 0.5, -PD * 0.5);
    const pLeft = tagP(new THREE.Mesh(new THREE.BoxGeometry(0.18, PH, PD), ivoryMat));
    pLeft.position.set(-PW * 0.5, PH * 0.5, 0);
    const pRight = tagP(new THREE.Mesh(new THREE.BoxGeometry(0.18, PH, PD), ivoryMat));
    pRight.position.set(PW * 0.5, PH * 0.5, 0);
    const pFloor = tagP(new THREE.Mesh(new THREE.BoxGeometry(PW - 0.12, 0.16, PD - 0.12), ballroomFloorMat));
    pFloor.position.set(0, 0.08, 0);
    palace.add(pBack, pLeft, pRight, pFloor);

    const chandGroup = new THREE.Group();
    chandGroup.position.set(0, PH - 0.75, -0.1);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), goldMat);
    rod.position.y = 0.4;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 8, 18), goldMat);
    ring.rotation.x = Math.PI * 0.5;
    chandGroup.add(rod, ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), ballroomGlow);
      bulb.position.set(Math.cos(a) * 0.85, 0.12, Math.sin(a) * 0.85);
      chandGroup.add(bulb);
    }
    palace.add(chandGroup);

    this.palaceLeftDoor = new THREE.Group();
    this.palaceLeftDoor.position.set(-PW * 0.5, 0, PD * 0.5);
    const plMesh = tagP(new THREE.Mesh(new THREE.BoxGeometry(PW * 0.5, PH, 0.16), wallMat));
    plMesh.position.set(PW * 0.25, PH * 0.5, 0);
    this.palaceLeftDoor.add(plMesh);

    this.palaceRightDoor = new THREE.Group();
    this.palaceRightDoor.position.set(PW * 0.5, 0, PD * 0.5);
    const prMesh = tagP(new THREE.Mesh(new THREE.BoxGeometry(PW * 0.5, PH, 0.16), wallMat));
    prMesh.position.set(-PW * 0.25, PH * 0.5, 0);
    this.palaceRightDoor.add(prMesh);
    palace.add(this.palaceLeftDoor, this.palaceRightDoor);

    this.palaceRoofGroup = new THREE.Group();
    const centralRoof = tagP(new THREE.Mesh(new THREE.ConeGeometry(2.8, 2.8, 6), spireBlueMat));
    centralRoof.position.set(0, PH + 1.35, 0);
    const finial = tagP(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), goldMat));
    finial.position.set(0, PH + 2.8, 0);
    this.palaceRoofGroup.add(centralRoof, finial);
    palace.add(this.palaceRoofGroup);

    for (const [tx, th, r] of [[-3.6, 5.0, 1.0], [3.6, 5.0, 1.0], [-2.3, 5.8, 0.72], [2.3, 5.8, 0.72]]) {
      const col = tagP(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, th, 10), ivoryMat));
      col.position.set(tx, th * 0.5, -0.4);
      const cap = tagP(new THREE.Mesh(new THREE.ConeGeometry(r * 1.2, 2.1, 10), spireBlueMat));
      cap.position.set(tx, th + 1.02, -0.4);
      const flag = tagP(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), flagMat));
      flag.position.set(tx + 0.35, th + 2.0, -0.4);
      palace.add(col, cap, flag);
    }

    const palacePop = wrapPopUp(palace, { zone: 3, delay: 0.08, sway: 0 });
    palacePop.position.set(42.8, 0, -3.6);
    this._registerPopUp(palacePop);
    this._registerInteractable('palace_castle', palacePop, new THREE.Vector3(0, 7.6, 0));

    const tower = new THREE.Group();
    const tBody = tagP(new THREE.Mesh(new THREE.BoxGeometry(1.85, 6.4, 1.85), ivoryMat), 'clock_tower');
    tBody.position.set(0, 3.2, 0);
    const tRoof = tagP(new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.3, 4), spireBlueMat), 'clock_tower');
    tRoof.rotation.y = Math.PI * 0.25;
    tRoof.position.set(0, 7.5, 0);
    const dialMat = new THREE.MeshBasicMaterial({ map: createClockDialTexture() });
    const dial = tagP(new THREE.Mesh(new THREE.CircleGeometry(0.76, 20), dialMat), 'clock_tower');
    dial.position.set(0, 5.15, 0.95);

    const handMat = new THREE.MeshBasicMaterial({ color: '#3b2416' });
    this.clockHourHand = new THREE.Group();
    this.clockHourHand.position.set(0, 5.15, 0.98);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.02), handMat);
    hMesh.position.y = 0.18;
    this.clockHourHand.add(hMesh);

    this.clockMinuteHand = new THREE.Group();
    this.clockMinuteHand.position.set(0, 5.15, 1.0);
    const mMesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.58, 0.02), handMat);
    mMesh.position.y = 0.25;
    this.clockMinuteHand.add(mMesh);

    tower.add(tBody, tRoof, dial, this.clockHourHand, this.clockMinuteHand);
    const towerPop = wrapPopUp(tower, { zone: 3, delay: 0.16, sway: 0 });
    towerPop.position.set(37.2, 0, -4.4);
    towerPop.rotation.y = 0.12;
    this._registerPopUp(towerPop);
    this._registerInteractable('clock_tower', towerPop, new THREE.Vector3(0, 8.2, 0));

    for (const [tx, tz, v, sc, d] of [
      [35.2, -6.2, 'blossom', 1.15, 0.12],
      [49.0, -5.2, 'blossom', 1.2, 0.16],
      [49.4, 2.2, 'meadow', 1.05, 0.2],
      [36.8, 5.2, 'blossom', 1.0, 0.18],
      [45.6, 5.4, 'meadow', 0.95, 0.22],
    ]) {
      const t = createPaperTree(v, sc, 3, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }
    for (const [bx, bz, fl] of [[38.8, -1.6, true], [47.2, -1.8, true], [41.4, 4.8, true]]) {
      const b = createPaperBush(fl, 1.0, 3, 0.24);
      b.position.set(bx, 0, bz);
      this._registerPopUp(b);
    }
  }

  _buildActors() {
    this.cinderellaTextures = {
      apron: createCinderellaTexture('apron'),
      pink_dress: createCinderellaTexture('pink_dress'),
      pink_dress_torn: createCinderellaTexture('pink_dress_torn'),
      gown: createCinderellaTexture('gown'),
      finale_gown: createCinderellaTexture('finale_gown'),
    };
    const cind = this._makeStandee(this.cinderellaTextures.apron, { w: 1.75, h: 1.95 });
    cind.position.set(-0.3, 0, 1.2);
    this.scene.add(cind);
    this.actors.cinderella = cind;

    const stepmom = this._makeStandee(createNobleCharacterTexture('stepmother'), { w: 1.92, h: 2.18 });
    this.scene.add(stepmom);
    this.actors.stepmother = stepmom;

    const sis1 = this._makeStandee(createNobleCharacterTexture('sister1'), { w: 1.85, h: 2.02 });
    const sis2 = this._makeStandee(createNobleCharacterTexture('sister2'), { w: 1.85, h: 2.02 });
    this.scene.add(sis1, sis2);
    this.actors.sisters = [sis1, sis2];

    const fairy = this._makeStandee(createNobleCharacterTexture('fairy'), {
      w: 1.95,
      h: 2.05,
      interactId: 'fairy_godmother',
    });
    fairy.visible = false;
    this.scene.add(fairy);
    this.actors.fairy = fairy;
    this._registerInteractable('fairy_godmother', fairy, new THREE.Vector3(0, 2.3, 0));

    const prince = this._makeStandee(createNobleCharacterTexture('prince'), { w: 1.75, h: 2.05 });
    prince.visible = false;
    this.scene.add(prince);
    this.actors.prince = prince;

    const herald = this._makeStandee(createNobleCharacterTexture('herald'), {
      w: 1.8,
      h: 2.0,
      interactId: 'royal_herald',
    });
    herald.visible = false;
    this.scene.add(herald);
    this.actors.herald = herald;
    this._registerInteractable('royal_herald', herald, new THREE.Vector3(0, 2.3, 0));

    const miceGroup = new THREE.Group();
    const mouseTex = createCuteMouseTexture();
    for (const [mx, mz, sc] of [[-0.45, 0, 0.72], [0.08, 0.25, 0.66], [0.52, -0.1, 0.64]]) {
      const m = this._makeStandee(mouseTex, { w: 0.9 * sc, h: 0.9 * sc, interactId: 'little_mice' });
      m.position.set(mx, 0, mz);
      miceGroup.add(m);
    }
    miceGroup.userData.interactId = 'little_mice';
    miceGroup.userData.targetPos = new THREE.Vector3(1.1, 0, 1.8);
    miceGroup.position.set(1.1, 0, 1.8);
    this.scene.add(miceGroup);
    this.actors.mice = miceGroup;
    this._registerInteractable('little_mice', miceGroup, new THREE.Vector3(0, 1.2, 0));

    // Glass Slipper — NEVER rotates in any chapter (fixed graceful side profile rotation.y = 0.28)!
    const slipper = new THREE.Group();
    const cushionMat = new THREE.MeshStandardMaterial({ color: '#b83c54', roughness: 0.85 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: '#dcf5ff',
      emissive: '#76c8f5',
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.94,
    });
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 12), cushionMat);
    cushion.position.y = 0.08;
    cushion.userData.interactId = 'glass_slipper';
    this.slipperCushion = cushion;

    const makeShoe = (ox = 0) => {
      const g = new THREE.Group();
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.09), crystalMat);
      heel.position.set(-0.16, 0.26, 0);
      const vamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.16), crystalMat);
      vamp.position.set(0.04, 0.24, 0);
      vamp.rotation.z = -0.22;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), crystalMat);
      gem.position.set(0.2, 0.32, 0);
      heel.userData.interactId = 'glass_slipper';
      vamp.userData.interactId = 'glass_slipper';
      gem.userData.interactId = 'glass_slipper';
      g.add(heel, vamp, gem);
      g.position.x = ox;
      return g;
    };

    const shoe1 = makeShoe(0);
    const shoe2 = makeShoe(0.32);
    shoe2.visible = false;
    this.secondSlipperMesh = shoe2;
    slipper.add(cushion, shoe1, shoe2);
    slipper.rotation.y = 0.28; // Permanent crisp side profile — NEVER rotates!
    slipper.visible = false;
    this.scene.add(slipper);
    this.slipperGroup = slipper;
    this._registerInteractable('glass_slipper', slipper, new THREE.Vector3(0, 1.0, 0));
  }

  _buildSkyElements() {
    for (const [cx, cy, cz, sc, spd] of [
      [-6, 9.2, -10, 1.15, 0.14],
      [10, 10.0, -11, 1.25, 0.12],
      [28, 9.8, -11.5, 1.3, 0.15],
      [46, 10.4, -10.5, 1.2, 0.11],
    ]) {
      const cloud = createPaperCloud(sc);
      cloud.position.set(cx, cy, cz);
      cloud.userData = { baseX: cx, speed: spd };
      this.scene.add(cloud);
      this.clouds.push(cloud);
    }

    const starCount = 260;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = -14 + Math.random() * 76;
      positions[i * 3 + 1] = 8.5 + Math.random() * 14;
      positions[i * 3 + 2] = -14 - Math.random() * 12;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#fff6d1',
      size: 0.28,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.starField = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starField);

    const moonGroup = new THREE.Group();
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 256;
    moonCanvas.height = 256;
    const mctx = moonCanvas.getContext('2d');
    const halo = mctx.createRadialGradient(128, 128, 22, 128, 128, 120);
    halo.addColorStop(0, 'rgba(255, 245, 194, 0.72)');
    halo.addColorStop(1, 'rgba(255, 245, 194, 0)');
    mctx.fillStyle = halo;
    mctx.fillRect(0, 0, 256, 256);
    mctx.fillStyle = '#fff1b8';
    mctx.strokeStyle = '#d4aa54';
    mctx.lineWidth = 6;
    mctx.beginPath();
    mctx.arc(128, 128, 66, 0.45, Math.PI * 1.78, false);
    mctx.arc(154, 118, 52, Math.PI * 1.65, 0.62, true);
    mctx.closePath();
    mctx.fill();
    mctx.stroke();

    this.moonMat = new THREE.MeshBasicMaterial({
      map: makeTexture(moonCanvas),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const moonPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), this.moonMat);
    moonPlane.userData.interactId = 'moon_lantern';
    moonGroup.add(moonPlane);
    moonGroup.position.set(31.5, 11.4, -10.5);
    this.scene.add(moonGroup);
    this.moonGroup = moonGroup;
    this._registerInteractable('moon_lantern', moonGroup, new THREE.Vector3(0, 0.6, 0.6));
  }

  _setCinderellaOutfit(outfit) {
    const tex = this.cinderellaTextures[outfit] || this.cinderellaTextures.apron;
    const c = this.actors.cinderella;
    if (!c) return;
    c.userData.front.material.map = tex;
    c.userData.front.material.needsUpdate = true;
    c.userData.back.material.map = tex;
    c.userData.back.material.needsUpdate = true;
  }

  _placeActor(actor, cfg, immediate = true) {
    if (!actor || !cfg) return;
    actor.visible = cfg.visible !== false;
    actor.userData.customY = typeof cfg.y === 'number' ? cfg.y : null;
    if (cfg.x !== undefined && cfg.z !== undefined) {
      const y = actor.userData.customY !== null ? actor.userData.customY : this.getTerrainHeight(cfg.x, cfg.z);
      actor.userData.targetPos.set(cfg.x, y, cfg.z);
      if (immediate) actor.position.set(cfg.x, y, cfg.z);
    }
    if (cfg.rotY !== undefined) {
      actor.userData.targetRotY = cfg.rotY;
      if (immediate) actor.rotation.y = cfg.rotY;
    }
  }

  _focusStageSpotlight(targetName, fixedVec = null) {
    if (this.dualGardenSpotlights) return; // Ch 4 & Ch 5 strictly use ONLY the 2 beams on Cinderella & Fairy!
    this.stageSpotEnabled = true;
    if (this.stageSpotGroup) this.stageSpotGroup.visible = true;
    this.stageSpotTrackActor = targetName || null;
    if (fixedVec) {
      this.stageSpotTarget.copy(fixedVec);
    } else if (targetName && this.actors[targetName]) {
      this.stageSpotTarget.copy(this.actors[targetName].position);
    } else if (targetName === 'carriage' && this.carriageGroup) {
      this.stageSpotTarget.copy(this.carriageGroup.position);
    }
  }

  _applySlipperState(state) {
    this.slipperState = state || 'hidden';
    if (!this.slipperGroup) return;
    this.slipperGroup.rotation.y = 0.28; // Always keep crisp non-spinning orientation!

    if (this.slipperState === 'hidden') {
      this.slipperGroup.visible = false;
    } else if (this.slipperState === 'worn_pair' || this.slipperState === 'worn_pair_finale') {
      this.slipperGroup.visible = true;
      this.slipperCushion.visible = false;
      this.secondSlipperMesh.visible = true;
      this.slipperGroup.scale.setScalar(0.55);
    } else if (this.slipperState === 'step_right_only') {
      this.slipperGroup.visible = true;
      this.slipperCushion.visible = false;
      this.secondSlipperMesh.visible = false;
      this.slipperGroup.scale.setScalar(1.0);
      this.slipperGroup.position.set(42.2, 0.56, -0.8);
    } else if (this.slipperState === 'prince_hand') {
      this.slipperGroup.visible = true;
      this.slipperCushion.visible = false;
      this.secondSlipperMesh.visible = false;
      this.slipperGroup.scale.setScalar(0.82);
    } else if (this.slipperState === 'minister_cushion') {
      this.slipperGroup.visible = true;
      this.slipperCushion.visible = true;
      this.secondSlipperMesh.visible = false;
      this.slipperGroup.scale.setScalar(0.95);
    } else if (this.slipperState === 'fitted_pair_reveal') {
      this.slipperGroup.visible = true;
      this.slipperCushion.visible = true;
      this.secondSlipperMesh.visible = true;
      this.slipperGroup.scale.setScalar(1.05);
      this.slipperGroup.position.set(0.65, 0.12, 1.35);
    }
    this._refreshBeacons();
  }

  _applyCarriageMode(mode) {
    this.carriageMode = mode;
    if (mode === 'pumpkin') {
      if (this.pumpkinMesh) this.pumpkinMesh.visible = true;
      if (this.carriageGroup) this.carriageGroup.visible = false;
      if (this.horsesGroup) this.horsesGroup.visible = false;
    } else if (mode === 'carriage_only') {
      if (this.pumpkinMesh) this.pumpkinMesh.visible = false;
      if (this.carriageGroup) {
        this.carriageGroup.visible = true;
        this.carriageGroup.position.set(17.6, 0, 1.6);
        this.carriageGroup.rotation.set(0, 0, 0);
      }
      if (this.horsesGroup) this.horsesGroup.visible = false;
    } else if (mode === 'garden_carriage') {
      if (this.pumpkinMesh) this.pumpkinMesh.visible = false;
      if (this.carriageGroup) {
        this.carriageGroup.visible = true;
        this.carriageGroup.position.set(17.6, 0, 1.6);
        this.carriageGroup.rotation.set(0, 0, 0);
      }
      if (this.horsesGroup) {
        this.horsesGroup.visible = true;
        this.horsesGroup.position.set(17.6, 0, 1.6);
        this.horsesGroup.rotation.set(0, 0, 0);
      }
    } else if (mode === 'at_manor') {
      if (this.pumpkinMesh) this.pumpkinMesh.visible = false;
      if (this.carriageGroup) this.carriageGroup.visible = true;
      if (this.horsesGroup) this.horsesGroup.visible = true;
      this._positionCarriageAtX(5.2);
    } else if (mode === 'bridge_to_palace') {
      if (this.pumpkinMesh) this.pumpkinMesh.visible = false;
      this.carriageProgress = 0;
      if (this.carriageGroup) this.carriageGroup.visible = true;
      if (this.horsesGroup) this.horsesGroup.visible = true;
      this._positionCarriageAtX(20.5);
    } else if (mode === 'at_palace') {
      if (this.pumpkinMesh) this.pumpkinMesh.visible = false;
      if (this.carriageGroup) this.carriageGroup.visible = true;
      if (this.horsesGroup) this.horsesGroup.visible = true;
      this._positionCarriageAtX(35.8);
    }
    this._refreshBeacons();
  }

  _positionCarriageAtX(x) {
    const z = getRoadCenterZ(x);
    const y = this.getTerrainHeight(x, z);
    const slope = this.getBridgeSlope(x, z);
    if (this.carriageGroup) {
      this.carriageGroup.position.set(x, y, z);
      this.carriageGroup.rotation.z = slope;
    }
    if (this.horsesGroup) {
      this.horsesGroup.position.set(x, 0, z);
      this.horsesGroup.children.forEach((horse, idx) => {
        const localX = idx < 2 ? 2.4 : 3.9;
        const hx = x + localX;
        const hz = getRoadCenterZ(hx) + (idx % 2 === 0 ? -0.45 : 0.45);
        horse.position.set(localX, this.getTerrainHeight(hx, hz), hz - z);
      });
    }
  }

  _onApplyScene(sceneCfg) {
    this.cinderellaDancing = false;
    this.cinderellaStairWalk = null;
    this.waltzActive = false;
    this.petalsActive = false;
    this.animalsCelebrate = false;
    this.atticUnlockedFlash = 0;
    this.clockForeshadowPulse = 0;
    this.meteorState = null;
    this.pumpkinGlowTimer = 0;
    this.convoyAnim = null;
    this.ch10JourneyActive = false;
    this.ch10JourneyProgress = 0;

    if (this.meteorArcGroup) this.meteorArcGroup.visible = false;
    if (this.meteorRibbon) this.meteorRibbon.visible = false;
    if (this.pumpkinGlowBeam) this.pumpkinGlowBeam.visible = false;
    if (this.royalConvoyGroup) {
      this.royalConvoyGroup.visible = Boolean(sceneCfg.showRoyalConvoy);
      this.royalConvoyGroup.position.set(17.5, 0, 1.9);
    }

    // Ch 3 Chore Thought Bubble
    this.choreBubbleActive = Boolean(sceneCfg.showChoreBubble);
    this.choreBubbleTimer = 0;
    this.choreBubbleIdx = 0;
    if (this.choreBubble) {
      this.choreBubble.visible = this.choreBubbleActive;
      this.choreBubble.material.map = this.choreTextures.mop;
      this.choreBubble.material.needsUpdate = true;
    }

    // Ch 4 & Ch 5 Dual Spotlights Mode (ONLY 2 beams: Cinderella + Fairy Godmother, no extra garden flood!)
    this.dualGardenSpotlights = Boolean(sceneCfg.dualGardenSpotlights);
    if (this.cinSpotGroup) this.cinSpotGroup.visible = false;
    if (this.fairySpotGroup) this.fairySpotGroup.visible = false;

    // Theatrical Stage Spotlights (Ch 6, 7, 10!)
    this.stageSpotEnabled = !this.dualGardenSpotlights && Boolean(sceneCfg.stageSpotlight);
    if (this.stageSpotGroup) this.stageSpotGroup.visible = this.stageSpotEnabled;
    if (this.stageSpotWideGroup) {
      this.stageSpotWideGroup.visible = !this.dualGardenSpotlights && Boolean(sceneCfg.stageWashPos);
      if (sceneCfg.stageWashPos) {
        this.stageSpotWideGroup.position.set(sceneCfg.stageWashPos[0], 0, sceneCfg.stageWashPos[1]);
      }
    }
    this.stageSpotTrackActor = this.dualGardenSpotlights ? null : (sceneCfg.stageSpotlight || null);

    this.targetManorOpen = sceneCfg.manorOpen ? 1 : 0;
    this.targetPalaceOpen = sceneCfg.palaceOpen ? 1 : 0;
    if (this.atticDoorPivot) this.atticDoorPivot.rotation.y = sceneCfg.atticDoorOpen ? 1.35 : 0;

    const zone3Unlocked = (sceneCfg.unlockZones || []).includes(3);
    if (this.clockSilhouette) this.clockSilhouette.visible = Boolean(sceneCfg.showClockSilhouette && !zone3Unlocked);
    if (this.clockSilhouetteGlowMat) this.clockSilhouetteGlowMat.opacity = 0;

    if (sceneCfg.cinderella) {
      this._setCinderellaOutfit(sceneCfg.cinderella.outfit || 'apron');
      this._placeActor(this.actors.cinderella, sceneCfg.cinderella, true);
      if (this.atticGlowMat) this.atticGlowMat.opacity = sceneCfg.cinderella.inAttic ? 0.95 : 0.22;
    }
    this._placeActor(this.actors.stepmother, sceneCfg.stepmother, true);
    if (sceneCfg.sisters) {
      this._placeActor(this.actors.sisters[0], sceneCfg.sisters[0], true);
      this._placeActor(this.actors.sisters[1], sceneCfg.sisters[1], true);
    }
    this._placeActor(this.actors.herald, sceneCfg.herald, true);
    this._placeActor(this.actors.fairy, sceneCfg.fairy, true);
    this._placeActor(this.actors.prince, sceneCfg.prince, true);
    if (sceneCfg.micePos) this._placeActor(this.actors.mice, sceneCfg.micePos, true);
    this._applyCarriageMode(sceneCfg.carriageMode || 'pumpkin');
    this._applySlipperState(sceneCfg.slipperState || 'hidden');
    if (sceneCfg.clockHour !== undefined) this.targetClockHour = sceneCfg.clockHour;

    if (this.dualGardenSpotlights) {
      if (this.cinSpotGroup && this.actors.cinderella) {
        this.cinSpotGroup.visible = this.actors.cinderella.visible;
        this.cinSpotGroup.position.copy(this.actors.cinderella.position);
      }
      if (this.fairySpotGroup && this.actors.fairy) {
        this.fairySpotGroup.visible = this.actors.fairy.visible;
        this.fairySpotGroup.position.copy(this.actors.fairy.position);
      }
    } else if (this.stageSpotTrackActor && this.actors[this.stageSpotTrackActor]) {
      this.stageSpotTarget.copy(this.actors[this.stageSpotTrackActor].position);
      if (this.stageSpotGroup) this.stageSpotGroup.position.copy(this.stageSpotTarget);
    } else if (this.stageSpotTrackActor === 'carriage' && this.carriageGroup) {
      this.stageSpotTarget.copy(this.carriageGroup.position);
      if (this.stageSpotGroup) this.stageSpotGroup.position.copy(this.stageSpotTarget);
    }

    if (this.moonGroup && sceneCfg.camera) {
      this.moonGroup.position.x = THREE.MathUtils.clamp(sceneCfg.camera.lookX + 5.2, 8, 46);
    }
  }

  _onBedtimeCalm() {
    this.petalsActive = false;
    this.animalsCelebrate = false;
    this.cinderellaDancing = false;
    this.waltzActive = false;
  }

  executeCue(cue) {
    if (!cue) return;
    if (cue.camera) {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const cam = aspect < 0.85 && cue.portraitCamera ? cue.portraitCamera : cue.camera;
      this.setCameraTarget(cam);
    }
    if (cue.spotlightFocus) {
      this._focusStageSpotlight(cue.spotlightFocus);
    }
    switch (cue.type) {
      case 'hearth_smoke':
        this.spawnSmokeBurst(this.chimneyTop, 9, false);
        break;
      case 'cinderella_dance':
        this.cinderellaDancing = true;
        this.spawnSparkleBurst(this.actors.cinderella.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 14);
        break;
      case 'herald_fanfare':
        this.actors.herald.userData.bounceBoost = 1.0;
        this.spawnSparkleBurst(this.actors.herald.position.clone().add(new THREE.Vector3(-0.4, 1.9, 0)), 16);
        break;
      case 'cinderella_step_forward':
        this.actors.cinderella.userData.targetPos.set(0.2, 0, 1.1);
        break;
      case 'stepmother_point':
        this.actors.stepmother.userData.bounceBoost = 0.7;
        break;
      case 'animals_mend_pink_dress':
        this.choreBubbleActive = false;
        if (this.choreBubble) this.choreBubble.visible = false;
        this.spawnSparkleBurst(this.actors.cinderella.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 18);
        this.actors.mice.userData.targetPos.set(0.5, 0, 1.5);
        break;
      case 'cinderella_wear_pink':
        this.choreBubbleActive = false;
        if (this.choreBubble) this.choreBubble.visible = false;
        this._setCinderellaOutfit('pink_dress');
        this.actors.cinderella.userData.bounceBoost = 1.0;
        this.spawnSparkleBurst(this.actors.cinderella.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 22);
        break;
      case 'cinderella_pink_torn_bg':
        this._setCinderellaOutfit('pink_dress_torn');
        break;
      case 'stepmother_depart':
        this.actors.stepmother.userData.targetPos.set(16.5, 0, 2.0);
        this.actors.sisters[0].userData.targetPos.set(17.5, 0, 1.6);
        this.actors.sisters[1].userData.targetPos.set(18.2, 0, 2.3);
        break;
      case 'cinderella_to_garden':
        this.actors.cinderella.userData.speed = 5.4;
        this.actors.cinderella.userData.targetPos.set(13.8, 0, 1.0);
        this.actors.mice.userData.targetPos.set(14.5, 0, 2.2);
        break;
      case 'fairy_appear_bg':
        // Fairy Godmother starts facing DIRECTLY toward Cinderella (left), lighting her dedicated beam!
        this.actors.fairy.visible = true;
        this.actors.fairy.position.set(16.4, 0, 0.8);
        this.actors.fairy.userData.targetPos.set(16.4, 0, 0.8);
        this.actors.fairy.rotation.y = -0.65;
        this.actors.fairy.userData.targetRotY = -0.65;
        if (this.dualGardenSpotlights && this.fairySpotGroup) {
          this.fairySpotGroup.visible = true;
          this.fairySpotGroup.position.copy(this.actors.fairy.position);
        }
        this._refreshBeacons();
        break;
      case 'fairy_comfort':
        this.spawnSparkleBurst(new THREE.Vector3(15.2, 1.5, 0.8), 16);
        break;
      case 'pumpkin_spotlight':
        // ONLY when talking about picking the pumpkin does Fairy Godmother turn around toward the pumpkin!
        this.actors.fairy.userData.targetRotY = 0.65;
        this.spawnSparkleBurst(new THREE.Vector3(18.4, 1.4, -1.5), 24);
        break;
      case 'mice_gather_steps':
        this.actors.mice.userData.targetPos.set(17.4, 0, 0.6);
        this.spawnSparkleBurst(new THREE.Vector3(17.4, 0.9, 0.6), 14);
        break;
      case 'wand_magic':
        // Launch glowing shooting-star meteor arc streaking Left -> Right!
        this.actors.fairy.userData.bounceBoost = 1.0;
        this._focusStageSpotlight('fairy');
        this.meteorState = { t: 0, duration: 2.8 };
        if (this.meteorArcGroup) this.meteorArcGroup.visible = true;
        if (this.meteorRibbon) this.meteorRibbon.visible = true;
        this.pumpkinGlowTimer = 4.2;
        if (this.pumpkinGlowBeam) this.pumpkinGlowBeam.visible = true;
        break;
      case 'transform_pumpkin_only':
        // Pumpkin transforms inside radiant golden light beam into Golden Carriage!
        this.pumpkinGlowTimer = 2.6;
        if (this.pumpkinGlowBeam) this.pumpkinGlowBeam.visible = true;
        this._applyCarriageMode('carriage_only');
        this._focusStageSpotlight('carriage');
        this.spawnSparkleBurst(new THREE.Vector3(17.8, 1.8, 1.5), 34);
        break;
      case 'transform_mice_to_horses':
        this._applyCarriageMode('garden_carriage');
        this.actors.mice.visible = false;
        this._focusStageSpotlight(null, new THREE.Vector3(20.6, 0, 1.5));
        this.spawnSparkleBurst(new THREE.Vector3(20.8, 1.3, 1.5), 28);
        break;
      case 'cinderella_gown_bg':
        this._setCinderellaOutfit('gown');
        this._applySlipperState('worn_pair');
        this._focusStageSpotlight('cinderella');
        break;
      case 'distant_clock_foreshadow':
        this.clockForeshadowPulse = 3.2;
        break;
      case 'carriage_cross_bridge':
        this._applyCarriageMode('bridge_to_palace');
        this._focusStageSpotlight('carriage');
        break;
      case 'palace_open_doors':
        // Ch 6 Step 1: Open the grand palace doors FIRST, and Cinderella alights softly outside the steps!
        this.targetPalaceOpen = 1;
        this.lightTarget.windowGlow = 1.45;
        this.actors.cinderella.visible = true;
        this.actors.cinderella.position.set(37.2, 0, 1.1);
        this.actors.cinderella.userData.speed = 2.0;
        this.actors.cinderella.userData.targetPos.set(41.2, 0.08, -0.4);
        this._focusStageSpotlight('cinderella');
        this.spawnSparkleBurst(new THREE.Vector3(42.8, 3.2, -3.5), 22);
        break;
      case 'cinderella_walk_into_palace':
        // Ch 6 Step 2: AFTER the palace doors are open, Cinderella walks SLOWLY & gracefully inside!
        this.targetPalaceOpen = 1;
        this.actors.cinderella.visible = true;
        this.actors.cinderella.userData.speed = 1.65;
        this.actors.cinderella.userData.targetPos.set(42.0, 0.16, -3.5);
        this.actors.prince.userData.targetPos.set(43.6, 0.16, -3.5);
        this._focusStageSpotlight('cinderella');
        break;
      case 'ballroom_waltz_3d':
        // Ch 6: Lock spotlight COMPLETELY STILL at center of ballroom while Prince & Cinderella dance!
        this.waltzActive = true;
        this.waltzTime = 0;
        this._focusStageSpotlight(null, new THREE.Vector3(42.8, 0, -3.5));
        break;
      case 'midnight_chime':
        this.targetClockHour = 12;
        this._focusStageSpotlight(null, new THREE.Vector3(37.2, 0, -4.4));
        this.spawnSparkleBurst(new THREE.Vector3(37.2, 5.2, -3.4), 28);
        break;
      case 'cinderella_exit_ballroom':
        this.actors.cinderella.userData.speed = 7.6;
        this.actors.cinderella.userData.targetPos.set(42.2, 0.65, -1.0);
        this._focusStageSpotlight('cinderella');
        break;
      case 'slipper_on_step_bg':
        this._applySlipperState('step_right_only');
        this.actors.cinderella.position.set(34.5, 0, 1.6);
        this.actors.cinderella.userData.targetPos.set(28.5, this.getTerrainHeight(28.5, 1.6), 1.6);
        this._focusStageSpotlight('cinderella');
        break;
      case 'magic_fade':
        this._setCinderellaOutfit('apron');
        this._applyCarriageMode('pumpkin');
        this.actors.cinderella.userData.speed = 8.4;
        this.actors.cinderella.userData.targetPos.set(17.5, 0, 1.6);
        this._focusStageSpotlight('cinderella');
        this.spawnSparkleBurst(new THREE.Vector3(28.5, 1.8, 1.6), 22);
        break;
      case 'prince_chase_out':
        // Ch 7: Camera & Spotlight move right onto Prince chasing out of palace doors!
        this.actors.prince.userData.speed = 6.2;
        this.actors.prince.userData.targetPos.set(42.2, 0.25, -0.4);
        this._focusStageSpotlight('prince');
        break;
      case 'prince_pick_slipper':
        this.actors.prince.userData.targetPos.set(42.2, 0.25, -0.4);
        this._focusStageSpotlight('prince');
        this._applySlipperState('prince_hand');
        this.spawnSparkleBurst(new THREE.Vector3(42.2, 1.2, -0.6), 20);
        break;
      case 'royal_convoy_arrive':
        // Ch 8: Real 3D Royal Convoy rides down lane to Manor Gate (Minister stays inside coach until AFTER attic lock!)
        if (this.royalConvoyGroup) {
          this.royalConvoyGroup.visible = true;
          this.convoyAnim = { t: 0, duration: 5.2, fromX: 16.5, toX: 8.6 };
        }
        break;
      case 'lock_attic':
        // Ch 8: Everything stays OUTSIDE the Manor (never open walls / never enter house)!
        // When Stepmother locks Cinderella in the attic, Cinderella DIRECTLY disappears!
        this.targetManorOpen = 0;
        this.actors.cinderella.visible = false;
        if (this.atticGlowMat) this.atticGlowMat.opacity = 1.0;
        this.spawnSparkleBurst(new THREE.Vector3(-3.5, 3.6, -1.6), 12);
        break;
      case 'minister_alight_walk':
        // Ch 8: ONLY AFTER Cinderella is locked in the attic does the Minister exit the royal coach & walk to Manor courtyard!
        this.targetManorOpen = 0;
        this.actors.herald.visible = true;
        this.actors.herald.position.set(7.2, 0, 1.9);
        this.actors.herald.userData.speed = 3.2;
        this.actors.herald.userData.targetPos.set(2.0, 0, 1.3);
        this.actors.stepmother.userData.targetPos.set(-1.8, 0, 0.8);
        this.actors.sisters[0].userData.targetPos.set(-0.6, 0, 1.4);
        this.actors.sisters[1].userData.targetPos.set(0.3, 0, 1.8);
        this._applySlipperState('minister_cushion');
        break;
      case 'sisters_try_slipper':
        this.actors.sisters.forEach((s) => {
          s.userData.bounceBoost = 1.0;
        });
        break;
      case 'attic_unlock_bg':
        this.atticUnlockedFlash = 1.8;
        if (this.atticDoorPivot) this.atticDoorPivot.rotation.y = 1.35;
        break;
      case 'cinderella_walk_downstairs':
        // Ch 9: Stays cleanly OUTSIDE the Manor — Cinderella steps out the front entrance into the courtyard!
        this.targetManorOpen = 0;
        this.actors.cinderella.visible = true;
        this.actors.cinderella.userData.customY = null;
        this.actors.cinderella.position.set(-0.6, 0, -0.35);
        this.actors.cinderella.userData.speed = 2.2;
        this.actors.cinderella.userData.targetPos.set(0.0, 0, 1.25);
        break;
      case 'cinderella_sit_try':
        this.cinderellaStairWalk = null;
        this.actors.cinderella.userData.customY = null;
        this.actors.cinderella.userData.targetPos.set(0.15, 0, 1.35);
        break;
      case 'slipper_fit_bg':
        this._applySlipperState('fitted_pair_reveal');
        break;
      case 'stepfamily_stunned':
        this.actors.stepmother.userData.targetPos.set(-3.1, 0, 0.7);
        this.actors.sisters[0].userData.targetPos.set(-2.3, 0, 1.6);
        this.actors.sisters[1].userData.targetPos.set(-1.4, 0, 1.9);
        break;
      case 'minister_joyful_bow':
        this.actors.herald.userData.bounceBoost = 0.9;
        this.spawnSparkleBurst(new THREE.Vector3(0.8, 1.5, 1.35), 28);
        break;
      case 'ch10_board_carriage':
        // Ch 10: Prince & Cinderella board royal carriage at Manor and ride together to Palace!
        this.actors.cinderella.visible = false;
        this.actors.prince.visible = false;
        this.ch10JourneyActive = true;
        this.ch10JourneyProgress = 0;
        this._focusStageSpotlight('carriage');
        break;
      case 'ch10_arrive_palace':
        this.ch10JourneyActive = false;
        this._positionCarriageAtX(36.2);
        this.actors.cinderella.visible = true;
        this.actors.prince.visible = true;
        this.actors.cinderella.position.set(40.7, 0, 2.3);
        this.actors.cinderella.userData.targetPos.set(40.7, 0, 2.3);
        this.actors.prince.position.set(42.3, 0, 2.3);
        this.actors.prince.userData.targetPos.set(42.3, 0, 2.3);
        this.actors.mice.position.set(39.3, 0, 3.1);
        this.actors.mice.userData.targetPos.set(39.3, 0, 3.1);
        this._focusStageSpotlight('cinderella');
        this.petalsActive = true;
        this._spawnPetalBurst(new THREE.Vector3(41.5, 6.2, 1.2), 24);
        break;
      case 'animals_celebrate':
        this.animalsCelebrate = true;
        this.spawnSparkleBurst(this.actors.mice.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 18);
        break;
      case 'bedtime_calm_bg':
        this._onBedtimeCalm();
        break;
      default:
        break;
    }
  }

  _spawnPetalBurst(origin, count = 16) {
    const geo = new THREE.PlaneGeometry(0.24, 0.16);
    const colors = ['#fbd0dc', '#f6a8be', '#fff4da', '#e2c4f4'];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin).add(
        new THREE.Vector3((Math.random() - 0.5) * 9.0, Math.random() * 2.4, (Math.random() - 0.5) * 5.0)
      );
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 1.1, -0.7 - Math.random() * 0.7, (Math.random() - 0.5) * 0.8),
        life: 0,
        maxLife: 2.6 + Math.random() * 1.4,
        grow: 0,
        spin: 3.6,
      });
    }
  }

  _onPropEffect(id, worldPos) {
    const isEmotional = this.interactionMode === 'emotional' && !this.paused;
    if (isEmotional) return;
    if (id === 'hearth_chimney') {
      this.spawnSmokeBurst(this.chimneyTop, 8, false);
    } else if (id === 'stone_fountain') {
      this.spawnSparkleBurst(this.fountainOrigin, 18);
    } else if (id === 'manor_gate') {
      this._spawnPetalBurst(worldPos.clone().add(new THREE.Vector3(0, 1.6, 0)), 12);
    } else if (id === 'clock_tower') {
      this.spawnSparkleBurst(new THREE.Vector3(37.2, 5.2, -3.4), 20);
    } else if (id === 'moon_lantern') {
      this.spawnSparkleBurst(worldPos, 24);
    }
  }

  _shouldBeaconBeVisible(id, baseVisible) {
    if (id === 'fairy_godmother' && this.actors.fairy && !this.actors.fairy.visible) return false;
    if (id === 'royal_herald' && this.actors.herald && !this.actors.herald.visible) return false;
    if (id === 'pumpkin_carriage' && this.carriageGroup && !this.carriageGroup.visible) return false;
    if (id === 'white_horses' && this.horsesGroup && !this.horsesGroup.visible) return false;
    if (id === 'glass_slipper' && this.slipperGroup && !this.slipperGroup.visible) return false;
    if (id === 'pumpkin_patch' && this.pumpkinMesh && !this.pumpkinMesh.visible) return false;
    return baseVisible;
  }

  _onBeaconUpdate(id, entry) {
    if (id === 'pumpkin_carriage' && this.carriageGroup) {
      entry.beacon.position.set(this.carriageGroup.position.x, this.carriageGroup.position.y + 3.0, this.carriageGroup.position.z);
    } else if (id === 'white_horses' && this.horsesGroup) {
      entry.beacon.position.set(this.horsesGroup.position.x + 3.2, this.horsesGroup.position.y + 2.0, this.horsesGroup.position.z);
    } else if (id === 'glass_slipper' && this.slipperGroup) {
      entry.beacon.position.set(this.slipperGroup.position.x, this.slipperGroup.position.y + 1.0, this.slipperGroup.position.z);
    } else if (id === 'little_mice' && this.actors.mice) {
      entry.beacon.position.set(this.actors.mice.position.x, this.actors.mice.position.y + 1.25, this.actors.mice.position.z);
    }
  }

  _updateActor(actor, dt, extraDance = false) {
    if (!actor || !actor.visible) return;
    const ud = actor.userData;
    const dx = ud.targetPos.x - actor.position.x;
    const dz = ud.targetPos.z - actor.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.04) {
      const step = Math.min(dist, (ud.speed || 5.2) * dt);
      actor.position.x += (dx / dist) * step;
      actor.position.z += (dz / dist) * step;
      ud.hopPhase += dt * 13;
    } else {
      ud.hopPhase += dt * (this.bedtimeCalmActive ? 1.1 : extraDance ? 8.5 : 2.6);
    }
    actor.position.y = ud.customY !== null ? ud.customY : this.getTerrainHeight(actor.position.x, actor.position.z);

    if (ud.bounceBoost > 0) ud.bounceBoost = Math.max(0, ud.bounceBoost - dt * 1.8);
    const hopAmp = this.bedtimeCalmActive ? 0.01 : dist > 0.05 ? 0.14 : extraDance ? 0.18 : 0.02;
    if (ud.body) {
      ud.body.position.y = Math.abs(Math.sin(ud.hopPhase)) * hopAmp + Math.sin(ud.bounceBoost * Math.PI) * 0.4;
      ud.body.rotation.z = this.bedtimeCalmActive ? 0 : Math.sin(ud.hopPhase) * (extraDance ? 0.11 : 0.025);
    }
    actor.rotation.y += (ud.targetRotY - actor.rotation.y) * Math.min(1, dt * 6);
  }

  _onUpdate(dt) {
    // 1. Pop-up Hinged Indoor Walls
    this.manorParlorOpen = THREE.MathUtils.lerp(this.manorParlorOpen, this.targetManorOpen, Math.min(1, dt * 3.0));
    if (this.manorLeftDoor && this.manorRightDoor) {
      this.manorLeftDoor.rotation.y = -this.manorParlorOpen * 1.95;
      this.manorRightDoor.rotation.y = this.manorParlorOpen * 1.95;
    }
    this.palaceBallroomOpen = THREE.MathUtils.lerp(this.palaceBallroomOpen, this.targetPalaceOpen, Math.min(1, dt * 2.6));
    if (this.palaceLeftDoor && this.palaceRightDoor && this.palaceRoofGroup) {
      this.palaceLeftDoor.rotation.y = -this.palaceBallroomOpen * 1.9;
      this.palaceRightDoor.rotation.y = this.palaceBallroomOpen * 1.9;
      this.palaceRoofGroup.position.y = this.palaceBallroomOpen * 1.35;
    }

    // 2. Dynamic Spotlights: Dual Dedicated Beams (Ch 4 & Ch 5) OR Single Stage Spotlight (Ch 6, 7, 10)
    if (this.dualGardenSpotlights) {
      if (this.cinSpotGroup && this.actors.cinderella) {
        this.cinSpotGroup.visible = this.actors.cinderella.visible;
        this.cinSpotGroup.position.lerp(this.actors.cinderella.position, Math.min(1, dt * 6));
      }
      if (this.fairySpotGroup && this.actors.fairy) {
        this.fairySpotGroup.visible = this.actors.fairy.visible;
        this.fairySpotGroup.position.lerp(this.actors.fairy.position, Math.min(1, dt * 6));
      }
    } else if (this.stageSpotEnabled && this.stageSpotGroup) {
      if (this.stageSpotTrackActor === 'carriage' && this.carriageGroup && this.carriageGroup.visible) {
        this.stageSpotTarget.copy(this.carriageGroup.position);
      } else if (this.stageSpotTrackActor && this.actors[this.stageSpotTrackActor]) {
        this.stageSpotTarget.copy(this.actors[this.stageSpotTrackActor].position);
      }
      this.stageSpotGroup.position.lerp(this.stageSpotTarget, Math.min(1, dt * 4.5));
    }

    // 3. Ch 3 Busy Chore Thought Bubble cycling (mop -> dishes -> hair) above Cinderella!
    if (this.choreBubbleActive && this.choreBubble && this.actors.cinderella) {
      this.choreBubbleTimer += dt;
      const modes = ['mop', 'dishes', 'hair'];
      const nextIdx = Math.floor(this.choreBubbleTimer / 3.8) % modes.length;
      if (nextIdx !== this.choreBubbleIdx) {
        this.choreBubbleIdx = nextIdx;
        this.choreBubble.material.map = this.choreTextures[modes[nextIdx]];
        this.choreBubble.material.needsUpdate = true;
      }
      const cp = this.actors.cinderella.position;
      this.choreBubble.position.set(cp.x, cp.y + 3.15 + Math.sin(this.elapsed * 2.8) * 0.12, cp.z);
    }

    // 4. Ch 5 Shooting-Star Meteor Arc Left -> Right & Pumpkin Radiant Glow Beam!
    if (this.meteorState && this.meteorArcGroup) {
      this.meteorState.t += dt / this.meteorState.duration;
      const t = Math.min(1, this.meteorState.t);
      const mx = THREE.MathUtils.lerp(13.0, 20.5, t);
      const my = 1.8 + Math.sin(t * Math.PI) * 3.2;
      this.meteorArcGroup.position.set(mx, my, -0.2);
      if (Math.random() < 0.55) {
        this.spawnSparkleBurst(new THREE.Vector3(mx, my, -0.2), 2);
      }
      if (t >= 1) {
        this.meteorState = null;
        this.meteorArcGroup.visible = false;
        if (this.meteorRibbon) this.meteorRibbon.visible = false;
      }
    }
    if (this.pumpkinGlowTimer > 0 && this.pumpkinGlowBeam) {
      this.pumpkinGlowTimer = Math.max(0, this.pumpkinGlowTimer - dt);
      if (this.pumpkinGlowTimer <= 0) this.pumpkinGlowBeam.visible = false;
    }

    // 5. Ch 8 Royal Convoy Driving Up to Manor Gate!
    if (this.convoyAnim && this.royalConvoyGroup) {
      this.convoyAnim.t = Math.min(1, this.convoyAnim.t + dt / this.convoyAnim.duration);
      const ease = this.convoyAnim.t < 0.5
        ? 2 * this.convoyAnim.t * this.convoyAnim.t
        : 1 - Math.pow(-2 * this.convoyAnim.t + 2, 2) / 2;
      const cx = THREE.MathUtils.lerp(this.convoyAnim.fromX, this.convoyAnim.toX, ease);
      this.royalConvoyGroup.position.set(cx, 0, getRoadCenterZ(cx));
      for (const w of this.convoyWheels) w.rotation.z += dt * 4.2;
      if (this.convoyAnim.t >= 1) this.convoyAnim = null;
    }

    // 6. Ch 10 Royal Carriage Journey From Manor -> Bridge -> Palace With Camera Tracking!
    if (this.ch10JourneyActive) {
      this.ch10JourneyProgress = Math.min(1, this.ch10JourneyProgress + dt * 0.14);
      const t = this.ch10JourneyProgress;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = THREE.MathUtils.lerp(5.2, 36.2, ease);
      this._positionCarriageAtX(x);
      for (const w of this.carriageWheels) w.rotation.z -= dt * 4.5;
      // Smoothly pan camera right alongside the carriage!
      const isPortrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
      this.setCameraTarget(
        isPortrait
          ? { x: x + 1.0, y: 9.2, z: 12.2, lookX: x + 1.0, lookY: 1.8, lookZ: 1.0 }
          : { x: x + 1.5, y: 12.0, z: 15.8, lookX: x + 1.5, lookY: 1.7, lookZ: 0.4 }
      );
      if (t >= 1) this.ch10JourneyActive = false;
    }

    // 7. Ch 5 clock silhouette & Ch 9 interior stair descent
    if (this.clockForeshadowPulse > 0 && this.clockSilhouetteGlowMat) {
      this.clockForeshadowPulse = Math.max(0, this.clockForeshadowPulse - dt);
      this.clockSilhouetteGlowMat.opacity = Math.sin((this.clockForeshadowPulse / 3.2) * Math.PI) * 0.85;
    }
    if (this.cinderellaStairWalk && this.actors.cinderella) {
      this.cinderellaStairWalk.t = Math.min(1, this.cinderellaStairWalk.t + dt / this.cinderellaStairWalk.duration);
      const t = this.cinderellaStairWalk.t;
      const sx = THREE.MathUtils.lerp(-1.95, 0.25, t);
      const sy = THREE.MathUtils.lerp(2.12, 0.1, t);
      const sz = THREE.MathUtils.lerp(-3.4, -2.35, t);
      this.actors.cinderella.userData.customY = sy;
      this.actors.cinderella.position.set(sx, sy, sz);
      this.actors.cinderella.userData.targetPos.set(sx, sy, sz);
      if (t >= 1) this.cinderellaStairWalk = null;
    }

    // 8. Glass Slipper attachment (ZERO rotation!)
    if (this.slipperGroup) {
      if (this.slipperState === 'worn_pair' || this.slipperState === 'worn_pair_finale') {
        const cinVis = Boolean(this.actors.cinderella && this.actors.cinderella.visible);
        this.slipperGroup.visible = cinVis;
        if (cinVis) {
          const cp = this.actors.cinderella.position;
          this.slipperGroup.position.set(cp.x, cp.y + 0.05, cp.z + 0.26);
        }
      } else if (this.slipperGroup.visible) {
        if (this.slipperState === 'prince_hand' && this.actors.prince) {
          const pp = this.actors.prince.position;
          this.slipperGroup.position.set(pp.x - 0.2, pp.y + 1.15, pp.z + 0.36);
        } else if (this.slipperState === 'minister_cushion' && this.actors.herald) {
          const hp = this.actors.herald.position;
          this.slipperGroup.position.set(hp.x - 0.55, hp.y + 0.55, hp.z + 0.3);
        }
      }
      // Permanently fixed graceful angle — never rotates!
    }

    // 9. Glows & Clock Hands
    const glow = this.currentWindowGlow;
    for (const m of this.windowGlowMats) m.opacity = THREE.MathUtils.clamp(glow * 0.72, 0.12, 0.96);
    for (const m of this.lanternGlowMats) m.opacity = THREE.MathUtils.clamp(0.25 + this.currentStarsOpacity * 0.72, 0.25, 0.98);
    if (this.atticUnlockedFlash > 0 && this.atticGlowMat) {
      this.atticUnlockedFlash = Math.max(0, this.atticUnlockedFlash - dt);
      this.atticGlowMat.opacity = 0.65 + Math.sin(this.elapsed * 16) * 0.35;
    }

    this.currentClockHour += (this.targetClockHour - this.currentClockHour) * Math.min(1, dt * 2.2);
    if (this.clockHourHand && this.clockMinuteHand) {
      this.clockHourHand.rotation.z = -((this.currentClockHour % 12) / 12) * Math.PI * 2;
      this.clockMinuteHand.rotation.z = -((this.currentClockHour % 1) * Math.PI * 2);
    }

    // 10. Ch 6 Carriage gliding SLOWLY & gracefully over bridge (~10.5s)
    if (this.carriageMode === 'bridge_to_palace' && this.carriageProgress < 1) {
      this.carriageProgress = Math.min(1, this.carriageProgress + dt * 0.095);
      const ease = this.carriageProgress < 0.5
        ? 2 * this.carriageProgress * this.carriageProgress
        : 1 - Math.pow(-2 * this.carriageProgress + 2, 2) / 2;
      this._positionCarriageAtX(THREE.MathUtils.lerp(20.5, 35.8, ease));
      for (const w of this.carriageWheels) w.rotation.z -= dt * 2.6;
      if (this.horsesGroup) {
        this.horsesGroup.children.forEach((h, i) => {
          if (h.userData.body) h.userData.body.position.y = Math.abs(Math.sin(this.elapsed * 7 + i * 0.8)) * 0.16;
        });
      }
    }

    // 11. Ballroom Waltz
    if (this.waltzActive && this.actors.cinderella && this.actors.prince) {
      this.waltzTime += dt;
      const cx = 42.8;
      const cz = -3.5;
      const a = this.waltzTime * 1.05;
      this.actors.cinderella.userData.customY = 0.16;
      this.actors.prince.userData.customY = 0.16;
      this.actors.cinderella.userData.targetPos.set(cx + Math.cos(a) * 0.9, 0.16, cz + Math.sin(a) * 0.55);
      this.actors.prince.userData.targetPos.set(cx - Math.cos(a) * 0.9, 0.16, cz - Math.sin(a) * 0.55);
      this.actors.cinderella.userData.targetRotY = -a;
      this.actors.prince.userData.targetRotY = -a + Math.PI;
    }

    // 12. Character updates
    this._updateActor(this.actors.cinderella, dt, this.cinderellaDancing || this.waltzActive);
    this._updateActor(this.actors.stepmother, dt);
    this.actors.sisters.forEach((s) => this._updateActor(s, dt));
    this._updateActor(this.actors.herald, dt);
    this._updateActor(this.actors.prince, dt, this.waltzActive);
    this._updateActor(this.actors.fairy, dt);
    if (this.actors.fairy && this.actors.fairy.visible && this.actors.fairy.userData.body) {
      this.actors.fairy.userData.body.position.y += 0.25 + Math.sin(this.elapsed * 2.4) * 0.12;
    }
    if (this.actors.mice && this.actors.mice.visible) {
      const m = this.actors.mice;
      const mdx = m.userData.targetPos.x - m.position.x;
      const mdz = m.userData.targetPos.z - m.position.z;
      const md = Math.hypot(mdx, mdz);
      if (md > 0.05) {
        const s = Math.min(md, 4.8 * dt);
        m.position.x += (mdx / md) * s;
        m.position.z += (mdz / md) * s;
      }
      m.position.y = this.getTerrainHeight(m.position.x, m.position.z);
      m.children.forEach((child, idx) => {
        if (child.userData.body) {
          const amp = this.bedtimeCalmActive ? 0.01 : this.animalsCelebrate ? 0.22 : 0.05;
          const spd = this.bedtimeCalmActive ? 1.4 : 6.2;
          child.userData.body.position.y = Math.abs(Math.sin(this.elapsed * spd + idx * 1.1)) * amp;
        }
      });
    }
    if (this.actors.bluebird && this.actors.bluebird.userData.body) {
      this.actors.bluebird.userData.body.position.y =
        Math.sin(this.elapsed * (this.bedtimeCalmActive ? 1.2 : 4.0)) * (this.bedtimeCalmActive ? 0.015 : 0.07);
    }

    this.smokeTimer += dt;
    if (this.smokeTimer > 1.35 && this.currentSceneIndex <= 2) {
      this.smokeTimer = 0;
      this.spawnSmokeBurst(this.chimneyTop, 2, false);
    }
    if (this.petalsActive && !this.bedtimeCalmActive) {
      this.petalTimer += dt;
      if (this.petalTimer > 0.72) {
        this.petalTimer = 0;
        this._spawnPetalBurst(new THREE.Vector3(41.8, 6.0, 1.0), 5);
      }
    }
  }
}
