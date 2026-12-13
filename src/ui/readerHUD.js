import { UI_STRINGS } from '../stories/registry.js?v=9';

const PROP_REACTIONS = {
  mom_house: {
    yue: '媽媽的農舍煙囪冒出陣陣溫暖白煙！',
    cmn: '妈妈的农舍烟囱冒出阵阵温暖白烟！',
    en: 'Warm smoke puffs softly from Mother Pig’s farmhouse!',
  },
  sheep_1: {
    yue: '咩咩～小羊開心地在草地上跳起來了！',
    cmn: '咩咩～小羊开心地在草地上跳起来了！',
    en: 'Baa~ The fluffy paper sheep hops happily!',
  },
  sheep_2: {
    yue: '另一隻小羊輕輕搖動毛茸茸的尾巴！',
    cmn: '另一只小羊轻轻摇动毛茸茸的尾巴！',
    en: 'The little grazing sheep wags its woolly tail!',
  },
  signpost_start: {
    yue: '木牌指向前方的田園冒險小路！',
    cmn: '木牌指向前方的田园冒险小路！',
    en: 'The wooden signpost points down the countryside lane!',
  },
  wood_bridge: {
    yue: '咚咚咚！拱形木橋發出清脆的木板聲！',
    cmn: '咚咚咚！拱形木桥发出清脆的木板声！',
    en: 'Clack-clack! The arched wooden bridge creaks warmly!',
  },
  straw_house: {
    yue: '沙沙沙～金黃稻草屋散發出麥田香氣！',
    cmn: '沙沙沙～金黄稻草屋散发出麦田香气！',
    en: 'Rustle~ The golden straw cottage smells of sunny wheat!',
  },
  hay_bale: {
    yue: '柔軟的稻草堆飛起幾根金黃稻草！',
    cmn: '柔软的稻草堆飞起几根金黄稻草！',
    en: 'Golden strands flutter out of the cozy hay bale!',
  },
  stick_house: {
    yue: '叮叮噹噹！二哥的小木屋飄著清新的松木香！',
    cmn: '叮叮当当！二哥的小木屋飘着清新的松木香！',
    en: 'Tap-tap! The wooden stick cabin smells of fresh pine!',
  },
  mushroom_patch: {
    yue: '紅白斑點蘑菇一彈一彈，可愛極了！',
    cmn: '红白斑点蘑菇一弹一弹，可爱极了！',
    en: 'The spotted red toadstools bounce merrily!',
  },
  log_pile: {
    yue: '整齊堆疊的松木發出清脆的敲擊聲！',
    cmn: '整齐堆叠的松木发出清脆的敲击声！',
    en: 'The stacked pine logs clink with a hollow wood knock!',
  },
  brick_house: {
    yue: '叩叩叩！紅磚屋結實厚重又溫暖！',
    cmn: '叩叩叩！红砖屋结实厚重又温暖！',
    en: 'Knock-knock! The red brick cottage stands rock solid!',
  },
  brick_pile: {
    yue: '三弟砌剩下的紅磚塊疊得整整齊齊！',
    cmn: '三弟砌剩下的红砖块叠得整整齐齐！',
    en: 'Extra red bricks are stacked neat and tidy!',
  },
  flower_garden: {
    yue: '山坡花叢輕輕搖曳，閃出暖金花粉！',
    cmn: '山坡花丛轻轻摇曳，闪出暖金花粉！',
    en: 'Garden blossoms shimmer with golden pollen!',
  },
  wolf_actor: {
    yue: '阿嚏！大灰狼吹氣吹得自己打起噴嚏！',
    cmn: '阿嚏！大灰狼吹气吹得自己打起喷嚏！',
    en: 'Achoo! The clumsy wolf puffed so hard he sneezed!',
  },
  brick_chimney: {
    yue: '噗噗噗～壁爐滾水冒出滾滾熱蒸汽！',
    cmn: '噗噗噗～壁炉滚水冒出滚滚热蒸汽！',
    en: 'Puff-puff! Hot steam rises from the simmering fireplace pot!',
  },
  moon_lantern: {
    yue: '彎彎紙月亮灑下溫柔星光，晚安！',
    cmn: '弯弯纸月亮洒下温柔星光，晚安！',
    en: 'The paper crescent moon shimmers softly. Goodnight!',
  },
  pig: {
    yue: '小豬開心地原地轉了一個圈！',
    cmn: '小猪开心地原地转了一个圈！',
    en: 'The little pig does a joyful spin!',
  },
};

export class ReaderHUD {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks;
    this.toastTimer = null;
    this._mount();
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
          <div class="lang-switcher compact" role="group" aria-label="Language">
            <button type="button" class="lang-pill" data-lang="yue">粵</button>
            <button type="button" class="lang-pill" data-lang="cmn">普</button>
            <button type="button" class="lang-pill" data-lang="en">EN</button>
          </div>
          <button type="button" class="hud-chip" id="btnAutoPlay">▶ <span id="lblAutoPlay"></span></button>
          <button type="button" class="hud-chip icon-chip" id="btnBgm" title="Music">🎵</button>
          <button type="button" class="hud-chip icon-chip" id="btnVoice" title="Voice">🎙️</button>
        </div>
      </div>

      <div class="discovery-toast" id="discoveryToast" aria-live="polite"></div>

      <div class="hud-bottom">
        <div class="hud-micro-hint" id="hudDragHint"></div>

        <div class="subtitle-folio" id="subtitleFolio">
          <div class="folio-toolbar">
            <div class="speaking-indicator" id="speakingIndicator">
              <span class="wave-bar"></span>
              <span class="wave-bar"></span>
              <span class="wave-bar"></span>
            </div>
            <div class="folio-toggles">
              <button type="button" class="mini-pill cinema-trigger-btn" id="btnWatchCutscene" style="display:none;">🎬 <span id="lblWatchCutscene">欣賞本章動畫</span></button>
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
      btnCutscene: this.container.querySelector('#btnWatchCutscene'),
      lblCutscene: this.container.querySelector('#lblWatchCutscene'),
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
      btnReplay: this.container.querySelector('#btnReplay'),
      dots: this.container.querySelector('#chapterDots'),
    };

    this.els.backShelf.addEventListener('click', () => this.cb.onBackToShelf());
    this.els.autoPlay.addEventListener('click', () => this.cb.onToggleAutoPlay());
    this.els.bgm.addEventListener('click', () => this.cb.onToggleBgm());
    this.els.voice.addEventListener('click', () => this.cb.onToggleVoice());
    this.els.btnBilingual.addEventListener('click', () => this.cb.onCycleBilingual());
    this.els.btnToggleCaptions.addEventListener('click', () => this.cb.onToggleCaptions());
    this.els.btnCutscene.addEventListener('click', () => this.cb.onWatchCutscene && this.cb.onWatchCutscene());
    this.els.btnPrev.addEventListener('click', () => this.cb.onPrev());
    this.els.btnNext.addEventListener('click', () => this.cb.onNext());
    this.els.btnPause.addEventListener('click', () => this.cb.onTogglePause && this.cb.onTogglePause());
    this.els.btnReplay.addEventListener('click', () => this.cb.onReplay());

    this.container.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.addEventListener('click', () => this.cb.onSelectLang(btn.dataset.lang));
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
    } = state;

    const t = UI_STRINGS[lang];
    const scene = story.scenes[sceneIndex];

    // Static i18n labels
    this.container.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (t[key]) el.textContent = t[key];
    });

    this.els.storyTitle.textContent = story.title[lang];
    const stagePrefix = scene.stage && scene.stage[lang] ? `${scene.stage[lang]} ｜ ` : '';
    this.els.chapterLabel.textContent = `${stagePrefix}${scene.chapterLabel[lang]}`;
    this.els.discoveryCount.textContent = `${discoveredCount}/${totalCount}`;
    this.els.dragHint.textContent = t.dragHint;

    // Active lang pills
    this.container.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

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

    // Show theatrical anime cutscene button on chapters that include an immersive cutscene
    if (scene.cutscene) {
      this.els.btnCutscene.style.display = 'inline-flex';
      this.els.lblCutscene.textContent =
        lang === 'en' ? 'Watch Anime Cutscene' : lang === 'cmn' ? '欣赏本章动画' : '欣賞本章動畫';
    } else {
      this.els.btnCutscene.style.display = 'none';
    }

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

    // Chapter dots
    this.els.dots.innerHTML = story.scenes
      .map(
        (sc, idx) => `
        <button
          type="button"
          class="chapter-dot ${idx === sceneIndex ? 'active' : idx < sceneIndex ? 'visited' : ''}"
          data-idx="${idx}"
          title="${sc.chapterLabel[lang]}"
          aria-label="${sc.chapterLabel[lang]}"
        ></button>`
      )
      .join('');
    this.els.dots.querySelectorAll('.chapter-dot').forEach((dot) => {
      dot.addEventListener('click', () => this.cb.onJumpScene(parseInt(dot.dataset.idx, 10)));
    });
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

  showReaction(id, lang, isNew) {
    const key = id.startsWith('pig_') ? 'pig' : id;
    const msg = PROP_REACTIONS[key]?.[lang] || '';
    if (!msg) return;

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
