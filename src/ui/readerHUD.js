import { UI_STRINGS } from '../stories/registry.js?v=40';

const DEFAULT_PROP_REACTIONS = {
  _default: {
    yue: '發現了一處隱藏的紙雕小驚喜！',
    cmn: '发现了一处隐藏的纸雕小惊喜！',
    en: 'You discovered a hidden papercraft surprise!',
  },
};

export class ReaderHUD {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks;
    this.toastTimer = null;
    this.propReactions = DEFAULT_PROP_REACTIONS;
    this.kidLocked = false;
    this.unlockHoldTimer = null;
    this.lockDownWasLocked = false;
    this.justUnlockedByHold = false;
    this.activeHelperPrompt = null;
    this.helperDoneForTurn = false;
    this.renderedDotsKey = '';
    this.i18nEls = [];
    this.langPillEls = [];
    this._mount();
  }

  setPropReactions(reactions) {
    this.propReactions = { ...DEFAULT_PROP_REACTIONS, ...(reactions || {}) };
  }

  _mount() {
    this.container.innerHTML = `
      <div class="hud-top">
        <div class="hud-left">
          <button type="button" class="hud-chip" id="btnBackShelf">← <span data-i18n="backToShelf"></span></button>
          <div class="hud-title-badge">
            <span class="hud-story-name" id="hudStoryTitle"></span>
            <span class="hud-chapter-pill" id="hudChapterLabel"></span>
          </div>
          <div class="hud-discovery-pill" id="hudDiscoveryPill" title="Surprises">
            <span class="sparkle-icon">✨</span>
            <span id="hudDiscoveryCount">0/16</span>
            <span class="discovery-label" data-i18n="discoveries"></span>
          </div>
        </div>

        <div class="hud-right">
          <div class="lang-switcher compact adult-control" role="group" aria-label="Language">
            <button type="button" class="lang-pill" data-lang="yue">粵</button>
            <button type="button" class="lang-pill" data-lang="cmn">普</button>
            <button type="button" class="lang-pill" data-lang="en">EN</button>
          </div>
          <button type="button" class="hud-chip adult-control" id="btnAutoPlay">▶ <span id="lblAutoPlay"></span></button>
          <button type="button" class="hud-chip icon-chip adult-control" id="btnBgm" title="Music">🎵</button>
          <button type="button" class="hud-chip icon-chip adult-control" id="btnVoice" title="Voice">🎙️</button>
          <button type="button" class="hud-chip kid-lock-chip" id="btnKidLock" title="Kid Lock">
            <span class="kid-lock-fill" id="kidLockFill"></span>
            <span class="kid-lock-label" id="lblKidLock">🔓</span>
          </button>
        </div>
      </div>

      <div class="discovery-toast" id="discoveryToast" aria-live="polite"></div>

      <div class="hud-bottom">
        <div class="helper-prompt-wrap" id="helperPromptWrap">
          <button type="button" class="helper-prompt-btn" id="btnHelperPrompt"></button>
        </div>
        <div class="hud-micro-hint" id="hudDragHint"></div>

        <div class="subtitle-folio" id="subtitleFolio">
          <div class="folio-toolbar">
            <div class="speaking-indicator" id="speakingIndicator">
              <span class="wave-bar"></span>
              <span class="wave-bar"></span>
              <span class="wave-bar"></span>
            </div>
            <div class="folio-toggles adult-control">
              <button type="button" class="mini-pill" id="btnBilingual"></button>
              <button type="button" class="mini-pill" id="btnToggleCaptions"></button>
            </div>
          </div>

          <div class="folio-text-wrap" id="folioTextWrap">
            <p class="subtitle-primary" id="subtitlePrimary"></p>
            <p class="subtitle-secondary" id="subtitleSecondary"></p>
          </div>

          <div class="folio-nav">
            <button type="button" class="nav-btn" id="btnPrev">‹ <span data-i18n="prevPage"></span></button>

            <div class="chapter-dots" id="chapterDots"></div>

            <div class="nav-right-group">
              <button type="button" class="nav-btn subtle" id="btnPause" title="Pause / Resume"><span id="iconPause">⏸</span> <span id="lblPause"></span></button>
              <button type="button" class="nav-btn subtle" id="btnReplay" title="Replay">↻ <span data-i18n="replayVoice"></span></button>
              <button type="button" class="nav-btn primary" id="btnNext"><span id="lblNext"></span> ›</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.els = {
      backShelf: this.container.querySelector('#btnBackShelf'),
      storyTitle: this.container.querySelector('#hudStoryTitle'),
      chapterLabel: this.container.querySelector('#hudChapterLabel'),
      discoveryPill: this.container.querySelector('#hudDiscoveryPill'),
      discoveryCount: this.container.querySelector('#hudDiscoveryCount'),
      autoPlay: this.container.querySelector('#btnAutoPlay'),
      lblAutoPlay: this.container.querySelector('#lblAutoPlay'),
      bgm: this.container.querySelector('#btnBgm'),
      voice: this.container.querySelector('#btnVoice'),
      dragHint: this.container.querySelector('#hudDragHint'),
      toast: this.container.querySelector('#discoveryToast'),
      folio: this.container.querySelector('#subtitleFolio'),
      speaking: this.container.querySelector('#speakingIndicator'),
      btnBilingual: this.container.querySelector('#btnBilingual'),
      btnToggleCaptions: this.container.querySelector('#btnToggleCaptions'),
      textWrap: this.container.querySelector('#folioTextWrap'),
      subPrimary: this.container.querySelector('#subtitlePrimary'),
      subSecondary: this.container.querySelector('#subtitleSecondary'),
      btnPrev: this.container.querySelector('#btnPrev'),
      btnNext: this.container.querySelector('#btnNext'),
      lblNext: this.container.querySelector('#lblNext'),
      btnPause: this.container.querySelector('#btnPause'),
      iconPause: this.container.querySelector('#iconPause'),
      lblPause: this.container.querySelector('#lblPause'),
      btnBackShelfWrap: this.container.querySelector('#btnBackShelf'),
      btnKidLock: this.container.querySelector('#btnKidLock'),
      kidLockFill: this.container.querySelector('#kidLockFill'),
      lblKidLock: this.container.querySelector('#lblKidLock'),
      helperPromptWrap: this.container.querySelector('#helperPromptWrap'),
      btnHelperPrompt: this.container.querySelector('#btnHelperPrompt'),
      btnReplay: this.container.querySelector('#btnReplay'),
      dots: this.container.querySelector('#chapterDots'),
    };

    this.els.backShelf.classList.add('adult-control');
    this.els.backShelf.addEventListener('click', () => this.cb.onBackToShelf());
    this.els.autoPlay.addEventListener('click', () => this.cb.onToggleAutoPlay());
    this.els.bgm.addEventListener('click', () => this.cb.onToggleBgm());
    this.els.voice.addEventListener('click', () => this.cb.onToggleVoice());
    this.els.btnBilingual.addEventListener('click', () => this.cb.onCycleBilingual());
    this.els.btnToggleCaptions.addEventListener('click', () => this.cb.onToggleCaptions());
    this.els.btnPrev.addEventListener('click', () => this.cb.onPrev());
    this.els.btnNext.addEventListener('click', () => this.cb.onNext());
    this.els.btnPause.addEventListener('click', () => this.cb.onTogglePause && this.cb.onTogglePause());
    this.els.btnReplay.addEventListener('click', () => this.cb.onReplay());

    this.els.btnHelperPrompt.addEventListener('click', () => {
      if (!this.activeHelperPrompt) return;
      this.helperDoneForTurn = true;
      this.els.btnHelperPrompt.classList.add('is-done');
      if (this.cb.onHelperAction) {
        this.cb.onHelperAction(this.activeHelperPrompt);
      }
    });

    // Kid Focus Lock: 1-tap to lock adult buttons; hold 1.5s to unlock (releasing after unlock never re-locks!)
    const cancelHold = () => {
      if (this.unlockHoldTimer) {
        clearTimeout(this.unlockHoldTimer);
        this.unlockHoldTimer = null;
      }
      this.els.btnKidLock.classList.remove('holding');
    };
    this.els.btnKidLock.addEventListener('pointerdown', (e) => {
      this.lockDownWasLocked = this.kidLocked;
      this.justUnlockedByHold = false;
      if (!this.kidLocked) return;
      e.preventDefault();
      this.els.btnKidLock.classList.add('holding');
      this.unlockHoldTimer = setTimeout(() => {
        this.unlockHoldTimer = null;
        this.justUnlockedByHold = true;
        this.els.btnKidLock.classList.remove('holding');
        this.setKidLocked(false);
      }, 1500);
    });
    this.els.btnKidLock.addEventListener('pointerup', () => {
      cancelHold();
      if (this.justUnlockedByHold || this.lockDownWasLocked) {
        this.justUnlockedByHold = false;
        this.lockDownWasLocked = false;
        return;
      }
      if (!this.kidLocked) {
        this.setKidLocked(true);
      }
    });
    this.els.btnKidLock.addEventListener('pointerleave', cancelHold);
    this.els.btnKidLock.addEventListener('pointercancel', () => {
      cancelHold();
      this.justUnlockedByHold = false;
      this.lockDownWasLocked = false;
    });

    this.i18nEls = Array.from(this.container.querySelectorAll('[data-i18n]'));
    this.langPillEls = Array.from(this.container.querySelectorAll('.lang-pill'));
    this.langPillEls.forEach((btn) => {
      btn.addEventListener('click', () => this.cb.onSelectLang(btn.dataset.lang));
    });
    // Single event-delegated click handler for chapter dots (eliminates per-update DOM teardown!)
    this.els.dots.addEventListener('click', (e) => {
      const dot = e.target.closest('.chapter-dot');
      if (!dot) return;
      const idx = parseInt(dot.dataset.idx, 10);
      if (Number.isFinite(idx)) this.cb.onJumpScene(idx);
    });
  }

  update(state) {
    const {
      story,
      sceneIndex,
      lang,
      secondaryLang,
      showCaptions,
      autoPlay,
      bgmEnabled,
      voiceEnabled,
      isSpeaking,
      isPaused,
      discoveredCount,
      totalCount,
      chapterDiscovered = 0,
      chapterTotal = 0,
    } = state;

    const t = UI_STRINGS[lang] || UI_STRINGS.yue;
    const scene = story?.scenes?.[sceneIndex];
    if (!scene) return;
    this.lastLang = lang;

    // Static i18n labels (cached DOM refs — zero querySelectorAll per update!)
    for (const el of this.i18nEls) {
      const val = t[el.dataset.i18n];
      if (val && el.textContent !== val) el.textContent = val;
    }

    this.els.storyTitle.textContent = story.title[lang];
    const stagePrefix = scene.stage?.[lang] ? `${scene.stage[lang]} ｜ ` : '';
    this.els.chapterLabel.textContent = `${stagePrefix}${scene.chapterLabel[lang]}`;
    this.els.discoveryCount.textContent =
      chapterTotal > 0
        ? `${t.chapterSurprises} ${chapterDiscovered}/${chapterTotal} · ${t.totalSurprises} ${discoveredCount}/${totalCount}`
        : `${discoveredCount}/${totalCount}`;
    this.els.dragHint.textContent = this.kidLocked ? t.kidLockActiveHint : t.dragHint;
    this._syncKidLockLabel(lang);

    // Active lang pills
    for (const btn of this.langPillEls) {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    }

    // Auto-play pill
    this.els.autoPlay.classList.toggle('is-active', autoPlay);
    this.els.lblAutoPlay.textContent = autoPlay ? t.autoPlay : t.manualMode;

    // Audio mute chips
    this.els.bgm.classList.toggle('is-muted', !bgmEnabled);
    this.els.bgm.title = bgmEnabled ? t.bgmOn : t.bgmOff;
    this.els.bgm.textContent = bgmEnabled ? '🎵' : '🔇';

    this.els.voice.classList.toggle('is-muted', !voiceEnabled);
    this.els.voice.title = voiceEnabled ? t.voiceOn : t.voiceOff;
    this.els.voice.textContent = voiceEnabled ? '🎙️' : '🔕';

    // Speaking wave
    this.els.speaking.classList.toggle('is-speaking', isSpeaking);

    // Captions & bilingual mode
    this.els.folio.classList.toggle('captions-collapsed', !showCaptions);
    this.els.btnToggleCaptions.textContent = showCaptions ? t.subtitlesOn : t.subtitlesOff;

    let biLabel = t.bilingualOff;
    if (secondaryLang === 'en') biLabel = t.bilingualEn;
    else if (secondaryLang === 'cmn') biLabel = t.bilingualCmn;
    else if (secondaryLang === 'yue') biLabel = t.bilingualYue;
    this.els.btnBilingual.textContent = biLabel;
    this.els.btnBilingual.classList.toggle('active', Boolean(secondaryLang));

    const subSource = scene.subtitle || scene.text;
    const primaryLine = state.livePrimarySubtitle || subSource[lang];
    const secondaryLine =
      secondaryLang && secondaryLang !== lang
        ? state.liveSecondarySubtitle || subSource[secondaryLang]
        : '';
    this.setLiveSubtitle(primaryLine, secondaryLine);

    // Navigation & Pause buttons
    this.els.btnPause.classList.toggle('is-paused', Boolean(isPaused));
    this.els.iconPause.textContent = isPaused ? '▶' : '⏸';
    this.els.lblPause.textContent = isPaused ? t.resume : t.pause;
    this.els.btnPrev.disabled = sceneIndex === 0;
    const isLast = sceneIndex === story.scenes.length - 1;
    this.els.lblNext.textContent = isLast ? t.storyFinished : t.nextPage;

    // Chapter dots: build once per story+lang, then only toggle classes (zero DOM churn!)
    const dotsKey = `${story.id}:${story.scenes.length}:${lang}`;
    if (this.renderedDotsKey !== dotsKey) {
      this.renderedDotsKey = dotsKey;
      this.els.dots.innerHTML = story.scenes
        .map(
          (sc, idx) => `
          <button
            type="button"
            class="chapter-dot"
            data-idx="${idx}"
            title="${sc.chapterLabel[lang]}"
            aria-label="${sc.chapterLabel[lang]}"
          ></button>`
        )
        .join('');
    }
    const dotNodes = this.els.dots.children;
    for (let idx = 0; idx < dotNodes.length; idx++) {
      dotNodes[idx].classList.toggle('active', idx === sceneIndex);
      dotNodes[idx].classList.toggle('visited', idx < sceneIndex);
    }
  }

  setLiveSubtitle(primaryText, secondaryText = '') {
    if (this.els.subPrimary.textContent !== primaryText) {
      this.els.subPrimary.textContent = primaryText || '';
    }
    if (secondaryText) {
      if (this.els.subSecondary.textContent !== secondaryText) {
        this.els.subSecondary.textContent = secondaryText;
      }
      this.els.subSecondary.style.display = 'block';
    } else {
      this.els.subSecondary.style.display = 'none';
    }
  }

  setKidLocked(locked) {
    this.kidLocked = Boolean(locked);
    this.container.classList.toggle('kid-locked', this.kidLocked);
    this.els.btnKidLock.classList.toggle('is-locked', this.kidLocked);
    this._syncKidLockLabel(this.lastLang || 'yue');
    if (this.els.dragHint) {
      const t = UI_STRINGS[this.lastLang || 'yue'] || UI_STRINGS.yue;
      this.els.dragHint.textContent = this.kidLocked ? t.kidLockActiveHint : t.dragHint;
    }
  }

  _syncKidLockLabel(lang) {
    const t = UI_STRINGS[lang] || UI_STRINGS.yue;
    if (this.kidLocked) {
      this.els.lblKidLock.textContent = `🔒 ${t.kidLockHold}`;
    } else {
      this.els.lblKidLock.textContent = `🔓 ${t.kidLock}`;
    }
  }

  setHelperPrompt(promptCfg, lang, { resetDone = false } = {}) {
    if (resetDone) this.helperDoneForTurn = false;
    this.activeHelperPrompt = promptCfg || null;
    if (!promptCfg) {
      this.els.helperPromptWrap.classList.remove('visible');
      this.els.btnHelperPrompt.classList.remove('is-done');
      return;
    }
    const text = this.helperDoneForTurn
      ? (promptCfg.doneLabel && promptCfg.doneLabel[lang]) || promptCfg.label[lang]
      : promptCfg.label[lang];
    if (this.els.btnHelperPrompt.textContent !== text) {
      this.els.btnHelperPrompt.textContent = text;
    }
    this.els.helperPromptWrap.classList.add('visible');
  }

  showExplorerBadge(lang) {
    const t = UI_STRINGS[lang] || UI_STRINGS.yue;
    this.els.toast.textContent = t.allSurprisesBadge;
    this.els.toast.classList.add('visible', 'explorer-badge');
    this.els.discoveryPill.classList.remove('pop');
    void this.els.discoveryPill.offsetWidth;
    this.els.discoveryPill.classList.add('pop');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.els.toast.classList.remove('visible', 'explorer-badge');
    }, 4500);
  }

  showReaction(id, lang, isNew) {
    const key = id.startsWith('pig_') ? 'pig' : id;
    const msg =
      this.propReactions[key]?.[lang] ||
      this.propReactions._default?.[lang] ||
      '';
    if (!msg) return;

    this.els.toast.classList.remove('explorer-badge');
    this.els.toast.textContent = `${isNew ? '✨ ' : '🌟 '}${msg}`;
    this.els.toast.classList.add('visible');
    if (isNew) {
      this.els.discoveryPill.classList.remove('pop');
      void this.els.discoveryPill.offsetWidth;
      this.els.discoveryPill.classList.add('pop');
    }

    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.els.toast.classList.remove('visible');
    }, 2800);
  }
}
