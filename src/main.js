import { BookshelfView } from './ui/bookshelf.js?v=23';
import { ReaderHUD } from './ui/readerHUD.js?v=23';
import { CinematicCutscene } from './ui/cinematicCutscene.js?v=22';
import { getActiveSubtitleSegment } from './ui/subtitleSync.js?v=9';
import { CozySoundscape } from './audio/soundscape.js?v=17';
import { VoiceManager } from './audio/voiceManager.js?v=22';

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

const cutscenePlayer = new CinematicCutscene(cinemaEl, {
  onClose: () => {
    cutsceneDismissedForTurn = true;
  },
  onReplay: () => {
    goToScene(state.sceneIndex, { silentPageTurn: true, immediateCutscene: true });
  },
  onTogglePause: () => {
    togglePause();
  },
  onSelectLang: (newLang) => {
    if (state.lang === newLang) return;
    state.lang = newLang;
    if (state.secondaryLang === newLang) state.secondaryLang = null;
    goToScene(state.sceneIndex, { silentPageTurn: true, immediateCutscene: cutscenePlayer.active });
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
        if (cutscenePlayer.active) cutscenePlayer.close();
      }, 950);
    }
    clearTimeout(autoAdvanceTimer);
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

// Graceful 2D fallback stage if WebGL is disabled or exhausted in the user's browser
function createFallback2DWorld(canvas) {
  const ctx = canvas.getContext('2d');
  let activeLighting = { skyTop: '#f8e7c2', skyBottom: '#fdf2db' };
  const draw = () => {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.max(2, Math.floor(w * dpr));
    canvas.height = Math.max(2, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, activeLighting.skyTop || '#f8e7c2');
    g.addColorStop(0.62, activeLighting.skyBottom || '#fdf2db');
    g.addColorStop(0.62, '#c8ce7e');
    g.addColorStop(1, '#a9b869');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };
  const onResize = () => draw();
  window.addEventListener('resize', onResize);
  return {
    discoveredIds: new Set(),
    getTotalDiscoverables: () => 0,
    resize: () => draw(),
    start: () => draw(),
    stop: () => {},
    setPaused: () => {},
    executeCue: () => {},
    applyScene: (sceneCfg) => {
      if (sceneCfg && sceneCfg.lighting) {
        activeLighting = sceneCfg.lighting;
        const backdrop = canvas.parentElement;
        if (backdrop) {
          backdrop.style.setProperty('--sky-top', sceneCfg.lighting.skyTop);
          backdrop.style.setProperty('--sky-bottom', sceneCfg.lighting.skyBottom);
        }
      }
      draw();
    },
    dispose: () => {
      window.removeEventListener('resize', onResize);
    },
  };
}

function mountWorldForStory(storyId, WorldClass) {
  if (world && activeWorldStoryId === storyId) {
    return world;
  }
  disposeCurrentWorld();
  try {
    world = new WorldClass(canvasEl, {
      onPopUpSound: () => soundscape.playPopUp(),
      onInteract: ({ id, isNew, discoveredCount, totalCount }) => {
        state.discoveredCount = discoveredCount;
        state.totalCount = totalCount;
        soundscape.playPropSfx(id);
        readerHUD.update(state);
        readerHUD.showReaction(id, state.lang, isNew);
      },
    });
  } catch (webglErr) {
    console.warn('3D WebGL unavailable, switching to graceful 2D fallback stage:', webglErr);
    // Replace canvas cleanly before taking a 2D context
    if (canvasEl && canvasEl.parentElement) {
      const freshCanvas = document.createElement('canvas');
      freshCanvas.id = 'papercraftCanvas';
      canvasEl.replaceWith(freshCanvas);
      canvasEl = freshCanvas;
    }
    world = createFallback2DWorld(canvasEl);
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

function playCueSfx(sfx) {
  if (!sfx) return;
  switch (sfx) {
    case 'knock':
      soundscape.playDoorKnock();
      break;
    case 'hammer':
      soundscape.playHammerBuild();
      break;
    case 'popup':
      soundscape.playPopUp();
      break;
    case 'brick_chord':
      soundscape.playPopUp();
      soundscape.playPropSfx('brick_house');
      break;
    case 'wolf_blow':
      soundscape.playWolfBlow();
      break;
    case 'collapse':
      soundscape.playHouseCollapse();
      break;
    case 'dizzy':
      soundscape.playDizzyWhistle();
      break;
    case 'steam_pop':
      soundscape.playSteamPop();
      break;
    case 'sparkle':
      soundscape.playSparkle();
      break;
    default:
      break;
  }
}

function dispatchCue(cue, idx) {
  if (firedCueSet.has(idx)) return;
  firedCueSet.add(idx);
  if (world) {
    world.executeCue(cue);
  }
  if (!cutscenePlayer.active) {
    playCueSfx(cue.sfx);
  }
}

function flushRemainingCues() {
  if (!state.story) return;
  const sceneCfg = state.story.scenes[state.sceneIndex];
  const cues = sceneCfg.cues || [];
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
    const cues = sceneCfg.cues || [];
    const progress = voiceManager.getProgress();

    syncLiveSubtitles(sceneCfg, progress);

    for (let i = 0; i < cues.length; i++) {
      if (!firedCueSet.has(i) && progress >= cues[i].at) {
        dispatchCue(cues[i], i);
      }
    }

    // Single-Scene 2D Layered Animation timeline sync: ONLY plays during the exact voiceover highlight window!
    if (sceneCfg.cutscene && !cutsceneDismissedForTurn) {
      const startAt = cutsceneStartOverride !== null ? cutsceneStartOverride : sceneCfg.cutscene.triggerAt;
      const endAt = sceneCfg.cutscene.endAt || 0.96;

      if (!cutsceneOpenedForTurn && progress >= startAt && progress < endAt) {
        cutsceneOpenedForTurn = true;
        cutscenePlayer.open(sceneCfg.cutscene, {
          scene: sceneCfg,
          lang: state.lang,
          secondaryLang: state.secondaryLang,
          onShotSfx: (sfx) => playCueSfx(sfx),
        });
        cutscenePlayer.setLiveSubtitle(state.livePrimarySubtitle, state.liveSecondarySubtitle);
      }

      if (cutscenePlayer.active) {
        const span = Math.max(0.05, endAt - startAt);
        const norm = (progress - startAt) / span;
        cutscenePlayer.setProgress(norm);
        if (progress >= endAt) {
          cutscenePlayer.close();
          cutsceneDismissedForTurn = true;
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
  if (!state.isPaused) {
    state.isPaused = true;
    clearTimeout(autoAdvanceTimer);
    voiceManager.pause();
    soundscape.setPaused(true);
    if (world) world.setPaused(true);
    cutscenePlayer.setPaused(true);
    readerHUD.update(state);
  } else {
    if (voiceManager.hasEnded) {
      goToScene(state.sceneIndex, { silentPageTurn: true, immediateCutscene: cutscenePlayer.active });
      return;
    }
    state.isPaused = false;
    soundscape.setPaused(false);
    if (world) world.setPaused(false);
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
  onSelectLang: (newLang) => {
    if (state.lang === newLang) return;
    state.lang = newLang;
    if (state.secondaryLang === newLang) state.secondaryLang = null;
    goToScene(state.sceneIndex, { silentPageTurn: true, immediateCutscene: cutscenePlayer.active });
  },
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

    const w = mountWorldForStory(storyEntry.id, WorldClass);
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
  soundscape.setSceneMood(clamped);

  const initProgress = immediateCutscene && sceneCfg.cutscene ? sceneCfg.cutscene.triggerAt : 0;
  syncLiveSubtitles(sceneCfg, initProgress);
  readerHUD.update(state);
  playCurrentSceneNarration();
  if (immediateCutscene && sceneCfg.cutscene) {
    cutsceneStartOverride = sceneCfg.cutscene.triggerAt;
    voiceManager.seekToProgress(sceneCfg.cutscene.triggerAt);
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
  voiceManager.play({
    audioBasePath: state.story.audioBasePath,
    sceneId: sceneCfg.id,
    lang: state.lang,
    fallbackText,
    estimatedDurationSec: sceneCfg.durationSec || 18,
  });
}

// Keyboard shortcuts for smooth storybook reading
window.addEventListener('keydown', (e) => {
  if (state.view !== 'reader' || !state.story) return;
  if (e.key === 'Escape' && cutscenePlayer.active) {
    cutscenePlayer.close();
    cutsceneDismissedForTurn = true;
    return;
  }
  if (e.key === 'ArrowRight') {
    if (state.sceneIndex < state.story.scenes.length - 1) goToScene(state.sceneIndex + 1);
  } else if (e.key === 'ArrowLeft') {
    if (state.sceneIndex > 0) goToScene(state.sceneIndex - 1);
  } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    togglePause();
  }
});

// Initial mount
bookshelf.render();
