import * as THREE from '../../vendor/three.module.min.js';
import { createGroundTexture, getRoadZ, getRiverX } from './textures.js';
import {
  createPaperTree,
  createPaperBush,
  createPaperProp,
  createPaperBridge,
  createPaperHouse,
  createPaperCharacter,
  createPaperFence,
  createPaperCloud,
  createSparkleBeacon,
} from './papercraft.js';

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export class PapercraftWorld {
  constructor(canvas, { onInteract, onPopUpSound } = {}) {
    this.canvas = canvas;
    this.onInteract = onInteract || (() => {});
    this.onPopUpSound = onPopUpSound || (() => {});

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#f5e6c8', 0.011);

    this.camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.2, 160);
    this.camera.position.set(0.5, 12.2, 15.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    // Lights
    this.ambientLight = new THREE.HemisphereLight('#fff4dc', '#8f7d5e', 0.9);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fff1cc', 1.55);
    this.sunLight.position.set(16, 22, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 90;
    this.sunLight.shadow.camera.left = -28;
    this.sunLight.shadow.camera.right = 28;
    this.sunLight.shadow.camera.top = 22;
    this.sunLight.shadow.camera.bottom = -22;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // State collections
    this.popUps = [];
    this.interactableObjects = new Map(); // interactId -> { obj, beacon, baseScale, pulse }
    this.discoveredIds = new Set();
    this.activeSceneInteractables = new Set();

    this.houses = {};
    this.pigs = [];
    this.wolf = null;
    this.clouds = [];
    this.particles = [];
    this.starField = null;
    this.moonGroup = null;
    this.nightGarland = null;

    // Smooth camera & lighting interpolation targets
    this.camTargetPos = new THREE.Vector3(0.5, 12.2, 15.2);
    this.camTargetLook = new THREE.Vector3(0.5, 0.9, 0.2);
    this.camCurrentLook = new THREE.Vector3(0.5, 0.9, 0.2);

    this.dragOffset = { yaw: 0, pitch: 0 };
    this.dragVelocity = { yaw: 0, pitch: 0 };
    this.isDragging = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointerPos = { x: 0, y: 0 };
    this.dragDistance = 0;

    this.lightTarget = {
      fog: new THREE.Color('#f5e6c8'),
      sunColor: new THREE.Color('#fff1cc'),
      sunIntensity: 1.55,
      sunPos: new THREE.Vector3(16, 22, 14),
      ambientColor: new THREE.Color('#e9d8ba'),
      ambientIntensity: 0.88,
      windowGlow: 0.12,
      starsOpacity: 0,
    };
    this.currentWindowGlow = 0.12;
    this.currentStarsOpacity = 0;
    this.currentWolfState = 'hidden';
    this.currentSceneIndex = 0;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(-99, -99);
    this.hoveredId = null;

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.smokeTimer = 0;
    this.windTimer = 0;
    this.running = false;
    this.rafId = null;

    this._buildDiorama();
    this._bindEvents();
  }

  _registerPopUp(obj) {
    this.scene.add(obj);
    if (obj.userData.popUp) {
      this.popUps.push(obj);
    }
    return obj;
  }

  _registerInteractable(id, obj, beaconOffset = new THREE.Vector3(0, 2.2, 0)) {
    const beacon = createSparkleBeacon();
    beacon.position.copy(obj.position).add(beaconOffset);
    beacon.visible = false;
    this.scene.add(beacon);

    this.interactableObjects.set(id, {
      id,
      obj,
      beacon,
      beaconBaseY: beacon.position.y,
      bounce: 0,
    });
  }

  _buildDiorama() {
    // Thick papercraft diorama board base (X in [-18, 62], Z in [-20, 20])
    const groundTex = createGroundTexture();
    const topMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.93,
      metalness: 0.0,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: '#c9a67a',
      roughness: 0.95,
    });

    const board = new THREE.Mesh(new THREE.BoxGeometry(80, 0.9, 40), [
      edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat,
    ]);
    board.position.set(22, -0.45, 0);
    board.receiveShadow = true;
    this.scene.add(board);

    // ==================== ZONE 0: MOM'S FARMHOUSE & PASTORAL MEADOW (x ~ 0) ====================
    const momHouse = createPaperHouse('farmhouse', { zone: 0, interactId: 'mom_house' });
    momHouse.position.set(-1.8, 0, -3.5);
    momHouse.rotation.y = 0.14;
    this._registerPopUp(momHouse);
    this.houses.farmhouse = momHouse;
    this._registerInteractable('mom_house', momHouse, new THREE.Vector3(0, 3.8, 0.5));

    // Pasture fences & grazing sheep (matching reference mp4!)
    const fence1 = createPaperFence(3.6, 0, 0.12);
    fence1.position.set(3.4, 0, -3.2);
    fence1.rotation.y = -0.08;
    this._registerPopUp(fence1);

    const fence2 = createPaperFence(3.0, 0, 0.18);
    fence2.position.set(-5.8, 0, -2.2);
    fence2.rotation.y = 0.25;
    this._registerPopUp(fence2);

    const sheep1 = createPaperProp('sheep', { width: 1.5, height: 1.2, zone: 0, delay: 0.22, interactId: 'sheep_1' });
    sheep1.position.set(2.8, 0, -1.7);
    this._registerPopUp(sheep1);
    this._registerInteractable('sheep_1', sheep1, new THREE.Vector3(0, 1.5, 0));

    const sheep2 = createPaperProp('sheep', { width: 1.35, height: 1.08, zone: 0, delay: 0.28, interactId: 'sheep_2' });
    sheep2.position.set(4.5, 0, -2.2);
    sheep2.rotation.y = -0.35;
    this._registerPopUp(sheep2);
    this._registerInteractable('sheep_2', sheep2, new THREE.Vector3(0, 1.4, 0));

    const signpost = createPaperProp('signpost', { width: 1.45, height: 1.65, zone: 0, delay: 0.25, interactId: 'signpost_start' });
    signpost.position.set(2.4, 0, 3.4);
    this._registerPopUp(signpost);
    this._registerInteractable('signpost_start', signpost, new THREE.Vector3(0, 2.0, 0));

    // Blossom & meadow trees around Zone 0
    const z0Trees = [
      [-6.8, -5.6, 'blossom', 1.15, 0.05],
      [-5.2, -6.5, 'autumn', 0.95, 0.1],
      [-4.6, 4.6, 'blossom', 1.05, 0.15],
      [-1.4, 5.8, 'meadow', 0.9, 0.2],
      [2.6, -6.2, 'blossom', 1.2, 0.12],
      [5.4, -5.8, 'blossom', 0.95, 0.18],
      [4.9, 5.2, 'autumn', 1.05, 0.22],
      [-7.6, 1.5, 'meadow', 1.1, 0.08],
    ];
    for (const [tx, tz, variant, sc, d] of z0Trees) {
      const t = createPaperTree(variant, sc, 0, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }
    for (const [bx, bz, fl] of [
      [-4.1, -3.5, true],
      [0.9, -4.4, true],
      [-2.8, 3.6, false],
      [5.2, 3.4, true],
    ]) {
      const b = createPaperBush(fl, 0.95, 0, 0.24);
      b.position.set(bx, 0, bz);
      this._registerPopUp(b);
    }

    // ==================== ZONE 1: WOODEN RIVER BRIDGE & STRAW HOUSE (x ~ 14) ====================
    const bridgeZ = getRoadZ(8.2);
    const bridge = createPaperBridge(1);
    bridge.position.set(getRiverX(bridgeZ), 0, bridgeZ);
    bridge.rotation.y = -0.15;
    this._registerPopUp(bridge);
    this._registerInteractable('wood_bridge', bridge, new THREE.Vector3(0, 1.8, 0));

    const strawHouse = createPaperHouse('straw', { zone: 1, interactId: 'straw_house' });
    strawHouse.position.set(15.2, 0, -2.4);
    strawHouse.rotation.y = -0.12;
    this._registerPopUp(strawHouse);
    this.houses.straw = strawHouse;
    this._registerInteractable('straw_house', strawHouse, new THREE.Vector3(0, 3.4, 0.4));

    const hayBale = createPaperProp('hay', { width: 1.55, height: 1.35, zone: 1, delay: 0.26, interactId: 'hay_bale' });
    hayBale.position.set(12.2, 0, -1.6);
    this._registerPopUp(hayBale);
    this._registerInteractable('hay_bale', hayBale, new THREE.Vector3(0, 1.55, 0));

    const fenceStraw = createPaperFence(3.2, 1, 0.22);
    fenceStraw.position.set(18.5, 0, -3.4);
    fenceStraw.rotation.y = 0.12;
    this._registerPopUp(fenceStraw);

    const z1Trees = [
      [11.4, -6.4, 'autumn', 1.15, 0.08],
      [14.2, -6.9, 'blossom', 1.0, 0.14],
      [18.8, -6.2, 'autumn', 1.12, 0.2],
      [12.8, 5.2, 'meadow', 1.02, 0.16],
      [16.8, 5.8, 'autumn', 1.1, 0.24],
      [20.4, 4.4, 'blossom', 0.92, 0.28],
    ];
    for (const [tx, tz, variant, sc, d] of z1Trees) {
      const t = createPaperTree(variant, sc, 1, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }
    for (const [bx, bz, fl] of [
      [11.4, 3.5, true],
      [17.6, -1.9, true],
      [19.6, 2.8, false],
    ]) {
      const b = createPaperBush(fl, 0.95, 1, 0.25);
      b.position.set(bx, 0, bz);
      this._registerPopUp(b);
    }

    // ==================== ZONE 2: PINE WOODS & STICK CABIN (x ~ 28) ====================
    const stickHouse = createPaperHouse('stick', { zone: 2, interactId: 'stick_house' });
    stickHouse.position.set(28.6, 0, -2.6);
    stickHouse.rotation.y = 0.08;
    this._registerPopUp(stickHouse);
    this.houses.stick = stickHouse;
    this._registerInteractable('stick_house', stickHouse, new THREE.Vector3(0, 3.4, 0.4));

    const mushrooms = createPaperProp('mushroom', { width: 1.5, height: 1.5, zone: 2, delay: 0.25, interactId: 'mushroom_patch' });
    mushrooms.position.set(24.6, 0, -2.0);
    this._registerPopUp(mushrooms);
    this._registerInteractable('mushroom_patch', mushrooms, new THREE.Vector3(0, 1.55, 0));

    const logPile = createPaperProp('logs', { width: 1.6, height: 1.4, zone: 2, delay: 0.28, interactId: 'log_pile' });
    logPile.position.set(31.8, 0, -1.8);
    this._registerPopUp(logPile);
    this._registerInteractable('log_pile', logPile, new THREE.Vector3(0, 1.55, 0));

    const z2Trees = [
      [23.2, -5.8, 'pine', 1.25, 0.06],
      [25.5, -6.8, 'pine', 1.15, 0.11],
      [28.6, -7.2, 'pine', 1.32, 0.16],
      [32.2, -6.2, 'pine', 1.2, 0.2],
      [34.5, -4.8, 'autumn', 1.0, 0.24],
      [24.4, 5.2, 'pine', 1.15, 0.14],
      [27.8, 6.0, 'pine', 1.08, 0.2],
      [31.6, 5.2, 'pine', 1.22, 0.26],
    ];
    for (const [tx, tz, variant, sc, d] of z2Trees) {
      const t = createPaperTree(variant, sc, 2, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }
    for (const [bx, bz, fl] of [
      [25.6, 3.6, false],
      [30.5, 3.5, true],
      [26.2, -3.9, false],
    ]) {
      const b = createPaperBush(fl, 0.95, 2, 0.26);
      b.position.set(bx, 0, bz);
      this._registerPopUp(b);
    }

    // ==================== ZONE 3: HILLSIDE GARDEN & RED BRICK HOUSE (x ~ 42.5) ====================
    const brickHouse = createPaperHouse('brick', {
      zone: 3,
      interactId: 'brick_house',
      chimneyId: 'brick_chimney',
    });
    brickHouse.position.set(42.5, 0, -2.3);
    brickHouse.rotation.y = -0.05;
    this._registerPopUp(brickHouse);
    this.houses.brick = brickHouse;
    this._registerInteractable('brick_house', brickHouse, new THREE.Vector3(-0.6, 3.5, 0.8));

    // Separate invisible click anchor & sparkle beacon for brick chimney
    const chimneyAnchor = new THREE.Object3D();
    chimneyAnchor.position.set(43.5, 4.4, -2.5);
    this.scene.add(chimneyAnchor);
    this._registerInteractable('brick_chimney', chimneyAnchor, new THREE.Vector3(0, 0.5, 0));

    const brickPile = createPaperProp('bricks', { width: 1.55, height: 1.35, zone: 3, delay: 0.24, interactId: 'brick_pile' });
    brickPile.position.set(39.0, 0, -1.6);
    this._registerPopUp(brickPile);
    this._registerInteractable('brick_pile', brickPile, new THREE.Vector3(0, 1.5, 0));

    const flowerBush = createPaperBush(true, 1.25, 3, 0.22);
    flowerBush.position.set(46.2, 0, -1.4);
    flowerBush.userData.interactId = 'flower_garden';
    flowerBush.traverse((c) => {
      if (c.isMesh) c.userData.interactId = 'flower_garden';
    });
    this._registerPopUp(flowerBush);
    this._registerInteractable('flower_garden', flowerBush, new THREE.Vector3(0, 1.5, 0));

    const fenceBrickL = createPaperFence(3.0, 3, 0.2);
    fenceBrickL.position.set(38.2, 0, -4.4);
    fenceBrickL.rotation.y = 0.25;
    this._registerPopUp(fenceBrickL);

    const fenceBrickR = createPaperFence(3.2, 3, 0.24);
    fenceBrickR.position.set(46.8, 0, -4.1);
    fenceBrickR.rotation.y = -0.22;
    this._registerPopUp(fenceBrickR);

    const z3Trees = [
      [37.2, -6.5, 'blossom', 1.15, 0.08],
      [40.6, -7.2, 'meadow', 1.2, 0.14],
      [44.8, -6.8, 'blossom', 1.25, 0.18],
      [48.2, -5.2, 'autumn', 1.15, 0.22],
      [49.4, -0.6, 'pine', 1.18, 0.26],
      [38.4, 5.4, 'blossom', 1.05, 0.18],
      [44.8, 5.8, 'meadow', 1.1, 0.24],
      [48.6, 4.2, 'blossom', 1.0, 0.28],
    ];
    for (const [tx, tz, variant, sc, d] of z3Trees) {
      const t = createPaperTree(variant, sc, 3, d);
      t.position.set(tx, 0, tz);
      this._registerPopUp(t);
    }

    // Cozy Night Garland Lights around Brick House courtyard (lights up warmly in Scenes 6 & 7!)
    this._buildNightGarland(42.5, -2.3);

    // ==================== CHARACTERS: THREE LITTLE PIGS & BIG BAD WOLF ====================
    for (let i = 0; i < 3; i++) {
      const pig = createPaperCharacter('pig', i);
      pig.position.set(-1.6 + i * 1.4, 0, 1.6);
      pig.userData.targetPos.copy(pig.position);
      this.scene.add(pig);
      this.pigs.push(pig);
    }

    this.wolf = createPaperCharacter('wolf', 0);
    this.wolf.position.set(22, 0, -9);
    this.wolf.visible = false;
    this.scene.add(this.wolf);
    this._registerInteractable('wolf_actor', this.wolf, new THREE.Vector3(0, 2.5, 0));

    // ==================== PAPER CLOUDS, STARRY SKY & CRESCENT MOON LANTERN ====================
    for (let i = 0; i < 10; i++) {
      const c = createPaperCloud(0.8 + (i % 3) * 0.25);
      c.position.set(-8 + i * 7.2, 8.8 + (i % 2) * 1.6, -11.5 - (i % 3) * 2.5);
      c.userData.baseX = c.position.x;
      c.userData.speed = 0.14 + (i % 3) * 0.05;
      this.scene.add(c);
      this.clouds.push(c);
    }

    this._buildStarrySky();
  }

  _buildNightGarland(cx, cz) {
    const group = new THREE.Group();
    const bulbGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffd978', transparent: true, opacity: 0 });
    this.garlandMat = bulbMat;

    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = cx - 4.4 + t * 8.8;
      const y = 3.1 - Math.sin(t * Math.PI) * 0.65;
      const z = cz + 2.25;
      pts.push(new THREE.Vector3(x, y, z));
      if (i > 0 && i < 10) {
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(x, y - 0.12, z);
        group.add(bulb);
      }
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const lineMat = new THREE.LineBasicMaterial({ color: '#4a3324', transparent: true, opacity: 0 });
    this.garlandLineMat = lineMat;
    group.add(new THREE.Line(lineGeo, lineMat));
    this.nightGarland = group;
    this.scene.add(group);
  }

  _buildStarrySky() {
    // Twinkling golden stars over the whole panorama
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -14 + Math.random() * 76;
      positions[i * 3 + 1] = 6.5 + Math.random() * 14;
      positions[i * 3 + 2] = -15 - Math.random() * 12;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#fff2be',
      size: 0.38,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.starField = new THREE.Points(geo, mat);
    this.scene.add(this.starField);

    // Warm Glowing Paper Crescent Moon above Brick House for Scene 7 (clickable lantern!)
    const moonGroup = new THREE.Group();
    moonGroup.position.set(47.2, 8.2, -9.5);
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 256;
    moonCanvas.height = 256;
    const mctx = moonCanvas.getContext('2d');
    const mg = mctx.createRadialGradient(128, 128, 18, 128, 128, 118);
    mg.addColorStop(0, 'rgba(255, 245, 196, 1)');
    mg.addColorStop(0.45, 'rgba(255, 224, 130, 0.72)');
    mg.addColorStop(1, 'rgba(255, 210, 110, 0)');
    mctx.fillStyle = mg;
    mctx.fillRect(0, 0, 256, 256);

    mctx.fillStyle = '#fff5cf';
    mctx.beginPath();
    mctx.arc(128, 128, 56, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(152, 112, 46, 0, Math.PI * 2);
    mctx.fill();

    const moonTex = new THREE.CanvasTexture(moonCanvas);
    moonTex.colorSpace = THREE.SRGBColorSpace;
    const moonMat = new THREE.MeshBasicMaterial({
      map: moonTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const moonMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), moonMat);
    moonMesh.userData.interactId = 'moon_lantern';
    moonGroup.add(moonMesh);
    moonGroup.userData.interactId = 'moon_lantern';
    this.moonMat = moonMat;
    this.moonGroup = moonGroup;
    this.scene.add(moonGroup);
    this._registerInteractable('moon_lantern', moonGroup, new THREE.Vector3(0, 0, 0.4));
  }

  applyScene(sceneCfg, index) {
    this.currentSceneIndex = index;
    this.camTargetPos.set(sceneCfg.camera.x, sceneCfg.camera.y, sceneCfg.camera.z);
    this.camTargetLook.set(sceneCfg.camera.lookX, sceneCfg.camera.lookY, sceneCfg.camera.lookZ);

    // Gently re-center user drag offset on scene turn
    this.dragOffset.yaw *= 0.25;
    this.dragOffset.pitch *= 0.25;

    // Lighting transition targets
    const l = sceneCfg.lighting;
    this.lightTarget.fog.set(l.fog);
    this.lightTarget.sunColor.set(l.sunColor);
    this.lightTarget.sunIntensity = l.sunIntensity;
    this.lightTarget.sunPos.set(...l.sunPos);
    this.lightTarget.ambientColor.set(l.ambientColor);
    this.lightTarget.ambientIntensity = l.ambientIntensity;
    this.lightTarget.windowGlow = l.windowGlow;
    this.lightTarget.starsOpacity = l.starsOpacity;

    // Update sky CSS gradient on body/canvas parent for warm painted backdrop
    if (this.canvas.parentElement) {
      this.canvas.parentElement.style.setProperty('--sky-top', l.skyTop);
      this.canvas.parentElement.style.setProperty('--sky-bottom', l.skyBottom);
    }

    // Unlock pop-up zones!
    let newlyUnlocked = false;
    const allowedZones = new Set(sceneCfg.unlockZones);
    for (const pop of this.popUps) {
      const pu = pop.userData.popUp;
      if (allowedZones.has(pu.zone) && !pu.unlocked) {
        pu.unlocked = true;
        pu.elapsed = 0;
        newlyUnlocked = true;
      }
    }
    if (newlyUnlocked) {
      this.onPopUpSound();
    }

    // House states (folded / up / blown)
    const hs = sceneCfg.housesState;
    for (const key of ['straw', 'stick', 'brick']) {
      const h = this.houses[key];
      if (!h) continue;
      if (hs[key] === 'blown') {
        h.userData.popUp.unlocked = true;
        h.userData.targetBlown = 1;
      } else if (hs[key] === 'up') {
        h.userData.popUp.unlocked = true;
        h.userData.targetBlown = 0;
      } else {
        h.userData.targetBlown = 0;
      }
    }

    // Pig destinations along the winding road
    sceneCfg.pigPositions.forEach((p, idx) => {
      const pig = this.pigs[idx];
      if (!pig) return;
      pig.userData.targetPos.set(p.x, 0, p.z);
      pig.userData.targetRotY = p.rotY || 0;
    });

    // Wolf positioning & dramatic animation state across chapters 6-10
    this.currentWolfState = sceneCfg.wolfState;
    if (sceneCfg.wolfState === 'hidden') {
      this.wolf.visible = false;
    } else if (sceneCfg.wolfState === 'at_straw_house') {
      this.wolf.visible = true;
      this.wolf.position.set(13.2, 0, 2.2);
      this.wolf.userData.targetPos.set(13.8, 0, 1.4);
      this.wolf.rotation.y = 0.35;
      this.spawnWindBurst(new THREE.Vector3(14.0, 1.4, 1.2), new THREE.Vector3(1.8, 0.7, -3.5), 22);
    } else if (sceneCfg.wolfState === 'at_stick_house') {
      this.wolf.visible = true;
      this.wolf.position.set(26.4, 0, 2.4);
      this.wolf.userData.targetPos.set(27.0, 0, 1.5);
      this.wolf.rotation.y = 0.35;
      this.spawnWindBurst(new THREE.Vector3(27.2, 1.4, 1.2), new THREE.Vector3(1.8, 0.7, -3.5), 24);
    } else if (sceneCfg.wolfState === 'at_brick_house') {
      this.wolf.visible = true;
      this.wolf.position.set(39.4, 0, 2.4);
      this.wolf.userData.targetPos.set(39.9, 0, 1.9);
      this.wolf.rotation.y = 0.52;
      this.spawnWindBurst(new THREE.Vector3(40.3, 1.4, 1.7), new THREE.Vector3(2.8, 0.5, -2.8), 20);
    } else if (sceneCfg.wolfState === 'on_chimney') {
      this.wolf.visible = true;
      this.wolf.position.set(43.5, 4.3, -2.5);
      this.wolf.userData.targetPos.set(43.5, 4.5, -2.5);
      this.wolf.rotation.y = 0.0;
      this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.5, -2.5), 16, true);
    } else if (sceneCfg.wolfState === 'fled') {
      this.wolf.visible = false;
    }

    // Update which interactable beacons glow softly in the active scene
    this.activeSceneInteractables = new Set(sceneCfg.interactables || []);
    this._refreshBeacons();
  }

  _refreshBeacons() {
    for (const [id, entry] of this.interactableObjects.entries()) {
      const isActive = this.activeSceneInteractables.has(id);
      const isDiscovered = this.discoveredIds.has(id);
      entry.beacon.visible = isActive && !isDiscovered;
      if (id === 'wolf_actor') {
        entry.beacon.visible = entry.beacon.visible && this.wolf.visible;
      }
      if (id === 'moon_lantern') {
        entry.beacon.visible = entry.beacon.visible && this.lightTarget.starsOpacity > 0.5;
      }
    }
  }

  // Spawn cozy smoke or warm soup steam puffs
  spawnSmokeBurst(origin, count = 5, colorfulSteam = false) {
    const geo = new THREE.SphereGeometry(0.24, 8, 8);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorfulSteam ? (i % 2 === 0 ? '#ffe5b4' : '#ffb8a8') : '#f6efe2',
        transparent: true,
        opacity: 0.72,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin).add(
        new THREE.Vector3((Math.random() - 0.5) * 0.45, Math.random() * 0.3, (Math.random() - 0.5) * 0.45)
      );
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.45, 1.0 + Math.random() * 0.9, (Math.random() - 0.5) * 0.35),
        life: 0,
        maxLife: 1.8 + Math.random() * 1.1,
        grow: 1.6,
        spin: 0.5,
      });
    }
  }

  // Spawn swirling paper straw/leaf wind particles
  spawnWindBurst(origin, dir, count = 18) {
    const geo = new THREE.PlaneGeometry(0.28, 0.14);
    const colors = ['#f2d16b', '#e2b14c', '#b47f4f', '#f7eed4'];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          dir.x * (0.6 + Math.random() * 0.7) + (Math.random() - 0.5) * 2.0,
          0.9 + Math.random() * 2.1,
          dir.z * (0.6 + Math.random() * 0.7) + (Math.random() - 0.5) * 1.8
        ),
        life: 0,
        maxLife: 1.2 + Math.random() * 0.9,
        grow: 0.3,
        spin: 7.5,
      });
    }
  }

  // Golden sparkle burst when reader taps an interactive prop!
  spawnSparkleBurst(origin, count = 14) {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    const colors = ['#ffe57f', '#fff6cc', '#ffab85', '#ffd06b'];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      this.scene.add(mesh);
      const a = (i / count) * Math.PI * 2;
      const spd = 1.4 + Math.random() * 1.6;
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(a) * spd, 1.6 + Math.random() * 1.6, Math.sin(a) * spd),
        life: 0,
        maxLife: 0.9 + Math.random() * 0.45,
        grow: -0.6,
        spin: 6.0,
      });
    }
  }

  triggerPropInteraction(id) {
    const entry = this.interactableObjects.get(id);
    if (!entry) return;

    const isNew = !this.discoveredIds.has(id);
    this.discoveredIds.add(id);
    entry.bounce = 1.0;
    this._refreshBeacons();

    const pos = new THREE.Vector3();
    entry.obj.getWorldPosition(pos);
    pos.y += 1.4;
    this.spawnSparkleBurst(pos, 16);

    if (id === 'brick_chimney' || id === 'mom_house' || id === 'brick_house') {
      const smokeOrigin =
        id === 'mom_house'
          ? new THREE.Vector3(-0.8, 4.1, -3.7)
          : new THREE.Vector3(43.5, 4.5, -2.5);
      this.spawnSmokeBurst(smokeOrigin, 9, id === 'brick_chimney');
    } else if (id === 'wolf_actor') {
      this.spawnWindBurst(pos, new THREE.Vector3(2.5, 1.2, -2.0), 16);
    } else if (id === 'hay_bale' || id === 'straw_house') {
      this.spawnWindBurst(pos, new THREE.Vector3(0, 1.8, 0), 12);
    }

    this.onInteract({
      id,
      isNew,
      discoveredCount: this.discoveredIds.size,
      totalCount: this.getTotalDiscoverables(),
    });
  }

  getTotalDiscoverables() {
    return this.interactableObjects.size;
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragDistance = 0;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.lastPointerPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointerPos.x;
        const dy = e.clientY - this.lastPointerPos.y;
        this.dragDistance += Math.hypot(dx, dy);
        this.dragOffset.yaw = THREE.MathUtils.clamp(this.dragOffset.yaw - dx * 0.0042, -0.42, 0.42);
        this.dragOffset.pitch = THREE.MathUtils.clamp(this.dragOffset.pitch + dy * 0.015, -2.2, 2.8);
        this.lastPointerPos = { x: e.clientX, y: e.clientY };
      }
    });

    window.addEventListener('pointerup', () => {
      if (this.isDragging && this.dragDistance < 8) {
        this._handleClick();
      }
      this.isDragging = false;
    });
  }

  _pickInteractable() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    for (const hit of hits) {
      let cur = hit.object;
      while (cur) {
        if (cur.userData && cur.userData.interactId) {
          const id = cur.userData.interactId;
          if (id.startsWith('pig_')) return id;
          if (this.interactableObjects.has(id)) return id;
        }
        cur = cur.parent;
      }
    }
    return null;
  }

  _handleClick() {
    const id = this._pickInteractable();
    if (!id) return;
    if (id.startsWith('pig_')) {
      const idx = parseInt(id.split('_')[1], 10);
      const pig = this.pigs[idx];
      if (pig) {
        pig.userData.bounceBoost = 1.0;
        const pos = pig.position.clone().add(new THREE.Vector3(0, 1.3, 0));
        this.spawnSparkleBurst(pos, 10);
        this.onInteract({
          id,
          isNew: false,
          discoveredCount: this.discoveredIds.size,
          totalCount: this.getTotalDiscoverables(),
        });
      }
      return;
    }
    this.triggerPropInteraction(id);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    const tick = () => {
      if (!this.running) return;
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this._update(dt);
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  _update(dt) {
    this.elapsed += dt;

    // 1. Pop-up hinge unfolding animations + gentle paper breeze sway
    for (const pop of this.popUps) {
      const pu = pop.userData.popUp;
      if (!pu.unlocked) continue;
      if (pu.progress < 1) {
        pu.elapsed += dt;
        const localT = Math.max(0, (pu.elapsed - pu.delay) / 0.72);
        pu.progress = Math.min(1, localT);
        const eased = easeOutBack(pu.progress);
        pop.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, 0, eased);
        const s = THREE.MathUtils.clamp(eased, 0.01, 1.08);
        pop.scale.setScalar(s);
      } else {
        pop.scale.setScalar(1);
        const sway = pu.sway ? Math.sin(this.elapsed * 1.45 + pu.phase) * pu.sway : 0;
        pop.rotation.x = sway;
      }
    }

    // 2. Houses blow-down card-folding & glowing night windows
    this.currentWindowGlow = THREE.MathUtils.lerp(
      this.currentWindowGlow,
      this.lightTarget.windowGlow,
      dt * 2.2
    );
    for (const [key, h] of Object.entries(this.houses)) {
      h.userData.blownAmount = THREE.MathUtils.lerp(
        h.userData.blownAmount,
        h.userData.targetBlown,
        dt * 3.2
      );
      const b = h.userData.blownAmount;
      const parts = h.userData.houseParts;
      if (parts) {
        parts.frontPivot.rotation.x = b * 1.48;
        parts.backPivot.rotation.x = -b * 1.48;
        parts.leftPivot.rotation.z = b * 1.48;
        parts.rightPivot.rotation.z = -b * 1.48;
        parts.roofGroup.position.y = (key === 'brick' ? 2.4 : 2.15) * (1 - b * 0.85);
        parts.roofGroup.rotation.z = b * 0.72;
        parts.roofGroup.position.x = b * 1.35;

        if (parts.glowMat) {
          const flicker = 1 + Math.sin(this.elapsed * 5.2 + (key === 'brick' ? 0 : 2)) * 0.06;
          parts.glowMat.opacity = Math.min(0.95, this.currentWindowGlow * 0.72 * flicker);
        }
        if (parts.warmLight) {
          const flicker = 1 + Math.sin(this.elapsed * 7.5) * 0.08;
          parts.warmLight.intensity = Math.max(0, (this.currentWindowGlow - 0.25) * 3.2 * flicker);
        }
      }
    }

    // 3. Little Pigs hopping joyfully along the winding path!
    this.pigs.forEach((pig, idx) => {
      const target = pig.userData.targetPos;
      const dist = pig.position.distanceTo(target);
      if (dist > 0.08) {
        const moveStep = Math.min(dist, dt * 6.5);
        const dir = target.clone().sub(pig.position).normalize();
        pig.position.addScaledVector(dir, moveStep);
        // Keep following the winding road contour while traveling
        const roadZ = getRoadZ(pig.position.x);
        if (dist > 2.2) {
          pig.position.z = THREE.MathUtils.lerp(pig.position.z, roadZ + (idx - 1) * 0.55, dt * 4.0);
        }
        // Hopping walk bounce!
        pig.userData.hopPhase += dt * 12;
        pig.userData.body.position.y = Math.abs(Math.sin(pig.userData.hopPhase)) * 0.42;
        pig.userData.body.rotation.z = Math.sin(pig.userData.hopPhase) * 0.1;
      } else {
        // Gentle idle breathing / celebration dance in final Starry Reunion chapter
        const isFinale = this.currentSceneIndex === 9;
        const dance = isFinale ? 1.8 : 0.4;
        pig.userData.hopPhase += dt * (isFinale ? 7.0 : 2.6);
        pig.userData.body.position.y = Math.abs(Math.sin(pig.userData.hopPhase)) * 0.14 * dance;
        pig.userData.body.rotation.z = Math.sin(pig.userData.hopPhase) * 0.05 * dance;
      }

      if (pig.userData.bounceBoost > 0) {
        pig.userData.bounceBoost = Math.max(0, pig.userData.bounceBoost - dt * 2.8);
        pig.userData.body.position.y += Math.sin(pig.userData.bounceBoost * Math.PI) * 0.85;
        pig.userData.body.rotation.y = Math.sin(pig.userData.bounceBoost * Math.PI * 2) * 0.6;
      } else {
        pig.userData.body.rotation.y = THREE.MathUtils.lerp(pig.userData.body.rotation.y, 0, dt * 6);
      }

      pig.rotation.y = THREE.MathUtils.lerp(pig.rotation.y, pig.userData.targetRotY, dt * 4);
    });

    // 4. Big Bad Wolf animation (huffing & puffing / chimney steam bounce!)
    if (this.wolf && this.wolf.visible) {
      if (this.currentWolfState === 'on_chimney') {
        const bounce = Math.abs(Math.sin(this.elapsed * 3.4));
        this.wolf.position.x = THREE.MathUtils.lerp(this.wolf.position.x, 43.5, dt * 4);
        this.wolf.position.z = THREE.MathUtils.lerp(this.wolf.position.z, -2.5, dt * 4);
        this.wolf.position.y = 4.2 + bounce * 2.1;
        this.wolf.userData.body.rotation.z = Math.sin(this.elapsed * 9.0) * 0.24;
        this.wolf.userData.body.scale.set(1, 1, 1);

        this.windTimer += dt;
        if (this.windTimer > 0.75) {
          this.windTimer = 0;
          this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 4, true);
        }
      } else {
        this.wolf.position.lerp(this.wolf.userData.targetPos, dt * 2.8);
        const puff = Math.sin(this.elapsed * 4.5);
        const scalePulse = 1 + Math.max(0, puff) * 0.11;
        this.wolf.userData.body.scale.set(scalePulse, 1 / Math.sqrt(scalePulse), 1);
        this.wolf.userData.body.rotation.z = Math.sin(this.elapsed * 3.8) * 0.08;

        this.windTimer += dt;
        if (this.windTimer > 2.6) {
          this.windTimer = 0;
          const o = this.wolf.position.clone().add(new THREE.Vector3(0, 1.3, 0));
          const d = new THREE.Vector3(2.2, 0.55, -3.2);
          this.spawnWindBurst(o, d, 10);
        }
      }
    }

    // 5. Ambient cozy chimney smoke
    this.smokeTimer += dt;
    if (this.smokeTimer > 0.85) {
      this.smokeTimer = 0;
      if (this.currentSceneIndex <= 1) {
        this.spawnSmokeBurst(new THREE.Vector3(-0.85, 4.0, -3.75), 1, false);
      } else if (this.currentSceneIndex >= 4) {
        this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 1, this.currentSceneIndex === 8);
      }
    }

    // 6. Clouds, Stars, Moon & Garland Night Glow
    for (const c of this.clouds) {
      c.position.x = c.userData.baseX + Math.sin(this.elapsed * c.userData.speed) * 2.2;
      c.position.y += Math.sin(this.elapsed * 0.7 + c.userData.baseX) * 0.0015;
    }

    this.currentStarsOpacity = THREE.MathUtils.lerp(
      this.currentStarsOpacity,
      this.lightTarget.starsOpacity,
      dt * 1.8
    );
    if (this.starField) {
      this.starField.material.opacity =
        this.currentStarsOpacity * (0.78 + Math.sin(this.elapsed * 2.6) * 0.22);
    }
    if (this.moonMat) {
      this.moonMat.opacity = Math.max(0, (this.currentStarsOpacity - 0.35) * 1.55);
      this.moonGroup.position.y = 8.2 + Math.sin(this.elapsed * 1.1) * 0.18;
    }
    if (this.garlandMat && this.garlandLineMat) {
      const gAlpha = Math.max(0, (this.currentWindowGlow - 0.45) * 1.15);
      this.garlandMat.opacity = Math.min(1, gAlpha);
      this.garlandLineMat.opacity = Math.min(0.7, gAlpha);
    }

    // 7. Interactive hover & bounce feedback + gentle golden sparkle beacons
    const hovered = !this.isDragging ? this._pickInteractable() : null;
    if (hovered !== this.hoveredId) {
      this.hoveredId = hovered;
      this.canvas.style.cursor = hovered ? 'pointer' : this.isDragging ? 'grabbing' : 'grab';
    }

    for (const [id, entry] of this.interactableObjects.entries()) {
      if (entry.beacon.visible) {
        entry.beacon.position.y = entry.beaconBaseY + Math.sin(this.elapsed * 3.0 + id.length) * 0.18;
        if (id === 'wolf_actor') {
          entry.beacon.position.x = this.wolf.position.x;
          entry.beacon.position.z = this.wolf.position.z;
        }
        const s = 0.85 + Math.sin(this.elapsed * 4.2 + id.length) * 0.18;
        entry.beacon.scale.setScalar(s);
      }

      if (entry.bounce > 0) {
        entry.bounce = Math.max(0, entry.bounce - dt * 2.4);
        const pulse = 1 + Math.sin(entry.bounce * Math.PI * 2) * 0.16 * entry.bounce;
        entry.obj.scale.set(pulse, 1 + Math.sin(entry.bounce * Math.PI) * 0.18, pulse);
      } else if (this.hoveredId === id && entry.obj.userData.popUp?.progress === 1) {
        const hs = 1.05 + Math.sin(this.elapsed * 7) * 0.02;
        entry.obj.scale.setScalar(hs);
      }
    }

    // 8. Particle physics
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const ratio = p.life / p.maxLife;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= dt * (p.grow < 0 ? 3.2 : 0.15);
      p.mesh.rotation.x += p.spin * dt;
      p.mesh.rotation.z += p.spin * 0.7 * dt;
      const sc = Math.max(0.05, 1 + p.grow * ratio);
      p.mesh.scale.setScalar(sc);
      p.mesh.material.opacity = (1 - ratio) * 0.85;
    }

    // 9. Smooth lighting interpolation
    this.scene.fog.color.lerp(this.lightTarget.fog, dt * 2.0);
    this.sunLight.color.lerp(this.lightTarget.sunColor, dt * 2.0);
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, this.lightTarget.sunIntensity, dt * 2.0);
    this.sunLight.position.lerp(this.lightTarget.sunPos, dt * 1.8);
    this.sunLight.target.position.lerp(this.camTargetLook, dt * 2.0);
    this.ambientLight.color.lerp(this.lightTarget.ambientColor, dt * 2.0);
    this.ambientLight.intensity = THREE.MathUtils.lerp(
      this.ambientLight.intensity,
      this.lightTarget.ambientIntensity,
      dt * 2.0
    );

    // 10. Smooth 3/4 Diorama Camera with gentle user drag orbit
    this.camCurrentLook.lerp(this.camTargetLook, dt * 2.6);
    const offset = this.camTargetPos.clone().sub(this.camTargetLook);
    // Apply gentle horizontal yaw & vertical pitch drag offset around look target
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.dragOffset.yaw);
    offset.y = THREE.MathUtils.clamp(offset.y + this.dragOffset.pitch, 6.5, 19.0);
    const desiredCam = this.camCurrentLook.clone().add(offset);
    this.camera.position.lerp(desiredCam, dt * 2.8);
    this.camera.lookAt(this.camCurrentLook);
  }
}
