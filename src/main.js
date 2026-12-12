import { BookshelfView } from './ui/bookshelf.js';
import { ReaderHUD } from './ui/readerHUD.js';
import { PapercraftWorld } from './engine/world.js';
import { CozySoundscape } from './audio/soundscape.js';
import { VoiceManager } from './audio/voiceManager.js';

const state = {
  view: 'bookshelf', // 'bookshelf' | 'reader'
  story: null,
  sceneIndex: 0,
  lang: 'yue', // default: Cantonese (廣東話配音 + 標準繁體書面語字幕)
  secondaryLang: null, // null | 'en' | 'cmn' | 'yue'
  showCaptions: true,
  autoPlay: true,
  bgmEnabled: true,
  voiceEnabled: true,
  isSpeaking: false,
  discoveredCount: 0,
  totalCount: 16,
};

let autoAdvanceTimer = null;
let cueSyncRaf = null;
let firedCueSet = new Set();

const shelfEl = document.getElementById('bookshelfScreen');
const readerEl = document.getElementById('readerScreen');
const canvasEl = document.getElementById('papercraftCanvas');
const hudEl = document.getElementById('readerHud');
const transitionOverlay = document.getElementById('bookTransition');

const soundscape = new CozySoundscape();

const voiceManager = new VoiceManager({
  onSpeakingChange: (speaking) => {
    state.isSpeaking = speaking;
    soundscape.setNarrationDucking(speaking);
    if (state.view === 'reader' && state.story) {
      readerHUD.update(state);
    }
  },
  onNarrationComplete: () => {
    // Ensure any tail-end cues fire at narration end
    flushRemainingCues();
    clearTimeout(autoAdvanceTimer);
    if (
      state.view === 'reader' &&
      state.autoPlay &&
      state.story &&
      state.sceneIndex < state.story.scenes.length - 1
    ) {
      autoAdvanceTimer = setTimeout(() => {
        if (state.view === 'reader' && state.autoPlay) {
          goToScene(state.sceneIndex + 1);
        }
      }, 1900);
    }
  },
});

let world = null;

function ensureWorld() {
  if (world) return world;
  world = new PapercraftWorld(canvasEl, {
    onPopUpSound: () => soundscape.playPopUp(),
    onInteract: ({ id, isNew, discoveredCount, totalCount }) => {
      state.discoveredCount = discoveredCount;
      state.totalCount = totalCount;
      soundscape.playPropSfx(id);
      readerHUD.update(state);
      readerHUD.showReaction(id, state.lang, isNew);
    },
  });
  state.totalCount = world.getTotalDiscoverables();
  return world;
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
  playCueSfx(cue.sfx);
}

function flushRemainingCues() {
  if (!state.story) return;
  const sceneCfg = state.story.scenes[state.sceneIndex];
  const cues = sceneCfg.cues || [];
  cues.forEach((cue, idx) => dispatchCue(cue, idx));
}

function startCueSyncLoop() {
  stopCueSyncLoop();
  const tick = () => {
    if (state.view !== 'reader' || !state.story) return;
    const sceneCfg = state.story.scenes[state.sceneIndex];
    const cues = sceneCfg.cues || [];
    const progress = voiceManager.getProgress();

    for (let i = 0; i < cues.length; i++) {
      if (!firedCueSet.has(i) && progress >= cues[i].at) {
        dispatchCue(cues[i], i);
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

const bookshelf = new BookshelfView(shelfEl, {
  getLang: () => state.lang,
  onSelectLang: (newLang) => {
    state.lang = newLang;
    if (state.secondaryLang === newLang) state.secondaryLang = null;
    bookshelf.render();
  },
  onOpenStory: (story) => {
    soundscape.init();
    soundscape.playPageTurn();
    openStoryWithTransition(story);
  },
});

const readerHUD = new ReaderHUD(hudEl, {
  onBackToShelf: () => {
    clearTimeout(autoAdvanceTimer);
    stopCueSyncLoop();
    voiceManager.stop();
    soundscape.playPageTurn();
    soundscape.stopBgm();
    if (world) world.stop();
    state.view = 'bookshelf';
    readerEl.classList.remove('active');
    shelfEl.classList.add('active');
    bookshelf.render();
  },
  onSelectLang: (newLang) => {
    if (state.lang === newLang) return;
    state.lang = newLang;
    if (state.secondaryLang === newLang) state.secondaryLang = null;
    // Re-sync the current chapter's visual cues cleanly with the newly selected voiceover
    goToScene(state.sceneIndex, { silentPageTurn: true });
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
    // Re-stage chapter & replay voiceover + all synchronized 3D visual cues from 0%
    goToScene(state.sceneIndex, { silentPageTurn: true });
  },
  onJumpScene: (idx) => {
    goToScene(idx);
  },
});

function openStoryWithTransition(story) {
  state.story = story;
  state.sceneIndex = 0;

  transitionOverlay.classList.add('active');
  setTimeout(() => {
    const w = ensureWorld();
    state.view = 'reader';
    shelfEl.classList.remove('active');
    readerEl.classList.add('active');
    w.resize();
    w.start();
    if (state.bgmEnabled) soundscape.startBgm();
    goToScene(0, { silentPageTurn: true });
  }, 440);

  setTimeout(() => {
    transitionOverlay.classList.remove('active');
  }, 980);
}

function goToScene(index, { silentPageTurn = false } = {}) {
  if (!state.story) return;
  clearTimeout(autoAdvanceTimer);
  firedCueSet = new Set();

  const clamped = Math.max(0, Math.min(state.story.scenes.length - 1, index));
  state.sceneIndex = clamped;

  if (!silentPageTurn) {
    soundscape.playPageTurn();
  }

  const sceneCfg = state.story.scenes[clamped];
  const w = ensureWorld();
  w.applyScene(sceneCfg, clamped);

  readerHUD.update(state);
  playCurrentSceneNarration();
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
  if (e.key === 'ArrowRight') {
    if (state.sceneIndex < state.story.scenes.length - 1) goToScene(state.sceneIndex + 1);
  } else if (e.key === 'ArrowLeft') {
    if (state.sceneIndex > 0) goToScene(state.sceneIndex - 1);
  } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    goToScene(state.sceneIndex, { silentPageTurn: true });
  }
});

// Initial mount
bookshelf.render();
