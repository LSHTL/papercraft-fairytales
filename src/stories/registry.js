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
    loadStory: () => import('../../%E4%B8%89%E9%9A%BB%E5%B0%8F%E8%B1%AC/story.js?v=23').then((m) => m.threeLittlePigsStory),
    loadWorld: () => import('../../%E4%B8%89%E9%9A%BB%E5%B0%8F%E8%B1%AC/world.js?v=23').then((m) => m.ThreeLittlePigsWorld),
    loadCutscenes: () => import('../../%E4%B8%89%E9%9A%BB%E5%B0%8F%E8%B1%AC/cutscenes.js?v=23').then((m) => m.PUPPET_SCENES),
  },
  {
    id: 'cinderella',
    status: 'coming_soon',
    available: false,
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
      yue: '星光南瓜馬車立體繪本',
      cmn: '星光南瓜马车立体绘本',
      en: 'A Starlit Pumpkin Carriage Tale',
    },
    blurb: {
      yue: '喺仙女教母嘅魔法微光下，南瓜摺疊變成金光馬車，駛過月夜長橋前往皇宮舞會。即將推出！',
      cmn: '在仙女教母的魔法微光下，南瓜折叠变成金光马车，驶过月夜长桥前往皇宫舞会。即将推出！',
      en: 'Watch a paper pumpkin unfold into a shimmering carriage beneath a starlit castle sky. Coming soon!',
    },
    comingSoonNote: {
      yue: '紙雕工坊正在手工裁切南瓜馬車與水晶鞋，敬請期待！',
      cmn: '纸雕工坊正在手工裁切南瓜马车与水晶鞋，敬请期待！',
      en: 'Our paper craft studio is hand-folding the pumpkin carriage and glass slipper. Stay tuned!',
    },
  },
  {
    id: 'rapunzel',
    status: 'coming_soon',
    available: false,
    coverPalette: {
      bg: '#7d567c',
      accent: '#f5d282',
      ribbon: '#80a372',
      spine: '#5c3c5b',
    },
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
      yue: '穿越開花森林到達隱秘高塔，當金色長髮垂下、滿天水燈升起，點亮整片溫柔夜空。即將推出！',
      cmn: '穿越开花森林到达隐秘高塔，当金色长发垂下、满天水灯升起，点亮整片温柔夜空。即将推出！',
      en: 'Wander through a blooming forest to the hidden tower as floating paper lanterns illuminate the night. Coming soon!',
    },
    comingSoonNote: {
      yue: '紙雕工坊正在折疊高塔與數百盞暖黃天燈，敬請期待！',
      cmn: '纸雕工坊正在折叠高塔与数百盏暖黄天灯，敬请期待！',
      en: 'Our paper craft studio is folding the hidden tower and glowing paper lanterns. Stay tuned!',
    },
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
    close: 'Got It',
    storyFinished: 'The End · Read Again',
  },
};
