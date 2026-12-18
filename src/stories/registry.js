// 📚 多故事書架總目錄（極輕量：首頁只載入書封資訊，點開故事才動態載入該故事的 3D 舞台與 2D 動畫！）
// 每本書支援三種狀態 status：
//   - 'published'   : 已上架（永久顯示在書架上，所有讀者隨時可點開觀看，如《三隻小豬》）
//   - 'coming_soon' : 即將推出（書架上顯示封面預告，點擊彈出敬請期待提示）
//   - 'draft'       : 創作中草稿（一般讀者隱藏不見；你在網址加上 ?preview=1 即可自己預覽測試！）

export function isPreviewMode() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('preview') === '1';
  } catch {
    return false;
  }
}

export const STORY_REGISTRY = [
  {
    id: 'three-little-pigs',
    status: 'published',
    available: true,
    coverPalette: {
      bg: '#b95339',
      accent: '#f4d38c',
      ribbon: '#7c8f4c',
      spine: '#8d3b26',
    },
    coverImg: './%E4%B8%89%E9%9A%BB%E5%B0%8F%E8%B1%AC/cover.jpg?v=3',
    title: {
      yue: '三隻小豬',
      cmn: '三只小猪',
      en: 'The Three Little Pigs',
    },
    subtitle: {
      yue: '經典完整版・立體紙雕繪本',
      cmn: '经典完整版・立体纸雕绘本',
      en: 'Complete Classic · Papercraft Edition',
    },
    blurb: {
      yue: '忠實呈現經典童話的每一個動人細節，循序感受三兄弟築屋、迎戰大灰狼與星夜團圓的成長故事。',
      cmn: '忠实呈现经典童话的每一个动人细节，循序感受三兄弟筑屋、迎战大灰狼与星夜团圆的成长故事。',
      en: 'Experience every beloved beat of the complete classic tale in a hand-painted 3D papercraft countryside.',
    },
    loadStory: () => import('../../%E4%B8%89%E9%9A%BB%E5%B0%8F%E8%B1%AC/story.js?v=24').then((m) => m.threeLittlePigsStory),
    loadWorld: () => import('../../%E4%B8%89%E9%9A%BB%E5%B0%8F%E8%B1%AC/world.js?v=25').then((m) => m.ThreeLittlePigsWorld),
    loadCutscenes: () => import('../../%E4%B8%89%E9%9A%BB%E5%B0%8F%E8%B1%AC/cutscenes.js?v=24').then((m) => m.PUPPET_SCENES),
  },
  {
    id: 'little-mermaid',
    status: 'published',
    available: true,
    coverPalette: {
      bg: '#2f6f83',
      accent: '#f4d898',
      ribbon: '#e28478',
      spine: '#1f4f61',
    },
    coverSvg: `
      <svg viewBox="0 0 180 140" class="book-emblem" aria-hidden="true">
        <defs>
          <radialGradient id="pearlGlow" cx="50%" cy="34%" r="54%">
            <stop offset="0%" stop-color="#fff6cc" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#f4d898" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="90" cy="46" r="46" fill="url(#pearlGlow)"/>
        <path d="M54 96 L58 50 Q90 20 122 50 L126 96 Z" fill="#f7ead2" stroke="#3c2b22" stroke-width="2.4"/>
        <circle cx="90" cy="30" r="8" fill="#fff8dc" stroke="#3c2b22" stroke-width="2"/>
        <path d="M78 96 L78 72 A12 12 0 0 1 102 72 L102 96 Z" fill="#ffe59c" stroke="#3c2b22" stroke-width="2"/>
        <path d="M12 110 Q50 92 90 106 T168 104 L168 132 L12 132 Z" fill="#59b0c2" stroke="#3c2b22" stroke-width="2.4"/>
        <path d="M70 112 Q90 98 110 112 Q122 104 126 118 Q106 126 90 118 Q74 126 54 118 Q58 104 70 112 Z" fill="#47b7b4" stroke="#3c2b22" stroke-width="2.2"/>
        <path d="M138 78 C148 82 148 96 138 102 C128 96 128 82 138 78 Z" fill="#f8d367" stroke="#3c2b22" stroke-width="2"/>
        <circle cx="38" cy="40" r="2.8" fill="#fff4c4"/>
        <circle cx="144" cy="36" r="3.2" fill="#fff4c4"/>
      </svg>`,
    title: {
      yue: '美人魚',
      cmn: '美人鱼',
      en: 'The Little Mermaid',
    },
    subtitle: {
      yue: '經典溫馨圓滿版・立體紙雕繪本',
      cmn: '经典温馨圆满版・立体纸雕绘本',
      en: 'Warm Classic Edition · Papercraft Pop-Up',
    },
    blurb: {
      yue: '潛入珍珠珊瑚宮殿，跟隨小美人魚與小海龜展開溫柔善良的海洋奇旅，迎向七色彩虹與星夜搖籃曲。',
      cmn: '潜入珍珠珊瑚宫殿，跟随小美人鱼与小海龟展开温柔善良的海洋奇旅，迎向七色彩虹与星夜摇篮曲。',
      en: 'Dive into a hand-painted coral palace and follow the kind little mermaid and her sea turtle friend toward rainbow blessings.',
    },
    loadStory: () => import('../../%E7%BE%8E%E4%BA%BA%E9%AD%9A/story.js?v=2').then((m) => m.littleMermaidStory),
    loadWorld: () => import('../../%E7%BE%8E%E4%BA%BA%E9%AD%9A/world.js?v=2').then((m) => m.LittleMermaidWorld),
    loadCutscenes: () => import('../../%E7%BE%8E%E4%BA%BA%E9%AD%9A/cutscenes.js?v=2').then((m) => m.PUPPET_SCENES),
  },
  {
    id: 'cinderella',
    status: 'published',
    available: true,
    coverPalette: {
      bg: '#4d658d',
      accent: '#f2d99b',
      ribbon: '#c9a4d4',
      spine: '#354869',
    },
    title: {
      yue: '灰姑娘',
      cmn: '灰姑娘',
      en: 'Cinderella',
    },
    subtitle: {
      yue: '星光南瓜馬車・立體紙雕繪本',
      cmn: '星光南瓜马车・立体纸雕绘本',
      en: 'Starlit Pumpkin Carriage · Papercraft Edition',
    },
    blurb: {
      yue: '喺仙女教母嘅魔法微光下，南瓜摺疊變成金光馬車，駛過月夜長橋前往皇宮舞會，見證善良與水晶鞋嘅童話奇蹟。',
      cmn: '在仙女教母的魔法微光下，南瓜折叠变成金光马车，驶过月夜长桥前往皇宫舞会，见证善良与水晶鞋的童话奇迹。',
      en: 'Beneath the Fairy Godmother’s stardust, watch a paper pumpkin unfold into a golden carriage and glide across the moonlit bridge to the Royal Ball.',
    },
    loadStory: () => import('../../%E7%81%B0%E5%A7%91%E5%A8%98Cinderella/story.js?v=32').then((m) => m.cinderellaStory),
    loadWorld: () => import('../../%E7%81%B0%E5%A7%91%E5%A8%98Cinderella/world.js?v=32').then((m) => m.CinderellaWorld),
    loadCutscenes: () => import('../../%E7%81%B0%E5%A7%91%E5%A8%98Cinderella/cutscenes.js?v=32').then((m) => m.PUPPET_SCENES),
  },
  {
    id: 'rapunzel',
    status: 'published',
    available: true,
    coverPalette: {
      bg: '#7d567c',
      accent: '#f5d282',
      ribbon: '#80a372',
      spine: '#5c3c5b',
    },
    coverSvg: `
      <svg viewBox="0 0 180 140" class="book-emblem" aria-hidden="true">
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stop-color="#fff5c0" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#f5d282" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="90" cy="48" r="50" fill="url(#lanternGlow)"/>
        <path d="M12 118 Q56 96 94 108 T168 106 L168 132 L12 132 Z" fill="#80a372" stroke="#4a3122" stroke-width="2.4"/>
        <rect x="74" y="48" width="32" height="66" rx="2" fill="#eadcc3" stroke="#4a3122" stroke-width="2.4"/>
        <polygon points="66,50 90,22 114,50" fill="#6b456c" stroke="#4a3122" stroke-width="2.4"/>
        <rect x="84" y="58" width="12" height="15" rx="6" fill="#fff0ad" stroke="#4a3122" stroke-width="2"/>
        <path d="M90 73 Q98 86 91 98 T96 116" fill="none" stroke="#f7cf54" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="34" y="44" width="14" height="18" rx="4" fill="#ffd970" stroke="#4a3122" stroke-width="2"/>
        <rect x="132" y="36" width="14" height="18" rx="4" fill="#ffd970" stroke="#4a3122" stroke-width="2"/>
        <rect x="148" y="64" width="11" height="14" rx="3" fill="#ffe694" stroke="#4a3122" stroke-width="1.8"/>
        <circle cx="42" cy="28" r="3" fill="#fff4c4"/>
        <circle cx="122" cy="24" r="2.6" fill="#fff4c4"/>
      </svg>`,
    title: {
      yue: '長髮公主',
      cmn: '长发公主',
      en: 'Rapunzel',
    },
    subtitle: {
      yue: '森林高塔與天燈立體繪本',
      cmn: '森林高塔与天灯立体绘本',
      en: 'A Lantern Tower Papercraft Tale',
    },
    blurb: {
      yue: '穿越開花森林到達隱秘高塔，當金色長髮垂下、滿天暖黃天燈升起，點亮整片溫柔夜空。',
      cmn: '穿越开花森林到达隐秘高塔，当金色长发垂下、满天暖黄天灯升起，点亮整片温柔夜空。',
      en: 'Wander through a blooming forest to the hidden tower as golden hair unfurls and warm floating lanterns illuminate the night.',
    },
    loadStory: () => import('../../%E9%95%B7%E9%AB%AE%E5%85%AC%E4%B8%BB/story.js?v=2').then((m) => m.rapunzelStory),
    loadWorld: () => import('../../%E9%95%B7%E9%AB%AE%E5%85%AC%E4%B8%BB/world.js?v=1').then((m) => m.RapunzelWorld),
    loadCutscenes: () => import('../../%E9%95%B7%E9%AB%AE%E5%85%AC%E4%B8%BB/cutscenes.js?v=1').then((m) => m.PUPPET_SCENES),
  },
  {
    id: 'alice-in-wonderland',
    status: 'published',
    available: true,
    coverPalette: {
      bg: '#3f6f9c',
      accent: '#f5d68a',
      ribbon: '#d45d63',
      spine: '#2c4f73',
    },
    coverSvg: `
      <svg viewBox="0 0 180 140" class="book-emblem" aria-hidden="true">
        <defs>
          <radialGradient id="aliceGlow" cx="50%" cy="40%" r="54%">
            <stop offset="0%" stop-color="#fff5cc" stop-opacity="0.94"/>
            <stop offset="100%" stop-color="#f5d68a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="90" cy="54" r="50" fill="url(#aliceGlow)"/>
        <ellipse cx="76" cy="28" rx="7" ry="19" transform="rotate(-14 76 28)" fill="#fbf3df" stroke="#4a3122" stroke-width="2.2"/>
        <ellipse cx="76" cy="29" rx="3.4" ry="12" transform="rotate(-14 76 29)" fill="#f3b6be"/>
        <ellipse cx="104" cy="28" rx="7" ry="19" transform="rotate(14 104 28)" fill="#fbf3df" stroke="#4a3122" stroke-width="2.2"/>
        <ellipse cx="104" cy="29" rx="3.4" ry="12" transform="rotate(14 104 29)" fill="#f3b6be"/>
        <circle cx="90" cy="64" r="28" fill="#f5d68a" stroke="#4a3122" stroke-width="2.6"/>
        <circle cx="90" cy="64" r="22" fill="#fbf4e2" stroke="#4a3122" stroke-width="1.8"/>
        <line x1="90" y1="64" x2="90" y2="50" stroke="#4a3122" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="90" y1="64" x2="90" y2="79" stroke="#d45d63" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="90" cy="64" r="3" fill="#4a3122"/>
        <rect x="26" y="76" width="24" height="32" rx="4" transform="rotate(-16 38 92)" fill="#fbf4e2" stroke="#4a3122" stroke-width="2.2"/>
        <path d="M38 86 C35 82 30 85 33 90 L38 96 L43 90 C46 85 41 82 38 86 Z" fill="#d45d63"/>
        <rect x="130" y="76" width="24" height="32" rx="4" transform="rotate(16 142 92)" fill="#fbf4e2" stroke="#4a3122" stroke-width="2.2"/>
        <path d="M142 86 C139 82 134 85 137 90 L142 96 L147 90 C150 85 145 82 142 86 Z" fill="#d45d63"/>
        <path d="M12 114 Q52 96 90 108 T168 106 L168 132 L12 132 Z" fill="#7aa66c" stroke="#4a3122" stroke-width="2.4"/>
        <circle cx="68" cy="116" r="6" fill="none" stroke="#f5d68a" stroke-width="3"/>
        <line x1="74" y1="116" x2="112" y2="116" stroke="#f5d68a" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="102" y1="116" x2="102" y2="122" stroke="#f5d68a" stroke-width="2.6"/>
        <line x1="109" y1="116" x2="109" y2="121" stroke="#f5d68a" stroke-width="2.6"/>
        <circle cx="36" cy="40" r="2.8" fill="#fff5cc"/>
        <circle cx="146" cy="38" r="3.2" fill="#fff5cc"/>
      </svg>`,
    title: {
      yue: '愛麗絲夢遊仙境',
      cmn: '爱丽丝梦游仙境',
      en: 'Alice in Wonderland',
    },
    subtitle: {
      yue: '奇幻紙雕十二章・經典完整版',
      cmn: '奇幻纸雕十二章・经典完整版',
      en: '12-Chapter Complete · Papercraft Edition',
    },
    blurb: {
      yue: '追隨穿紅背心捧懷錶的白兔先生跳進奇境，展開十二章手繪立體紙雕冒險，遇見藍毛蟲、柴郡貓、瘋茶會與漫天紙牌，最後在柔藍星夜安心入夢。',
      cmn: '追随穿红背心捧怀表的白兔先生跳进奇境，展开十二章手绘立体纸雕冒险，遇见蓝毛虫、柴郡猫、疯茶会与漫天纸牌，最后在柔蓝星夜安心入梦。',
      en: 'Follow the White Rabbit down the rabbit-hole through twelve hand-painted 3D papercraft chapters of wonder, laughter, courage, and a gentle starry goodnight.',
    },
    loadStory: () => import('../../%E6%84%9B%E9%BA%97%E7%B5%B2%E5%A4%A2%E9%81%8A%E4%BB%99%E5%A2%83/story.js?v=2').then((m) => m.aliceStory),
    loadWorld: () => import('../../%E6%84%9B%E9%BA%97%E7%B5%B2%E5%A4%A2%E9%81%8A%E4%BB%99%E5%A2%83/world.js?v=1').then((m) => m.AliceWorld),
    loadCutscenes: () => import('../../%E6%84%9B%E9%BA%97%E7%B5%B2%E5%A4%A2%E9%81%8A%E4%BB%99%E5%A2%83/cutscenes.js?v=1').then((m) => m.PUPPET_SCENES),
  },
];

export function isStoryPlayable(entry) {
  if (!entry) return false;
  if (entry.status === 'published') return true;
  if (entry.status === 'draft' && isPreviewMode()) return true;
  return Boolean(entry.available && entry.loadStory);
}

export function getVisibleStories() {
  const preview = isPreviewMode();
  return STORY_REGISTRY.filter((entry) => {
    if (entry.status === 'draft') return preview;
    return true;
  });
}

export const UI_STRINGS = {
  yue: {
    siteTitle: '紙雕童話書房',
    siteSubtitle: '暖燈下的 3D 立體手繪童話世界',
    shelfHint: '點選一本立體繪本，翻開紙雕童話之旅',
    readNow: '翻開故事',
    comingSoon: '即將推出',
    draftBadge: '草稿預覽',
    previewBanner: '✦ 創作者草稿預覽模式（?preview=1）— 僅自己可見未公開故事',
    backToShelf: '返回書架',
    autoPlay: '自動播放',
    manualMode: '手動翻頁',
    prevPage: '上一頁',
    nextPage: '下一頁',
    pause: '暫停',
    resume: '繼續',
    replayVoice: '重播配音',
    subtitlesOn: '字幕開',
    subtitlesOff: '字幕關',
    bilingualOff: '單語字幕',
    bilingualEn: '雙語：+EN',
    bilingualCmn: '雙語：+普',
    bilingualYue: '雙語：+繁',
    bgmOn: '配樂開',
    bgmOff: '配樂關',
    voiceOn: '配音開',
    voiceOff: '配音關',
    dragHint: '輕拖畫面可微調 3D 紙雕視角・點擊發光物件發現驚喜',
    discoveries: '小驚喜',
    chapterSurprises: '本章',
    totalSurprises: '共',
    allSurprisesBadge: '🏅 小探索家徽章！你已經發現晒全部紙雕小驚喜喇！',
    kidLock: '兒童鎖',
    kidLockHold: '長按解鎖家長設定',
    kidLockActiveHint: '兒童專注模式已開啟（長按右上鎖頭 1.5 秒解鎖）',
    close: '知道了',
    storyFinished: '全篇完結・再聽一次',
  },
  cmn: {
    siteTitle: '纸雕童话书房',
    siteSubtitle: '暖灯下的 3D 立体手绘童话世界',
    shelfHint: '点选一本立体绘本，翻开纸雕童话之旅',
    readNow: '翻开故事',
    comingSoon: '即将推出',
    draftBadge: '草稿预览',
    previewBanner: '✦ 创作者草稿预览模式（?preview=1）— 仅自己可见未公开故事',
    backToShelf: '返回书架',
    autoPlay: '自动播放',
    manualMode: '手动翻页',
    prevPage: '上一页',
    nextPage: '下一页',
    pause: '暂停',
    resume: '继续',
    replayVoice: '重播配音',
    subtitlesOn: '字幕开',
    subtitlesOff: '字幕关',
    bilingualOff: '单语字幕',
    bilingualEn: '双语：+EN',
    bilingualCmn: '双语：+粤',
    bilingualYue: '双语：+粤',
    bgmOn: '配乐开',
    bgmOff: '配乐关',
    voiceOn: '配音开',
    voiceOff: '配音关',
    dragHint: '轻拖画面可微调 3D 纸雕视角・点击发光物件发现惊喜',
    discoveries: '小惊喜',
    chapterSurprises: '本章',
    totalSurprises: '共',
    allSurprisesBadge: '🏅 小探索家徽章！你已经发现全部纸雕小惊喜啦！',
    kidLock: '儿童锁',
    kidLockHold: '长按解锁家长设置',
    kidLockActiveHint: '儿童专注模式已开启（长按右上锁头 1.5 秒解锁）',
    close: '知道了',
    storyFinished: '全篇完结・再听一次',
  },
  en: {
    siteTitle: 'Papercraft Fairytale Study',
    siteSubtitle: 'Hand-Painted 3D Pop-Up Storybooks Under Warm Study Light',
    shelfHint: 'Pick a pop-up storybook to begin your fairytale journey',
    readNow: 'Open Book',
    comingSoon: 'Coming Soon',
    draftBadge: 'Draft Preview',
    previewBanner: '✦ Author Draft Preview (?preview=1) — Unpublished stories visible',
    backToShelf: 'Bookshelf',
    autoPlay: 'Auto Play',
    manualMode: 'Manual',
    prevPage: 'Prev',
    nextPage: 'Next',
    pause: 'Pause',
    resume: 'Resume',
    replayVoice: 'Replay',
    subtitlesOn: 'Subtitles On',
    subtitlesOff: 'Subtitles Off',
    bilingualOff: 'Single Lang',
    bilingualEn: 'Dual: +EN',
    bilingualCmn: 'Dual: +普',
    bilingualYue: 'Dual: +粵',
    bgmOn: 'Music On',
    bgmOff: 'Music Off',
    voiceOn: 'Voice On',
    voiceOff: 'Voice Off',
    dragHint: 'Drag to orbit 3D papercraft view · Tap glowing props for surprises',
    discoveries: 'Surprises',
    chapterSurprises: 'Page',
    totalSurprises: 'Total',
    allSurprisesBadge: '🏅 Little Explorer Badge! You found every papercraft surprise!',
    kidLock: 'Kid Lock',
    kidLockHold: 'Hold to Unlock',
    kidLockActiveHint: 'Kid Focus Mode On (Hold lock 1.5s to unlock)',
    close: 'Got It',
    storyFinished: 'The End · Read Again',
  },
};
