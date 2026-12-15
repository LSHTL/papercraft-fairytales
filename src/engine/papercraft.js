import * as THREE from '../../vendor/three.module.min.js';
import {
  createTreeTexture,
  createBushTexture,
  createHouseWallTexture,
  createRoofTexture,
  createBridgePlankTexture,
  createPigTexture,
  createWolfTexture,
  createSheepTexture,
  createPropTexture,
} from './textures.js?v=22';

// Shared texture cache so we don't duplicate canvas generations
const texCache = new Map();
function cached(key, fn) {
  if (!texCache.has(key)) texCache.set(key, fn());
  return texCache.get(key);
}

const kraftEdgeMat = new THREE.MeshStandardMaterial({
  color: '#caa375',
  roughness: 0.92,
  metalness: 0.0,
});
kraftEdgeMat.userData.shared = true;

function makeCutoutMat(texture) {
  return new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0,
  });
}

// Wrap any 3D object in a bottom-hinged pop-up group that unfolds from flat (-PI/2) to upright (0)
export function wrapPopUp(child, { zone = 0, delay = 0, sway = 0.025 } = {}) {
  const pivot = new THREE.Group();
  pivot.add(child);
  pivot.rotation.x = -Math.PI / 2;
  pivot.scale.setScalar(0.01);
  pivot.userData.popUp = {
    zone,
    delay,
    sway,
    phase: Math.random() * Math.PI * 2,
    unlocked: false,
    progress: 0,
    elapsed: 0,
  };
  return pivot;
}

// Crossed papercraft tree standee (looks volumetric from all angles like reference mp4!)
export function createPaperTree(variant = 'blossom', scale = 1.0, zone = 0, delay = 0) {
  const tex = cached(`tree_${variant}`, () => createTreeTexture(variant));
  const mat = makeCutoutMat(tex);
  const w = 2.6 * scale;
  const h = 3.25 * scale;

  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(0, h * 0.5, 0);

  const cardA = new THREE.Mesh(geo, mat);
  cardA.castShadow = true;
  cardA.receiveShadow = true;

  const cardB = new THREE.Mesh(geo, mat);
  cardB.rotation.y = Math.PI * 0.48;
  cardB.castShadow = true;
  cardB.receiveShadow = true;

  group.add(cardA, cardB);
  group.rotation.y = (Math.random() - 0.5) * 0.9;
  return wrapPopUp(group, { zone, delay, sway: 0.028 });
}

export function createPaperBush(withFlowers = false, scale = 1.0, zone = 0, delay = 0) {
  const tex = cached(`bush_${withFlowers}`, () => createBushTexture(withFlowers));
  const mat = makeCutoutMat(tex);
  const w = 1.85 * scale;
  const h = 1.15 * scale;

  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(0, h * 0.45, 0);

  const c1 = new THREE.Mesh(geo, mat);
  c1.castShadow = true;
  c1.receiveShadow = true;
  const c2 = new THREE.Mesh(geo, mat);
  c2.rotation.y = Math.PI * 0.42;
  c2.castShadow = true;
  c2.receiveShadow = true;

  group.add(c1, c2);
  return wrapPopUp(group, { zone, delay, sway: 0.02 });
}

// Thick cardboard cutout prop (sheep, mushroom, signpost, hay, logs, bricks)
export function createPaperProp(kind, { width = 1.6, height = 1.6, zone = 0, delay = 0, interactId = null } = {}) {
  const tex = cached(`prop_${kind}`, () =>
    kind === 'sheep' ? createSheepTexture() : createPropTexture(kind)
  );
  const mat = makeCutoutMat(tex);

  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(width, height);
  geo.translate(0, height * 0.48, 0);

  // Subtle double layer for real thick-cardboard depth
  const front = new THREE.Mesh(geo, mat);
  front.position.z = 0.03;
  front.castShadow = true;
  front.receiveShadow = true;

  const back = new THREE.Mesh(geo, mat);
  back.position.z = -0.03;
  back.castShadow = true;

  group.add(front, back);
  if (interactId) {
    group.userData.interactId = interactId;
    front.userData.interactId = interactId;
    back.userData.interactId = interactId;
  }

  const wrapped = wrapPopUp(group, { zone, delay, sway: kind === 'sheep' ? 0.015 : 0.01 });
  if (interactId) wrapped.userData.interactId = interactId;
  return wrapped;
}

// Arched papercraft wooden bridge over the river (matching reference mp4!)
export function createPaperBridge(zone = 1) {
  const tex = cached('bridge_plank', () => createBridgePlankTexture());
  const plankMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.88,
  });

  const group = new THREE.Group();
  const segments = 9;
  const span = 5.4;
  const segLen = span / segments;
  const width = 2.65;

  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments; // 0..1
    const x = (t - 0.5) * span;
    const archH = Math.sin(t * Math.PI) * 0.92;
    const slope = Math.cos(t * Math.PI) * 0.48;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(segLen * 1.08, 0.16, width), [
      kraftEdgeMat,
      kraftEdgeMat,
      plankMat,
      kraftEdgeMat,
      kraftEdgeMat,
      kraftEdgeMat,
    ]);
    plank.position.set(x, archH + 0.08, 0);
    plank.rotation.z = slope;
    plank.castShadow = true;
    plank.receiveShadow = true;
    plank.userData.interactId = 'wood_bridge';
    group.add(plank);

    // Side curved wooden parapet rails
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), plankMat);
      post.position.set(x, archH + 0.36, side * (width * 0.48));
      post.castShadow = true;
      post.userData.interactId = 'wood_bridge';
      group.add(post);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen * 1.12, 0.13, 0.11), plankMat);
      rail.position.set(x, archH + 0.58, side * (width * 0.48));
      rail.rotation.z = slope;
      rail.castShadow = true;
      rail.userData.interactId = 'wood_bridge';
      group.add(rail);
    }
  }

  const wrapped = wrapPopUp(group, { zone, delay: 0.08, sway: 0 });
  wrapped.userData.interactId = 'wood_bridge';
  return wrapped;
}

// Cozy 3D Papercraft House with hinged blow-down walls & glowing interior night windows
export function createPaperHouse(style, { zone = 0, interactId = null, chimneyId = null } = {}) {
  const frontTex = cached(`wall_${style}_f`, () => createHouseWallTexture(style, true));
  const sideTex = cached(`wall_${style}_s`, () => createHouseWallTexture(style, false));
  const roofTex = cached(`roof_${style}`, () => createRoofTexture(style));

  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.88 });
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.86, side: THREE.DoubleSide });

  const w = style === 'brick' ? 3.5 : style === 'farmhouse' ? 3.4 : 2.9;
  const h = style === 'brick' ? 2.4 : 2.15;
  const d = style === 'brick' ? 2.8 : 2.45;
  const wallT = 0.12;

  const house = new THREE.Group();
  const parts = {};

  const tag = (mesh, id = interactId) => {
    if (id) mesh.userData.interactId = id;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Front wall hinged at bottom
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0, d * 0.5);
  const frontMesh = tag(new THREE.Mesh(new THREE.BoxGeometry(w, h, wallT), [
    kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, frontMat, kraftEdgeMat,
  ]));
  frontMesh.position.y = h * 0.5;
  frontPivot.add(frontMesh);
  house.add(frontPivot);
  parts.frontPivot = frontPivot;

  // Back wall hinged at bottom
  const backPivot = new THREE.Group();
  backPivot.position.set(0, 0, -d * 0.5);
  const backMesh = tag(new THREE.Mesh(new THREE.BoxGeometry(w, h, wallT), [
    kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, sideMat,
  ]));
  backMesh.position.y = h * 0.5;
  backPivot.add(backMesh);
  house.add(backPivot);
  parts.backPivot = backPivot;

  // Left & right walls
  const leftPivot = new THREE.Group();
  leftPivot.position.set(-w * 0.5, 0, 0);
  const leftMesh = tag(new THREE.Mesh(new THREE.BoxGeometry(wallT, h, d), [
    kraftEdgeMat, sideMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat,
  ]));
  leftMesh.position.y = h * 0.5;
  leftPivot.add(leftMesh);
  house.add(leftPivot);
  parts.leftPivot = leftPivot;

  const rightPivot = new THREE.Group();
  rightPivot.position.set(w * 0.5, 0, 0);
  const rightMesh = tag(new THREE.Mesh(new THREE.BoxGeometry(wallT, h, d), [
    sideMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat, kraftEdgeMat,
  ]));
  rightMesh.position.y = h * 0.5;
  rightPivot.add(rightMesh);
  house.add(rightPivot);
  parts.rightPivot = rightPivot;

  // Warm glowing window overlay panes (illuminates warmly at dusk & night!)
  const glowMat = new THREE.MeshBasicMaterial({
    color: '#ffbe55',
    transparent: true,
    opacity: 0.12,
  });
  const glowLeft = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.18, h * 0.24), glowMat);
  glowLeft.position.set(-w * 0.308, h * 0.54, wallT * 0.56);
  const glowRight = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.18, h * 0.24), glowMat);
  glowRight.position.set(w * 0.308, h * 0.54, wallT * 0.56);
  frontPivot.add(glowLeft, glowRight);
  parts.glowMat = glowMat;

  // Warm interior point light for brick house & farmhouse
  if (style === 'brick' || style === 'farmhouse') {
    const warmLight = new THREE.PointLight('#ffaa44', 0, 12, 1.5);
    warmLight.position.set(0, h * 0.65, d * 0.72);
    house.add(warmLight);
    parts.warmLight = warmLight;
  }

  // Pitched roof group
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, h, 0);

  const roofPitch = 0.62;
  const slopeLen = (d * 0.5) / Math.cos(roofPitch) + 0.42;
  const roofW = w + 0.55;

  const frontSlope = tag(new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.12, slopeLen), roofMat));
  frontSlope.position.set(0, Math.sin(roofPitch) * slopeLen * 0.44, Math.cos(roofPitch) * slopeLen * 0.42);
  frontSlope.rotation.x = roofPitch;

  const backSlope = tag(new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.12, slopeLen), roofMat));
  backSlope.position.set(0, Math.sin(roofPitch) * slopeLen * 0.44, -Math.cos(roofPitch) * slopeLen * 0.42);
  backSlope.rotation.x = -roofPitch;

  // Gable triangles
  const gableH = Math.tan(roofPitch) * (d * 0.5) + 0.1;
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-d * 0.5, 0);
  gableShape.lineTo(d * 0.5, 0);
  gableShape.lineTo(0, gableH);
  gableShape.closePath();
  const gableGeo = new THREE.ShapeGeometry(gableShape);

  const gableL = tag(new THREE.Mesh(gableGeo, sideMat));
  gableL.rotation.y = -Math.PI / 2;
  gableL.position.set(-w * 0.49, 0, 0);

  const gableR = tag(new THREE.Mesh(gableGeo, sideMat));
  gableR.rotation.y = Math.PI / 2;
  gableR.position.set(w * 0.49, 0, 0);

  roofGroup.add(frontSlope, backSlope, gableL, gableR);

  // Tall sturdy chimney on brick house & mom's farmhouse
  if (style === 'brick' || style === 'farmhouse') {
    const chimMat = new THREE.MeshStandardMaterial({
      color: style === 'brick' ? '#b84b36' : '#c97e57',
      roughness: 0.9,
    });
    const chim = tag(
      new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.45, 0.68), chimMat),
      chimneyId || interactId
    );
    chim.position.set(w * 0.28, gableH * 0.72 + 0.45, -0.25);
    const rim = tag(
      new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.84), kraftEdgeMat),
      chimneyId || interactId
    );
    rim.position.set(w * 0.28, gableH * 0.72 + 1.2, -0.25);
    roofGroup.add(chim, rim);
    parts.chimneyTop = new THREE.Vector3(w * 0.28, h + gableH * 0.72 + 1.35, -0.25);
  }

  house.add(roofGroup);
  parts.roofGroup = roofGroup;

  const wrapped = wrapPopUp(house, { zone, delay: 0.15, sway: 0 });
  wrapped.userData.houseParts = parts;
  wrapped.userData.houseStyle = style;
  wrapped.userData.blownAmount = 0; // 0 = standing, 1 = blown flat
  wrapped.userData.targetBlown = 0;
  if (interactId) wrapped.userData.interactId = interactId;
  return wrapped;
}

// Hand-painted papercraft character standee (Little Pigs & Big Bad Wolf)
export function createPaperCharacter(type, index = 0) {
  const tex =
    type === 'wolf'
      ? cached('char_wolf', () => createWolfTexture())
      : cached(`char_pig_${index}`, () => createPigTexture(index));
  const mat = makeCutoutMat(tex);

  const w = type === 'wolf' ? 2.15 : 1.5;
  const h = type === 'wolf' ? 2.15 : 1.5;

  const root = new THREE.Group();
  const body = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(0, h * 0.46, 0);

  const front = new THREE.Mesh(geo, mat);
  front.position.z = 0.035;
  front.castShadow = true;
  front.receiveShadow = true;

  const back = new THREE.Mesh(geo, mat);
  back.position.z = -0.035;
  back.castShadow = true;

  // Little circular cardboard standee base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(w * 0.34, w * 0.38, 0.08, 16),
    kraftEdgeMat
  );
  base.position.y = 0.04;
  base.receiveShadow = true;

  body.add(front, back);
  root.add(base, body);

  const interactId = type === 'wolf' ? 'wolf_actor' : `pig_${index}`;
  root.userData.interactId = interactId;
  front.userData.interactId = interactId;
  back.userData.interactId = interactId;
  root.userData.base = base;
  root.userData.body = body;
  root.userData.hopPhase = index * 1.4;
  root.userData.targetPos = new THREE.Vector3();
  root.userData.targetRotY = 0;
  root.userData.bounceBoost = 0;

  return root;
}

// Cozy wooden pasture fence section
export function createPaperFence(length = 3.2, zone = 0, delay = 0.1) {
  const mat = new THREE.MeshStandardMaterial({ color: '#c08b55', roughness: 0.9 });
  const group = new THREE.Group();
  const posts = Math.max(2, Math.round(length / 0.9));
  for (let i = 0; i < posts; i++) {
    const x = -length * 0.5 + (i / (posts - 1)) * length;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.12), mat);
    p.position.set(x, 0.36, 0);
    p.castShadow = true;
    group.add(p);
  }
  for (const ry of [0.24, 0.52]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(length + 0.12, 0.1, 0.08), mat);
    bar.position.set(0, ry, 0);
    bar.castShadow = true;
    group.add(bar);
  }
  return wrapPopUp(group, { zone, delay, sway: 0 });
}

// Floating papercraft cloud
export function createPaperCloud(scale = 1.0) {
  const tex = cached('prop_cloud', () => createPropTexture('cloud'));
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
    opacity: 0.88,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8 * scale, 2.4 * scale), mat);
  return mesh;
}

// Subtle warm golden sparkle hint for undiscovered interactive props
export function createSparkleBeacon() {
  const group = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 28);
  g.addColorStop(0, 'rgba(255, 248, 200, 1)');
  g.addColorStop(0.35, 'rgba(255, 212, 102, 0.85)');
  g.addColorStop(1, 'rgba(255, 195, 70, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  // Four-point star
  ctx.fillStyle = '#fff9de';
  ctx.beginPath();
  ctx.moveTo(32, 10);
  ctx.quadraticCurveTo(34, 30, 54, 32);
  ctx.quadraticCurveTo(34, 34, 32, 54);
  ctx.quadraticCurveTo(30, 34, 10, 32);
  ctx.quadraticCurveTo(30, 30, 32, 10);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const spriteMat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.88,
  });

  const s1 = new THREE.Sprite(spriteMat);
  s1.scale.set(0.95, 0.95, 1);
  const s2 = new THREE.Sprite(spriteMat.clone());
  s2.scale.set(0.55, 0.55, 1);
  s2.position.set(0.42, 0.35, 0.2);

  group.add(s1, s2);
  return group;
}
