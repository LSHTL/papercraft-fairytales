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
} from './papercraft.js?v=19';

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
    const isCompactDevice = Math.min(window.innerWidth, window.innerHeight) < 620;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompactDevice ? 1.75 : 2));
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
    const shadowSize = isCompactDevice ? 1024 : 2048;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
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
    this.zoomFactor = 1.0; // User pinch / wheel zoom (0.72 .. 1.38)
    this.responsiveDistScale = 1.0; // Automatic camera pullback for portrait phone / iPad
    this.activePointers = new Map();
    this.pinchStartDist = 0;
    this.pinchStartZoom = 1.0;
    this.wasPinching = false;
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
    this.wolfCueElapsed = 0;
    this.wolfKnockPulse = 0;
    this.wolfDizzyRing = null;
    this.currentSceneIndex = 0;
    this.pigSpeed = 5.5;
    this.dancingPigs = new Set();
    this.boilingSmokeActive = false;
    this.houseShakes = {
      straw: { intensity: 0, remaining: 0 },
      stick: { intensity: 0, remaining: 0 },
      brick: { intensity: 0, remaining: 0 },
    };

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(-99, -99);
    this._upVec = new THREE.Vector3(0, 1, 0);
    this._tmpNormal = new THREE.Vector3();
    this.hoveredId = null;

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.smokeTimer = 0;
    this.windTimer = 0;
    this.running = false;
    this.rafId = null;

    this._buildDiorama();
    this._bindEvents();
    this.resize();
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
    // Keep the wooden bridge in Zone 0 so it is always upright & ready before the pigs cross the river!
    const bridgeZ = getRoadZ(8.2);
    const bridgeX = getRiverX(bridgeZ);
    const bridgeRotY = -0.15;
    const bridge = createPaperBridge(0);
    bridge.position.set(bridgeX, 0, bridgeZ);
    bridge.rotation.y = bridgeRotY;
    this._registerPopUp(bridge);
    this._registerInteractable('wood_bridge', bridge, new THREE.Vector3(0, 1.8, 0));
    this.bridge = bridge;
    this.bridgeInfo = {
      x: bridgeX,
      z: bridgeZ,
      rotY: bridgeRotY,
      cos: Math.cos(bridgeRotY),
      sin: Math.sin(bridgeRotY),
      span: 5.4,
      halfSpan: 2.7,
      halfWidth: 1.325,
    };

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

    // Orbiting golden dizzy stars above Wolf's head (shown during Chapter 8 dizzy cue!)
    const dizzyRing = new THREE.Group();
    dizzyRing.position.set(0, 2.35, 0);
    const starGeo = new THREE.OctahedronGeometry(0.14, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: '#ffe066' });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(starGeo, starMat);
      const a = (i / 4) * Math.PI * 2;
      s.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.45);
      dizzyRing.add(s);
    }
    dizzyRing.visible = false;
    this.wolf.add(dizzyRing);
    this.wolfDizzyRing = dizzyRing;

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

    // Unlock non-house pop-up zones! (Straw, Stick, Brick houses are controlled explicitly for audio-visual sync)
    const controlledHouses = new Set([this.houses.straw, this.houses.stick, this.houses.brick]);
    let newlyUnlocked = false;
    const allowedZones = new Set(sceneCfg.unlockZones);
    for (const pop of this.popUps) {
      if (controlledHouses.has(pop)) continue;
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

    // Reset transient scene cues
    this.pigSpeed = 4.6;
    this.dancingPigs.clear();
    this.boilingSmokeActive = false;
    for (const k of ['straw', 'stick', 'brick']) {
      this.houseShakes[k].intensity = 0;
      this.houseShakes[k].remaining = 0;
    }

    // Explicitly synchronize starting house states (folded / up / blown)
    const hs = sceneCfg.housesState;
    for (const key of ['straw', 'stick', 'brick']) {
      this.setHouseState(key, hs[key], { instant: true });
    }

    // Optional snap-to starting positions so characters travel naturally on-screen during the chapter
    if (sceneCfg.startPigPositions) {
      // If any pig begins on or entering the wooden bridge, ensure the bridge is already upright before placing them
      if (this.bridge && this.bridgeInfo) {
        const startsOnBridge = sceneCfg.startPigPositions.some((p) => {
          const b = this._worldToBridgeLocal(p.x, p.z);
          return Math.abs(b.lx) <= 3.8 && Math.abs(b.lz) <= 1.6;
        });
        if (startsOnBridge) {
          const pu = this.bridge.userData.popUp;
          pu.unlocked = true;
          pu.progress = 1;
          this.bridge.rotation.x = 0;
          this.bridge.scale.setScalar(1);
        }
      }
      sceneCfg.startPigPositions.forEach((p, idx) => {
        const pig = this.pigs[idx];
        if (!pig) return;
        pig.position.set(p.x, 0, p.z);
        pig.rotation.y = p.rotY || 0;
        this._applyGroundSupport(pig);
        pig.userData.indoorsHouse = p.indoors || null;
        const h = p.indoors ? this.houses[p.indoors] : null;
        const hiddenInside = Boolean(h && h.userData.targetBlown < 0.5 && h.userData.popUp.unlocked);
        pig.scale.setScalar(hiddenInside ? 0.001 : 1);
      });
    }

    // Initial pig targets for chapter opening
    sceneCfg.pigPositions.forEach((p, idx) => {
      const pig = this.pigs[idx];
      if (!pig) return;
      pig.userData.targetPos.set(p.x, 0, p.z);
      pig.userData.targetRotY = p.rotY || 0;
      pig.userData.indoorsHouse = p.indoors || null;
      if (!sceneCfg.startPigPositions) {
        const h = p.indoors ? this.houses[p.indoors] : null;
        const hiddenInside = Boolean(h && h.userData.targetBlown < 0.5 && h.userData.popUp.unlocked);
        const horizDist = Math.hypot(pig.position.x - p.x, pig.position.z - p.z);
        if (hiddenInside && horizDist < 1.2) {
          pig.position.set(p.x, 0, p.z);
          this._applyGroundSupport(pig);
          pig.scale.setScalar(0.001);
        } else if (!hiddenInside) {
          pig.scale.setScalar(1);
        }
      }
    });

    // Starting wolf staging for this chapter
    this.applyWolfCue(sceneCfg.wolfState, true);

    // Update which interactable beacons glow softly in the active scene
    this.activeSceneInteractables = new Set(sceneCfg.interactables || []);
    this._refreshBeacons();
  }

  setHouseState(key, state, { instant = false } = {}) {
    const h = this.houses[key];
    if (!h) return;
    const pu = h.userData.popUp;
    if (state === 'folded') {
      pu.unlocked = false;
      pu.progress = 0;
      pu.elapsed = 0;
      h.rotation.x = -Math.PI / 2;
      h.scale.setScalar(0.01);
      h.userData.blownAmount = 0;
      h.userData.targetBlown = 0;
    } else if (state === 'up') {
      if (!pu.unlocked) {
        pu.unlocked = true;
        pu.delay = 0;
        pu.elapsed = instant ? 1.0 : 0;
        pu.progress = instant ? 1.0 : 0;
        if (instant) {
          h.rotation.x = 0;
          h.scale.setScalar(1);
        }
      }
      h.userData.targetBlown = 0;
      if (instant) h.userData.blownAmount = 0;
    } else if (state === 'blown') {
      pu.unlocked = true;
      pu.progress = 1;
      h.rotation.x = 0;
      h.scale.setScalar(1);
      h.userData.targetBlown = 1;
      if (instant) h.userData.blownAmount = 1;
    }
  }

  applyWolfCue(wolfState, isSceneStart = false) {
    this.currentWolfState = wolfState;
    this.wolfCueElapsed = 0;
    if (this.wolfDizzyRing) {
      this.wolfDizzyRing.visible = wolfState === 'dizzy';
    }

    if (wolfState === 'hidden' || wolfState === 'fled') {
      this.wolf.visible = false;
      return;
    }

    this.wolf.visible = true;
    this.wolf.userData.body.rotation.y = 0;
    this.wolf.userData.body.scale.set(1, 1, 1);

    if (wolfState === 'approaching_straw') {
      this.wolf.position.set(9.8, 0, -4.4);
      this.wolf.userData.targetPos.set(11.8, 0, -0.8);
      this.wolf.rotation.y = 0.4;
    } else if (wolfState === 'at_straw') {
      this.wolf.userData.targetPos.set(13.8, 0, 1.5);
      this.wolf.rotation.y = 0.35;
      this.wolfKnockPulse = 1.0;
    } else if (wolfState === 'blowing_straw') {
      this.wolf.userData.targetPos.set(13.8, 0, 1.5);
      this.wolf.rotation.y = 0.35;
      this.spawnWindBurst(new THREE.Vector3(14.1, 1.4, 1.2), new THREE.Vector3(1.8, 0.7, -3.6), 24);
    } else if (wolfState === 'approaching_stick') {
      this.wolf.position.set(21.6, 0, 1.5);
      this.wolf.userData.targetPos.set(24.4, 0, 1.3);
      this.wolf.rotation.y = 0.3;
    } else if (wolfState === 'at_stick') {
      this.wolf.userData.targetPos.set(26.8, 0, 1.5);
      this.wolf.rotation.y = 0.35;
      this.wolfKnockPulse = 1.0;
    } else if (wolfState === 'blowing_stick') {
      this.wolf.userData.targetPos.set(26.8, 0, 1.5);
      this.wolf.rotation.y = 0.35;
      this.spawnWindBurst(new THREE.Vector3(27.2, 1.4, 1.2), new THREE.Vector3(1.8, 0.7, -3.8), 26);
    } else if (wolfState === 'approaching_brick') {
      this.wolf.position.set(35.0, 0, 1.8);
      this.wolf.userData.targetPos.set(37.6, 0, 1.9);
      this.wolf.rotation.y = 0.45;
    } else if (wolfState === 'at_brick') {
      if (isSceneStart) {
        this.wolf.position.set(39.6, 0, 1.9);
      }
      this.wolf.userData.targetPos.set(39.6, 0, 1.9);
      this.wolf.rotation.y = 0.52;
      if (!isSceneStart) this.wolfKnockPulse = 1.0;
    } else if (wolfState === 'blowing_brick') {
      this.wolf.userData.targetPos.set(39.6, 0, 1.9);
      this.wolf.rotation.y = 0.52;
      this.spawnWindBurst(new THREE.Vector3(40.1, 1.4, 1.7), new THREE.Vector3(2.8, 0.5, -3.2), 26);
    } else if (wolfState === 'dizzy') {
      this.wolf.userData.targetPos.set(39.3, 0, 2.2);
      this.wolf.rotation.y = 0.3;
    } else if (wolfState === 'climbing_chimney') {
      this.wolf.userData.targetPos.set(43.5, 4.35, -2.5);
      this.wolf.rotation.y = 0.0;
    } else if (wolfState === 'steam_blast') {
      this.wolf.position.set(43.5, 4.2, -2.5);
      this.wolf.userData.targetPos.set(43.5, 8.6, -2.5);
      this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 22, true);
      this.spawnSparkleBurst(new THREE.Vector3(43.5, 4.9, -2.5), 14);
    } else if (wolfState === 'fleeing_forest') {
      this.wolf.userData.targetPos.set(57.5, 0.2, -11.5);
      this.wolf.rotation.y = -0.8;
    }
    this._refreshBeacons();
  }

  // Execute a narration-synced audio-visual cue at its exact moment in the story!
  executeCue(cue) {
    if (!cue) return;

    if (typeof cue.windowGlow === 'number') {
      this.lightTarget.windowGlow = cue.windowGlow;
    }

    if (cue.dancePigs) {
      cue.dancePigs.forEach((idx) => this.dancingPigs.add(idx));
    }

    if (cue.shakeHouse) {
      const sh = this.houseShakes[cue.shakeHouse.key];
      if (sh) {
        sh.intensity = cue.shakeHouse.intensity;
        sh.remaining = cue.shakeHouse.duration;
      }
    }

    if (cue.type === 'highlight_pig') {
      const pig = this.pigs[cue.pigIndex];
      if (pig) {
        pig.userData.bounceBoost = 1.0;
        this.spawnSparkleBurst(pig.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 12);
      }
      if (cue.burstAt) {
        const origin = new THREE.Vector3(...cue.burstAt);
        if (cue.burstKind === 'straw') {
          this.spawnWindBurst(origin, new THREE.Vector3(0.4, 1.8, 0.2), 14);
        } else {
          this.spawnSparkleBurst(origin, 14);
        }
      }
    } else if (cue.type === 'move_pigs') {
      if (cue.speed) this.pigSpeed = cue.speed;
      if (cue.positions) {
        cue.positions.forEach((p, idx) => {
          const pig = this.pigs[idx];
          if (!pig) return;
          pig.userData.targetPos.set(p.x, 0, p.z);
          pig.userData.targetRotY = p.rotY || 0;
          pig.userData.indoorsHouse = p.indoors || null;
        });
      }
    } else if (cue.type === 'build_house') {
      this.setHouseState(cue.house, 'up', { instant: false });
      const h = this.houses[cue.house];
      if (h) {
        const p = h.position.clone().add(new THREE.Vector3(0, 1.6, 0.4));
        if (cue.house === 'straw') {
          this.spawnWindBurst(p, new THREE.Vector3(0, 2.0, 0), 18);
        } else {
          this.spawnSparkleBurst(p, 18);
        }
      }
    } else if (cue.type === 'collapse_house') {
      this.setHouseState(cue.house, 'blown', { instant: false });
      const h = this.houses[cue.house];
      if (h) {
        const p = h.position.clone().add(new THREE.Vector3(0, 1.5, 0));
        this.spawnWindBurst(p, new THREE.Vector3(2.4, 2.4, -1.8), 32);
      }
    } else if (cue.type === 'wolf_cue') {
      this.applyWolfCue(cue.state, false);
    } else if (cue.type === 'warm_smoke') {
      if (cue.target === 'farmhouse') {
        this.spawnSmokeBurst(new THREE.Vector3(-0.85, 4.0, -3.75), 7, false);
      } else if (cue.target === 'brick_boiling') {
        this.boilingSmokeActive = true;
        this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 10, true);
      } else {
        this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 8, false);
      }
    } else if (cue.type === 'celebrate_pigs') {
      this.pigs.forEach((pig) => {
        pig.userData.bounceBoost = 1.0;
      });
      this.spawnSparkleBurst(new THREE.Vector3(42.5, 2.4, 2.2), 18);
    } else if (cue.type === 'starlight_shower') {
      for (let i = 0; i < 3; i++) {
        this.spawnSparkleBurst(
          new THREE.Vector3(40.2 + i * 2.4, 5.2 + (i % 2) * 0.8, -1.0 + i * 0.5),
          12
        );
      }
    }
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
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this.resize(), 120);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.wasPinching = false;
        this.dragDistance = 0;
        this.pointerDownPos = { x: e.clientX, y: e.clientY };
        this.lastPointerPos = { x: e.clientX, y: e.clientY };
      } else if (this.activePointers.size === 2) {
        this.isDragging = false;
        this.wasPinching = true;
        const pts = Array.from(this.activePointers.values());
        this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        this.pinchStartZoom = this.zoomFactor;
      }
    });

    window.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.pinchStartDist > 10 && dist > 10) {
          const ratio = this.pinchStartDist / dist;
          this.zoomFactor = THREE.MathUtils.clamp(this.pinchStartZoom * ratio, 0.72, 1.38);
        }
        return;
      }

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointerPos.x;
        const dy = e.clientY - this.lastPointerPos.y;
        this.dragDistance += Math.hypot(dx, dy);
        this.dragOffset.yaw = THREE.MathUtils.clamp(this.dragOffset.yaw - dx * 0.0042, -0.58, 0.58);
        this.dragOffset.pitch = THREE.MathUtils.clamp(this.dragOffset.pitch + dy * 0.015, -2.6, 3.2);
        this.lastPointerPos = { x: e.clientX, y: e.clientY };
      }
    });

    const onPointerEnd = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size === 0) {
        if (this.isDragging && !this.wasPinching && this.dragDistance < 10) {
          const rect = this.canvas.getBoundingClientRect();
          this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          this._handleClick();
        }
        this.isDragging = false;
        this.wasPinching = false;
      } else if (this.activePointers.size === 1) {
        const remaining = Array.from(this.activePointers.values())[0];
        this.lastPointerPos = { x: remaining.x, y: remaining.y };
        this.isDragging = true;
      }
    };

    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);

    // Gentle desktop / iPad trackpad wheel zoom
    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const delta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 80) * 0.0014;
        this.zoomFactor = THREE.MathUtils.clamp(this.zoomFactor + delta, 0.72, 1.38);
      },
      { passive: false }
    );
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

  _worldToBridgeLocal(wx, wz) {
    const b = this.bridgeInfo;
    if (!b) return { lx: 999, lz: 999 };
    const dx = wx - b.x;
    const dz = wz - b.z;
    return {
      lx: dx * b.cos - dz * b.sin,
      lz: dx * b.sin + dz * b.cos,
    };
  }

  _bridgeLocalToWorld(lx, lz) {
    const b = this.bridgeInfo;
    if (!b) return { x: lx, z: lz };
    return {
      x: b.x + lx * b.cos + lz * b.sin,
      z: b.z - lx * b.sin + lz * b.cos,
    };
  }

  // Mathematically verified arched wooden bridge surface envelope:
  // keeps the entire 0.57-radius standee base strictly ABOVE every tilted bridge plank with zero clipping!
  _getBridgeSurface(wx, wz) {
    const b = this.bridgeInfo;
    if (!b) return { y: 0, slope: 0 };
    if (this.bridge && !this.bridge.userData.popUp.unlocked) {
      return { y: 0, slope: 0 };
    }
    const { lx, lz } = this._worldToBridgeLocal(wx, wz);
    if (Math.abs(lz) > b.halfWidth + 0.15) return { y: 0, slope: 0 };

    const halfSpan = b.halfSpan; // 2.7
    const alx = Math.abs(lx);
    if (alx >= halfSpan + 1.05) return { y: 0, slope: 0 };

    const smoothstep = (e0, e1, v) => {
      const t = THREE.MathUtils.clamp((v - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const rawDeckY = (x) => {
      const ax = Math.abs(x);
      if (ax <= halfSpan + 0.06) {
        const t = THREE.MathUtils.clamp(x / b.span + 0.5, 0, 1);
        return Math.sin(t * Math.PI) * 0.92 + 0.195;
      }
      if (ax < halfSpan + 0.45) {
        return smoothstep(halfSpan + 0.45, halfSpan + 0.06, ax) * 0.195;
      }
      return 0;
    };

    const r = 0.52;
    const yL = rawDeckY(lx - r);
    const yC = rawDeckY(lx);
    const yR = rawDeckY(lx + r);
    let slope = Math.atan2(yR - yL, 2 * r);
    let cy = Math.max(yC, 0.5 * (yL + yR)) + 0.02;

    if (alx > halfSpan + 0.55) {
      const fade = smoothstep(halfSpan + 1.05, halfSpan + 0.55, alx);
      cy *= fade;
      slope *= fade;
    }

    const popProgress = this.bridge ? THREE.MathUtils.clamp(this.bridge.userData.popUp.progress, 0, 1) : 1;
    return { y: cy * popProgress, slope: slope * popProgress };
  }

  // Place actor cleanly on top of the bridge planks and align its circular standee base flush with the arch slope
  _applyGroundSupport(actor) {
    const { y, slope } = this._getBridgeSurface(actor.position.x, actor.position.z);
    actor.position.y = y;
    const base = actor.userData && actor.userData.base;
    if (base) {
      if (Math.abs(slope) > 0.001 && this.bridgeInfo) {
        const relYaw = this.bridgeInfo.rotY - actor.rotation.y;
        const sinS = Math.sin(slope);
        const cosS = Math.cos(slope);
        this._tmpNormal
          .set(-sinS * Math.cos(relYaw), cosS, sinS * Math.sin(relYaw))
          .normalize();
        base.quaternion.setFromUnitVectors(this._upVec, this._tmpNormal);
      } else {
        base.quaternion.identity();
      }
    }
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);

    // Automatic FOV & camera pullback for Phone Portrait, iPad Portrait, and Desktop/Landscape
    if (aspect >= 1.32) {
      this.camera.fov = 36;
      this.responsiveDistScale = 1.0;
    } else if (aspect >= 0.85) {
      // iPad Portrait / Square screens
      const t = (1.32 - aspect) / (1.32 - 0.85);
      this.camera.fov = THREE.MathUtils.lerp(36, 44, t);
      this.responsiveDistScale = THREE.MathUtils.lerp(1.0, 1.12, t);
    } else {
      // Smartphone Portrait: widen vertical FOV & pull back so all 3 pigs, houses & wolf stay framed!
      const t = THREE.MathUtils.clamp((0.85 - aspect) / (0.85 - 0.45), 0, 1);
      this.camera.fov = THREE.MathUtils.lerp(44, 54, t);
      this.responsiveDistScale = THREE.MathUtils.lerp(1.12, 1.28, t);
    }

    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    const isCompact = Math.min(w, h) < 620;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.75 : 2));
    this.renderer.setSize(w, h);
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (!this.paused) {
      // Drain accumulated clock delta so resuming never jumps
      this.clock.getDelta();
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.clock.start();
    const tick = () => {
      if (!this.running) return;
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      if (this.paused) {
        this._updatePaused(dt);
      } else {
        this._update(dt);
      }
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  // While story playback is paused, freeze narrative choreography (pigs walking, wolf cues, clouds, house folding)
  // while keeping 3D camera orbit fine-tuning AND interactive prop click/hover/bounce/sparkle responses fully alive!
  _updatePaused(dt) {
    // 1. Hover picking & cursor feedback
    const hovered = !this.isDragging ? this._pickInteractable() : null;
    if (hovered !== this.hoveredId) {
      this.hoveredId = hovered;
      this.canvas.style.cursor = hovered ? 'pointer' : this.isDragging ? 'grabbing' : 'grab';
    } else if (this.isDragging && this.canvas.style.cursor !== 'grabbing') {
      this.canvas.style.cursor = 'grabbing';
    }

    // 2. Clicked pig bounce & spin response (without moving story position!)
    for (const pig of this.pigs) {
      if (pig.userData.bounceBoost > 0) {
        pig.userData.bounceBoost = Math.max(0, pig.userData.bounceBoost - dt * 2.4);
        pig.userData.body.position.y = Math.sin(pig.userData.bounceBoost * Math.PI) * 0.9;
        pig.userData.body.rotation.y = Math.sin(pig.userData.bounceBoost * Math.PI * 2) * 0.65;
      } else if (Math.abs(pig.userData.body.rotation.y) > 0.002) {
        pig.userData.body.rotation.y = THREE.MathUtils.lerp(pig.userData.body.rotation.y, 0, dt * 8);
      }
    }

    // 3. Clicked prop bounce & hover scale response
    for (const [id, entry] of this.interactableObjects.entries()) {
      if (entry.bounce > 0) {
        entry.bounce = Math.max(0, entry.bounce - dt * 2.4);
        const pulse = 1 + Math.sin(entry.bounce * Math.PI * 2) * 0.16 * entry.bounce;
        entry.obj.scale.set(pulse, 1 + Math.sin(entry.bounce * Math.PI) * 0.18, pulse);
      } else if (this.hoveredId === id && entry.obj.userData.popUp?.progress === 1) {
        entry.obj.scale.setScalar(1.05);
      } else if (entry.obj.userData.popUp?.progress === 1 && Math.abs(entry.obj.scale.x - 1) > 0.002) {
        const s = THREE.MathUtils.lerp(entry.obj.scale.x, 1, dt * 10);
        entry.obj.scale.setScalar(s);
      }
    }

    // 4. Interaction particle bursts (sparkles / hay / smoke from prop taps)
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

    // 5. Smooth 3D Diorama Camera orbit + zoom fine-tuning while paused!
    const offset = this.camTargetPos.clone().sub(this.camTargetLook);
    offset.multiplyScalar(this.responsiveDistScale * this.zoomFactor);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.dragOffset.yaw);
    offset.y = THREE.MathUtils.clamp(offset.y + this.dragOffset.pitch, 5.5, 24.0);
    const desiredCam = this.camCurrentLook.clone().add(offset);
    this.camera.position.lerp(desiredCam, Math.min(1, dt * 8.0));
    this.camera.lookAt(this.camCurrentLook);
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

    // 2. Houses blow-down card-folding, dramatic wind shake & glowing night windows
    this.currentWindowGlow = THREE.MathUtils.lerp(
      this.currentWindowGlow,
      this.lightTarget.windowGlow,
      dt * 2.2
    );
    for (const [key, h] of Object.entries(this.houses)) {
      h.userData.blownAmount = THREE.MathUtils.lerp(
        h.userData.blownAmount,
        h.userData.targetBlown,
        dt * 4.4
      );
      const b = h.userData.blownAmount;
      const parts = h.userData.houseParts;

      // Dramatic wind-rattle shake right before collapse (or tiny rock-solid tremor on brick house)
      const sh = this.houseShakes[key];
      if (sh && sh.remaining > 0) {
        sh.remaining = Math.max(0, sh.remaining - dt);
        const amp = sh.intensity * Math.min(1, sh.remaining * 2.2);
        h.rotation.z = Math.sin(this.elapsed * 42) * amp;
      } else {
        h.rotation.z = THREE.MathUtils.lerp(h.rotation.z, 0, dt * 10);
      }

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

    // 3. Little Pigs walking (cleanly OVER the arched wooden bridge!), taking shelter indoors, sprinting, or dancing!
    this.pigs.forEach((pig, idx) => {
      const target = pig.userData.targetPos;
      const dist = Math.hypot(target.x - pig.position.x, target.z - pig.position.z);
      const indoorsKey = pig.userData.indoorsHouse;
      const shelterHouse = indoorsKey ? this.houses[indoorsKey] : null;
      const shelterIntact = Boolean(
        shelterHouse && shelterHouse.userData.targetBlown < 0.5 && shelterHouse.userData.popUp.unlocked
      );
      const shouldHideInside = shelterIntact && dist < 0.95;

      // Smoothly tuck inside cottage walls once through the doorway, and pop right out if house collapses or pigs exit!
      const targetScale = shouldHideInside ? 0.001 : 1.0;
      const nextScale = THREE.MathUtils.lerp(pig.scale.x, targetScale, dt * 11);
      pig.scale.setScalar(nextScale);

      if (dist > 0.08) {
        const curB = this._worldToBridgeLocal(pig.position.x, pig.position.z);
        const tgtB = this._worldToBridgeLocal(target.x, target.z);
        const laneZ = (idx - 1) * 0.22; // Staggered lanes comfortably inside the bridge's ±1.20 inner railings

        // Route any river-crossing path cleanly across the wooden bridge centerline (never cutting through rails/water!)
        let wpX = target.x;
        let wpZ = target.z;
        let routingOverBridge = false;

        if (curB.lx < 3.05 && tgtB.lx > 3.05) {
          routingOverBridge = true;
          const wp =
            curB.lx < -2.95
              ? this._bridgeLocalToWorld(-2.85, laneZ)
              : this._bridgeLocalToWorld(3.25, laneZ);
          wpX = wp.x;
          wpZ = wp.z;
        } else if (curB.lx > -3.05 && tgtB.lx < -3.05) {
          routingOverBridge = true;
          const wp =
            curB.lx > 2.95
              ? this._bridgeLocalToWorld(2.85, laneZ)
              : this._bridgeLocalToWorld(-3.25, laneZ);
          wpX = wp.x;
          wpZ = wp.z;
        } else if (Math.abs(tgtB.lx) <= 3.05) {
          routingOverBridge = true;
          const clamped = this._bridgeLocalToWorld(tgtB.lx, THREE.MathUtils.clamp(tgtB.lz, -0.52, 0.52));
          wpX = clamped.x;
          wpZ = clamped.z;
        }

        const wpDx = wpX - pig.position.x;
        const wpDz = wpZ - pig.position.z;
        const wpDist = Math.hypot(wpDx, wpDz);
        if (wpDist > 0.001) {
          const moveStep = Math.min(wpDist, dt * this.pigSpeed);
          pig.position.x += (wpDx / wpDist) * moveStep;
          pig.position.z += (wpDz / wpDist) * moveStep;
        }

        // Gently hug the winding country road only when well away from the wooden bridge corridor
        if (!routingOverBridge && dist > 2.6 && !indoorsKey && Math.abs(curB.lx) > 3.6) {
          const roadZ = getRoadZ(pig.position.x);
          pig.position.z = THREE.MathUtils.lerp(pig.position.z, roadZ + (idx - 1) * 0.55, dt * 4.0);
        }

        // Hard rail-clearance guardrail whenever physically on the bridge deck
        const postB = this._worldToBridgeLocal(pig.position.x, pig.position.z);
        if (Math.abs(postB.lx) <= 2.95 && Math.abs(postB.lz) > 0.55) {
          const safePos = this._bridgeLocalToWorld(postB.lx, THREE.MathUtils.clamp(postB.lz, -0.55, 0.55));
          pig.position.x = safePos.x;
          pig.position.z = safePos.z;
        }

        const hopFreq = this.pigSpeed > 7 ? 18 : 11;
        pig.userData.hopPhase += dt * hopFreq;
        pig.userData.body.position.y = Math.abs(Math.sin(pig.userData.hopPhase)) * 0.44;
        pig.userData.body.rotation.z = Math.sin(pig.userData.hopPhase) * 0.12;
      } else {
        const isDancing = this.dancingPigs.has(idx);
        const dance = isDancing ? 1.85 : 0.35;
        pig.userData.hopPhase += dt * (isDancing ? 7.2 : 2.5);
        pig.userData.body.position.y = Math.abs(Math.sin(pig.userData.hopPhase)) * 0.16 * dance;
        pig.userData.body.rotation.z = Math.sin(pig.userData.hopPhase) * 0.06 * dance;
      }

      if (pig.userData.bounceBoost > 0) {
        pig.userData.bounceBoost = Math.max(0, pig.userData.bounceBoost - dt * 2.4);
        pig.userData.body.position.y += Math.sin(pig.userData.bounceBoost * Math.PI) * 0.9;
        pig.userData.body.rotation.y = Math.sin(pig.userData.bounceBoost * Math.PI * 2) * 0.65;
      } else {
        pig.userData.body.rotation.y = THREE.MathUtils.lerp(pig.userData.body.rotation.y, 0, dt * 6);
      }

      pig.rotation.y = THREE.MathUtils.lerp(pig.rotation.y, pig.userData.targetRotY, dt * 4);
      this._applyGroundSupport(pig);
    });

    // 4. Big Bad Wolf full audio-synced choreography!
    if (this.wolf && this.wolf.visible) {
      this.wolfCueElapsed += dt;
      const ws = this.currentWolfState;

      if (ws === 'climbing_chimney') {
        // Smooth curved climb up the brick cottage roof onto the chimney
        this.wolf.position.x = THREE.MathUtils.lerp(this.wolf.position.x, 43.5, dt * 2.2);
        this.wolf.position.z = THREE.MathUtils.lerp(this.wolf.position.z, -2.5, dt * 2.2);
        this.wolf.position.y = THREE.MathUtils.lerp(this.wolf.position.y, 4.35, dt * 2.4);
        this.wolf.userData.body.rotation.z = Math.sin(this.elapsed * 9) * 0.12;
        this.wolf.userData.body.scale.set(1, 1, 1);
      } else if (ws === 'steam_blast') {
        // Comedic steam-blast launch high into the sky, spinning wildly!
        const arcY = 4.35 + Math.sin(Math.min(1, this.wolfCueElapsed * 1.15) * Math.PI * 0.72) * 4.8;
        this.wolf.position.y = THREE.MathUtils.lerp(this.wolf.position.y, arcY, dt * 9);
        this.wolf.userData.body.rotation.z = Math.sin(this.elapsed * 18) * 0.42;
        this.wolf.userData.body.rotation.y += dt * 10;
        this.windTimer += dt;
        if (this.windTimer > 0.25) {
          this.windTimer = 0;
          this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 4, true);
        }
      } else if (ws === 'fleeing_forest') {
        // Arc down & sprint off into the distant dark woods, then vanish!
        this.wolf.position.x = THREE.MathUtils.lerp(this.wolf.position.x, 58.0, dt * 2.4);
        this.wolf.position.z = THREE.MathUtils.lerp(this.wolf.position.z, -12.0, dt * 2.4);
        this.wolf.position.y = THREE.MathUtils.lerp(
          this.wolf.position.y,
          Math.abs(Math.sin(this.elapsed * 16)) * 0.85,
          dt * 6
        );
        this.wolf.userData.body.rotation.z = -0.3;
        this.wolf.userData.body.rotation.y = THREE.MathUtils.lerp(this.wolf.userData.body.rotation.y, 0, dt * 6);
        if (this.wolf.position.x > 55.5) {
          this.wolf.visible = false;
        }
      } else if (ws === 'dizzy') {
        // Dizzy sway with spinning golden stars orbiting his head!
        this.wolf.position.lerp(this.wolf.userData.targetPos, dt * 3);
        this.wolf.userData.body.rotation.z = Math.sin(this.elapsed * 5.2) * 0.24;
        this.wolf.userData.body.scale.set(1, 1, 1);
        if (this.wolfDizzyRing) {
          this.wolfDizzyRing.visible = true;
          this.wolfDizzyRing.rotation.y += dt * 4.5;
        }
      } else if (ws === 'blowing_straw' || ws === 'blowing_stick' || ws === 'blowing_brick') {
        // Intense huffing & puffing toward the house!
        this.wolf.position.lerp(this.wolf.userData.targetPos, dt * 4);
        const puff = Math.sin(this.elapsed * 8.5);
        const scalePulse = 1 + Math.max(0, puff) * 0.22;
        this.wolf.userData.body.scale.set(scalePulse, 1 / Math.sqrt(scalePulse), 1);
        this.wolf.userData.body.rotation.z = -0.14 + puff * 0.08;
        this.windTimer += dt;
        if (this.windTimer > 0.45) {
          this.windTimer = 0;
          const o = this.wolf.position.clone().add(new THREE.Vector3(0.3, 1.35, -0.2));
          const d = new THREE.Vector3(2.2, 0.6, -3.5);
          this.spawnWindBurst(o, d, 9);
        }
      } else {
        // Approaching or knocking at the door
        this.wolf.position.lerp(this.wolf.userData.targetPos, dt * 2.4);
        let knockTilt = 0;
        if (this.wolfKnockPulse > 0) {
          this.wolfKnockPulse = Math.max(0, this.wolfKnockPulse - dt * 1.4);
          knockTilt = Math.sin(this.wolfKnockPulse * Math.PI * 6) * 0.16;
        }
        this.wolf.userData.body.scale.set(1, 1, 1);
        this.wolf.userData.body.rotation.z = Math.sin(this.elapsed * 3.2) * 0.05 + knockTilt;
      }
    }

    // 5. Ambient cozy chimney smoke (only once the brick house is actually built!)
    this.smokeTimer += dt;
    if (this.smokeTimer > (this.boilingSmokeActive ? 0.35 : 0.9)) {
      this.smokeTimer = 0;
      if (this.currentSceneIndex <= 1) {
        this.spawnSmokeBurst(new THREE.Vector3(-0.85, 4.0, -3.75), 1, false);
      } else if (this.houses.brick && this.houses.brick.userData.popUp.unlocked) {
        this.spawnSmokeBurst(
          new THREE.Vector3(43.5, 4.4, -2.5),
          this.boilingSmokeActive ? 2 : 1,
          this.boilingSmokeActive
        );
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

    // 10. Smooth 3/4 Diorama Camera with gentle user drag orbit + pinch/wheel zoom + device adaptation
    this.camCurrentLook.lerp(this.camTargetLook, dt * 2.6);
    const offset = this.camTargetPos.clone().sub(this.camTargetLook);
    offset.multiplyScalar(this.responsiveDistScale * this.zoomFactor);
    // Apply gentle horizontal yaw & vertical pitch drag offset around look target
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.dragOffset.yaw);
    offset.y = THREE.MathUtils.clamp(offset.y + this.dragOffset.pitch, 5.5, 24.0);
    const desiredCam = this.camCurrentLook.clone().add(offset);
    this.camera.position.lerp(desiredCam, dt * 2.8);
    this.camera.lookAt(this.camCurrentLook);
  }
}
