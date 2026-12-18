// 共用 3D 紙雕繪本舞台核心引擎（所有故事直接繼承 BasePapercraftWorld 即可共用鏡頭、燈光、三設備適配、雙指縮放、暫停微調互動與資源釋放）
import * as THREE from '../../vendor/three.module.min.js';
import { createSparkleBeacon } from './papercraft.js?v=22';

// Shared immutable particle geometries (prevents per-burst GPU allocations & premature disposal!)
const SHARED_PARTICLE_GEOS = {
  smoke: Object.assign(new THREE.SphereGeometry(0.24, 8, 8), { userData: { shared: true } }),
  wind: Object.assign(new THREE.PlaneGeometry(0.28, 0.14), { userData: { shared: true } }),
  sparkle: Object.assign(new THREE.OctahedronGeometry(0.11, 0), { userData: { shared: true } }),
};

const SPARKLE_COLORS = ['#ffe57f', '#fff6cc', '#ffab85', '#ffd06b'];
const WIND_COLORS = ['#f2d16b', '#e2b14c', '#b47f4f', '#f7eed4'];

export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export class BasePapercraftWorld {
  constructor(canvas, { onInteract, onPopUpSound, autoInit = true } = {}) {
    this.canvas = canvas;
    this.onInteract = onInteract || (() => {});
    this.onPopUpSound = onPopUpSound || (() => {});
    this.disposed = false;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#f5e6c8', 0.011);

    this.camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.2, 160);
    this.camera.position.set(0.5, 12.2, 15.2);

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (primaryErr) {
      console.warn('Primary WebGL context failed, retrying lightweight WebGL:', primaryErr);
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: false,
      });
    }
    const isCompactDevice = Math.min(window.innerWidth, window.innerHeight) < 620;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompactDevice ? 1.75 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    // Shared Studio Lights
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

    // Shared collections
    this.popUps = [];
    this.interactableObjects = new Map();
    this.discoveredIds = new Set();
    this.activeSceneInteractables = new Set();
    this.clouds = [];
    this.particles = [];
    this.starField = null;
    this.moonGroup = null;
    this.moonMat = null;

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
    this.currentSceneIndex = 0;
    this.activeSceneCfg = null;
    this.interactionMode = 'normal'; // 'normal' | 'emotional' | 'bedtime' | 'cutscene' | 'paused'
    this.propCooldownMs = 1500;
    this.propLastClick = new Map();
    this.propClickCounts = new Map();
    this.allDiscoveriesCelebrated = false;
    this.maxParticles = 180;
    this.bedtimeCalmActive = false;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(-99, -99);
    this._upVec = new THREE.Vector3(0, 1, 0);
    this._unitScale = new THREE.Vector3(1, 1, 1);
    this._tmpNormal = new THREE.Vector3();
    this._tmpOffset = new THREE.Vector3();
    this._tmpDesiredCam = new THREE.Vector3();
    this._tmpWorldPos = new THREE.Vector3();
    this.hoveredId = null;

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.running = false;
    this.paused = false;
    this.rafId = null;

    this._boundListeners = [];

    if (autoInit) {
      this._initWorld();
    }
  }

  // Call at the end of a subclass constructor (when passing autoInit: false)
  _initWorld() {
    this._buildDiorama();
    this._bindEvents();
    this.resize();
  }

  // Subclass overrides this to build story-specific 3D diorama meshes & actors
  _buildDiorama() {}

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

  setInteractionMode(mode) {
    this.interactionMode = mode || 'normal';
    if (this.interactionMode === 'cutscene') {
      this.hoveredId = null;
      this.canvas.style.cursor = 'default';
    }
  }

  setCameraTarget(cam, { instant = false } = {}) {
    if (!cam) return;
    this.camTargetPos.set(cam.x, cam.y, cam.z);
    this.camTargetLook.set(cam.lookX, cam.lookY, cam.lookZ);
    if (instant) {
      this.camera.position.copy(this.camTargetPos);
      this.camCurrentLook.copy(this.camTargetLook);
      this.camera.lookAt(this.camCurrentLook);
    }
  }

  _applyResponsiveSceneCamera(sceneCfg) {
    if (!sceneCfg) return;
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const usePortrait = aspect < 0.85 && sceneCfg.portraitCamera;
    const cam = usePortrait ? sceneCfg.portraitCamera : sceneCfg.camera;
    if (cam) {
      this.setCameraTarget(cam);
    }
    this._usingPortraitCamera = Boolean(usePortrait);
  }

  enterBedtimeCalm() {
    this.bedtimeCalmActive = true;
    this._onBedtimeCalm();
  }

  _onBedtimeCalm() {}

  applyScene(sceneCfg, sceneIndex) {
    this.currentSceneIndex = sceneIndex;
    this.activeSceneCfg = sceneCfg;
    this.bedtimeCalmActive = false;

    // Camera target (auto-selects dedicated Phone Portrait framing when provided!)
    this._applyResponsiveSceneCamera(sceneCfg);
    this.dragOffset.yaw *= 0.25;
    this.dragOffset.pitch *= 0.25;
    this.zoomFactor = 1.0;

    // Lighting & Sky CSS variables
    const l = sceneCfg.lighting;
    if (l) {
      this.lightTarget.fog.set(l.fog);
      this.lightTarget.sunColor.set(l.sunColor);
      this.lightTarget.sunIntensity = l.sunIntensity;
      this.lightTarget.sunPos.set(l.sunPos[0], l.sunPos[1], l.sunPos[2]);
      this.lightTarget.ambientColor.set(l.ambientColor);
      this.lightTarget.ambientIntensity = l.ambientIntensity;
      this.lightTarget.windowGlow = l.windowGlow;
      this.lightTarget.starsOpacity = l.starsOpacity;

      const backdrop = this.canvas.parentElement;
      if (backdrop) {
        backdrop.style.setProperty('--sky-top', l.skyTop);
        backdrop.style.setProperty('--sky-bottom', l.skyBottom);
      }
    }

    // Unlock pop-up zones progressively!
    let newlyUnlocked = false;
    const zones = new Set(sceneCfg.unlockZones || [0]);
    for (const pop of this.popUps) {
      if (zones.has(pop.userData.popUp.zone) && !pop.userData.popUp.unlocked) {
        pop.userData.popUp.unlocked = true;
        newlyUnlocked = true;
      }
    }
    if (newlyUnlocked) {
      this.onPopUpSound();
    }

    // Subclass story-specific scene staging
    this._onApplyScene(sceneCfg, sceneIndex);

    // Update which interactable beacons glow softly in the active scene
    this.activeSceneInteractables = new Set(sceneCfg.interactables || []);
    this._refreshBeacons();
  }

  // Subclass hooks
  _onApplyScene(/* sceneCfg, sceneIndex */) {}
  executeCue(/* cue */) {}
  _isInteractableUnlocked(/* id */) {
    return true;
  }
  _isCustomInteractable(/* id */) {
    return false;
  }
  _onCustomClick(/* id */) {
    return false;
  }
  _onPropEffect(/* id, worldPos */) {}
  _shouldBeaconBeVisible(/* id, baseVisible */) {
    return null;
  }
  _onBeaconUpdate(/* id, entry */) {}
  _onUpdate(/* dt */) {}
  _onPausedUpdate(/* dt */) {}

  _refreshBeacons() {
    for (const [id, entry] of this.interactableObjects.entries()) {
      const baseVisible = this.activeSceneInteractables.has(id) && !this.discoveredIds.has(id);
      const custom = this._shouldBeaconBeVisible(id, baseVisible);
      entry.beacon.visible = custom !== null ? Boolean(custom) : baseVisible;
    }
  }

  // Unified particle spawner enforcing maxParticles budget & reusing shared GPU geometries
  _pushParticle(geo, mat, pos, vel, { maxLife, grow, spin }) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.particles.push({ mesh, vel, life: 0, maxLife, grow, spin });
  }

  _availableParticleSlots(requested) {
    return Math.min(Math.max(0, requested | 0), Math.max(0, this.maxParticles - this.particles.length));
  }

  // Spawn cozy smoke or warm soup steam puffs
  spawnSmokeBurst(origin, count = 5, colorfulSteam = false) {
    if (!origin) return;
    const actualCount = this._availableParticleSlots(count);
    for (let i = 0; i < actualCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorfulSteam ? (i % 2 === 0 ? '#ffe5b4' : '#ffb8a8') : '#f6efe2',
        transparent: true,
        opacity: 0.72,
      });
      this._tmpWorldPos.set(
        origin.x + (Math.random() - 0.5) * 0.45,
        origin.y + Math.random() * 0.3,
        origin.z + (Math.random() - 0.5) * 0.45
      );
      this._pushParticle(
        SHARED_PARTICLE_GEOS.smoke,
        mat,
        this._tmpWorldPos,
        new THREE.Vector3((Math.random() - 0.5) * 0.45, 1.0 + Math.random() * 0.9, (Math.random() - 0.5) * 0.35),
        { maxLife: 1.8 + Math.random() * 1.1, grow: 1.6, spin: 0.5 }
      );
    }
  }

  // Spawn swirling paper straw/leaf wind particles
  spawnWindBurst(origin, dir, count = 18) {
    if (!origin || !dir) return;
    const actualCount = this._availableParticleSlots(count);
    for (let i = 0; i < actualCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: WIND_COLORS[i % WIND_COLORS.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
      });
      this._pushParticle(
        SHARED_PARTICLE_GEOS.wind,
        mat,
        origin,
        new THREE.Vector3(
          dir.x * (0.6 + Math.random() * 0.7) + (Math.random() - 0.5) * 2.0,
          0.9 + Math.random() * 2.1,
          dir.z * (0.6 + Math.random() * 0.7) + (Math.random() - 0.5) * 1.8
        ),
        { maxLife: 1.2 + Math.random() * 0.9, grow: 0.3, spin: 7.5 }
      );
    }
  }

  // Golden sparkle burst when reader taps an interactive prop!
  spawnSparkleBurst(origin, count = 14) {
    if (!origin) return;
    const actualCount = this._availableParticleSlots(count);
    for (let i = 0; i < actualCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        transparent: true,
        opacity: 0.95,
      });
      const a = (i / Math.max(1, actualCount)) * Math.PI * 2;
      const spd = 1.4 + Math.random() * 1.6;
      this._pushParticle(
        SHARED_PARTICLE_GEOS.sparkle,
        mat,
        origin,
        new THREE.Vector3(Math.cos(a) * spd, 1.6 + Math.random() * 1.6, Math.sin(a) * spd),
        { maxLife: 0.9 + Math.random() * 0.45, grow: -0.6, spin: 6.0 }
      );
    }
  }

  triggerPropInteraction(id) {
    if (this.interactionMode === 'cutscene') return;
    if (!this._isInteractableUnlocked(id)) return;
    const entry = this.interactableObjects.get(id);
    if (!entry) return;

    // Per-prop 1.5s cooldown prevents SFX stacking, particle flood & animation glitches
    const nowMs = performance.now();
    const lastMs = this.propLastClick.get(id) || 0;
    if (nowMs - lastMs < this.propCooldownMs) return;
    this.propLastClick.set(id, nowMs);

    const isNew = !this.discoveredIds.has(id);
    this.discoveredIds.add(id);
    const clickCount = (this.propClickCounts.get(id) || 0) + 1;
    this.propClickCounts.set(id, clickCount);
    const variant = (clickCount - 1) % 2;

    const isBedtime = this.interactionMode === 'bedtime' || this.bedtimeCalmActive;
    const isFocus = this.interactionMode === 'focus' && !this.paused;
    const isEmotional = this.interactionMode === 'emotional' && !this.paused;
    entry.bounce = isBedtime ? 0.08 : isFocus ? 0.14 : isEmotional ? 0.32 : 1.0;
    entry.bounceVariant = variant;
    this._refreshBeacons();

    const pos = new THREE.Vector3();
    entry.obj.getWorldPosition(pos);
    pos.y += 1.4;
    if (isBedtime) {
      this.spawnSparkleBurst(pos, 3);
    } else if (isFocus) {
      this.spawnSparkleBurst(pos, 4);
    } else {
      this.spawnSparkleBurst(pos, isEmotional ? 6 : 16);
    }
    this._onPropEffect(id, pos, variant);

    const totalCount = this.getTotalDiscoverables();
    const discoveredCount = this.discoveredIds.size;
    const justCompletedAll = totalCount > 0 && discoveredCount >= totalCount && !this.allDiscoveriesCelebrated;
    if (justCompletedAll) {
      this.allDiscoveriesCelebrated = true;
      if (!isBedtime) {
        this.triggerDiscoveryCelebration();
      }
    }
    const chStats = this.getChapterDiscoveryStats();

    this.onInteract({
      id,
      isNew,
      variant,
      discoveredCount,
      totalCount,
      chapterDiscovered: chStats.discovered,
      chapterTotal: chStats.total,
      justCompletedAll,
    });
  }

  getTotalDiscoverables() {
    return this.interactableObjects.size;
  }

  getChapterDiscoveryStats() {
    const ids = Array.from(this.activeSceneInteractables).filter((id) => this.interactableObjects.has(id));
    let discovered = 0;
    for (const id of ids) {
      if (this.discoveredIds.has(id)) discovered++;
    }
    return { discovered, total: ids.length };
  }

  triggerDiscoveryCelebration() {
    const center = this.camTargetLook.clone();
    for (let i = 0; i < 4; i++) {
      this.spawnSparkleBurst(
        new THREE.Vector3(center.x - 3.6 + i * 2.4, 4.2 + (i % 2) * 1.1, center.z + (i % 2 ? 0.8 : -0.8)),
        14
      );
    }
  }

  _addListener(target, event, handler, options) {
    target.addEventListener(event, handler, options);
    this._boundListeners.push({ target, event, handler, options });
  }

  _bindEvents() {
    const onResize = () => this.resize();
    const onOrientation = () => {
      setTimeout(() => {
        if (!this.disposed) this.resize();
      }, 120);
    };

    const onPointerDown = (e) => {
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
    };

    const onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }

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
    };

    const onPointerEnd = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size === 0) {
        if (this.isDragging && !this.wasPinching && this.dragDistance < 8) {
          const rect = this.canvas.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          }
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

    const onWheel = (e) => {
      e.preventDefault();
      const delta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 80) * 0.0014;
      this.zoomFactor = THREE.MathUtils.clamp(this.zoomFactor + delta, 0.72, 1.38);
    };

    this._addListener(window, 'resize', onResize);
    this._addListener(window, 'orientationchange', onOrientation);
    this._addListener(this.canvas, 'pointerdown', onPointerDown);
    this._addListener(window, 'pointermove', onPointerMove);
    this._addListener(window, 'pointerup', onPointerEnd);
    this._addListener(window, 'pointercancel', onPointerEnd);
    this._addListener(this.canvas, 'wheel', onWheel, { passive: false });
  }

  _pickInteractable() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    for (const hit of hits) {
      // Skip completely invisible or locked subtrees so locked/hidden props never keep a hitbox
      let visCheck = hit.object;
      let isVisible = true;
      while (visCheck) {
        if (visCheck.visible === false || (visCheck.userData && visCheck.userData.interactLocked)) {
          isVisible = false;
          break;
        }
        visCheck = visCheck.parent;
      }
      if (!isVisible) continue;

      let cur = hit.object;
      while (cur) {
        if (cur.userData && cur.userData.interactId) {
          const id = cur.userData.interactId;
          if (!this._isInteractableUnlocked(id)) break;
          if (this._isCustomInteractable(id)) return id;
          if (this.interactableObjects.has(id)) return id;
        }
        cur = cur.parent;
      }
    }
    return null;
  }

  _handleClick() {
    if (this.interactionMode === 'cutscene') return;
    const id = this._pickInteractable();
    if (!id) return;
    if (this._onCustomClick(id)) return;
    this.triggerPropInteraction(id);
  }

  resize() {
    if (this.disposed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);

    // Automatic FOV & camera pullback for Phone Portrait, iPad Portrait, and Desktop/Landscape
    if (this.activeSceneCfg) {
      this._applyResponsiveSceneCamera(this.activeSceneCfg);
    }
    if (aspect >= 1.32) {
      this.camera.fov = 36;
      this.responsiveDistScale = 1.0;
    } else if (aspect >= 0.85) {
      const t = (1.32 - aspect) / (1.32 - 0.85);
      this.camera.fov = THREE.MathUtils.lerp(36, 44, t);
      this.responsiveDistScale = THREE.MathUtils.lerp(1.0, 1.12, t);
    } else {
      const t = THREE.MathUtils.clamp((0.85 - aspect) / (0.85 - 0.45), 0, 1);
      // When a scene defines dedicated portraitCamera, keep tight subject framing instead of shrinking whole board!
      this.camera.fov = this._usingPortraitCamera ? 42 : THREE.MathUtils.lerp(44, 54, t);
      this.responsiveDistScale = this._usingPortraitCamera ? 1.0 : THREE.MathUtils.lerp(1.12, 1.28, t);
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
      this.clock.getDelta();
    }
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.paused = false;
    this.clock.start();
    const tick = () => {
      if (!this.running || this.disposed) return;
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

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  // Cleanly release GPU & DOM listeners when switching stories on the multi-story bookshelf!
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();

    for (const { target, event, handler, options } of this._boundListeners) {
      target.removeEventListener(event, handler, options);
    }
    this._boundListeners = [];

    this.scene.traverse((obj) => {
      if (obj.geometry && !obj.geometry.userData?.shared && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && !m.userData?.shared && typeof m.dispose === 'function') {
            m.dispose();
          }
        }
      }
    });
    this.particles = [];
    this.popUps = [];
    this.interactableObjects.clear();
    this.renderer?.dispose();
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        if (p.mesh.geometry && !p.mesh.geometry.userData?.shared) {
          p.mesh.geometry.dispose();
        }
        p.mesh.material?.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const ratio = p.life / p.maxLife;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= dt * (p.grow < 0 ? 3.2 : 0.15);
      p.mesh.rotation.x += p.spin * dt;
      p.mesh.rotation.z += p.spin * 0.7 * dt;
      p.mesh.scale.setScalar(Math.max(0.05, 1 + p.grow * ratio));
      p.mesh.material.opacity = (1 - ratio) * 0.85;
    }
  }

  // Shared hover cursor + prop bounce/wiggle micro-animation (eliminates duplication between _update and _updatePaused!)
  _updateHoverCursor() {
    const hovered = !this.isDragging ? this._pickInteractable() : null;
    if (hovered !== this.hoveredId) {
      this.hoveredId = hovered;
      this.canvas.style.cursor = hovered ? 'pointer' : this.isDragging ? 'grabbing' : 'grab';
    } else if (this.isDragging && this.canvas.style.cursor !== 'grabbing') {
      this.canvas.style.cursor = 'grabbing';
    }
  }

  _updatePropBounce(entry, id, dt, { animateHover = false } = {}) {
    if (entry.bounce > 0) {
      entry.bounce = Math.max(0, entry.bounce - dt * 2.4);
      if (entry.bounceVariant === 1) {
        entry.obj.rotation.z = Math.sin(entry.bounce * Math.PI * 3) * 0.14 * entry.bounce;
        const lift = 1 + Math.sin(entry.bounce * Math.PI) * 0.12;
        const inv = 1 / Math.sqrt(lift);
        entry.obj.scale.set(inv, lift, inv);
      } else {
        const pulse = 1 + Math.sin(entry.bounce * Math.PI * 2) * 0.16 * entry.bounce;
        entry.obj.scale.set(pulse, 1 + Math.sin(entry.bounce * Math.PI) * 0.18, pulse);
      }
      return;
    }
    if (entry.obj.userData.popUp?.progress !== 1) return;
    if (this.hoveredId === id) {
      const hs = animateHover ? 1.05 + Math.sin(this.elapsed * 7) * 0.02 : 1.05;
      entry.obj.scale.setScalar(hs);
    } else if (Math.abs(entry.obj.scale.x - 1) > 0.002 || Math.abs(entry.obj.rotation.z) > 0.002) {
      const alpha = Math.min(1, dt * 10);
      entry.obj.scale.lerp(this._unitScale, alpha);
      entry.obj.rotation.z = THREE.MathUtils.lerp(entry.obj.rotation.z, 0, alpha);
    }
  }

  // Zero-allocation 3D camera orbit + responsive zoom smoothing
  _updateCameraOrbit(dt, lerpSpeed) {
    this._tmpOffset
      .copy(this.camTargetPos)
      .sub(this.camTargetLook)
      .multiplyScalar(this.responsiveDistScale * this.zoomFactor)
      .applyAxisAngle(this._upVec, this.dragOffset.yaw);
    this._tmpOffset.y = THREE.MathUtils.clamp(this._tmpOffset.y + this.dragOffset.pitch, 5.5, 24.0);
    this._tmpDesiredCam.copy(this.camCurrentLook).add(this._tmpOffset);
    this.camera.position.lerp(this._tmpDesiredCam, Math.min(1, dt * lerpSpeed));
    this.camera.lookAt(this.camCurrentLook);
  }

  _updatePaused(dt) {
    this._updateHoverCursor();
    this._onPausedUpdate(dt);

    for (const [id, entry] of this.interactableObjects.entries()) {
      this._updatePropBounce(entry, id, dt, { animateHover: false });
    }

    this._updateParticles(dt);
    this._updateCameraOrbit(dt, 8.0);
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

    // 2. Story-specific world choreography
    this._onUpdate(dt);

    // 3. Clouds, Stars & Moon
    const cloudDriftScale = this.bedtimeCalmActive ? 0.35 : 1.0;
    for (const c of this.clouds) {
      c.position.x = c.userData.baseX + Math.sin(this.elapsed * c.userData.speed * cloudDriftScale) * 2.2;
      c.position.y += Math.sin(this.elapsed * 0.7 * cloudDriftScale + c.userData.baseX) * (this.bedtimeCalmActive ? 0.0005 : 0.0015);
    }

    this.currentStarsOpacity = THREE.MathUtils.lerp(
      this.currentStarsOpacity,
      this.lightTarget.starsOpacity,
      dt * 1.8
    );
    if (this.starField) {
      const twinkleSpeed = this.bedtimeCalmActive ? 0.85 : 2.6;
      const twinkleAmp = this.bedtimeCalmActive ? 0.1 : 0.22;
      this.starField.material.opacity =
        this.currentStarsOpacity * ((1 - twinkleAmp) + Math.sin(this.elapsed * twinkleSpeed) * twinkleAmp);
    }
    if (this.moonMat && this.moonGroup) {
      this.moonMat.opacity = Math.max(0, (this.currentStarsOpacity - 0.35) * 1.55);
      const bobAmp = this.bedtimeCalmActive ? 0.05 : 0.18;
      this.moonGroup.position.y = 8.2 + Math.sin(this.elapsed * (this.bedtimeCalmActive ? 0.45 : 1.1)) * bobAmp;
    }

    // 4. Interactive hover & bounce feedback + gentle golden sparkle beacons
    this._updateHoverCursor();

    const isQuietBeacon = this.interactionMode === 'emotional' || this.interactionMode === 'bedtime' || this.bedtimeCalmActive;
    for (const [id, entry] of this.interactableObjects.entries()) {
      if (entry.beacon.visible) {
        const amp = isQuietBeacon ? 0.08 : 0.18;
        const speed = isQuietBeacon ? 1.4 : 3.0;
        entry.beacon.position.y = entry.beaconBaseY + Math.sin(this.elapsed * speed + id.length) * amp;
        this._onBeaconUpdate(id, entry);
        const baseScale = this.interactionMode === 'bedtime' || this.bedtimeCalmActive ? 0.52 : this.interactionMode === 'emotional' ? 0.64 : 0.85;
        const s = baseScale + Math.sin(this.elapsed * (isQuietBeacon ? 1.8 : 4.2) + id.length) * (isQuietBeacon ? 0.08 : 0.18);
        entry.beacon.scale.setScalar(s);
      }

      this._updatePropBounce(entry, id, dt, { animateHover: true });
    }

    // 5. Particle physics
    this._updateParticles(dt);

    // 6. Smooth lighting interpolation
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

    // Smoothly return user camera orbit/zoom back to story framing after resuming from pause
    if (!this.isDragging && !this.wasPinching) {
      this.dragOffset.yaw = THREE.MathUtils.lerp(this.dragOffset.yaw, 0, Math.min(1, dt * 1.6));
      this.dragOffset.pitch = THREE.MathUtils.lerp(this.dragOffset.pitch, 0, Math.min(1, dt * 1.6));
      this.zoomFactor = THREE.MathUtils.lerp(this.zoomFactor, 1.0, Math.min(1, dt * 1.4));
    }

    // 7. Smooth 3/4 Diorama Camera with gentle user drag orbit + pinch/wheel zoom + device adaptation
    const camSpeed = this.bedtimeCalmActive ? 0.65 : 2.6;
    this.camCurrentLook.lerp(this.camTargetLook, Math.min(1, dt * camSpeed));
    this._updateCameraOrbit(dt, this.bedtimeCalmActive ? 0.65 : 2.8);
  }
}
