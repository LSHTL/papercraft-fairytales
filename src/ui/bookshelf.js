import {
  STORY_REGISTRY,
  UI_STRINGS,
  getVisibleStories,
  isPreviewMode,
  isStoryPlayable,
} from '../stories/registry.js?v=42';

// O(1) Story lookup map (replaces linear STORY_REGISTRY.find on every click)
const STORY_BY_ID = new Map(STORY_REGISTRY.map((s) => [s.id, s]));

function getCoverIllustrationSVG(story) {
  if (story.coverImg) {
    return `
      <div class="book-cover-art">
        <img src="${story.coverImg}" alt="" loading="eager" decoding="async" />
      </div>`;
  }
  if (story.coverSvg) return story.coverSvg;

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
        const story = STORY_BY_ID.get(card.dataset.storyId);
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
