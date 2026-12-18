// 《三隻小豬》專屬 3D 紙雕舞台（繼承共用 BasePapercraftWorld 引擎）
import * as THREE from '../vendor/three.module.min.js';
import { BasePapercraftWorld } from '../src/engine/BaseWorld.js?v=25';
import { createGroundTexture, getRoadZ, getRiverX } from '../src/engine/textures.js?v=22';

// O(1) lookup table for Big Bad Wolf choreography states (replaces verbose if/else chain)
const WOLF_STATE_CONFIG = {
  approaching_straw: { pos: [9.8, 0, -4.4], target: [11.8, 0, -0.8], rotY: 0.4 },
  at_straw:          { target: [13.8, 0, 1.5], rotY: 0.35, knock: true },
  blowing_straw:     { target: [13.8, 0, 1.5], rotY: 0.35, wind: [[14.1, 1.4, 1.2], [1.8, 0.7, -3.6], 24] },
  approaching_stick: { pos: [21.6, 0, 1.5], target: [24.4, 0, 1.3], rotY: 0.3 },
  at_stick:          { target: [26.8, 0, 1.5], rotY: 0.35, knock: true },
  blowing_stick:     { target: [26.8, 0, 1.5], rotY: 0.35, wind: [[27.2, 1.4, 1.2], [1.8, 0.7, -3.8], 26] },
  approaching_brick: { pos: [35.0, 0, 1.8], target: [37.6, 0, 1.9], rotY: 0.45 },
  at_brick:          { startPos: [39.6, 0, 1.9], target: [39.6, 0, 1.9], rotY: 0.52, knockUnlessStart: true },
  blowing_brick:     { target: [39.6, 0, 1.9], rotY: 0.52, wind: [[40.1, 1.4, 1.7], [2.8, 0.5, -3.2], 26] },
  dizzy:             { target: [39.3, 0, 2.2], rotY: 0.3 },
  climbing_chimney:  { target: [43.5, 4.35, -2.5], rotY: 0.0 },
  steam_blast:       { pos: [43.5, 4.2, -2.5], target: [43.5, 8.6, -2.5], steamBlast: true },
  fleeing_forest:    { target: [57.5, 0.2, -11.5], rotY: -0.8 },
};
import {
  createPaperTree,
  createPaperBush,
  createPaperProp,
  createPaperBridge,
  createPaperHouse,
  createPaperCharacter,
  createPaperFence,
  createPaperCloud,
} from '../src/engine/papercraft.js?v=22';

export class ThreeLittlePigsWorld extends BasePapercraftWorld {
  constructor(canvas, opts = {}) {
    super(canvas, { ...opts, autoInit: false });

    this.houses = {};
    this.pigs = [];
    this.wolf = null;
    this.bridge = null;
    this.bridgeInfo = null;
    this.nightGarland = null;
    this.garlandMat = null;
    this.garlandLineMat = null;

    this.currentWolfState = 'hidden';
    this.wolfCueElapsed = 0;
    this.wolfKnockPulse = 0;
    this.wolfDizzyRing = null;
    this.pigSpeed = 5.5;
    this.dancingPigs = new Set();
    this.boilingSmokeActive = false;
    this.houseShakes = {
      straw: { intensity: 0, remaining: 0 },
      stick: { intensity: 0, remaining: 0 },
      brick: { intensity: 0, remaining: 0 },
    };
    this.smokeTimer = 0;
    this.windTimer = 0;

    this._initWorld();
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


  _onApplyScene(sceneCfg) {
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

    const cfg = WOLF_STATE_CONFIG[wolfState];
    if (cfg) {
      if (cfg.pos) this.wolf.position.set(...cfg.pos);
      if (cfg.startPos && isSceneStart) this.wolf.position.set(...cfg.startPos);
      if (cfg.target) this.wolf.userData.targetPos.set(...cfg.target);
      if (typeof cfg.rotY === 'number') this.wolf.rotation.y = cfg.rotY;
      if (cfg.knock || (cfg.knockUnlessStart && !isSceneStart)) this.wolfKnockPulse = 1.0;
      if (cfg.wind) {
        this.spawnWindBurst(new THREE.Vector3(...cfg.wind[0]), new THREE.Vector3(...cfg.wind[1]), cfg.wind[2]);
      }
      if (cfg.steamBlast) {
        this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 22, true);
        this.spawnSparkleBurst(new THREE.Vector3(43.5, 4.9, -2.5), 14);
      }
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


  _isCustomInteractable(id) {
    return id.startsWith('pig_');
  }

  _onCustomClick(id) {
    if (!id.startsWith('pig_')) return false;
    const idx = parseInt(id.split('_')[1], 10);
    const pig = this.pigs[idx];
    if (pig) {
      const clickCount = (this.propClickCounts.get(id) || 0) + 1;
      this.propClickCounts.set(id, clickCount);
      const variant = (clickCount - 1) % 2;
      pig.userData.bounceBoost = 1.0;
      pig.userData.bounceVariant = variant;
      const pos = pig.position.clone().add(new THREE.Vector3(0, 1.3, 0));
      this.spawnSparkleBurst(pos, this.interactionMode === 'bedtime' || this.bedtimeCalmActive ? 4 : 12);
      const chStats = this.getChapterDiscoveryStats();
      this.onInteract({
        id,
        isNew: false,
        variant,
        discoveredCount: this.discoveredIds.size,
        totalCount: this.getTotalDiscoverables(),
        chapterDiscovered: chStats.discovered,
        chapterTotal: chStats.total,
        justCompletedAll: false,
      });
    }
    return true;
  }

  _onBedtimeCalm() {
    this.dancingPigs.clear();
    this.boilingSmokeActive = false;
  }

  // Optional zero-interruption child-helper interactive moments (Ch 5, 6, 8, 9)!
  triggerHelperAction(action) {
    if (action === 'help_build_brick') {
      const pig3 = this.pigs[2];
      if (pig3) {
        pig3.userData.bounceBoost = 1.0;
        pig3.userData.bounceVariant = 1;
      }
      this.spawnSparkleBurst(new THREE.Vector3(41.8, 1.6, -1.8), 18);
      this.spawnSparkleBurst(new THREE.Vector3(39.4, 1.3, -1.5), 10);
      return 'hammer';
    }
    if (action === 'help_wind_straw') {
      this.spawnWindBurst(new THREE.Vector3(13.6, 1.4, 1.2), new THREE.Vector3(2.2, 0.9, -3.6), 22);
      if (this.houseShakes.straw) {
        this.houseShakes.straw.intensity = 0.2;
        this.houseShakes.straw.remaining = 0.9;
      }
      return 'wolf_blow';
    }
    if (action === 'help_shield_brick') {
      for (let i = 0; i < 3; i++) {
        this.spawnSparkleBurst(new THREE.Vector3(41.2 + i * 1.3, 2.2 + (i === 1 ? 0.9 : 0), -1.4), 12);
      }
      this.lightTarget.windowGlow = Math.max(this.lightTarget.windowGlow, 1.15);
      return 'brick_chord';
    }
    if (action === 'help_boil_pot') {
      this.boilingSmokeActive = true;
      this.lightTarget.windowGlow = 1.45;
      this.spawnSmokeBurst(new THREE.Vector3(43.5, 4.4, -2.5), 14, true);
      this.spawnSparkleBurst(new THREE.Vector3(43.5, 4.7, -2.5), 10);
      return 'steam_pop';
    }
    return 'sparkle';
  }

  _onPropEffect(id, pos, variant = 0) {
    const isBedtime = this.interactionMode === 'bedtime' || this.bedtimeCalmActive;
    if (id === 'brick_chimney' || id === 'mom_house' || id === 'brick_house') {
      const smokeOrigin =
        id === 'mom_house'
          ? new THREE.Vector3(-0.8, 4.1, -3.7)
          : new THREE.Vector3(43.5, 4.5, -2.5);
      this.spawnSmokeBurst(smokeOrigin, isBedtime ? 4 : variant === 1 ? 13 : 9, id === 'brick_chimney' || variant === 1);
    } else if (id === 'wolf_actor') {
      this.wolfKnockPulse = 1.0;
      if (variant === 1) {
        // Alternate wolf reaction: startled jump + dizzy sparkles!
        this.spawnSparkleBurst(pos.clone().add(new THREE.Vector3(0, 0.9, 0)), 14);
      } else {
        this.spawnWindBurst(pos, new THREE.Vector3(2.5, 1.2, -2.0), 16);
      }
    } else if (id === 'hay_bale' || id === 'straw_house') {
      this.spawnWindBurst(pos, new THREE.Vector3(variant === 1 ? 1.2 : 0, 1.9, 0), variant === 1 ? 18 : 12);
    } else if (id === 'sheep_1' || id === 'sheep_2') {
      if (variant === 1) {
        this.spawnSparkleBurst(pos.clone().add(new THREE.Vector3(0, 0.3, 0)), 10);
      }
    } else if (id === 'moon_lantern') {
      this.spawnSparkleBurst(pos, isBedtime ? 5 : variant === 1 ? 16 : 10);
    }
  }

  _shouldBeaconBeVisible(id, baseVisible) {
    if (id === 'wolf_actor') {
      return baseVisible && Boolean(this.wolf && this.wolf.visible);
    }
    if (id === 'moon_lantern') {
      return baseVisible && this.lightTarget.starsOpacity > 0.5;
    }
    return null;
  }

  _onBeaconUpdate(id, entry) {
    if (id === 'wolf_actor' && this.wolf) {
      entry.beacon.position.x = this.wolf.position.x;
      entry.beacon.position.z = this.wolf.position.z;
    }
  }

  // Shared 2-variant pig click bounce helper (DRY across _onPausedUpdate & _onUpdate)
  _applyPigBounce(pig, dt, { additive = false } = {}) {
    const body = pig.userData.body;
    if (pig.userData.bounceBoost > 0) {
      pig.userData.bounceBoost = Math.max(0, pig.userData.bounceBoost - dt * 2.4);
      const b = pig.userData.bounceBoost;
      if (pig.userData.bounceVariant === 1) {
        const yOff = Math.abs(Math.sin(b * Math.PI * 2)) * 0.76;
        const zOff = Math.sin(b * Math.PI * 4) * 0.24;
        body.position.y = additive ? body.position.y + yOff : yOff;
        body.rotation.z = additive ? body.rotation.z + zOff : zOff;
      } else {
        const yOff = Math.sin(b * Math.PI) * 0.9;
        body.position.y = additive ? body.position.y + yOff : yOff;
        body.rotation.y = Math.sin(b * Math.PI * 2) * 0.65;
      }
      return;
    }
    const alpha = Math.min(1, dt * (additive ? 6 : 8));
    if (Math.abs(body.rotation.y) > 0.002) body.rotation.y = THREE.MathUtils.lerp(body.rotation.y, 0, alpha);
    if (!additive && Math.abs(body.rotation.z) > 0.002) body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0, alpha);
  }

  _onPausedUpdate(dt) {
    for (const pig of this.pigs) {
      this._applyPigBounce(pig, dt, { additive: false });
    }
  }

  _onUpdate(dt) {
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

      this._applyPigBounce(pig, dt, { additive: true });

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
    const smokeInterval = this.bedtimeCalmActive ? 2.1 : this.boilingSmokeActive ? 0.35 : 0.9;
    if (this.smokeTimer > smokeInterval) {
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


    if (this.garlandMat && this.garlandLineMat) {
      const gAlpha = Math.max(0, (this.currentWindowGlow - 0.45) * 1.15);
      this.garlandMat.opacity = Math.min(1, gAlpha);
      this.garlandLineMat.opacity = Math.min(0.7, gAlpha);
    }
  }
}
