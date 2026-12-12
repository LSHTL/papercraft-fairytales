import { UI_STRINGS } from '../stories/registry.js';

const PROP_REACTIONS = {
  mom_house: {
    yue: '媽媽嘅農舍煙囪冒出暖暖白煙！',
    cmn: '妈妈的农舍烟囱冒出暖暖白烟！',
    en: 'Warm smoke puffs softly from Mother Pig’s farmhouse!',
  },
  sheep_1: {
    yue: '咩咩～小羊開心地跳起舞嚟！',
    cmn: '咩咩～小羊开心地跳起舞来！',
    en: 'Baa~ The fluffy paper sheep hops happily!',
  },
  sheep_2: {
    yue: '另一隻小羊搖搖毛茸茸嘅尾巴！',
    cmn: '另一只小羊摇摇毛茸茸的尾巴！',
    en: 'The little grazing sheep wags its woolly tail!',
  },
  signpost_start: {
    yue: '木牌指住前方嘅冒險小路！',
    cmn: '木牌指着前方的冒险小路！',
    en: 'The wooden signpost points down the countryside lane!',
  },
  wood_bridge: {
    yue: '咚咚咚！木橋嘅木板發出清脆木頭聲！',
    cmn: '咚咚咚！木桥的木板发出清脆木头声！',
    en: 'Clack-clack! The arched wooden bridge creaks warmly!',
  },
  straw_house: {
    yue: '沙沙沙～金黃稻草屋散發住麥田香氣！',
    cmn: '沙沙沙～金黄稻草屋散发着麦田香气！',
    en: 'Rustle~ The golden straw cottage smells of sunny wheat!',
  },
  hay_bale: {
    yue: '軟綿綿嘅大草堆飛出幾條金稻草！',
    cmn: '软绵绵的大草堆飞出几根金稻草！',
    en: 'Golden strands flutter out of the cozy hay bale!',
  },
  stick_house: {
    yue: '叮叮噹噹！二哥嘅小木屋好有松木香！',
    cmn: '叮叮当当！二哥的小木屋满是松木香！',
    en: 'Tap-tap! The wooden stick cabin smells of fresh pine!',
  },
  mushroom_patch: {
    yue: '紅白波點蘑菇一彈一彈，好可愛呀！',
    cmn: '红白波点蘑菇一弹一弹，真可爱！',
    en: 'The spotted red toadstools bounce merrily!',
  },
  log_pile: {
    yue: '整齊疊好嘅圓木頭發出清脆敲擊聲！',
    cmn: '整齐叠好的圆木头发出清脆敲击声！',
    en: 'The stacked pine logs clink with a hollow wood knock!',
  },
  brick_house: {
    yue: '叩叩叩！紅磚屋真係實淨又暖笠笠！',
    cmn: '叩叩叩！红砖屋真是结实又暖烘烘！',
    en: 'Knock-knock! The red brick cottage stands rock solid!',
  },
  brick_pile: {
    yue: '三弟砌剩嘅紅磚塊疊得好工整！',
    cmn: '三弟砌剩的红砖块叠得真工整！',
    en: 'Extra red bricks are stacked neat and tidy!',
  },
  flower_garden: {
    yue: '山坡花叢輕輕搖曳，閃出暖金花粉！',
    cmn: '山坡花丛轻轻摇曳，闪出暖金花粉！',
    en: 'Garden blossoms shimmer with golden pollen!',
  },
  wolf_actor: {
    yue: '哈啾！大灰狼吹氣吹到自己打乞嗤！',
    cmn: '阿嚏！大灰狼吹气吹得自己打喷嚏！',
    en: 'Achoo! The clumsy wolf puffed so hard he sneezed!',
  },
  brick_chimney: {
    yue: '噗噗噗～壁爐熱湯冒出香甜暖煙！',
    cmn: '噗噗噗～壁炉热汤冒出香甜暖烟！',
    en: 'Puff-puff! Sweet steam rises from the simmering fireplace pot!',
  },
  moon_lantern: {
    yue: '彎彎紙月亮亮起溫柔星光，晚安！',
    cmn: '弯弯纸月亮亮起温柔星光，晚安！',
    en: 'The paper crescent moon shimmers softly. Goodnight!',
  },
  pig: {
    yue: '小豬開心地轉咗個圈圈！',
    cmn: '小猪开心地转了个圈圈！',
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
      btnReplay: this.container.querySelector('#btnReplay'),
      dots: this.container.querySelector('#chapterDots'),
    };

    this.els.backShelf.addEventListener('click', () => this.cb.onBackToShelf());
    this.els.autoPlay.addEventListener('click', () => this.cb.onToggleAutoPlay());
    this.els.bgm.addEventListener('click', () => this.cb.onToggleBgm());
    this.els.voice.addEventListener('click', () => this.cb.onToggleVoice());
    this.els.btnBilingual.addEventListener('click', () => this.cb.onCycleBilingual());
    this.els.btnToggleCaptions.addEventListener('click', () => this.cb.onToggleCaptions());
    this.els.btnPrev.addEventListener('click', () => this.cb.onPrev());
    this.els.btnNext.addEventListener('click', () => this.cb.onNext());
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
    this.els.chapterLabel.textContent = scene.chapterLabel[lang];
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

    let biLabel = t.bilingualOff;
    if (secondaryLang === 'en') biLabel = t.bilingualEn;
    else if (secondaryLang === 'cmn') biLabel = t.bilingualCmn;
    else if (secondaryLang === 'yue') biLabel = t.bilingualYue;
    this.els.btnBilingual.textContent = biLabel;
    this.els.btnBilingual.classList.toggle('active', Boolean(secondaryLang));

    this.els.subPrimary.textContent = scene.text[lang];
    if (secondaryLang && secondaryLang !== lang) {
      this.els.subSecondary.textContent = scene.text[secondaryLang];
      this.els.subSecondary.style.display = 'block';
    } else {
      this.els.subSecondary.style.display = 'none';
    }

    // Navigation buttons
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
