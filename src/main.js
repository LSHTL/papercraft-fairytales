import { BookshelfView } from './ui/bookshelf.js?v=42';
import { ReaderHUD } from './ui/readerHUD.js?v=36';
import { CinematicCutscene } from './ui/cinematicCutscene.js?v=22';
import { getActiveSubtitleSegment } from './ui/subtitleSync.js?v=10';
import { CozySoundscape } from './audio/soundscape.js?v=37';
import { VoiceManager } from './audio/voiceManager.js?v=29';

const state = {
  view: 'bookshelf', // 'bookshelf' | 'reader'
  story: null,
  sceneIndex: 0,
  lang: 'yue', // default: Cantonese voice + standard written Traditional Chinese subtitles
  secondaryLang: null, // null | 'en' | 'cmn' | 'yue'
  showCaptions: true,
  autoPlay: true,
  bgmEnabled: true,
  voiceEnabled: true,
  isSpeaking: false,
  isPaused: false,
  livePrimarySubtitle: '',
  liveSecondarySubtitle: '',
  discoveredCount: 0,
  totalCount: 16,
  chapterDiscovered: 0,
  chapterTotal: 0,
};

let autoAdvanceTimer = null;
let cueSyncRaf = null;
let firedCueSet = new Set();
let cutsceneDismissedForTurn = false;
let cutsceneOpenedForTurn = false;
let cutsceneStartOverride = null;
let isOpeningStory = false;

const shelfEl = document.getElementById('bookshelfScreen');
const readerEl = document.getElementById('readerScreen');
let canvasEl = document.getElementById('papercraftCanvas');
const hudEl = document.getElementById('readerHud');
const cinemaEl = document.getElementById('cinemaOverlay');
const transitionOverlay = document.getElementById('bookTransition');

const soundscape = new CozySoundscape();

let activeSceneInteractionMode = 'normal';
let postCutsceneSyncedForTurn = false;

function applyInteractionPriority(mode) {
  activeSceneInteractionMode = mode || 'normal';
  if (world && typeof world.setInteractionMode === 'function') {
    world.setInteractionMode(activeSceneInteractionMode);
  }
  const volMap = {
    paused: 1.0,
    normal: 0.36,
    emotional: 0.14,
    focus: 0.10,
    bedtime: 0.08,
    cutscene: 0.08,
  };
  if (typeof soundscape.setPropSfxVolume === 'function') {
    soundscape.setPropSfxVolume(volMap[activeSceneInteractionMode] ?? 0.36);
  }
}

function syncPostCutscene3DCues(sceneCfg) {
  if (postCutsceneSyncedForTurn || !world) return;
  const cues = sceneCfg?.cutscene?.postCutscene3DCues;
  if (!cues?.length) return;
  postCutsceneSyncedForTurn = true;
  for (const postCue of cues) {
    world.executeCue(postCue);
  }
}

function selectLanguage(newLang, { keepCutscene = false } = {}) {
  if (!newLang || state.lang === newLang) return;
  state.lang = newLang;
  if (state.secondaryLang === newLang) state.secondaryLang = null;
  if (state.view === 'reader' && state.story) {
    goToScene(state.sceneIndex, { silentPageTurn: true, immediateCutscene: keepCutscene });
  } else {
    bookshelf.render();
  }
}

const cutscenePlayer = new CinematicCutscene(cinemaEl, {
  onClose: () => {
    cutsceneDismissedForTurn = true;
    const sceneCfg = state.story?.scenes?.[state.sceneIndex];
    syncPostCutscene3DCues(sceneCfg);
    applyInteractionPriority(state.isPaused ? 'paused' : (sceneCfg?.interactionMode || 'normal'));
  },
  onReplay: () => {
    goToScene(state.sceneIndex, { silentPageTurn: true, immediateCutscene: true });
  },
  onTogglePause: () => {
    togglePause();
  },
  onSelectLang: (newLang) => {
    selectLanguage(newLang, { keepCutscene: cutscenePlayer.active });
  },
});

const voiceManager = new VoiceManager({
  onSpeakingChange: (speaking) => {
    state.isSpeaking = speaking;
    soundscape.setNarrationDucking(speaking);
    if (state.view === 'reader' && state.story) {
      readerHUD.update(state);
    }
  },
  onNarrationComplete: () => {
    flushRemainingCues();
    if (cutscenePlayer.active) {
      cutscenePlayer.setProgress(1.0);
      setTimeout(() => {
        if (cutscenePlayer.active) {
          cutscenePlayer.close();
          const sc = state.story && state.story.scenes[state.sceneIndex];
          applyInteractionPriority(state.isPaused ? 'paused' : (sc?.interactionMode || 'normal'));
        }
      }, 950);
    }
    clearTimeout(autoAdvanceTimer);
    const curScene = state.story && state.story.scenes[state.sceneIndex];
    // Bedtime wind-down hold (e.g. Ch 10 after final "Goodnight"): fade BGM & hold peaceful starry stillness
    if (curScene && curScene.bedtimeHoldSec) {
      applyInteractionPriority(curScene.interactionMode === 'bedtime' ? 'bedtime' : 'emotional');
      if (world && typeof world.enterBedtimeCalm === 'function') {
        world.enterBedtimeCalm();
      }
      if (typeof soundscape.fadeOutBgm === 'function') {
        soundscape.fadeOutBgm(curScene.bedtimeHoldSec);
      }
      return;
    }
    if (
      state.view === 'reader' &&
      state.autoPlay &&
      !state.isPaused &&
      state.story &&
      state.sceneIndex < state.story.scenes.length - 1
    ) {
      autoAdvanceTimer = setTimeout(() => {
        if (state.view === 'reader' && state.autoPlay && !state.isPaused) {
          goToScene(state.sceneIndex + 1);
        }
      }, 2100);
    }
  },
});

let world = null;
let activeWorldStoryId = null;

function disposeCurrentWorld() {
  if (!world) return;
  world.dispose();
  world = null;
  activeWorldStoryId = null;
  // Replace canvas with a clean element so switching stories never reuses a stale WebGL context on iOS/Safari
  if (canvasEl && canvasEl.parentElement) {
    const freshCanvas = document.createElement('canvas');
    freshCanvas.id = 'papercraftCanvas';
    canvasEl.replaceWith(freshCanvas);
    canvasEl = freshCanvas;
  }
}

// Graceful watercolor 2D storybook fallback stage when WebGL is disabled or unavailable!
function createFallback2DWorld(canvas, errReason = '', puppetScenes = {}) {
  const ctx = canvas.getContext('2d');
  let activeLighting = { skyTop: '#f8e7c2', skyBottom: '#fdf2db' };
  let activePuppet = null;
  let running = false;
  let paused = false;
  let rafId = null;
  let lastTs = 0;
  let ambientT = 0;
  const isWebGLErr = /webgl/i.test(String(errReason));

  // Unobtrusive collapsible corner tip chip (replaces intrusive full-screen error box!)
  let tipWrap = document.getElementById('webglTipWrap');
  if (!tipWrap && canvas.parentElement) {
    tipWrap = document.createElement('div');
    tipWrap.id = 'webglTipWrap';
    tipWrap.className = 'webgl-tip-wrap';
    tipWrap.innerHTML = `
      <button type="button" class="webgl-tip-chip" id="btnWebglTip">💡 開啟 3D 立體效果指南</button>
      <div class="webgl-tip-popover" id="webglTipPopover">
        <div class="webgl-tip-title">${isWebGLErr ? '目前以 2D 水彩繪本模式呈現' : '目前以 2D 繪本模式呈現'}</div>
        <p>您的瀏覽器目前未啟用 3D 圖形加速，系統已自動切換為流暢水彩模式，故事與配音皆可完整欣賞。</p>
        <div class="webgl-tip-steps">
          <strong>想開啟 3D 立體紙雕：</strong><br/>
          1. Chrome 開啟 <code>chrome://settings/system</code> 開啟「圖形加速」並重啟<br/>
          2. 或改用 <strong>Safari</strong> 開啟即可體驗 3D 立體舞台
        </div>
      </div>`;
    canvas.parentElement.appendChild(tipWrap);
    const tipBtn = tipWrap.querySelector('#btnWebglTip');
    const pop = tipWrap.querySelector('#webglTipPopover');
    if (tipBtn && pop) {
      tipBtn.addEventListener('click', () => {
        pop.classList.toggle('open');
      });
    }
  }

  const drawFrame = (dt = 0) => {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.max(2, Math.floor(w * dpr)) || canvas.height !== Math.max(2, Math.floor(h * dpr))) {
      canvas.width = Math.max(2, Math.floor(w * dpr));
      canvas.height = Math.max(2, Math.floor(h * dpr));
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (activePuppet && typeof activePuppet.render === 'function') {
      const progress = 0.25 + (Math.sin(ambientT * 0.45) * 0.5 + 0.5) * 0.45;
      try {
        activePuppet.render(ctx, w, h, progress, paused ? 0 : dt, null);
        return;
      } catch (_) {}
    }

    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, activeLighting.skyTop || '#f8e7c2');
    g.addColorStop(0.62, activeLighting.skyBottom || '#fdf2db');
    g.addColorStop(0.62, '#c8ce7e');
    g.addColorStop(1, '#a9b869');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };

  const loop = (now) => {
    if (!running) return;
    const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
    lastTs = now;
    if (!paused) ambientT += dt;
    drawFrame(dt);
    rafId = requestAnimationFrame(loop);
  };

  const onResize = () => drawFrame(0);
  window.addEventListener('resize', onResize);
  return {
    discoveredIds: new Set(),
    getTotalDiscoverables: () => 0,
    getChapterDiscoveryStats: () => ({ discovered: 0, total: 0 }),
    setInteractionMode: () => {},
    enterBedtimeCalm: () => {},
    triggerHelperAction: () => 'sparkle',
    resize: () => drawFrame(0),
    start: () => {
      if (running) return;
      running = true;
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    },
    stop: () => {
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    setPaused: (p) => {
      paused = Boolean(p);
    },
    executeCue: () => {},
    applyScene: (sceneCfg) => {
      ambientT = 0;
      if (sceneCfg && sceneCfg.lighting) {
        activeLighting = sceneCfg.lighting;
        const backdrop = canvas.parentElement;
        if (backdrop) {
          backdrop.style.setProperty('--sky-top', sceneCfg.lighting.skyTop);
          backdrop.style.setProperty('--sky-bottom', sceneCfg.lighting.skyBottom);
        }
      }
      const key = sceneCfg?.cutscene?.sceneKey;
      activePuppet = key && puppetScenes ? puppetScenes[key] || null : null;
      if (activePuppet && typeof activePuppet.reset === 'function') {
        activePuppet.reset();
      }
      drawFrame(0);
    },
    dispose: () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      if (tipWrap) tipWrap.remove();
    },
  };
}

function mountWorldForStory(storyId, WorldClass, puppetScenes = {}) {
  if (world && activeWorldStoryId === storyId) {
    return world;
  }
  disposeCurrentWorld();
  try {
    world = new WorldClass(canvasEl, {
      onPopUpSound: () => soundscape.playPopUp(),
      onInteract: ({
        id,
        isNew,
        variant = 0,
        discoveredCount,
        totalCount,
        chapterDiscovered,
        chapterTotal,
        justCompletedAll,
      }) => {
        state.discoveredCount = discoveredCount;
        state.totalCount = totalCount;
        if (typeof chapterDiscovered === 'number') state.chapterDiscovered = chapterDiscovered;
        if (typeof chapterTotal === 'number') state.chapterTotal = chapterTotal;
        const sceneCfg = state.story && state.story.scenes[state.sceneIndex];
        const sfxMode =
          sceneCfg?.interactionMode === 'bedtime' || activeSceneInteractionMode === 'bedtime'
            ? 'bedtime'
            : activeSceneInteractionMode;
        if (justCompletedAll && sfxMode !== 'bedtime') {
          soundscape.playDiscoveryFanfare();
        } else {
          soundscape.playPropSfx(id, sfxMode, variant);
        }
        readerHUD.update(state);
        // Avoid noisy reaction banner drowning out emotional/focus/bedtime moments
        const suppressBanner =
          sfxMode === 'bedtime' ||
          (!state.isPaused && (activeSceneInteractionMode === 'emotional' || activeSceneInteractionMode === 'focus'));
        if (justCompletedAll && sfxMode !== 'bedtime') {
          readerHUD.showExplorerBadge(state.lang);
        } else if (!suppressBanner) {
          readerHUD.showReaction(id, state.lang, isNew);
        }
      },
    });
  } catch (webglErr) {
    console.warn('3D WebGL unavailable, switching to graceful 2D watercolor storybook stage:', webglErr);
    // Replace canvas cleanly before taking a 2D context
    if (canvasEl && canvasEl.parentElement) {
      const freshCanvas = document.createElement('canvas');
      freshCanvas.id = 'papercraftCanvas';
      canvasEl.replaceWith(freshCanvas);
      canvasEl = freshCanvas;
    }
    world = createFallback2DWorld(canvasEl, webglErr?.message || String(webglErr), puppetScenes);
  }
  activeWorldStoryId = storyId;
  state.discoveredCount = world.discoveredIds.size;
  state.totalCount = world.getTotalDiscoverables();
  return world;
}

function preloadStoryCutscenes(story) {
  if (!story || !story.scenes) return;
  story.scenes.forEach((sc) => {
    if (!sc.cutscene || !sc.cutscene.shots) return;
    sc.cutscene.shots.forEach((shot) => {
      const img = new Image();
      img.src = shot.img;
    });
  });
}

// O(1) Cue SFX dispatch table (replaces 85-line switch statement)
const CUE_SFX_MAP = {
  knock: () => soundscape.playDoorKnock(),
  clock_tick: () => soundscape.playDoorKnock(),
  stomp: () => soundscape.playDoorKnock(),
  brush: () => soundscape.playDoorKnock(),
  hammer: () => soundscape.playHammerBuild(),
  popup: () => soundscape.playPopUp(),
  brick_chord: () => { soundscape.playPopUp(); soundscape.playPropSfx('brick_house'); },
  wolf_blow: () => soundscape.playWolfBlow(),
  collapse: () => soundscape.playHouseCollapse(),
  dizzy: () => soundscape.playDizzyWhistle(),
  steam_pop: () => soundscape.playSteamPop(),
  sparkle: () => soundscape.playSparkle(),
  bubble: () => soundscape.playSparkle(),
  grow: () => soundscape.playSparkle(),
  shrink: () => soundscape.playSparkle(),
  pop: () => soundscape.playSparkle(),
  mermaid_song: () => soundscape.playMermaidSong({ lullaby: false }),
  mermaid_song_lullaby: () => soundscape.playMermaidSong({ lullaby: true }),
  ocean_wave: () => soundscape.playOceanWave(),
  splash: () => soundscape.playOceanWave(),
  firework_pop: () => soundscape.playFireworkPop(),
  seagull_call: () => soundscape.playSeagullCall(),
  shell_shatter: () => soundscape.playShellShatter(),
  trident_flash: () => soundscape.playTridentFlash(),
  castle_bell: () => soundscape.playCastleBell(),
  fanfare: () => soundscape.playCastleBell(),
  songbird: () => soundscape.playSongbirdChirp(),
  soft_chime: () => soundscape.playSoftGlowChime(),
  chime: () => soundscape.playSoftGlowChime(),
  soft_wind: () => soundscape.playSoftGlowChime(),
  lullaby_chime: () => soundscape.playSoftGlowChime(),
  purr_chime: () => soundscape.playSoftGlowChime(),
};

function playCueSfx(sfx) {
  const fn = sfx && CUE_SFX_MAP[sfx];
  if (fn) fn();
}

function dispatchCue(cue, idx) {
  if (firedCueSet.has(idx)) return;
  firedCueSet.add(idx);
  if (cue.interactionMode && !state.isPaused && !cutscenePlayer.active) {
    applyInteractionPriority(cue.interactionMode);
  }
  if (world) {
    world.executeCue(cue);
  }
  if (!cutscenePlayer.active) {
    playCueSfx(cue.sfx);
  }
}

function getSceneActiveCues(sceneCfg) {
  if (sceneCfg.syncTimeline && sceneCfg.syncTimeline[state.lang]?.cues) {
    return sceneCfg.syncTimeline[state.lang].cues;
  }
  return sceneCfg.cues || [];
}

function getSceneCutsceneWindow(sceneCfg) {
  const cs = sceneCfg.cutscene;
  if (!cs) return null;
  const langWin = sceneCfg.syncTimeline && sceneCfg.syncTimeline[state.lang]?.cutscene;
  if (langWin && typeof langWin.startSec === 'number' && typeof langWin.endSec === 'number') {
    return { mode: 'sec', start: langWin.startSec, end: langWin.endSec };
  }
  if (typeof cs.startSec === 'number' && typeof cs.endSec === 'number') {
    return { mode: 'sec', start: cs.startSec, end: cs.endSec };
  }
  return { mode: 'norm', start: cs.triggerAt, end: cs.endAt || 0.96 };
}

function flushRemainingCues() {
  if (!state.story) return;
  const sceneCfg = state.story.scenes[state.sceneIndex];
  const cues = getSceneActiveCues(sceneCfg);
  cues.forEach((cue, idx) => dispatchCue(cue, idx));
}

function syncLiveSubtitles(sceneCfg, progress) {
  const subSrc = sceneCfg.subtitle || sceneCfg.text;
  if (!subSrc) return;
  const primary = getActiveSubtitleSegment(subSrc[state.lang] || '', progress);
  const secondary =
    state.secondaryLang && state.secondaryLang !== state.lang
      ? getActiveSubtitleSegment(subSrc[state.secondaryLang] || '', progress)
      : '';
  state.livePrimarySubtitle = primary;
  state.liveSecondarySubtitle = secondary;
  readerHUD.setLiveSubtitle(primary, secondary);
  if (cutscenePlayer.active) {
    cutscenePlayer.setLiveSubtitle(primary, secondary);
  }
}

function startCueSyncLoop() {
  stopCueSyncLoop();
  const tick = () => {
    if (state.view !== 'reader' || !state.story) return;
    if (state.isPaused) {
      cueSyncRaf = requestAnimationFrame(tick);
      return;
    }
    const sceneCfg = state.story.scenes[state.sceneIndex];
    const cues = getSceneActiveCues(sceneCfg);
    const progress = voiceManager.getProgress();
    const curSec = voiceManager.getCurrentTimeSec();

    syncLiveSubtitles(sceneCfg, progress);

    for (let i = 0; i < cues.length; i++) {
      if (firedCueSet.has(i)) continue;
      const cue = cues[i];
      const ready = typeof cue.atSec === 'number' ? curSec >= cue.atSec : progress >= cue.at;
      if (ready) {
        dispatchCue(cue, i);
      }
    }

    // Optional zero-interruption child-helper story prompt (appears right before climax without blocking autoplay!)
    const hp = sceneCfg.helperPrompt;
    if (hp && !cutscenePlayer.active && sceneCfg.interactionMode !== 'bedtime') {
      const hWin = hp.window && (hp.window[state.lang] || hp.window.yue);
      const inWin = hWin && curSec >= hWin.startSec && curSec <= hWin.endSec;
      readerHUD.setHelperPrompt(inWin ? hp : null, state.lang);
    } else {
      readerHUD.setHelperPrompt(null, state.lang);
    }

    // Single-Scene 2D Layered Animation timeline sync: locked to actual audio playback clock!
    const win = getSceneCutsceneWindow(sceneCfg);
    if (sceneCfg.cutscene && win && !cutsceneDismissedForTurn) {
      const clockVal = win.mode === 'sec' ? curSec : progress;
      const startAt = cutsceneStartOverride !== null ? cutsceneStartOverride : win.start;
      const endAt = win.end;

      if (!cutsceneOpenedForTurn && clockVal >= startAt && clockVal < endAt) {
        cutsceneOpenedForTurn = true;
        applyInteractionPriority('cutscene');
        cutscenePlayer.open(sceneCfg.cutscene, {
          scene: sceneCfg,
          lang: state.lang,
          secondaryLang: state.secondaryLang,
          onShotSfx: (sfx) => playCueSfx(sfx),
        });
        cutscenePlayer.setLiveSubtitle(state.livePrimarySubtitle, state.liveSecondarySubtitle);
        // Silently advance 3D background stage to post-cutscene state so return to 3D is 100% seamless!
        if (!postCutsceneSyncedForTurn && sceneCfg.cutscene.background3DCues && world) {
          postCutsceneSyncedForTurn = true;
          for (const bgCue of sceneCfg.cutscene.background3DCues) {
            world.executeCue(bgCue);
          }
        }
      }

      if (cutscenePlayer.active) {
        const span = Math.max(0.05, endAt - startAt);
        const norm = (clockVal - startAt) / span;
        cutscenePlayer.setProgress(norm);
        if (clockVal >= endAt) {
          cutscenePlayer.close();
          cutsceneDismissedForTurn = true;
          syncPostCutscene3DCues(sceneCfg);
          applyInteractionPriority(sceneCfg.interactionMode || 'normal');
        }
      }
    }

    cueSyncRaf = requestAnimationFrame(tick);
  };
  cueSyncRaf = requestAnimationFrame(tick);
}

function stopCueSyncLoop() {
  if (cueSyncRaf) {
    cancelAnimationFrame(cueSyncRaf);
    cueSyncRaf = null;
  }
}

function togglePause() {
  if (state.view !== 'reader' || !state.story) return;
  const sceneCfg = state.story.scenes[state.sceneIndex];
  if (!state.isPaused) {
    state.isPaused = true;
    clearTimeout(autoAdvanceTimer);
    voiceManager.pause();
    soundscape.setPaused(true);
    if (world) world.setPaused(true);
    // When paused on a bedtime chapter, keep bedtime prop rules active (no bells / loud pops)
    const sceneMode = sceneCfg?.interactionMode || 'normal';
    applyInteractionPriority(sceneMode === 'bedtime' ? 'bedtime' : 'paused');
    cutscenePlayer.setPaused(true);
    readerHUD.update(state);
  } else {
    if (voiceManager.hasEnded) {
      goToScene(state.sceneIndex, { silentPageTurn: true, immediateCutscene: cutscenePlayer.active });
      return;
    }
    state.isPaused = false;
    readerHUD.setKidLocked(false);
    readerHUD.setHelperPrompt(null, state.lang, { resetDone: true });
    soundscape.setPaused(false);
    if (world) world.setPaused(false);
    applyInteractionPriority(cutscenePlayer.active ? 'cutscene' : (sceneCfg?.interactionMode || 'normal'));
    voiceManager.resume();
    cutscenePlayer.setPaused(false);
    readerHUD.update(state);
  }
}

const bookshelf = new BookshelfView(shelfEl, {
  getLang: () => state.lang,
  onSelectLang: (newLang) => {
    state.lang = newLang;
    if (state.secondaryLang === newLang) state.secondaryLang = null;
    bookshelf.render();
  },
  onOpenStory: (storyEntry) => {
    soundscape.init();
    voiceManager.unlock();
    soundscape.playPageTurn();
    openStoryWithTransition(storyEntry);
  },
});

const readerHUD = new ReaderHUD(hudEl, {
  onBackToShelf: () => {
    clearTimeout(autoAdvanceTimer);
    stopCueSyncLoop();
    state.isPaused = false;
    readerHUD.setKidLocked(false);
    readerHUD.setHelperPrompt(null, state.lang, { resetDone: true });
    soundscape.setPaused(false);
    cutscenePlayer.setPaused(false);
    cutscenePlayer.close();
    voiceManager.stop();
    soundscape.playPageTurn();
    soundscape.stopBgm();
    if (world) {
      world.setPaused(false);
      world.stop();
    }
    state.view = 'bookshelf';
    readerEl.classList.remove('active');
    shelfEl.classList.add('active');
    bookshelf.render();
  },
  onSelectLang: (newLang) => selectLanguage(newLang, { keepCutscene: cutscenePlayer.active }),
  onToggleAutoPlay: () => {
    state.autoPlay = !state.autoPlay;
    clearTimeout(autoAdvanceTimer);
    readerHUD.update(state);
  },
  onToggleBgm: () => {
    state.bgmEnabled = !state.bgmEnabled;
    soundscape.setBgmEnabled(state.bgmEnabled);
    readerHUD.update(state);
  },
  onToggleVoice: () => {
    state.voiceEnabled = !state.voiceEnabled;
    voiceManager.setEnabled(state.voiceEnabled);
    readerHUD.update(state);
    if (state.voiceEnabled) {
      goToScene(state.sceneIndex, { silentPageTurn: true });
    }
  },
  onCycleBilingual: () => {
    const others = ['en', 'cmn', 'yue'].filter((l) => l !== state.lang);
    if (!state.secondaryLang) {
      state.secondaryLang = others[0];
    } else if (state.secondaryLang === others[0]) {
      state.secondaryLang = others[1];
    } else {
      state.secondaryLang = null;
    }
    readerHUD.update(state);
    if (cutscenePlayer.active && state.story) {
      cutscenePlayer.updateText({
        scene: state.story.scenes[state.sceneIndex],
        lang: state.lang,
        secondaryLang: state.secondaryLang,
      });
    }
  },
  onToggleCaptions: () => {
    state.showCaptions = !state.showCaptions;
    readerHUD.update(state);
  },
  onPrev: () => {
    if (state.sceneIndex > 0) {
      goToScene(state.sceneIndex - 1);
    }
  },
  onNext: () => {
    if (!state.story) return;
    if (state.sceneIndex < state.story.scenes.length - 1) {
      goToScene(state.sceneIndex + 1);
    } else {
      goToScene(0);
    }
  },
  onReplay: () => {
    goToScene(state.sceneIndex, { silentPageTurn: true });
  },
  onTogglePause: () => {
    togglePause();
  },
  onJumpScene: (idx) => {
    goToScene(idx);
  },
  onHelperAction: (promptCfg) => {
    if (!promptCfg || !world) return;
    const sfx =
      typeof world.triggerHelperAction === 'function'
        ? world.triggerHelperAction(promptCfg.action)
        : 'sparkle';
    playCueSfx(sfx);
    readerHUD.setHelperPrompt(promptCfg, state.lang);
  },
});

async function openStoryWithTransition(storyEntry) {
  if (isOpeningStory || !storyEntry || !storyEntry.loadStory) return;
  isOpeningStory = true;
  transitionOverlay.classList.add('active');

  try {
    // Load the selected story pack (script + 3D world + 2D cutscenes) dynamically on demand
    const minDelay = new Promise((resolve) => setTimeout(resolve, 440));
    const [storyData, WorldClass, puppetScenes] = await Promise.all([
      storyEntry.loadStory(),
      storyEntry.loadWorld(),
      storyEntry.loadCutscenes ? storyEntry.loadCutscenes() : Promise.resolve({}),
      minDelay,
    ]);

    state.story = storyData;
    state.sceneIndex = 0;
    preloadStoryCutscenes(storyData);
    cutscenePlayer.setPuppetScenes(puppetScenes);
    readerHUD.setPropReactions(storyData.propReactions);

    // Reveal reader screen BEFORE mounting WebGL so canvas has non-zero layout dimensions!
    state.view = 'reader';
    shelfEl.classList.remove('active');
    readerEl.classList.add('active');

    const w = mountWorldForStory(storyEntry.id, WorldClass, puppetScenes);
    w.resize();
    w.start();
    if (state.bgmEnabled) soundscape.startBgm();
    goToScene(0, { silentPageTurn: true });
  } catch (err) {
    console.error('Failed to open story pack:', storyEntry.id, err);
    // Force-bypass stale browser HTML/module cache once if dynamic import failed after a new deploy
    try {
      const reloadedKey = `reloaded_v23_${storyEntry.id}`;
      if (!sessionStorage.getItem(reloadedKey)) {
        sessionStorage.setItem(reloadedKey, '1');
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set('r', String(Date.now()));
        window.location.replace(nextUrl.toString());
        return;
      }
    } catch (_) {}
    state.view = 'bookshelf';
    readerEl.classList.remove('active');
    shelfEl.classList.add('active');
    bookshelf.render();
    // Show visible diagnostic banner so any unexpected browser issue is immediately clear
    let errBar = document.getElementById('storyErrorBanner');
    if (!errBar) {
      errBar = document.createElement('div');
      errBar.id = 'storyErrorBanner';
      errBar.style.cssText =
        'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99;max-width:92vw;background:#4a2318;color:#fff4dc;border:1.5px solid #f4d38c;border-radius:14px;padding:12px 18px;font-size:13px;line-height:1.5;box-shadow:0 12px 30px rgba(0,0,0,0.45);text-align:center;';
      document.body.appendChild(errBar);
    }
    errBar.textContent = `開啟故事時發生錯誤（${err?.message || err}），請嘗試強制重新整理或關閉過多分頁後再試。`;
  } finally {
    setTimeout(() => {
      transitionOverlay.classList.remove('active');
      isOpeningStory = false;
    }, 520);
  }
}

function goToScene(index, { silentPageTurn = false, immediateCutscene = false } = {}) {
  if (!state.story || !world) return;
  clearTimeout(autoAdvanceTimer);
  state.isPaused = false;
  soundscape.setPaused(false);
  world.setPaused(false);
  firedCueSet = new Set();
  cutsceneDismissedForTurn = false;
  cutsceneOpenedForTurn = false;
  postCutsceneSyncedForTurn = false;
  cutsceneStartOverride = immediateCutscene ? 0.0 : null;
  cutscenePlayer.setPaused(false);
  cutscenePlayer.close();

  const clamped = Math.max(0, Math.min(state.story.scenes.length - 1, index));
  state.sceneIndex = clamped;

  if (!silentPageTurn) {
    soundscape.playPageTurn();
  }

  const sceneCfg = state.story.scenes[clamped];
  world.applyScene(sceneCfg, clamped);
  if (typeof world.getChapterDiscoveryStats === 'function') {
    const chStats = world.getChapterDiscoveryStats();
    state.chapterDiscovered = chStats.discovered;
    state.chapterTotal = chStats.total;
  }
  readerHUD.setHelperPrompt(null, state.lang, { resetDone: true });
  applyInteractionPriority(sceneCfg.interactionMode || 'normal');
  soundscape.setSceneMood(sceneCfg.bgmMood || clamped);

  const win = getSceneCutsceneWindow(sceneCfg);
  const initProgress = immediateCutscene && sceneCfg.cutscene ? (sceneCfg.cutscene.triggerAt || 0) : 0;
  syncLiveSubtitles(sceneCfg, initProgress);
  readerHUD.update(state);
  playCurrentSceneNarration();
  if (immediateCutscene && win) {
    cutsceneStartOverride = win.start;
    if (win.mode === 'sec') {
      voiceManager.seekToSec(win.start);
    } else {
      voiceManager.seekToProgress(win.start);
    }
  }
  startCueSyncLoop();
}

function playCurrentSceneNarration() {
  if (!state.story) return;
  const sceneCfg = state.story.scenes[state.sceneIndex];
  const fallbackText =
    (sceneCfg.narration && sceneCfg.narration[state.lang]) ||
    (sceneCfg.subtitle && sceneCfg.subtitle[state.lang]) ||
    '';
  const langDuration =
    sceneCfg.syncTimeline && typeof sceneCfg.syncTimeline[state.lang]?.durationSec === 'number'
      ? sceneCfg.syncTimeline[state.lang].durationSec
      : sceneCfg.durationSec || 18;
  voiceManager.play({
    audioBasePath: state.story.audioBasePath,
    sceneId: sceneCfg.id,
    lang: state.lang,
    fallbackText,
    estimatedDurationSec: langDuration,
  });
}

// Keyboard shortcuts for smooth storybook reading (Space ALWAYS toggles pause/resume!)
window.addEventListener('keydown', (e) => {
  if (state.view !== 'reader' || !state.story) return;
  const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;

  if (e.code === 'Space' || e.key === ' ') {
    e.preventDefault();
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
      document.activeElement.blur();
    }
    togglePause();
    return;
  }
  if (e.key === 'Escape' && cutscenePlayer.active) {
    cutscenePlayer.close();
    cutsceneDismissedForTurn = true;
    applyInteractionPriority(state.isPaused ? 'paused' : (state.story.scenes[state.sceneIndex]?.interactionMode || 'normal'));
    return;
  }
  if (e.key === 'ArrowRight') {
    if (state.sceneIndex < state.story.scenes.length - 1) goToScene(state.sceneIndex + 1);
  } else if (e.key === 'ArrowLeft') {
    if (state.sceneIndex > 0) goToScene(state.sceneIndex - 1);
  }
});

// Initial mount
bookshelf.render();
