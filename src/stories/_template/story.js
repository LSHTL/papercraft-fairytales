// ⭐ 新故事劇本範本（複製整個 _template 資料夾後，將所有 my-new-story 改為你的故事英文 ID）
// 規則建議：subtitle（字幕）使用書面語；narration.yue（廣東話配音稿）使用自然親切的港式口語
export const templateStory = {
  id: 'my-new-story',
  title: {
    yue: '新童話故事',
    cmn: '新童话故事',
    en: 'My New Fairytale',
  },
  subtitle: {
    yue: '立體紙雕繪本',
    cmn: '立体纸雕绘本',
    en: '3D Papercraft Storybook',
  },
  audioBasePath: './assets/audio/my-new-story',

  // 點擊 3D 場景內互動物件時顯示的驚喜文字（對應 world.js 內 _registerInteractable 的 id）
  propReactions: {
    story_signpost: {
      yue: '木牌指向奇幻冒險的起點！',
      cmn: '木牌指向奇幻冒险的起点！',
      en: 'The wooden signpost points toward adventure!',
    },
    magic_mushroom: {
      yue: '發光小蘑菇輕輕彈跳了一下！',
      cmn: '发光小蘑菇轻轻弹跳了一下！',
      en: 'The glowing mushroom bounces happily!',
    },
  },

  // 建議依迪士尼六階段敘事結構分章（平靜日常 → 出發啟程 → 試煉建造 → 危機來臨 → 高潮逆轉 → 溫暖團圓）
  scenes: [
    {
      id: 'scene_0',
      durationSec: 16,
      stage: { yue: '一・平靜日常', cmn: '一・平静日常', en: 'I · Ordinary World' },
      chapterLabel: { yue: '第一章・故事的起點', cmn: '第一章・故事的起点', en: 'Chapter 1 · Once Upon a Time' },
      camera: { x: 0, y: 11.8, z: 14.8, lookX: 0, lookY: 0.9, lookZ: 0 },
      lighting: {
        skyTop: '#f8e7c2',
        skyBottom: '#fdf2db',
        fog: '#f6e8cc',
        sunColor: '#fff3d1',
        sunIntensity: 1.55,
        sunPos: [14, 23, 14],
        ambientColor: '#ebd9bc',
        ambientIntensity: 0.9,
        windowGlow: 0.12,
        starsOpacity: 0,
      },
      unlockZones: [0],
      // 10 秒 2D 重點動畫（對應 cutscenes.js 內的 sceneKey；在配音進度 triggerAt ~ endAt 之間自動播放）
      cutscene: {
        type: 'puppet',
        sceneKey: 'ch1_opening',
        triggerAt: 0.35,
        endAt: 0.85,
        title: {
          yue: '第一章・重點動畫標題',
          cmn: '第一章・重点动画标题',
          en: 'Chapter 1 · Opening Highlight',
        },
        beats: [
          { from: 0.0, to: 0.5, caption: { yue: '陽光灑落童話山谷', cmn: '阳光洒落童话山谷', en: 'Sunlight Over the Valley' } },
          { from: 0.5, to: 1.0, caption: { yue: '全新的旅程即將展開', cmn: '全新的旅程即将展开', en: 'A Brand New Journey Begins' } },
        ],
      },
      // 3D 舞台音畫同步事件（會傳入本故事 world.js 的 executeCue(cue)）
      cues: [
        { at: 0.3, type: 'sparkle_center', sfx: 'sparkle' },
      ],
      subtitle: {
        yue: '從前，在一片陽光溫暖的童話山谷裡，一段全新的冒險正悄悄展開。',
        cmn: '从前，在一片阳光温暖的童话山谷里，一段全新的冒险正悄悄展开。',
        en: 'Once upon a time, in a warm sunlit valley, a brand-new adventure was about to begin.',
      },
      narration: {
        yue: '從前，喺一片陽光暖笠笠嘅童話山谷入面，一段全新嘅冒險正靜靜咁展開。',
        cmn: '从前，在一片阳光温暖的童话山谷里，一段全新的冒险正悄悄展开。',
        en: 'Once upon a time, in a warm sunlit valley, a brand-new adventure was about to begin.',
      },
      interactables: ['story_signpost', 'magic_mushroom'],
    },
  ],
};
