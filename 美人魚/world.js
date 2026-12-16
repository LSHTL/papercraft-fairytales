// 《美人魚》經典溫馨圓滿版 — 5 大分區手繪水彩 3D 立體紙雕舞台
// 繼承共用 BasePapercraftWorld（三設備自適應、雙指縮放、暫停 3D 旋轉與彩蛋互動、GPU 資源釋放）
import * as THREE from '../vendor/three.module.min.js';
import { BasePapercraftWorld, easeOutBack } from '../src/engine/BaseWorld.js?v=27';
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
  addPaperGrain(ctx, cw, ch, 9, Math.floor(width * 37 + height * 19));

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
  // Shift pivot to bottom-center so cutouts sit flush on any surface without clipping!
  geo.translate(0, height * 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (interactId) mesh.userData.interactId = interactId;
  return mesh;
}

function drawCutoutStroke(ctx, drawPath, { fill = '#fff', stroke = INK, edge = 12, line = 5 } = {}) {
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

// Hand-painted panoramic ocean-to-beach-to-castle-to-harbor board texture (68 x 28 world units, x in [-26, 42])
function createMermaidBoardTexture() {
  const W = 2048;
  const H = 840;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Deep coral sea -> open starry sea -> kelp cove -> beach -> castle meadow -> sunset harbor
  const bg = ctx.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0.0, '#4d9eb5');   // Zone 0: Coral Palace deep teal
  bg.addColorStop(0.24, '#3a84a4');  // Zone 1: Starry Sea
  bg.addColorStop(0.38, '#38577a');  // Zone 2: Kelp Cove
  bg.addColorStop(0.50, '#7bc0cb');  // Shallow surf
  bg.addColorStop(0.54, '#f0d69b');  // Zone 3: Golden Beach
  bg.addColorStop(0.66, '#b5c87e');  // Zone 3: Seaside Castle Meadow
  bg.addColorStop(0.75, '#6eb7c6');  // Zone 4: Harbor Bay
  bg.addColorStop(0.92, '#4f9cb4');  // Open Harbor
  bg.addColorStop(1.0, '#e8cf94');   // Far-right shoreline
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft watercolor ocean blotches
  addWatercolorBlotches(
    ctx,
    W,
    H,
    [
      'rgba(148, 224, 232, 0.20)',
      'rgba(58, 118, 152, 0.18)',
      'rgba(247, 226, 174, 0.16)',
    ],
    46,
    19
  );

  // 2. Curved Zone 3 golden beach + meadow peninsula
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W * 0.51, H * 0.12);
  ctx.quadraticCurveTo(W * 0.49, H * 0.52, W * 0.53, H * 0.90);
  ctx.lineTo(W * 0.72, H * 0.90);
  ctx.quadraticCurveTo(W * 0.76, H * 0.52, W * 0.71, H * 0.12);
  ctx.closePath();
  ctx.fillStyle = '#f2d99d';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.78)';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Inner lush castle garden lawn
  ctx.beginPath();
  ctx.ellipse(W * 0.635, H * 0.44, W * 0.088, H * 0.30, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#aec474';
  ctx.fill();
  ctx.strokeStyle = '#d9ca8a';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Sparkling Castle Mirror Lake (Zone 3)
  ctx.beginPath();
  ctx.ellipse(W * 0.615, H * 0.60, W * 0.044, H * 0.12, -0.1, 0, Math.PI * 2);
  const lakeGrad = ctx.createRadialGradient(W * 0.61, H * 0.58, 8, W * 0.615, H * 0.60, W * 0.048);
  lakeGrad.addColorStop(0, '#a6e5f0');
  lakeGrad.addColorStop(1, '#5ca8c2');
  ctx.fillStyle = lakeGrad;
  ctx.fill();
  ctx.strokeStyle = '#efe2b8';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Cozy Zone 4 sandy shore tongue for Ch 10 rainbow & sleeping turtle
  ctx.beginPath();
  ctx.ellipse(W * 0.785, H * 0.72, W * 0.056, H * 0.16, 0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#f2d79c';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 249, 228, 0.72)';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.restore();

  // Hand-drawn sea wave scalloped lines across water areas
  ctx.strokeStyle = 'rgba(248, 246, 232, 0.32)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 12; row++) {
    const y = 52 + row * 68;
    for (let col = 0; col < 24; col++) {
      const x = 36 + col * 84 + (row % 2) * 38;
      if (x > W * 0.52 && x < W * 0.73 && y > H * 0.14 && y < H * 0.86) continue;
      ctx.beginPath();
      ctx.arc(x, y, 16, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  }

  addPaperGrain(ctx, W, H, 12, 108);
  return makeTexture(canvas);
}

// ==================== Hand-Painted Papercraft Actor Cutout Artists ====================

function createMermaidActor() {
  const group = new THREE.Group();
  group.userData.interactId = 'mermaid_actor';

  const drawHeadAndTorso = (ctx, W, H, smilingTears = false) => {
    // Flowing coral-red wavy hair back
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.50, H * 0.12);
      c.bezierCurveTo(W * 0.76, H * 0.14, W * 0.82, H * 0.44, W * 0.68, H * 0.56);
      c.quadraticCurveTo(W * 0.50, H * 0.62, W * 0.32, H * 0.54);
      c.bezierCurveTo(W * 0.18, H * 0.42, W * 0.24, H * 0.14, W * 0.50, H * 0.12);
      c.closePath();
    }, { fill: '#e06756', edge: 14, line: 5 });

    // Torso & arms
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.40, H * 0.42, W * 0.20, H * 0.18, 18);
    }, { fill: '#fde0c8', edge: 10, line: 4 });

    // Cute seashell top
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.ellipse(W * 0.45, H * 0.49, 18, 14, -0.2, 0, Math.PI * 2);
      c.ellipse(W * 0.55, H * 0.49, 18, 14, 0.2, 0, Math.PI * 2);
    }, { fill: '#9f87d4', edge: 7, line: 3.5 });

    // Sweet head
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.29, W * 0.17, 0, Math.PI * 2);
    }, { fill: '#fde2cb', edge: 11, line: 4.5 });

    // Front bangs & pearl hair clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(W * 0.50, H * 0.25, W * 0.17, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(W * 0.52, H * 0.24, W * 0.34, H * 0.26);
    ctx.fillStyle = '#e46f5c';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Pearl clip
    ctx.beginPath();
    ctx.arc(W * 0.61, H * 0.21, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#fff9e6';
    ctx.fill();
    ctx.strokeStyle = '#d4a84e';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rosy cheeks & gentle eyes
    ctx.fillStyle = 'rgba(242, 134, 134, 0.46)';
    ctx.beginPath();
    ctx.ellipse(W * 0.41, H * 0.33, 10, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(W * 0.59, H * 0.33, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(W * 0.44, H * 0.29, 6.5, 0, Math.PI * 2);
    ctx.arc(W * 0.56, H * 0.29, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(W * 0.452, H * 0.28, 2.4, 0, Math.PI * 2);
    ctx.arc(W * 0.572, H * 0.28, 2.4, 0, Math.PI * 2);
    ctx.fill();

    if (smilingTears) {
      ctx.fillStyle = '#aeeeff';
      ctx.beginPath();
      ctx.arc(W * 0.42, H * 0.325, 4, 0, Math.PI * 2);
      ctx.arc(W * 0.58, H * 0.325, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweet smile
    ctx.strokeStyle = '#9c4e46';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(W * 0.50, H * 0.335, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  };

  // Tail form
  const tailMesh = makeCutoutMesh(1.85, 2.55, (ctx, W, H) => {
    // Shimmering turquoise fish tail
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.40, H * 0.56);
      c.quadraticCurveTo(W * 0.36, H * 0.78, W * 0.55, H * 0.88);
      c.quadraticCurveTo(W * 0.75, H * 0.84, W * 0.82, H * 0.94);
      c.quadraticCurveTo(W * 0.65, H * 0.97, W * 0.56, H * 0.91);
      c.quadraticCurveTo(W * 0.44, H * 0.97, W * 0.36, H * 0.92);
      c.quadraticCurveTo(W * 0.48, H * 0.84, W * 0.60, H * 0.56);
      c.closePath();
    }, { fill: '#47b7b4', edge: 13, line: 4.5 });

    // Subtle watercolor scales
    ctx.strokeStyle = 'rgba(255, 250, 224, 0.55)';
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        ctx.arc(W * (0.45 + k * 0.08), H * (0.65 + r * 0.07), 10, 0, Math.PI);
        ctx.stroke();
      }
    }
    drawHeadAndTorso(ctx, W, H, false);
  }, { interactId: 'mermaid_actor' });

  // Legs + pastel watercolor dress form
  const legsMesh = makeCutoutMesh(1.85, 2.55, (ctx, W, H) => {
    // Graceful legs
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.41, H * 0.76, W * 0.07, H * 0.21, 8);
      c.roundRect(W * 0.52, H * 0.76, W * 0.07, H * 0.21, 8);
    }, { fill: '#fde0c8', edge: 9, line: 4 });

    // Pastel seafoam-pink flowing watercolor dress
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.41, H * 0.54);
      c.lineTo(W * 0.59, H * 0.54);
      c.quadraticCurveTo(W * 0.72, H * 0.74, W * 0.70, H * 0.85);
      c.quadraticCurveTo(W * 0.50, H * 0.89, W * 0.30, H * 0.85);
      c.quadraticCurveTo(W * 0.28, H * 0.74, W * 0.41, H * 0.54);
      c.closePath();
    }, { fill: '#f3b7c2', edge: 12, line: 4.5 });

    // Ribbon waist
    ctx.fillStyle = '#73c7c2';
    ctx.fillRect(W * 0.40, H * 0.54, W * 0.20, H * 0.045);

    drawHeadAndTorso(ctx, W, H, false);
  }, { interactId: 'mermaid_actor' });
  legsMesh.visible = false;

  // Soft golden throat voice aura ring
  const voiceAuraMat = new THREE.MeshBasicMaterial({
    color: '#ffe384',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const voiceAura = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.92, 24), voiceAuraMat);
  voiceAura.position.set(0, 1.45, 0.14);

  group.add(tailMesh, legsMesh, voiceAura);
  group.userData.tailMesh = tailMesh;
  group.userData.legsMesh = legsMesh;
  group.userData.voiceAura = voiceAura;
  return group;
}

function createTurtleActor() {
  const group = new THREE.Group();
  group.userData.interactId = 'turtle_actor';

  const drawTurtle = (ctx, W, H, sleeping) => {
    // Cute flippers
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.ellipse(W * 0.28, H * 0.72, 34, 16, -0.3, 0, Math.PI * 2);
      c.ellipse(W * 0.66, H * 0.74, 34, 16, 0.3, 0, Math.PI * 2);
    }, { fill: '#7cc997', edge: 10, line: 4 });

    // Rounded mint-green dome shell
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.ellipse(W * 0.46, H * 0.58, W * 0.26, H * 0.22, 0, Math.PI, Math.PI * 2);
      c.quadraticCurveTo(W * 0.46, H * 0.74, W * 0.20, H * 0.58);
      c.closePath();
    }, { fill: '#57a882', edge: 12, line: 4.5 });

    // Shell pattern
    ctx.strokeStyle = '#d8f2d8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(W * 0.46, H * 0.52, W * 0.14, H * 0.09, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cute head on right
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.75, H * 0.52, W * 0.13, 0, Math.PI * 2);
    }, { fill: '#8ad4a4', edge: 11, line: 4.5 });

    // Cheek blush
    ctx.fillStyle = 'rgba(244, 148, 148, 0.45)';
    ctx.beginPath();
    ctx.ellipse(W * 0.77, H * 0.57, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sleeping) {
      // Peaceful closed sleepy eye arc
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(W * 0.78, H * 0.49, 9, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      // Sweet tiny dream bubble
      ctx.fillStyle = 'rgba(255, 250, 232, 0.88)';
      ctx.strokeStyle = '#9ac0d8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W * 0.88, H * 0.30, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W * 0.83, H * 0.40, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bright cheerful eye
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(W * 0.78, H * 0.48, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(W * 0.80, H * 0.465, 2.6, 0, Math.PI * 2);
      ctx.fill();
      // Cheerful smile
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(W * 0.76, H * 0.55, 10, 0.15 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
  };

  const awakeMesh = makeCutoutMesh(1.45, 1.15, (ctx, W, H) => drawTurtle(ctx, W, H, false), { interactId: 'turtle_actor' });
  const sleepMesh = makeCutoutMesh(1.45, 1.15, (ctx, W, H) => drawTurtle(ctx, W, H, true), { interactId: 'turtle_actor' });
  sleepMesh.visible = false;

  group.add(awakeMesh, sleepMesh);
  group.userData.awakeMesh = awakeMesh;
  group.userData.sleepMesh = sleepMesh;
  return group;
}

function createPrinceActor() {
  const group = new THREE.Group();
  const mesh = makeCutoutMesh(1.75, 2.55, (ctx, W, H) => {
    // Boots & trousers
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.40, H * 0.68, W * 0.08, H * 0.28, 8);
      c.roundRect(W * 0.52, H * 0.68, W * 0.08, H * 0.28, 8);
    }, { fill: '#3f5278', edge: 10, line: 4 });

    // Royal ivory & navy tunic with crimson sash
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.35, H * 0.40, W * 0.30, H * 0.32, 16);
    }, { fill: '#f7f1e0', edge: 12, line: 4.5 });
    ctx.fillStyle = '#c95348';
    ctx.fillRect(W * 0.36, H * 0.61, W * 0.28, H * 0.06);
    ctx.fillStyle = '#e8c064';
    ctx.fillRect(W * 0.34, H * 0.41, W * 0.08, H * 0.05);
    ctx.fillRect(W * 0.58, H * 0.41, W * 0.08, H * 0.05);

    // Head
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.27, W * 0.16, 0, Math.PI * 2);
    }, { fill: '#fbe0c7', edge: 11, line: 4.5 });

    // Soft dark-brown hair
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.23, W * 0.17, Math.PI * 0.98, Math.PI * 2.02);
      c.quadraticCurveTo(W * 0.50, H * 0.21, W * 0.33, H * 0.25);
      c.closePath();
    }, { fill: '#4c382c', edge: 8, line: 4 });

    // Kind eyes & gentle smile
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(W * 0.44, H * 0.28, 5.5, 0, Math.PI * 2);
    ctx.arc(W * 0.56, H * 0.28, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8b4e42';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(W * 0.50, H * 0.32, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  });

  // Swirling violet mist halo when entranced in Ch 7–8
  const mistMat = new THREE.MeshBasicMaterial({
    color: '#b88cf0',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const mistRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 1.05, 24), mistMat);
  mistRing.position.set(0, 1.65, 0.16);

  group.add(mesh, mistRing);
  group.userData.mistRing = mistRing;
  return group;
}

function createSeaKingActor() {
  const group = new THREE.Group();
  const bodyMesh = makeCutoutMesh(2.55, 3.25, (ctx, W, H) => {
    // Regal teal fish tail & cape
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.34, H * 0.54);
      c.quadraticCurveTo(W * 0.30, H * 0.82, W * 0.52, H * 0.94);
      c.quadraticCurveTo(W * 0.72, H * 0.84, W * 0.64, H * 0.54);
      c.closePath();
    }, { fill: '#35889e', edge: 14, line: 5 });

    // Flowing royal cape with warm gold trim
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.30, H * 0.39);
      c.lineTo(W * 0.70, H * 0.39);
      c.lineTo(W * 0.78, H * 0.74);
      c.lineTo(W * 0.22, H * 0.74);
      c.closePath();
    }, { fill: '#336c9c', edge: 12, line: 4.5 });

    // Chest & warm shoulders + golden royal collar
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.36, H * 0.38, W * 0.28, H * 0.22, 16);
    }, { fill: '#f4d6bc', edge: 10, line: 4 });

    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.40, W * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
      c.lineTo(W * 0.39, H * 0.40);
      c.closePath();
    }, { fill: '#f5cf70', edge: 6, line: 3 });

    // Fluffy wavy silver-white hair framing his head (warm fatherly silhouette)
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.34, H * 0.29, W * 0.085, 0, Math.PI * 2);
      c.arc(W * 0.66, H * 0.29, W * 0.085, 0, Math.PI * 2);
      c.arc(W * 0.35, H * 0.36, W * 0.075, 0, Math.PI * 2);
      c.arc(W * 0.65, H * 0.36, W * 0.075, 0, Math.PI * 2);
    }, { fill: '#f5f2ea', edge: 10, line: 4 });

    // Full fluffy cloud-like rounded white beard hanging warmly over chest
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.35, H * 0.31);
      c.quadraticCurveTo(W * 0.30, H * 0.44, W * 0.39, H * 0.48);
      c.quadraticCurveTo(W * 0.44, H * 0.54, W * 0.50, H * 0.53);
      c.quadraticCurveTo(W * 0.56, H * 0.54, W * 0.61, H * 0.48);
      c.quadraticCurveTo(W * 0.70, H * 0.44, W * 0.65, H * 0.31);
      c.closePath();
    }, { fill: '#f9f6ef', edge: 10, line: 4 });

    // Warm round face
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.27, W * 0.145, 0, Math.PI * 2);
    }, { fill: '#f9dec6', edge: 9, line: 4 });

    // Soft scalloped beard rim hugging lower cheeks (keeps upper face open & warm!)
    ctx.save();
    ctx.fillStyle = '#f9f6ef';
    ctx.beginPath();
    ctx.arc(W * 0.39, H * 0.36, W * 0.065, 0, Math.PI * 2);
    ctx.arc(W * 0.50, H * 0.40, W * 0.085, 0, Math.PI * 2);
    ctx.arc(W * 0.61, H * 0.36, W * 0.065, 0, Math.PI * 2);
    ctx.fill();

    // Soft rosy cheeks
    ctx.fillStyle = 'rgba(242, 138, 134, 0.38)';
    ctx.beginPath();
    ctx.ellipse(W * 0.41, H * 0.305, 11, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(W * 0.59, H * 0.305, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute warm round nose
    ctx.fillStyle = '#efb898';
    ctx.beginPath();
    ctx.ellipse(W * 0.50, H * 0.295, 7, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fluffy gentle twin mustache curls
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#9b8d7e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(W * 0.455, H * 0.325, 17, 9, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(W * 0.545, H * 0.325, 17, 9, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Small sweet kindly smile peeking warmly under mustache
    ctx.strokeStyle = '#9a5448';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(W * 0.50, H * 0.338, 10, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    // Soft arched silver-white fatherly eyebrows
    ctx.strokeStyle = '#efe9dc';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(W * 0.445, H * 0.252, 11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W * 0.555, H * 0.252, 11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.strokeStyle = '#8b7b6c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(W * 0.445, H * 0.252, 11, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W * 0.555, H * 0.252, 11, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    // Warm kindly smiling eyes with bright catchlights
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(W * 0.448, H * 0.268, 5.8, 0, Math.PI * 2);
    ctx.arc(W * 0.552, H * 0.268, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(W * 0.456, H * 0.261, 2.3, 0, Math.PI * 2);
    ctx.arc(W * 0.560, H * 0.261, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rounded warm Golden Crown with pearl gem
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.38, H * 0.175);
      c.lineTo(W * 0.41, H * 0.095);
      c.quadraticCurveTo(W * 0.46, H * 0.145, W * 0.50, H * 0.08);
      c.quadraticCurveTo(W * 0.54, H * 0.145, W * 0.59, H * 0.095);
      c.lineTo(W * 0.62, H * 0.175);
      c.closePath();
    }, { fill: '#f7d26c', edge: 9, line: 4 });
    ctx.fillStyle = '#fff9e6';
    ctx.beginPath();
    ctx.arc(W * 0.50, H * 0.145, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Separate interactive Golden Trident mounted right next to Sea King!
  const tridentMesh = makeCutoutMesh(1.2, 3.25, (ctx, W, H) => {
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.46, H * 0.26, W * 0.08, H * 0.70, 8);
      // 3 golden prongs
      c.moveTo(W * 0.24, H * 0.30);
      c.lineTo(W * 0.24, H * 0.10);
      c.lineTo(W * 0.32, H * 0.24);
      c.lineTo(W * 0.50, H * 0.06);
      c.lineTo(W * 0.68, H * 0.24);
      c.lineTo(W * 0.76, H * 0.10);
      c.lineTo(W * 0.76, H * 0.30);
      c.closePath();
    }, { fill: '#f7d367', edge: 11, line: 4.5 });
  }, { interactId: 'king_trident' });
  tridentMesh.position.set(1.15, 0.05, 0.12);

  group.add(bodyMesh, tridentMesh);
  group.userData.bodyMesh = bodyMesh;
  group.userData.tridentMesh = tridentMesh;
  return group;
}

function createWitchActor() {
  const group = new THREE.Group();

  // True Sea Witch form (storybook-cute & theatrical, kid-safe violet-indigo palette)
  const witchMesh = makeCutoutMesh(2.2, 2.75, (ctx, W, H) => {
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.34, H * 0.50);
      c.quadraticCurveTo(W * 0.16, H * 0.84, W * 0.26, H * 0.94);
      c.quadraticCurveTo(W * 0.42, H * 0.80, W * 0.50, H * 0.94);
      c.quadraticCurveTo(W * 0.62, H * 0.80, W * 0.76, H * 0.94);
      c.quadraticCurveTo(W * 0.84, H * 0.80, W * 0.66, H * 0.50);
      c.closePath();
    }, { fill: '#4d3a70', edge: 13, line: 4.5 });

    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.36, H * 0.38, W * 0.28, H * 0.24, 18);
    }, { fill: '#7f62a8', edge: 10, line: 4 });

    // Lavender head & silver wavy hair
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.26, W * 0.16, 0, Math.PI * 2);
    }, { fill: '#d6c6e8', edge: 10, line: 4.5 });

    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.34, H * 0.23);
      c.quadraticCurveTo(W * 0.44, H * 0.04, W * 0.54, H * 0.08);
      c.quadraticCurveTo(W * 0.66, H * 0.10, W * 0.66, H * 0.23);
      c.closePath();
    }, { fill: '#f2edf7', edge: 9, line: 4 });

    // Sly arched eyebrows & smirk
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(W * 0.44, H * 0.27, 5, 0, Math.PI * 2);
    ctx.arc(W * 0.56, H * 0.27, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c3464';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(W * 0.50, H * 0.31, 9, 0.1 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
  });

  // Disguised stranger maiden form (Ch 7–8)
  const disguiseMesh = makeCutoutMesh(1.85, 2.55, (ctx, W, H) => {
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.40, H * 0.45);
      c.lineTo(W * 0.60, H * 0.45);
      c.lineTo(W * 0.72, H * 0.94);
      c.lineTo(W * 0.28, H * 0.94);
      c.closePath();
    }, { fill: '#9174b8', edge: 12, line: 4.5 });

    // Dark flowing hair & head
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.ellipse(W * 0.50, H * 0.31, W * 0.20, H * 0.20, 0, 0, Math.PI * 2);
    }, { fill: '#3d2d4a', edge: 12, line: 4.5 });

    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.27, W * 0.14, 0, Math.PI * 2);
    }, { fill: '#fae0cb', edge: 9, line: 4 });

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(W * 0.45, H * 0.27, 4.5, 0, Math.PI * 2);
    ctx.arc(W * 0.55, H * 0.27, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9e4d5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W * 0.50, H * 0.31, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  });
  disguiseMesh.visible = false;

  group.add(witchMesh, disguiseMesh);
  group.userData.witchMesh = witchMesh;
  group.userData.disguiseMesh = disguiseMesh;
  return group;
}

function createSeagullActor() {
  const group = new THREE.Group();
  group.userData.interactId = 'seagull_friend';

  const mesh = makeCutoutMesh(1.6, 1.1, (ctx, W, H) => {
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.08, H * 0.42);
      c.quadraticCurveTo(W * 0.30, H * 0.12, W * 0.50, H * 0.46);
      c.quadraticCurveTo(W * 0.70, H * 0.12, W * 0.92, H * 0.42);
      c.quadraticCurveTo(W * 0.68, H * 0.58, W * 0.52, H * 0.68);
      c.quadraticCurveTo(W * 0.34, H * 0.58, W * 0.08, H * 0.42);
      c.closePath();
    }, { fill: '#fdfaf0', edge: 11, line: 4.5 });

    // Golden beak & bright eye
    ctx.fillStyle = '#f2a444';
    ctx.beginPath();
    ctx.moveTo(W * 0.52, H * 0.64);
    ctx.lineTo(W * 0.64, H * 0.72);
    ctx.lineTo(W * 0.50, H * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(W * 0.48, H * 0.60, 5, 0, Math.PI * 2);
    ctx.fill();
  }, { interactId: 'seagull_friend' });

  group.add(mesh);
  return group;
}

// ==================== Scenic Props & Architecture ====================

function createCoralPalaceProp() {
  const g = new THREE.Group();
  const palace = makeCutoutMesh(7.6, 6.4, (ctx, W, H) => {
    // Side coral spires
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.16, H * 0.94);
      c.lineTo(W * 0.20, H * 0.36);
      c.quadraticCurveTo(W * 0.26, H * 0.16, W * 0.32, H * 0.36);
      c.lineTo(W * 0.36, H * 0.94);
      c.closePath();
    }, { fill: '#f2a999', edge: 12, line: 4.5 });

    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.64, H * 0.94);
      c.lineTo(W * 0.68, H * 0.36);
      c.quadraticCurveTo(W * 0.74, H * 0.16, W * 0.80, H * 0.36);
      c.lineTo(W * 0.84, H * 0.94);
      c.closePath();
    }, { fill: '#f2a999', edge: 12, line: 4.5 });

    // Central pearl dome palace
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.30, H * 0.94);
      c.lineTo(W * 0.32, H * 0.34);
      c.quadraticCurveTo(W * 0.50, H * 0.04, W * 0.68, H * 0.34);
      c.lineTo(W * 0.70, H * 0.94);
      c.closePath();
    }, { fill: '#f7ead2', edge: 14, line: 5 });

    // Glowing pearl crown atop dome
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.arc(W * 0.50, H * 0.14, 24, 0, Math.PI * 2);
    }, { fill: '#fff8db', edge: 8, line: 3.5 });

    // Warm golden scallop archway
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.41, H * 0.94);
      c.lineTo(W * 0.41, H * 0.64);
      c.arc(W * 0.50, H * 0.64, W * 0.09, Math.PI, 0);
      c.lineTo(W * 0.59, H * 0.94);
      c.closePath();
    }, { fill: '#ffe59c', edge: 8, line: 4 });
  }, { interactId: 'coral_palace' });
  g.add(palace);
  g.userData.interactId = 'coral_palace';
  return wrapPopUp(g, { zone: 0, delay: 0.06, sway: 0.008 });
}

function createSailingShipProp(interactId, zone, palette = 'festive') {
  const g = new THREE.Group();
  const isSunset = palette === 'sunset';
  const ship = makeCutoutMesh(6.2, 5.4, (ctx, W, H) => {
    // Tall billowing paper sails
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.48, H * 0.12);
      c.quadraticCurveTo(W * 0.74, H * 0.32, W * 0.68, H * 0.60);
      c.lineTo(W * 0.28, H * 0.60);
      c.quadraticCurveTo(W * 0.34, H * 0.34, W * 0.48, H * 0.12);
      c.closePath();
    }, { fill: isSunset ? '#fff0d6' : '#fbf4e2', edge: 12, line: 4.5 });

    // Mast & festive pennant flags
    ctx.strokeStyle = '#6f4a2e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(W * 0.48, H * 0.10);
    ctx.lineTo(W * 0.48, H * 0.72);
    ctx.stroke();

    const flagColors = ['#e86f60', '#f4cc62', '#64b8c2'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = flagColors[i];
      ctx.beginPath();
      ctx.moveTo(W * (0.28 + i * 0.16), H * 0.24);
      ctx.lineTo(W * (0.35 + i * 0.16), H * 0.31);
      ctx.lineTo(W * (0.41 + i * 0.16), H * 0.24);
      ctx.closePath();
      ctx.fill();
    }

    // Wooden ship hull
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.10, H * 0.64);
      c.lineTo(W * 0.90, H * 0.64);
      c.quadraticCurveTo(W * 0.80, H * 0.92, W * 0.50, H * 0.94);
      c.quadraticCurveTo(W * 0.20, H * 0.92, W * 0.10, H * 0.64);
      c.closePath();
    }, { fill: isSunset ? '#a85f3e' : '#8f593c', edge: 13, line: 5 });

    // Glowing deck lanterns
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = '#ffe588';
      ctx.beginPath();
      ctx.arc(W * (0.24 + k * 0.17), H * 0.73, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }, { interactId });
  g.add(ship);
  g.userData.interactId = interactId;
  return wrapPopUp(g, { zone, delay: 0.14, sway: 0.015 });
}

function createSeasideCastleProp() {
  const g = new THREE.Group();
  const castle = makeCutoutMesh(7.4, 6.8, (ctx, W, H) => {
    // Left & right towers
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.14, H * 0.36, W * 0.18, H * 0.58, 6);
      c.roundRect(W * 0.68, H * 0.36, W * 0.18, H * 0.58, 6);
    }, { fill: '#f6ebd5', edge: 12, line: 4.5 });

    // Tower spires
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.11, H * 0.38);
      c.lineTo(W * 0.23, H * 0.12);
      c.lineTo(W * 0.35, H * 0.38);
      c.closePath();
      c.moveTo(W * 0.65, H * 0.38);
      c.lineTo(W * 0.77, H * 0.12);
      c.lineTo(W * 0.89, H * 0.38);
      c.closePath();
    }, { fill: '#6c92be', edge: 11, line: 4.5 });

    // Center keep & warm balcony
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.30, H * 0.28, W * 0.40, H * 0.66, 8);
    }, { fill: '#faf0dc', edge: 13, line: 5 });

    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.moveTo(W * 0.28, H * 0.30);
      c.lineTo(W * 0.50, H * 0.06);
      c.lineTo(W * 0.72, H * 0.30);
      c.closePath();
    }, { fill: '#d67872', edge: 12, line: 4.5 });

    // Balcony railing & glowing windows
    drawCutoutStroke(ctx, (c) => {
      c.beginPath();
      c.roundRect(W * 0.37, H * 0.52, W * 0.26, H * 0.10, 6);
    }, { fill: '#f0d8a8', edge: 8, line: 3.5 });

    ctx.fillStyle = '#ffe594';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    for (const [wx, wy] of [[0.23, 0.52], [0.50, 0.43], [0.77, 0.52]]) {
      ctx.beginPath();
      ctx.arc(W * wx, H * wy, 15, Math.PI, 0);
      ctx.lineTo(W * wx + 15, H * wy + 24);
      ctx.lineTo(W * wx - 15, H * wy + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }, { interactId: 'castle_balcony' });
  g.add(castle);
  g.userData.interactId = 'castle_balcony';
  return g;
}

function createRainbowArch() {
  const group = new THREE.Group();
  const colors = ['#f28482', '#f6ad7b', '#f7df85', '#95d5a2', '#82c8e5', '#93a6e8', '#c59de8'];
  group.userData.bandMats = [];
  colors.forEach((col, i) => {
    const rOuter = 9.4 - i * 0.46;
    const rInner = rOuter - 0.44;
    const geo = new THREE.RingGeometry(rInner, rOuter, 44, 1, 0, Math.PI);
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = -i * 0.02;
    mesh.userData.interactId = 'rainbow_arch';
    group.add(mesh);
    group.userData.bandMats.push(mat);
  });
  group.userData.interactId = 'rainbow_arch';
  return group;
}

// ==================== Main LittleMermaidWorld Class ====================

export class LittleMermaidWorld extends BasePapercraftWorld {
  constructor(canvas, opts = {}) {
    super(canvas, { ...opts, autoInit: false });
    this.actorTargets = new Map();
    this.stateFlags = {
      stormLevel: 0,
      targetStormLevel: 0,
      sunElevation: 0.8,
      targetSunElevation: 0.8,
      rainbowOpacity: 0,
      targetRainbowOpacity: 0,
      shellState: 'hidden',
      seaKingMode: 'palace',
      turtleMode: 'swim',
      castleOpen: false,
      castleProgress: 0,
      nightCalm: false,
      mistActive: false,
      darkWaveLevel: 0,
      targetDarkWaveLevel: 0,
      threeDayHalo: 0,
    };
    this.waveStrips = [];
    this._initWorld();
  }

  // Zero-clipping surface height reference across zones
  getSurfaceY(x, z) {
    // Zone 3 golden beach + meadow terrace
    if (x >= 9.0 && x <= 21.8 && z >= -7 && z <= 7) {
      return x >= 13.5 ? 0.55 : 0.34;
    }
    // Zone 4 far-right sandy tongue
    if (x >= 23.8 && x <= 30.2 && z >= 0.4 && z <= 4.6) {
      return 0.45;
    }
    // Open water / swim surface
    return 0.72;
  }

  _buildDiorama() {
    // 1. Panoramic Hand-Painted Watercolor Papercraft Board (68 x 28)
    const groundMat = new THREE.MeshStandardMaterial({
      map: createMermaidBoardTexture(),
      roughness: 0.92,
    });
    const edgeMat = new THREE.MeshStandardMaterial({ color: '#c4a478', roughness: 0.95 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(68, 0.7, 28), [
      edgeMat,
      edgeMat,
      groundMat,
      edgeMat,
      edgeMat,
      edgeMat,
    ]);
    board.position.set(8, -0.35, 0);
    board.receiveShadow = true;
    this.scene.add(board);

    // 2. Layered undulating translucent paper ocean wave strips
    for (let i = 0; i < 4; i++) {
      const wave = makeCutoutMesh(18, 1.35, (ctx, W, H) => {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(132, 210, 226, 0.55)' : 'rgba(92, 174, 202, 0.48)';
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let k = 0; k <= 8; k++) {
          const x = (k / 8) * W;
          const y = H * 0.45 + Math.sin(k * Math.PI) * 14;
          ctx.quadraticCurveTo(x + W / 16, y - 28, x + W / 8, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 250, 236, 0.65)';
        ctx.lineWidth = 5;
        ctx.stroke();
      }, { castShadow: false });
      const wx = [-14, -4, 4, 28][i];
      const wz = [5.2, 5.8, 5.0, 5.4][i];
      wave.position.set(wx, 0.05, wz);
      wave.userData.baseX = wx;
      wave.userData.phase = i * 1.4;
      this.scene.add(wave);
      this.waveStrips.push(wave);
    }

    // 3. Zone 0: Coral Palace, Singing Fish, Dancing Starfish, Kelp Forest
    this.coralPalace = createCoralPalaceProp();
    this.coralPalace.position.set(-16.5, 0, -4.4);
    this._registerPopUp(this.coralPalace);
    this._registerInteractable('coral_palace', this.coralPalace, new THREE.Vector3(0, 5.2, 0.4));

    this.singingFish = wrapPopUp(
      makeCutoutMesh(2.4, 1.7, (ctx, W, H) => {
        const specs = [[0.30, 0.52, '#f59c62'], [0.56, 0.34, '#f8d264'], [0.70, 0.68, '#7ad1d9']];
        for (const [fx, fy, col] of specs) {
          drawCutoutStroke(ctx, (c) => {
            c.beginPath();
            c.ellipse(W * fx, H * fy, 36, 22, 0, 0, Math.PI * 2);
            c.moveTo(W * fx - 32, H * fy);
            c.lineTo(W * fx - 54, H * fy - 18);
            c.lineTo(W * fx - 54, H * fy + 18);
            c.closePath();
          }, { fill: col, edge: 9, line: 3.5 });
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(W * fx + 14, H * fy - 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }, { interactId: 'singing_fish' }),
      { zone: 0, delay: 0.16, sway: 0.03 }
    );
    this.singingFish.position.set(-19.8, 0.75, 0.4);
    this._registerPopUp(this.singingFish);
    this._registerInteractable('singing_fish', this.singingFish, new THREE.Vector3(0, 1.9, 0));

    this.dancingStarfish = wrapPopUp(
      makeCutoutMesh(1.5, 1.5, (ctx, W, H) => {
        drawCutoutStroke(ctx, (c) => {
          c.beginPath();
          for (let i = 0; i < 10; i++) {
            const ang = (i * Math.PI) / 5 - Math.PI / 2;
            const rad = i % 2 === 0 ? W * 0.38 : W * 0.18;
            const px = W * 0.5 + Math.cos(ang) * rad;
            const py = H * 0.54 + Math.sin(ang) * rad;
            if (i === 0) c.moveTo(px, py);
            else c.lineTo(px, py);
          }
          c.closePath();
        }, { fill: '#f27d66', edge: 11, line: 4 });
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(W * 0.44, H * 0.50, 5, 0, Math.PI * 2);
        ctx.arc(W * 0.56, H * 0.50, 5, 0, Math.PI * 2);
        ctx.fill();
      }, { interactId: 'dancing_starfish' }),
      { zone: 0, delay: 0.22, sway: 0.04 }
    );
    this.dancingStarfish.position.set(-14.2, 0.15, 2.5);
    this._registerPopUp(this.dancingStarfish);
    this._registerInteractable('dancing_starfish', this.dancingStarfish, new THREE.Vector3(0, 1.6, 0));

    this.kelpForest = wrapPopUp(
      makeCutoutMesh(2.6, 3.6, (ctx, W, H) => {
        for (const [kx, col] of [[0.28, '#4ea382'], [0.52, '#62b890'], [0.74, '#449174']]) {
          drawCutoutStroke(ctx, (c) => {
            c.beginPath();
            c.moveTo(W * kx, H * 0.96);
            c.bezierCurveTo(W * (kx - 0.14), H * 0.65, W * (kx + 0.14), H * 0.35, W * kx, H * 0.08);
            c.bezierCurveTo(W * (kx + 0.12), H * 0.35, W * (kx - 0.08), H * 0.65, W * (kx + 0.08), H * 0.96);
            c.closePath();
          }, { fill: col, edge: 9, line: 3.5 });
        }
      }, { interactId: 'kelp_forest' }),
      { zone: 0, delay: 0.18, sway: 0.05 }
    );
    this.kelpForest.position.set(-12.2, 0, -1.6);
    this._registerPopUp(this.kelpForest);
    this._registerInteractable('kelp_forest', this.kelpForest, new THREE.Vector3(0, 3.3, 0));

    // 4. Zone 1: Starry Sea, Early Royal Ship, Firework Lantern
    this.royalShipEarly = createSailingShipProp('royal_ship_early', 1, 'festive');
    this.royalShipEarly.position.set(-5.8, 0.18, -2.2);
    this._registerPopUp(this.royalShipEarly);
    this._registerInteractable('royal_ship_early', this.royalShipEarly, new THREE.Vector3(0, 4.8, 0));

    this.fireworkLantern = wrapPopUp(
      makeCutoutMesh(1.9, 2.2, (ctx, W, H) => {
        drawCutoutStroke(ctx, (c) => {
          c.beginPath();
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            const r = i % 2 === 0 ? W * 0.40 : W * 0.18;
            const px = W * 0.5 + Math.cos(a) * r;
            const py = H * 0.46 + Math.sin(a) * r;
            if (i === 0) c.moveTo(px, py);
            else c.lineTo(px, py);
          }
          c.closePath();
        }, { fill: '#ffe078', edge: 10, line: 3.5 });
      }, { interactId: 'firework_lantern', castShadow: false }),
      { zone: 1, delay: 0.24, sway: 0.03 }
    );
    this.fireworkLantern.position.set(-8.6, 3.8, -4.6);
    this._registerPopUp(this.fireworkLantern);
    this._registerInteractable('firework_lantern', this.fireworkLantern, new THREE.Vector3(0, 2.1, 0));

    // 5. Zone 2: Kelp Cove Arch, Witch Potion Bottle, Singleton Golden Shell
    this.kelpArch = wrapPopUp(
      makeCutoutMesh(6.6, 5.2, (ctx, W, H) => {
        drawCutoutStroke(ctx, (c) => {
          c.beginPath();
          c.moveTo(W * 0.08, H * 0.96);
          c.quadraticCurveTo(W * 0.10, H * 0.10, W * 0.50, H * 0.08);
          c.quadraticCurveTo(W * 0.90, H * 0.10, W * 0.92, H * 0.96);
          c.lineTo(W * 0.72, H * 0.96);
          c.quadraticCurveTo(W * 0.68, H * 0.34, W * 0.50, H * 0.34);
          c.quadraticCurveTo(W * 0.32, H * 0.34, W * 0.28, H * 0.96);
          c.closePath();
        }, { fill: '#48507a', edge: 13, line: 5 });
      }),
      { zone: 2, delay: 0.08, sway: 0.008 }
    );
    this.kelpArch.position.set(2.8, 0, -4.4);
    this._registerPopUp(this.kelpArch);

    this.witchCauldron = wrapPopUp(
      makeCutoutMesh(1.6, 1.9, (ctx, W, H) => {
        drawCutoutStroke(ctx, (c) => {
          c.beginPath();
          c.roundRect(W * 0.38, H * 0.18, W * 0.24, H * 0.18, 6);
          c.arc(W * 0.50, H * 0.64, W * 0.30, 0, Math.PI * 2);
        }, { fill: '#b88cf2', edge: 10, line: 4 });
        ctx.fillStyle = 'rgba(255, 245, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(W * 0.42, H * 0.56, 12, 0, Math.PI * 2);
        ctx.fill();
      }, { interactId: 'witch_cauldron' }),
      { zone: 2, delay: 0.2, sway: 0.02 }
    );
    this.witchCauldron.position.set(4.5, 0.35, -1.2);
    this._registerPopUp(this.witchCauldron);
    this._registerInteractable('witch_cauldron', this.witchCauldron, new THREE.Vector3(0, 2.0, 0));

    // Three-day sunset magic halo ring in Cave (Ch 4 cue)
    this.threeDayHalo = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.38, 32),
      new THREE.MeshBasicMaterial({ color: '#ffd978', transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    this.threeDayHalo.position.set(2.8, 3.0, -1.6);
    this.scene.add(this.threeDayHalo);

    // SINGLETON Golden Shell Prop (moves dynamically across cave -> balcony -> ship -> shattered stardust!)
    this.goldenShellGroup = new THREE.Group();
    this.goldenShellGroup.userData.interactId = 'golden_shell_prop';
    this.goldenShellIntactMesh = makeCutoutMesh(1.15, 1.15, (ctx, W, H) => {
      drawCutoutStroke(ctx, (c) => {
        c.beginPath();
        c.moveTo(W * 0.50, H * 0.14);
        c.bezierCurveTo(W * 0.84, H * 0.24, W * 0.86, H * 0.72, W * 0.50, H * 0.88);
        c.bezierCurveTo(W * 0.14, H * 0.72, W * 0.16, H * 0.24, W * 0.50, H * 0.14);
        c.closePath();
      }, { fill: '#f8d367', edge: 10, line: 4 });
      ctx.strokeStyle = '#c8892b';
      ctx.lineWidth = 3.5;
      for (const ang of [-0.35, 0, 0.35]) {
        ctx.beginPath();
        ctx.moveTo(W * 0.50, H * 0.82);
        ctx.lineTo(W * (0.50 + Math.sin(ang) * 0.28), H * 0.24);
        ctx.stroke();
      }
    }, { interactId: 'golden_shell_prop' });

    // Residual deck stardust after Ch 8 2D shatter (replaces intact shell permanently!)
    this.goldenShellStardustMesh = makeCutoutMesh(1.4, 0.9, (ctx, W, H) => {
      const pts = [[0.24, 0.56, 12], [0.46, 0.40, 16], [0.68, 0.58, 13], [0.54, 0.72, 10]];
      for (const [sx, sy, r] of pts) {
        ctx.fillStyle = '#ffe585';
        ctx.beginPath();
        ctx.arc(W * sx, H * sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }, { interactId: 'golden_shell_prop', castShadow: false });
    this.goldenShellStardustMesh.visible = false;

    this.goldenShellGroup.add(this.goldenShellIntactMesh, this.goldenShellStardustMesh);
    this.goldenShellGroup.visible = false;
    this.scene.add(this.goldenShellGroup);
    this._registerInteractable('golden_shell_prop', this.goldenShellGroup, new THREE.Vector3(0, 1.3, 0));

    // 6. Zone 3: Golden Beach, Seaside Castle (folds until Ch 5!), Flower Arch, Mirror Lake Rowboat
    this.sandyBeachProp = wrapPopUp(
      makeCutoutMesh(2.4, 1.35, (ctx, W, H) => {
        drawCutoutStroke(ctx, (c) => {
          c.beginPath();
          c.ellipse(W * 0.42, H * 0.68, W * 0.28, H * 0.22, -0.1, 0, Math.PI * 2);
          c.ellipse(W * 0.68, H * 0.72, W * 0.18, H * 0.15, 0.15, 0, Math.PI * 2);
        }, { fill: '#f6d692', edge: 10, line: 4 });
        // Cute coral shell on sand
        drawCutoutStroke(ctx, (c) => {
          c.beginPath();
          c.arc(W * 0.56, H * 0.60, 20, Math.PI, 0);
          c.closePath();
        }, { fill: '#f5a594', edge: 7, line: 3.5 });
      }, { interactId: 'sandy_beach' }),
      { zone: 3, delay: 0.08, sway: 0.01 }
    );
    this.sandyBeachProp.position.set(11.6, 0.15, 3.2);
    this._registerPopUp(this.sandyBeachProp);
    this._registerInteractable('sandy_beach', this.sandyBeachProp, new THREE.Vector3(0, 1.4, 0));

    // Castle starts folded flat until Ch 5 cue 'unfold_castle' (so Ch 3 beach edge doesn't spoil castle!)
    this.castlePivot = new THREE.Group();
    this.castlePivot.position.set(18.6, 0.45, -4.6);
    this.castleMesh = createSeasideCastleProp();
    this.castlePivot.add(this.castleMesh);
    this.castlePivot.rotation.x = -Math.PI / 2;
    this.castlePivot.scale.setScalar(0.01);
    this.scene.add(this.castlePivot);
    this._registerInteractable('castle_balcony', this.castlePivot, new THREE.Vector3(0, 4.4, 0.6));

    this.flowerArch = new THREE.Group();
    this.flowerArch.position.set(14.8, 0.45, -1.5);
    const archMesh = makeCutoutMesh(3.4, 3.2, (ctx, W, H) => {
      drawCutoutStroke(ctx, (c) => {
        c.beginPath();
        c.moveTo(W * 0.16, H * 0.96);
        c.lineTo(W * 0.16, H * 0.44);
        c.arc(W * 0.50, H * 0.44, W * 0.34, Math.PI, 0);
        c.lineTo(W * 0.84, H * 0.96);
        c.lineTo(W * 0.72, H * 0.96);
        c.lineTo(W * 0.72, H * 0.44);
        c.arc(W * 0.50, H * 0.44, W * 0.22, 0, Math.PI, true);
        c.lineTo(W * 0.28, H * 0.96);
        c.closePath();
      }, { fill: '#88b874', edge: 11, line: 4 });
      for (const [fx, fy, col] of [[0.24, 0.34, '#f7b2c4'], [0.50, 0.16, '#fff2b2'], [0.76, 0.34, '#f7b2c4'], [0.36, 0.22, '#ffffff'], [0.64, 0.22, '#ffffff']]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(W * fx, H * fy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }, { interactId: 'castle_flower_arch' });
    this.flowerArch.add(archMesh);
    this.flowerArch.userData.interactId = 'castle_flower_arch';
    this.flowerArch.visible = false;
    this.scene.add(this.flowerArch);
    this._registerInteractable('castle_flower_arch', this.flowerArch, new THREE.Vector3(0, 3.2, 0));

    this.lakeRowboat = new THREE.Group();
    this.lakeRowboat.position.set(16.2, 0.18, 2.2);
    const boatMesh = makeCutoutMesh(2.9, 1.1, (ctx, W, H) => {
      drawCutoutStroke(ctx, (c) => {
        c.beginPath();
        c.moveTo(W * 0.08, H * 0.42);
        c.lineTo(W * 0.92, H * 0.42);
        c.quadraticCurveTo(W * 0.80, H * 0.92, W * 0.50, H * 0.94);
        c.quadraticCurveTo(W * 0.20, H * 0.92, W * 0.08, H * 0.42);
        c.closePath();
      }, { fill: '#c88d58', edge: 10, line: 4.5 });
    }, { interactId: 'lake_rowboat' });
    this.lakeRowboat.add(boatMesh);
    this.lakeRowboat.userData.interactId = 'lake_rowboat';
    this.lakeRowboat.visible = false;
    this.scene.add(this.lakeRowboat);
    this._registerInteractable('lake_rowboat', this.lakeRowboat, new THREE.Vector3(0, 1.35, 0));

    // Coastal blossom trees & bushes around Zone 3 garden (shared papercraft.js!)
    for (const [tx, tz, variant, sc] of [
      [13.4, -4.6, 'blossom', 0.95],
      [21.6, -4.0, 'meadow', 1.0],
    ]) {
      const tree = createPaperTree(variant, sc, 3, 0.25);
      tree.position.set(tx, 0.35, tz);
      this._registerPopUp(tree);
    }
    const bush = createPaperBush(true, 0.9, 3, 0.3);
    bush.position.set(19.8, 0.35, 1.8);
    this._registerPopUp(bush);

    // 7. Zone 4: Sunset Engagement Galleon, Seagull, Paper Sun Disc, Rainbow Arch, Dark Wave
    this.sunsetGalleon = createSailingShipProp('sunset_galleon', 4, 'sunset');
    this.sunsetGalleon.position.set(28.6, 0.2, -1.6);
    this._registerPopUp(this.sunsetGalleon);
    this._registerInteractable('sunset_galleon', this.sunsetGalleon, new THREE.Vector3(0, 5.0, 0));

    // Paper Sun Disc (controls 3-day sunset countdown & Ch 9 half-sun clearly above horizon!)
    this.sunDisc = makeCutoutMesh(4.4, 4.4, (ctx, W, H) => {
      const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, 12, W * 0.5, H * 0.5, W * 0.42);
      grad.addColorStop(0, '#fff7cc');
      grad.addColorStop(0.65, '#ffca6b');
      grad.addColorStop(1, '#f59256');
      drawCutoutStroke(ctx, (c) => {
        c.beginPath();
        c.arc(W * 0.5, H * 0.5, W * 0.38, 0, Math.PI * 2);
      }, { fill: grad, edge: 12, line: 3.5, stroke: '#d87b44' });
    }, { castShadow: false });
    this.sunDisc.position.set(30.5, 6.2, -10.8);
    this.scene.add(this.sunDisc);

    // Paper Rainbow Arch (Zone 4, fades in Ch 10)
    this.rainbowArch = createRainbowArch();
    this.rainbowArch.position.set(27.8, 0.3, -6.2);
    this.scene.add(this.rainbowArch);
    this._registerInteractable('rainbow_arch', this.rainbowArch, new THREE.Vector3(0, 7.2, 0.5));

    // Ch 9 Dark Wave Wall (rises when witch retaliates, clears when Sea King flashes trident!)
    this.darkWaveWall = makeCutoutMesh(7.2, 4.6, (ctx, W, H) => {
      drawCutoutStroke(ctx, (c) => {
        c.beginPath();
        c.moveTo(W * 0.06, H * 0.96);
        c.quadraticCurveTo(W * 0.16, H * 0.18, W * 0.52, H * 0.14);
        c.quadraticCurveTo(W * 0.72, H * 0.14, W * 0.62, H * 0.34);
        c.quadraticCurveTo(W * 0.86, H * 0.44, W * 0.94, H * 0.96);
        c.closePath();
      }, { fill: '#2c3d66', edge: 12, line: 5, stroke: '#1d2642' });
    }, { castShadow: false });
    this.darkWaveWall.position.set(32.5, -4.5, 0.2);
    this.darkWaveWall.visible = false;
    this.scene.add(this.darkWaveWall);

    // 8. 6 Main Papercraft Actors
    this.mermaid = createMermaidActor();
    this.scene.add(this.mermaid);

    this.turtle = createTurtleActor();
    this.scene.add(this.turtle);

    this.prince = createPrinceActor();
    this.scene.add(this.prince);

    this.seaKing = createSeaKingActor();
    this.scene.add(this.seaKing);
    this._registerInteractable('king_trident', this.seaKing.userData.tridentMesh, new THREE.Vector3(0, 2.8, 0));

    this.witch = createWitchActor();
    this.scene.add(this.witch);

    this.seagull = createSeagullActor();
    this.seagull.visible = false;
    this.scene.add(this.seagull);
    this._registerInteractable('seagull_friend', this.seagull, new THREE.Vector3(0, 1.3, 0));

    // 9. Floating Paper Clouds, Starfield & Paper Crescent Moon
    for (const [cx, cy, cz, sc, spd] of [
      [-15, 8.6, -8.5, 1.15, 0.14],
      [-3, 9.0, -9.2, 1.25, 0.18],
      [14, 8.8, -8.8, 1.18, 0.15],
      [28, 9.2, -9.0, 1.22, 0.12],
    ]) {
      const cloud = createPaperCloud(sc);
      cloud.position.set(cx, cy, cz);
      cloud.userData = { baseX: cx, speed: spd };
      this.scene.add(cloud);
      this.clouds.push(cloud);
    }

    // Starfield (inherited fade control via BasePapercraftWorld)
    const starCount = 180;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = -24 + Math.random() * 64;
      starPositions[i * 3 + 1] = 6.2 + Math.random() * 11;
      starPositions[i * 3 + 2] = -12 + Math.random() * 6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#fff6cc',
      size: 0.24,
      transparent: true,
      opacity: 0,
    });
    this.starField = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starField);

    // Paper Crescent Moon
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 160;
    moonCanvas.height = 160;
    const mctx = moonCanvas.getContext('2d');
    mctx.fillStyle = '#fff0b2';
    mctx.beginPath();
    mctx.arc(80, 80, 52, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(102, 68, 44, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'source-over';
    this.moonMat = new THREE.MeshBasicMaterial({
      map: makeTexture(moonCanvas),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    this.moonGroup = new THREE.Group();
    const moonPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), this.moonMat);
    this.moonGroup.add(moonPlane);
    this.moonGroup.position.set(29.8, 8.2, -9.8);
    this.scene.add(this.moonGroup);
  }

  // ==================== Deterministic Scene State Machine ====================

  _setMermaidForm(form) {
    const isLegs = form === 'legs';
    this.mermaid.userData.tailMesh.visible = !isLegs;
    this.mermaid.userData.legsMesh.visible = isLegs;
  }

  _setTurtleMode(mode) {
    this.stateFlags.turtleMode = mode;
    const isSleeping = mode === 'sleeping';
    this.turtle.userData.awakeMesh.visible = !isSleeping;
    this.turtle.userData.sleepMesh.visible = isSleeping;
  }

  _setShellState(shellState) {
    this.stateFlags.shellState = shellState;
    this.goldenShellGroup.visible = shellState !== 'hidden';
    const isShattered = shellState === 'shattered';
    this.goldenShellIntactMesh.visible = !isShattered;
    this.goldenShellStardustMesh.visible = isShattered;

    if (shellState === 'cave_dim' || shellState === 'cave_glow') {
      this.goldenShellGroup.position.set(3.2, 1.85, -1.6);
    } else if (shellState === 'balcony') {
      this.goldenShellGroup.position.set(18.6, 3.4, -3.5);
    } else if (shellState === 'ship') {
      this.goldenShellGroup.position.set(29.3, 3.25, -0.8);
    } else if (shellState === 'shattered') {
      this.goldenShellGroup.position.set(28.4, 2.08, -0.5);
    }
    this._refreshBeacons();
  }

  _setSeaKingMode(mode) {
    this.stateFlags.seaKingMode = mode;
    if (mode === 'hidden') {
      this.seaKing.visible = false;
      this.seaKing.userData.tridentMesh.visible = false;
    } else if (mode === 'palace') {
      this.seaKing.visible = true;
      this.seaKing.userData.tridentMesh.visible = true;
      this.seaKing.position.set(-18.6, 0.95, -2.2);
      this.seaKing.rotation.y = 0.25;
      this.seaKing.userData.bodyMesh.material.opacity = 1;
    } else if (mode === 'silhouette') {
      this.seaKing.visible = true;
      this.seaKing.userData.tridentMesh.visible = false; // Do NOT expose rescue trident early!
      this.seaKing.position.set(9.4, 0.9, -4.4);
      this.seaKing.rotation.y = 0.4;
      this.seaKing.userData.bodyMesh.material.opacity = 0.58;
    } else if (mode === 'harbor_hero') {
      this.seaKing.visible = true;
      this.seaKing.userData.tridentMesh.visible = true;
      this.seaKing.position.set(30.9, 0.9, 1.3);
      this.seaKing.rotation.y = -0.3;
      this.seaKing.userData.bodyMesh.material.opacity = 1;
    } else if (mode === 'blessing') {
      this.seaKing.visible = true;
      this.seaKing.userData.tridentMesh.visible = true;
      this.seaKing.position.set(30.4, 0.85, 0.8);
      this.seaKing.rotation.y = -0.35;
      this.seaKing.userData.bodyMesh.material.opacity = 1;
    }
    this._refreshBeacons();
  }

  _setWitchMode(mode) {
    this.witch.visible = mode !== 'hidden';
    const isDisguise = mode === 'disguise_balcony' || mode === 'disguise_ship';
    this.witch.userData.witchMesh.visible = !isDisguise;
    this.witch.userData.disguiseMesh.visible = isDisguise;

    if (mode === 'cave_hidden') {
      this.witch.visible = false;
      this.witch.position.set(3.4, 1.15, -3.2);
    } else if (mode === 'cave_visible') {
      this.witch.visible = true;
      this.witch.position.set(3.6, 1.25, -1.8);
      this.witch.rotation.y = -0.38;
    } else if (mode === 'disguise_balcony') {
      this.witch.position.set(18.6, 2.25, -3.7);
      this.witch.rotation.y = 0.08;
    } else if (mode === 'disguise_ship') {
      this.witch.position.set(29.6, 2.05, -0.9);
      this.witch.rotation.y = -0.3;
    } else if (mode === 'harbor_revenge') {
      this.witch.visible = true;
      this.witch.userData.witchMesh.visible = true;
      this.witch.userData.disguiseMesh.visible = false;
      this.witch.position.set(32.0, 1.1, 0.6);
      this.witch.rotation.y = -0.4;
    }
  }

  _setPrinceMode(mode) {
    this.prince.visible = mode !== 'hidden';
    this.prince.rotation.z = 0;
    this.prince.userData.mistRing.material.opacity = 0;
    if (mode === 'early_ship') {
      this.prince.position.set(-5.6, 2.05, -1.6);
      this.prince.rotation.y = -0.25;
    } else if (mode === 'overboard') {
      this.prince.position.set(-6.8, 0.72, 0.9);
      this.prince.rotation.z = 0.45;
    } else if (mode === 'beach_unconscious') {
      this.prince.position.set(11.1, 0.42, 1.5);
      this.prince.rotation.z = 1.25;
    } else if (mode === 'beach_search') {
      this.prince.position.set(14.6, 0.55, 1.4);
      this.prince.rotation.y = -0.45;
    } else if (mode === 'castle_walk') {
      this.prince.position.set(16.6, 0.55, 0.5);
      this.prince.rotation.y = -0.2;
    } else if (mode === 'balcony_courtyard') {
      this.prince.position.set(18.0, 0.55, 0.8);
      this.prince.rotation.y = 0.05;
    } else if (mode === 'sunset_ship_entranced') {
      this.prince.position.set(28.3, 2.05, -0.7);
      this.prince.rotation.y = 0.2;
      this.prince.userData.mistRing.material.opacity = 0.65;
    } else if (mode === 'sunset_ship_awake') {
      this.prince.position.set(28.0, 2.05, -0.1);
      this.prince.rotation.y = -0.25;
      this.prince.userData.mistRing.material.opacity = 0;
    } else if (mode === 'rainbow_shore') {
      this.prince.position.set(28.1, 0.65, 1.25);
      this.prince.rotation.y = -0.2;
    }
  }

  _setCastleOpen(open, instant = false) {
    this.stateFlags.castleOpen = Boolean(open);
    if (instant) {
      this.stateFlags.castleProgress = open ? 1 : 0;
      this.castlePivot.rotation.x = open ? 0 : -Math.PI / 2;
      this.castlePivot.scale.setScalar(open ? 1 : 0.01);
    }
    this.flowerArch.visible = Boolean(open);
    this.lakeRowboat.visible = Boolean(open);
    this._refreshBeacons();
  }

  _onApplyScene(sceneCfg, sceneIndex) {
    this.actorTargets.clear();
    const st = sceneCfg.sceneState || {};

    this._setMermaidForm(st.mermaidForm || 'tail');
    if (st.mermaidPos) {
      this.mermaid.position.set(st.mermaidPos.x, st.mermaidPos.y, st.mermaidPos.z);
      this.mermaid.rotation.y = st.mermaidPos.rotY || 0;
    }
    this.mermaid.userData.voiceAura.material.opacity = 0;

    this._setTurtleMode(st.turtleMode || 'swim');
    if (st.turtlePos) {
      this.turtle.position.set(st.turtlePos.x, st.turtlePos.y, st.turtlePos.z);
      this.turtle.rotation.y = st.turtlePos.rotY || 0;
    }

    this._setPrinceMode(st.princeMode || 'hidden');
    this._setWitchMode(st.witchMode || 'hidden');
    this._setSeaKingMode(st.seaKingMode || 'hidden');
    this._setShellState(st.shellState || 'hidden');
    this._setCastleOpen(Boolean(st.castleOpen), true);

    this.seagull.visible = st.seagullMode === 'hover_ship';
    if (this.seagull.visible) {
      this.seagull.position.set(29.8, 5.2, -1.2);
    }

    this.stateFlags.stormLevel = st.stormLevel || 0;
    this.stateFlags.targetStormLevel = st.stormLevel || 0;
    this.stateFlags.sunElevation = typeof st.sunElevation === 'number' ? st.sunElevation : 0.6;
    this.stateFlags.targetSunElevation = this.stateFlags.sunElevation;
    this.stateFlags.rainbowOpacity = st.rainbowOpacity || 0;
    this.stateFlags.targetRainbowOpacity = st.rainbowOpacity || 0;
    this.stateFlags.nightCalm = Boolean(st.nightCalm);
    this.stateFlags.mistActive = Boolean(st.mistActive);
    this.stateFlags.darkWaveLevel = 0;
    this.stateFlags.targetDarkWaveLevel = 0;
    this.stateFlags.threeDayHalo = 0;
    this.threeDayHalo.material.opacity = 0;
    this.darkWaveWall.visible = false;
    this.darkWaveWall.position.y = -4.5;

    // Move moon X gently near active scene when night sky is visible
    if (this.moonGroup) {
      this.moonGroup.position.x = sceneIndex <= 2 ? -6.2 : 28.4;
    }
  }

  _moveActor(actor, pos, speed = 2.6) {
    if (!actor || !pos) return;
    this.actorTargets.set(actor, {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      rotY: pos.rotY ?? actor.rotation.y,
      speed,
    });
  }

  executeCue(cue) {
    if (!cue) return;
    switch (cue.type) {
      case 'spawn_music_bubbles':
        this.spawnSparkleBurst(new THREE.Vector3(cue.x, cue.y, cue.z), 12);
        break;
      case 'move_actors':
        if (cue.mermaid) this._moveActor(this.mermaid, cue.mermaid, cue.speed || 2.5);
        if (cue.turtle) this._moveActor(this.turtle, cue.turtle, cue.speed || 2.5);
        break;
      case 'launch_fireworks':
        this.spawnSparkleBurst(new THREE.Vector3(cue.x, cue.y, cue.z), 22);
        this.spawnSparkleBurst(new THREE.Vector3(cue.x + 2.4, cue.y + 0.8, cue.z - 0.8), 18);
        break;
      case 'prince_fall_overboard':
        this._setPrinceMode('overboard');
        this.spawnSmokeBurst(new THREE.Vector3(-6.8, 0.8, 0.9), 8, false);
        break;
      case 'rescue_to_beach':
        this.stateFlags.targetStormLevel = 0.35;
        this._moveActor(this.mermaid, { x: 10.0, y: 0.45, z: 1.9, rotY: 0.45 }, 4.6);
        this._moveActor(this.turtle, { x: 8.9, y: 0.55, z: 2.4, rotY: 0.4 }, 4.4);
        this._setPrinceMode('beach_unconscious');
        if (cue.camera) {
          const aspect = window.innerWidth / Math.max(1, window.innerHeight);
          const cam = aspect < 0.85 && cue.portraitCamera ? cue.portraitCamera : cue.camera;
          this.setCameraTarget(cam);
        }
        break;
      case 'set_beach_morning':
        this.stateFlags.targetStormLevel = 0;
        this.stateFlags.targetSunElevation = 0.48;
        this.lightTarget.skyTop = '#d2e9f7';
        this.lightTarget.fog.set('#f6ebd4');
        this.lightTarget.sunColor.set('#ffecc2');
        this.lightTarget.sunIntensity = 1.48;
        this.lightTarget.ambientColor.set('#f0dec0');
        this.lightTarget.ambientIntensity = 0.94;
        this.lightTarget.starsOpacity = 0;
        if (this.canvas.parentElement) {
          this.canvas.parentElement.style.setProperty('--sky-top', '#cde8f6');
          this.canvas.parentElement.style.setProperty('--sky-bottom', '#ffefd1');
        }
        this.mermaid.userData.voiceAura.material.opacity = 0.48;
        break;
      case 'mermaid_slip_to_sea':
        this.mermaid.userData.voiceAura.material.opacity = 0;
        this._moveActor(this.mermaid, { x: 7.4, y: 0.65, z: 3.1, rotY: -0.6 }, 2.6);
        break;
      case 'prince_wake_beach':
        this.prince.rotation.z = 0;
        this.prince.position.set(11.2, 0.48, 1.5);
        this.prince.rotation.y = -0.35;
        this.spawnSparkleBurst(new THREE.Vector3(11.2, 2.0, 1.5), 10);
        break;
      case 'witch_emerge_cave':
        this._setWitchMode('cave_visible');
        this.spawnSmokeBurst(new THREE.Vector3(3.6, 1.4, -1.8), 6, true);
        break;
      case 'show_three_day_halo':
        this.stateFlags.threeDayHalo = 1.0;
        break;
      case 'shell_seal_voice':
        this.stateFlags.threeDayHalo = 0;
        this._setShellState('cave_glow');
        this.spawnSparkleBurst(new THREE.Vector3(3.2, 2.0, -1.5), 14);
        break;
      case 'starlight_swirl_start':
        this.spawnSparkleBurst(new THREE.Vector3(10.6, 1.6, 2.6), 20);
        break;
      case 'complete_legs_on_beach':
        this._setMermaidForm('legs');
        this.mermaid.position.set(12.2, 0.42, 1.8);
        this.mermaid.rotation.y = 0.35;
        break;
      case 'prince_meet_beach':
        this._moveActor(this.prince, { x: 13.7, y: 0.50, z: 1.7, rotY: -0.45 }, 2.4);
        break;
      case 'unfold_castle':
        this._setCastleOpen(true, false);
        break;
      case 'lake_boat_ride':
        // Zero-clipping seated height inside rowboat
        this._moveActor(this.mermaid, { x: 15.6, y: 0.66, z: 2.15, rotY: 0.25 }, 2.5);
        this._moveActor(this.prince, { x: 16.7, y: 0.66, z: 2.15, rotY: -0.25 }, 2.5);
        break;
      case 'lakeside_dance_rest':
        this._moveActor(this.mermaid, { x: 14.9, y: 0.55, z: 0.9, rotY: 0.35 }, 2.4);
        this._moveActor(this.prince, { x: 16.5, y: 0.55, z: 0.9, rotY: -0.35 }, 2.4);
        break;
      case 'lakeside_post_gesture':
        this.mermaid.position.set(15.0, 0.55, 0.9);
        this.prince.position.set(16.6, 0.55, 0.9);
        break;
      case 'seaking_search_silhouette':
        this._setSeaKingMode('silhouette');
        this.setCameraTarget({ x: 13.8, y: 11.4, z: 15.0, lookX: 13.0, lookY: 1.2, lookZ: -1.6 });
        break;
      case 'balcony_shell_song':
        this.spawnSparkleBurst(new THREE.Vector3(18.6, 3.6, -3.2), 14);
        break;
      case 'prince_entranced_mist':
        this.stateFlags.mistActive = true;
        this.prince.userData.mistRing.material.opacity = 0.65;
        break;
      case 'point_to_sunset_galleon':
        this.setCameraTarget({ x: 21.8, y: 11.5, z: 15.2, lookX: 22.8, lookY: 1.5, lookZ: -1.2 });
        break;
      case 'sunset_slow_descend':
        this.stateFlags.targetSunElevation = 0.12;
        break;
      case 'mermaid_point_shell_wave':
        this._moveActor(this.mermaid, { x: 26.2, y: 2.05, z: 0.9, rotY: -0.35 }, 2.4);
        this.spawnSparkleBurst(new THREE.Vector3(29.3, 3.4, -0.8), 10);
        break;
      case 'turtle_call_seagull':
        this.seagull.visible = true;
        this.seagull.position.set(22.0, 6.8, -3.5);
        this._moveActor(this.seagull, { x: 29.2, y: 4.8, z: -0.8, rotY: 0.2 }, 4.6);
        this._refreshBeacons();
        break;
      case 'shell_shattered_post_2d':
        // Intact golden shell permanently removed -> residual deck stardust!
        this._setShellState('shattered');
        this.seagull.visible = true;
        this.seagull.position.set(30.4, 5.2, -1.6);
        this.mermaid.userData.voiceAura.material.opacity = 0.62;
        break;
      case 'voice_restored_wake_prince':
        this.stateFlags.mistActive = false;
        this._setPrinceMode('sunset_ship_awake');
        this.mermaid.userData.voiceAura.material.opacity = 0.72;
        this.spawnSparkleBurst(new THREE.Vector3(27.6, 3.1, 0.2), 16);
        break;
      case 'mermaid_happy_tears_nod':
        this._moveActor(this.mermaid, { x: 27.3, y: 2.05, z: 0.2, rotY: 0.25 }, 1.6);
        break;
      case 'bargain_curse_lifted_before_sunset':
        // Curse breaks cleanly BEFORE sunset in 3D (only once!)
        this.spawnSparkleBurst(new THREE.Vector3(27.3, 2.8, 0.2), 20);
        this.mermaid.userData.voiceAura.material.opacity = 0.25;
        break;
      case 'witch_dark_wave_revenge':
        this._setWitchMode('harbor_revenge');
        this.darkWaveWall.visible = true;
        this.stateFlags.targetDarkWaveLevel = 1.0;
        this.stateFlags.targetStormLevel = 0.7;
        this.lightTarget.sunIntensity = 0.86;
        break;
      case 'seaking_post_2d_clear':
        this._setWitchMode('hidden');
        this.stateFlags.targetDarkWaveLevel = 0;
        this.stateFlags.darkWaveLevel = 0;
        this.darkWaveWall.visible = false;
        this.stateFlags.targetStormLevel = 0;
        this._setSeaKingMode('harbor_hero');
        this.lightTarget.sunIntensity = 1.38;
        this.spawnSparkleBurst(new THREE.Vector3(30.9, 3.4, 1.3), 22);
        break;
      case 'seaking_rainbow_blessing':
        this.stateFlags.targetRainbowOpacity = 1.0;
        this.spawnSparkleBurst(new THREE.Vector3(27.5, 2.8, 1.3), 24);
        break;
      case 'shore_celebration_hands':
        this._moveActor(this.mermaid, { x: 27.1, y: 0.65, z: 1.3, rotY: 0.15 }, 1.8);
        this._moveActor(this.prince, { x: 27.9, y: 0.65, z: 1.3, rotY: -0.15 }, 1.8);
        break;
      case 'enter_starry_lullaby_transition':
        this.stateFlags.nightCalm = true;
        this.stateFlags.targetRainbowOpacity = 0.14;
        this.stateFlags.targetSunElevation = -0.35;
        this.lightTarget.fog.set('#1f3154');
        this.lightTarget.sunColor.set('#c4d6f8');
        this.lightTarget.sunIntensity = 0.55;
        this.lightTarget.ambientColor.set('#5a72a0');
        this.lightTarget.ambientIntensity = 0.66;
        this.lightTarget.starsOpacity = 0.92;
        if (this.canvas.parentElement) {
          this.canvas.parentElement.style.setProperty('--sky-top', '#142342');
          this.canvas.parentElement.style.setProperty('--sky-bottom', '#2d4570');
        }
        this._moveActor(this.turtle, { x: 25.0, y: 0.52, z: 2.35, rotY: 0.3 }, 1.6);
        this._refreshBeacons();
        break;
      case 'turtle_stay_asleep_night':
        // Guaranteed peaceful asleep state upon returning to 3D (never wakes up!)
        this._setTurtleMode('sleeping');
        this.stateFlags.nightCalm = true;
        this.enterBedtimeCalm();
        this._refreshBeacons();
        break;
      default:
        break;
    }
  }

  _onBedtimeCalm() {
    this.stateFlags.nightCalm = true;
    this._setTurtleMode('sleeping');
    this._refreshBeacons();
  }

  // ==================== Strict Story-Aware Prop State & Bedtime Rules ====================

  _isPropAllowedNow(id) {
    // Ch 3 storm locks cheerful fireworks
    if (id === 'firework_lantern' && this.stateFlags.stormLevel > 0.25) return false;
    // Zone 4 trident stays hidden until Sea King formally appears
    if (id === 'king_trident' && !this.seaKing.userData.tridentMesh.visible) return false;
    // Castle & arch stay hidden until unfolded in Ch 5
    if ((id === 'castle_balcony' || id === 'castle_flower_arch' || id === 'lake_rowboat') && !this.stateFlags.castleOpen) {
      return false;
    }
    if (id === 'golden_shell_prop' && this.stateFlags.shellState === 'hidden') return false;
    if (id === 'seagull_friend' && !this.seagull.visible) return false;
    if (id === 'rainbow_arch' && this.stateFlags.rainbowOpacity < 0.08) return false;
    return true;
  }

  _shouldBeaconBeVisible(id, baseVisible) {
    if (!this._isPropAllowedNow(id)) return false;
    if (this.stateFlags.nightCalm || this.bedtimeCalmActive) {
      return baseVisible;
    }
    return baseVisible;
  }

  _onBeaconUpdate(id, entry) {
    // Dim non-focal beacons during emotional / bedtime moments so kids stay focused!
    const dim = this.bedtimeCalmActive || this.stateFlags.nightCalm || this.interactionMode === 'emotional';
    entry.beacon.scale.multiplyScalar(dim ? 0.52 : 1.0);
  }

  _isCustomInteractable(id) {
    return id === 'mermaid_actor' || id === 'turtle_actor' || id === 'golden_shell_prop';
  }

  _onCustomClick(id) {
    if (this.interactionMode === 'cutscene') return true;
    if (id === 'golden_shell_prop') {
      if (!this._isPropAllowedNow(id)) return true;
      const reactionKey = this.stateFlags.shellState === 'shattered' ? 'golden_shell_stardust' : 'golden_shell_prop';
      const pos = new THREE.Vector3();
      this.goldenShellGroup.getWorldPosition(pos);
      pos.y += 1.0;
      this.spawnSparkleBurst(pos, this.bedtimeCalmActive ? 4 : 14);
      const isNew = !this.discoveredIds.has(id);
      this.discoveredIds.add(id);
      this._refreshBeacons();
      this.onInteract({
        id: reactionKey,
        isNew,
        discoveredCount: this.discoveredIds.size,
        totalCount: this.getTotalDiscoverables(),
      });
      return true;
    }

    if (id === 'mermaid_actor' || id === 'turtle_actor') {
      const target = id === 'mermaid_actor' ? this.mermaid : this.turtle;
      const pos = new THREE.Vector3();
      target.getWorldPosition(pos);
      pos.y += 1.4;
      // In Ch 10 bedtime calm, never wake the sleeping turtle or do big jumps!
      const quiet = this.bedtimeCalmActive || this.stateFlags.nightCalm;
      this.spawnSparkleBurst(pos, quiet ? 4 : 12);
      this.onInteract({
        id,
        isNew: false,
        discoveredCount: this.discoveredIds.size,
        totalCount: this.getTotalDiscoverables(),
      });
      return true;
    }
    return false;
  }

  triggerPropInteraction(id) {
    if (!this._isPropAllowedNow(id)) return;
    // In Ch 10 bedtime calm, use ultra-gentle click feedback (no bouncy jump or bright flash)
    if (this.bedtimeCalmActive || this.stateFlags.nightCalm) {
      const entry = this.interactableObjects.get(id);
      if (!entry) return;
      const nowMs = performance.now();
      const lastMs = this.propLastClick.get(id) || 0;
      if (nowMs - lastMs < this.propCooldownMs) return;
      this.propLastClick.set(id, nowMs);
      const isNew = !this.discoveredIds.has(id);
      this.discoveredIds.add(id);
      entry.bounce = 0.14;
      this._refreshBeacons();
      const pos = new THREE.Vector3();
      entry.obj.getWorldPosition(pos);
      pos.y += 1.2;
      this.spawnSparkleBurst(pos, 5);
      this.onInteract({
        id,
        isNew,
        discoveredCount: this.discoveredIds.size,
        totalCount: this.getTotalDiscoverables(),
      });
      return;
    }
    super.triggerPropInteraction(id);
  }

  _onPropEffect(id, worldPos) {
    if (id === 'firework_lantern' && this.stateFlags.stormLevel < 0.25) {
      this.spawnSparkleBurst(worldPos.clone().add(new THREE.Vector3(0, 0.8, 0)), 22);
    } else if (id === 'witch_cauldron' || id === 'kelp_forest' || id === 'coral_palace') {
      this.spawnSmokeBurst(worldPos, 5, true);
    }
  }

  // ==================== Continuous Animation Loop ====================

  _onUpdate(dt) {
    const calmFactor = this.bedtimeCalmActive || this.stateFlags.nightCalm ? 0.35 : 1.0;

    // 1. Smoothly unfold Seaside Castle in Ch 5
    const targetCastle = this.stateFlags.castleOpen ? 1 : 0;
    if (Math.abs(this.stateFlags.castleProgress - targetCastle) > 0.002) {
      this.stateFlags.castleProgress = THREE.MathUtils.lerp(this.stateFlags.castleProgress, targetCastle, dt * 2.6);
      const eased = easeOutBack(THREE.MathUtils.clamp(this.stateFlags.castleProgress, 0, 1));
      this.castlePivot.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, 0, eased);
      this.castlePivot.scale.setScalar(THREE.MathUtils.clamp(eased, 0.01, 1.04));
    }

    // 2. Smooth actor motion
    for (const [actor, tgt] of this.actorTargets.entries()) {
      const dx = tgt.x - actor.position.x;
      const dy = tgt.y - actor.position.y;
      const dz = tgt.z - actor.position.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist < 0.06) {
        actor.position.set(tgt.x, tgt.y, tgt.z);
        actor.rotation.y = tgt.rotY;
        this.actorTargets.delete(actor);
      } else {
        const step = Math.min(dist, tgt.speed * dt);
        actor.position.x += (dx / dist) * step;
        actor.position.y += (dy / dist) * step;
        actor.position.z += (dz / dist) * step;
        actor.rotation.y = THREE.MathUtils.lerp(actor.rotation.y, tgt.rotY, Math.min(1, dt * 5));
      }
    }

    // 3. Gentle ocean wave strips & ship bobbing
    this.stateFlags.stormLevel = THREE.MathUtils.lerp(this.stateFlags.stormLevel, this.stateFlags.targetStormLevel, dt * 2.0);
    const waveAmp = (0.28 + this.stateFlags.stormLevel * 0.55) * calmFactor;
    for (const w of this.waveStrips) {
      w.position.x = w.userData.baseX + Math.sin(this.elapsed * (1.2 + this.stateFlags.stormLevel) + w.userData.phase) * waveAmp;
      w.position.y = 0.06 + Math.cos(this.elapsed * 1.4 + w.userData.phase) * 0.08 * calmFactor;
    }

    if (this.royalShipEarly.userData.popUp.progress >= 1) {
      const rock = (0.025 + this.stateFlags.stormLevel * 0.14) * calmFactor;
      this.royalShipEarly.rotation.z = Math.sin(this.elapsed * (1.5 + this.stateFlags.stormLevel * 2.4)) * rock;
    }
    if (this.sunsetGalleon.userData.popUp.progress >= 1) {
      this.sunsetGalleon.rotation.z = Math.sin(this.elapsed * 1.2) * 0.028 * calmFactor;
    }

    // 4. Gentle idle motion for actors (sleeping turtle breathes softly and NEVER wakes!)
    if (this.mermaid.userData.tailMesh.visible) {
      this.mermaid.rotation.z = Math.sin(this.elapsed * 2.2) * 0.045;
    } else {
      this.mermaid.rotation.z = Math.sin(this.elapsed * 1.4) * 0.015 * calmFactor;
    }
    if (this.stateFlags.turtleMode === 'sleeping') {
      const breath = 1 + Math.sin(this.elapsed * 1.1) * 0.025;
      this.turtle.scale.set(breath, 1 / breath, 1);
    } else {
      this.turtle.scale.setScalar(1);
      this.turtle.rotation.z = Math.sin(this.elapsed * 2.4) * 0.04 * calmFactor;
    }
    if (this.seagull.visible && !this.actorTargets.has(this.seagull)) {
      this.seagull.position.y = 5.1 + Math.sin(this.elapsed * 3.0) * 0.25 * calmFactor;
    }

    // 5. Paper Sun height (3-day sunset countdown + Ch 9 half-sun above sea!)
    this.stateFlags.sunElevation = THREE.MathUtils.lerp(
      this.stateFlags.sunElevation,
      this.stateFlags.targetSunElevation,
      dt * 1.2
    );
    this.sunDisc.position.y = THREE.MathUtils.lerp(-1.2, 8.2, THREE.MathUtils.clamp(this.stateFlags.sunElevation, -0.35, 1));
    this.sunDisc.visible = this.stateFlags.sunElevation > -0.25;

    // 6. Rainbow smooth opacity
    this.stateFlags.rainbowOpacity = THREE.MathUtils.lerp(
      this.stateFlags.rainbowOpacity,
      this.stateFlags.targetRainbowOpacity,
      dt * 1.5
    );
    for (const mat of this.rainbowArch.userData.bandMats) {
      mat.opacity = this.stateFlags.rainbowOpacity * 0.78;
    }

    // 7. Ch 9 Dark Wave Wall animation
    this.stateFlags.darkWaveLevel = THREE.MathUtils.lerp(
      this.stateFlags.darkWaveLevel,
      this.stateFlags.targetDarkWaveLevel,
      dt * 2.4
    );
    if (this.darkWaveWall.visible) {
      this.darkWaveWall.position.y = THREE.MathUtils.lerp(-4.5, 0.05, this.stateFlags.darkWaveLevel);
      this.darkWaveWall.rotation.z = Math.sin(this.elapsed * 3.5) * 0.06;
    }

    // 8. Cave 3-day halo & Shell gentle float
    if (this.threeDayHalo.material.opacity !== this.stateFlags.threeDayHalo * 0.65) {
      this.threeDayHalo.material.opacity = THREE.MathUtils.lerp(
        this.threeDayHalo.material.opacity,
        this.stateFlags.threeDayHalo * 0.65,
        dt * 2.5
      );
      this.threeDayHalo.rotation.z += dt * 0.6;
    }
    if (this.goldenShellGroup.visible && this.stateFlags.shellState !== 'shattered') {
      const pulse = this.stateFlags.shellState === 'cave_dim' ? 1.0 : 1 + Math.sin(this.elapsed * 3.4) * 0.07;
      this.goldenShellGroup.scale.setScalar(pulse);
    }
    if (this.prince.userData.mistRing.material.opacity > 0.02) {
      this.prince.userData.mistRing.rotation.z -= dt * 1.1;
    }
  }
}
