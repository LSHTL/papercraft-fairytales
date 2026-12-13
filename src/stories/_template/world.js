// ⭐ 新故事 3D 紙雕舞台範本（繼承共用 BasePapercraftWorld，直接免費擁有三設備鏡頭自適應、雙指縮放與暫停微調！）
import * as THREE from '../../../vendor/three.module.min.js';
import { BasePapercraftWorld } from '../../engine/BaseWorld.js?v=20';
import { addPaperGrain, addWatercolorBlotches, makeTexture } from '../../engine/textures.js?v=20';
import {
  createPaperTree,
  createPaperBush,
  createPaperProp,
  createPaperCloud,
} from '../../engine/papercraft.js?v=20';

function createTemplateMeadowTexture() {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#c8cf82');
  grad.addColorStop(1, '#a9bc70');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  addWatercolorBlotches(ctx, W, H, ['rgba(244, 224, 152, 0.25)', 'rgba(130, 160, 88, 0.22)'], 24, 42);
  addPaperGrain(ctx, W, H, 12, 77);
  return makeTexture(canvas);
}

export class TemplateStoryWorld extends BasePapercraftWorld {
  constructor(canvas, opts = {}) {
    super(canvas, { ...opts, autoInit: false });
    this._initWorld();
  }

  _buildDiorama() {
    // 1. 手繪紙雕底板
    const groundMat = new THREE.MeshStandardMaterial({
      map: createTemplateMeadowTexture(),
      roughness: 0.93,
    });
    const edgeMat = new THREE.MeshStandardMaterial({ color: '#c4a478', roughness: 0.95 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(44, 0.7, 26), [
      edgeMat,
      edgeMat,
      groundMat,
      edgeMat,
      edgeMat,
      edgeMat,
    ]);
    board.position.set(0, -0.35, 0);
    board.receiveShadow = true;
    this.scene.add(board);

    // 2. 共用紙雕樹木與花叢（直接呼叫共用 papercraft.js！）
    for (const [tx, tz, variant, scale, delay] of [
      [-6.5, -5.0, 'blossom', 1.15, 0.05],
      [6.2, -5.4, 'meadow', 1.1, 0.12],
      [-8.0, 4.2, 'autumn', 0.95, 0.18],
      [7.8, 3.8, 'blossom', 1.0, 0.22],
    ]) {
      const tree = createPaperTree(variant, scale, 0, delay);
      tree.position.set(tx, 0, tz);
      this._registerPopUp(tree);
    }

    for (const [bx, bz, hasFlowers] of [
      [-3.5, -2.8, true],
      [3.8, -2.5, true],
      [0.2, 4.0, false],
    ]) {
      const bush = createPaperBush(hasFlowers, 0.95, 0, 0.2);
      bush.position.set(bx, 0, bz);
      this._registerPopUp(bush);
    }

    // 3. 可點擊小驚喜物件（id 需與 story.js 的 propReactions & interactables 一致）
    const signpost = createPaperProp('signpost', { width: 1.5, height: 1.9, zone: 0, delay: 0.16, interactId: 'story_signpost' });
    signpost.position.set(-2.2, 0, 1.4);
    this._registerPopUp(signpost);
    this._registerInteractable('story_signpost', signpost, new THREE.Vector3(0, 2.0, 0));

    const mushroom = createPaperProp('mushroom', { width: 1.4, height: 1.4, zone: 0, delay: 0.24, interactId: 'magic_mushroom' });
    mushroom.position.set(2.8, 0, 1.2);
    this._registerPopUp(mushroom);
    this._registerInteractable('magic_mushroom', mushroom, new THREE.Vector3(0, 1.5, 0));

    // 4. 漂浮紙雕雲朵
    for (const [cx, cy, cz, sc, spd] of [
      [-7, 8.2, -8, 1.1, 0.18],
      [4, 8.8, -9, 1.25, 0.14],
    ]) {
      const cloud = createPaperCloud(sc);
      cloud.position.set(cx, cy, cz);
      cloud.userData = { baseX: cx, speed: spd };
      this.scene.add(cloud);
      this.clouds.push(cloud);
    }
  }

  executeCue(cue) {
    if (cue.type === 'sparkle_center') {
      this.spawnSparkleBurst(new THREE.Vector3(0, 2.0, 0), 18);
    }
  }
}
