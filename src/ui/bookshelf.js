import {
  STORY_REGISTRY,
  UI_STRINGS,
  getVisibleStories,
  isPreviewMode,
  isStoryPlayable,
} from '../stories/registry.js?v=21';

function getCoverIllustrationSVG(story) {
  if (story.coverSvg) return story.coverSvg;

  if (story.id === 'three-little-pigs') {
    return `
      <svg viewBox="0 0 180 140" class="book-emblem" aria-hidden="true">
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stop-color="#fff4c4" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#f4d38c" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="90" cy="48" r="46" fill="url(#sunGlow)"/>
        <path d="M10 118 Q55 86 95 104 T172 102 L172 132 L10 132 Z" fill="#8ea35a" stroke="#4a3122" stroke-width="2.5"/>
        <rect x="64" y="64" width="52" height="42" rx="3" fill="#e5caa0" stroke="#4a3122" stroke-width="2.5"/>
        <polygon points="56,66 90,36 124,66" fill="#d96741" stroke="#4a3122" stroke-width="2.5"/>
        <rect x="102" y="40" width="10" height="18" fill="#b84b36" stroke="#4a3122" stroke-width="2"/>
        <path d="M82 106 L82 86 A8 8 0 0 1 98 86 L98 106 Z" fill="#7d4f32" stroke="#4a3122" stroke-width="2"/>
        <rect x="69" y="75" width="10" height="11" fill="#ffe188" stroke="#4a3122" stroke-width="1.8"/>
        <rect x="101" y="75" width="10" height="11" fill="#ffe188" stroke="#4a3122" stroke-width="1.8"/>
        <circle cx="42" cy="108" r="11" fill="#f9c2c4" stroke="#4a3122" stroke-width="2"/>
        <circle cx="42" cy="110" r="4" fill="#f1959b"/>
        <circle cx="90" cy="114" r="12" fill="#f9c2c4" stroke="#4a3122" stroke-width="2"/>
        <circle cx="90" cy="116" r="4.2" fill="#f1959b"/>
        <circle cx="138" cy="108" r="11" fill="#f9c2c4" stroke="#4a3122" stroke-width="2"/>
        <circle cx="138" cy="110" r="4" fill="#f1959b"/>
      </svg>`;
  }

  if (story.id === 'cinderella') {
    return `
      <svg viewBox="0 0 180 140" class="book-emblem" aria-hidden="true">
        <circle cx="90" cy="54" r="36" fill="rgba(255,235,175,0.22)"/>
        <circle cx="44" cy="34" r="2.5" fill="#fff2ba"/>
        <circle cx="136" cy="28" r="3" fill="#fff2ba"/>
        <circle cx="148" cy="64" r="2" fill="#fff2ba"/>
        <ellipse cx="90" cy="86" rx="34" ry="26" fill="#e59a4a" stroke="#302438" stroke-width="2.5"/>
        <ellipse cx="90" cy="86" rx="18" ry="26" fill="#f1b462" stroke="#302438" stroke-width="2"/>
        <circle cx="90" cy="84" r="9" fill="#ffe79e" stroke="#302438" stroke-width="2"/>
        <circle cx="64" cy="114" r="13" fill="none" stroke="#f3d88e" stroke-width="3"/>
        <circle cx="116" cy="114" r="13" fill="none" stroke="#f3d88e" stroke-width="3"/>
        <path d="M84 60 Q90 46 98 54" fill="none" stroke="#789c62" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`;
  }

  if (story.id === 'rapunzel') {
    return `
      <svg viewBox="0 0 180 140" class="book-emblem" aria-hidden="true">
        <rect x="34" y="28" width="12" height="16" rx="4" fill="#ffe292" stroke="#4a3044" stroke-width="1.8"/>
        <rect x="134" y="22" width="13" height="17" rx="4" fill="#ffe292" stroke="#4a3044" stroke-width="1.8"/>
        <rect x="118" y="54" width="10" height="13" rx="3" fill="#ffd478" stroke="#4a3044" stroke-width="1.6"/>
        <rect x="76" y="54" width="28" height="72" fill="#ebd6b5" stroke="#4a3044" stroke-width="2.5"/>
        <polygon points="68,56 90,22 112,56" fill="#b9647a" stroke="#4a3044" stroke-width="2.5"/>
        <path d="M84 74 A6 6 0 0 1 96 74 L96 86 L84 86 Z" fill="#ffe48f" stroke="#4a3044" stroke-width="2"/>
        <path d="M90 84 Q102 100 92 114 Q84 124 94 132" fill="none" stroke="#f6cb5a" stroke-width="6" stroke-linecap="round"/>
      </svg>`;
  }

  // Generic fairytale starlit storybook emblem for any newly created story!
  return `
    <svg viewBox="0 0 180 140" class="book-emblem" aria-hidden="true">
      <circle cx="90" cy="56" r="38" fill="rgba(255,240,190,0.22)"/>
      <path d="M22 116 Q90 88 158 116 L158 130 L22 130 Z" fill="#8ea35a" stroke="#4a3122" stroke-width="2.4"/>
      <polygon points="90,24 98,48 124,48 103,63 111,88 90,73 69,88 77,63 56,48 82,48" fill="#f7d87c" stroke="#4a3122" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="44" cy="40" r="3" fill="#fff4c4"/>
      <circle cx="138" cy="36" r="3.5" fill="#fff4c4"/>
      <circle cx="146" cy="76" r="2.2" fill="#fff4c4"/>
    </svg>`;
}

function chunkStories(list, perRow = 3) {
  const rows = [];
  for (let i = 0; i < list.length; i += perRow) {
    rows.push(list.slice(i, i + perRow));
  }
  return rows;
}

export class BookshelfView {
  constructor(container, { getLang, onSelectLang, onOpenStory }) {
    this.container = container;
    this.getLang = getLang;
    this.onSelectLang = onSelectLang;
    this.onOpenStory = onOpenStory;
    this.modalStory = null;
  }

  render() {
    const lang = this.getLang();
    const t = UI_STRINGS[lang];
    const visibleStories = getVisibleStories();
    const preview = isPreviewMode();

    // Automatically group books into solid oak wooden shelf tiers (3 books per tier)
    const shelfRows = chunkStories(visibleStories, 3);
    const shelvesHtml = shelfRows
      .map((rowStories) => {
        const booksHtml = rowStories
          .map((story) => {
            const p = story.coverPalette || {
              bg: '#6d5e7a',
              accent: '#f4d38c',
              ribbon: '#8ba366',
              spine: '#4d4158',
            };
            const playable = isStoryPlayable(story);
            const isDraft = story.status === 'draft';
            const badgeClass = isDraft ? 'badge-draft' : playable ? 'badge-live' : 'badge-soon';
            const badgeText = isDraft ? t.draftBadge : playable ? t.readNow : t.comingSoon;
            return `
              <button
                class="book-card ${playable ? 'is-playable' : 'is-upcoming'} ${isDraft ? 'is-draft' : ''}"
                data-story-id="${story.id}"
                style="--book-bg:${p.bg}; --book-spine:${p.spine}; --book-accent:${p.accent}; --book-ribbon:${p.ribbon};"
                type="button"
              >
                <div class="book-spine"></div>
                <div class="book-pages"></div>
                <div class="book-cover">
                  <div class="book-ribbon"></div>
                  <div class="book-frame">
                    <span class="book-badge ${badgeClass}">${badgeText}</span>
                    ${getCoverIllustrationSVG(story)}
                    <h2 class="book-title">${story.title[lang]}</h2>
                    <p class="book-subtitle">${story.subtitle[lang]}</p>
                  </div>
                </div>
              </button>`;
          })
          .join('');

        return `
          <div class="shelf-row">
            <div class="books-row">
              ${booksHtml}
            </div>
            <div class="wooden-shelf" aria-hidden="true">
              <div class="shelf-top"></div>
              <div class="shelf-front"></div>
              <div class="shelf-shadow"></div>
            </div>
          </div>`;
      })
      .join('');

    this.container.innerHTML = `
      <div class="study-backdrop ${shelfRows.length > 1 ? 'has-multi-shelves' : ''}">
        <div class="lamp-glow"></div>
        <div class="lamp-fixture" aria-hidden="true">
          <div class="lamp-cord"></div>
          <div class="lamp-shade"></div>
          <div class="lamp-bulb"></div>
        </div>

        <header class="study-header">
          <div class="study-brand">
            <span class="study-eyebrow">✦ POP-UP FAIRYTALE STUDIO ✦</span>
            <h1 class="study-title">${t.siteTitle}</h1>
            <p class="study-subtitle">${t.siteSubtitle}</p>
          </div>
          <div class="lang-switcher" role="group" aria-label="Language">
            <button type="button" class="lang-pill ${lang === 'yue' ? 'active' : ''}" data-lang="yue">粵語</button>
            <button type="button" class="lang-pill ${lang === 'cmn' ? 'active' : ''}" data-lang="cmn">普通話</button>
            <button type="button" class="lang-pill ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
          </div>
        </header>

        ${preview ? `<div class="preview-mode-pill">${t.previewBanner}</div>` : ''}

        <main class="shelf-stage">
          ${shelvesHtml}
          <p class="shelf-hint">${t.shelfHint}</p>
        </main>
      </div>

      <div class="preview-modal ${this.modalStory ? 'open' : ''}" id="previewModal" aria-hidden="${!this.modalStory}">
        ${
          this.modalStory
            ? `
          <div class="preview-paper-card">
            <span class="badge-soon inline-badge">${t.comingSoon}</span>
            <h3>${this.modalStory.title[lang]}</h3>
            <p class="preview-sub">${this.modalStory.subtitle[lang]}</p>
            <p class="preview-blurb">${this.modalStory.blurb[lang]}</p>
            <p class="preview-note">✂️ ${(this.modalStory.comingSoonNote && this.modalStory.comingSoonNote[lang]) || ''}</p>
            <button type="button" class="paper-btn primary" id="closePreviewBtn">${t.close}</button>
          </div>`
            : ''
        }
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    this.container.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onSelectLang(btn.dataset.lang);
      });
    });

    this.container.querySelectorAll('.book-card').forEach((card) => {
      card.addEventListener('click', () => {
        const story = STORY_REGISTRY.find((s) => s.id === card.dataset.storyId);
        if (!story) return;
        if (isStoryPlayable(story)) {
          card.classList.add('opening');
          this.onOpenStory(story, card);
        } else {
          this.modalStory = story;
          this.render();
        }
      });
    });

    const closeBtn = this.container.querySelector('#closePreviewBtn');
    const modal = this.container.querySelector('#previewModal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.modalStory = null;
        this.render();
      });
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.modalStory = null;
          this.render();
        }
      });
    }
  }
}
