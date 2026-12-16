// 《愛麗絲夢遊仙境》全 12 章完整精裝版（忠於路易斯・卡羅原著・迪士尼標準六階段・21 個條件解鎖彩蛋・四級互動模式・三語獨立時間軸架構）
// 唯一正式劇本來源：已審批修訂版 alice_dialogue_script.md（全程零「呢」「喎」；所有 eventId 與 triggerPhrase 逐字核對）
export const aliceStory = {
  "id": "alice-in-wonderland",
  "available": true,
  "coverPalette": {
    "bg": "#3f6f9c",
    "accent": "#f5d68a",
    "ribbon": "#d45d63",
    "spine": "#2c4f73"
  },
  "title": {
    "yue": "愛麗絲夢遊仙境",
    "cmn": "爱丽丝梦游仙境",
    "en": "Alice in Wonderland"
  },
  "subtitle": {
    "yue": "奇幻紙雕十二章・經典完整版",
    "cmn": "奇幻纸雕十二章・经典完整版",
    "en": "12-Chapter Complete · Papercraft Edition"
  },
  "blurb": {
    "yue": "追隨穿紅背心捧懷錶的白兔先生跳進奇境，展開十二章手繪立體紙雕冒險，遇見藍毛蟲、柴郡貓、瘋茶會與漫天紙牌，最後在柔藍星夜安心入夢。",
    "cmn": "追随穿红背心捧怀表的白兔先生跳进奇境，展开十二章手绘立体纸雕冒险，遇见蓝毛虫、柴郡猫、疯茶会与漫天纸牌，最后在柔蓝星夜安心入梦。",
    "en": "Follow the White Rabbit down the rabbit-hole through twelve hand-painted 3D papercraft chapters of wonder, laughter, courage, and a gentle starry goodnight."
  },
  "audioBasePath": "./愛麗絲夢遊仙境/audio",
  "propReactions": {
    "river_willow": {
      "yue": "河岸濃蔭大樹輕輕搖曳，飄下幾片柔和的嫩綠紙葉！",
      "cmn": "河岸浓荫大树轻轻摇曳，飘下几片柔和的嫩绿纸叶！",
      "en": "The shady riverbank tree sways gently, fluttering down soft green paper leaves!"
    },
    "daisy_patch": {
      "yue": "白色小雛菊開心地點點頭，散出點點暖金花粉！",
      "cmn": "白色小雏菊开心地点点头，散出点点暖金花粉！",
      "en": "The white paper daisies nod cheerfully in a shower of warm golden pollen!"
    },
    "dinah_cat": {
      "yue": "喵嗚～小花貓黛娜舒服地伸了個懶腰，發出呼嚕呼嚕的聲音！",
      "cmn": "喵呜～小花猫黛娜舒服地伸了个懒腰，发出呼噜呼噜的声音！",
      "en": "Meow~ Little kitten Dinah stretches cozily and purrs softly!"
    },
    "white_rabbit": {
      "yue": "滴答滴答！穿紅背心的白兔先生緊張地舉起懷錶蹦了一下！",
      "cmn": "滴答滴答！穿红背心的白兔先生紧张地举起怀表蹦了一下！",
      "en": "Tick-tock! The White Rabbit checks his gleaming pocket watch with a nervous hop!"
    },
    "rabbit_hole": {
      "yue": "大兔子洞口轉出一圈金色懷錶星光，隱約傳來滴答聲！",
      "cmn": "大兔子洞口转出一圈金色怀表星光，隐约传来滴答声！",
      "en": "Golden pocket-watch sparkles swirl gently around the mysterious rabbit-hole!"
    },
    "glass_table": {
      "yue": "透明玻璃小桌閃過一圈清澈微光，金鑰匙叮噹輕響！",
      "cmn": "透明玻璃小桌闪过一圈清澈微光，金钥匙叮当轻响！",
      "en": "The tiny glass table shimmers clearly as the golden key chimes softly!"
    },
    "rose_mini_door": {
      "yue": "十五吋玫瑰小門透出一道金色花香光束，飄出幾片紅玫瑰花瓣！",
      "cmn": "十五寸玫瑰小门透出一道金色花香光束，飘出几片红玫瑰花瓣！",
      "en": "Warm sunlit rose petals drift through the keyhole of the fifteen-inch door!"
    },
    "tears_pool": {
      "yue": "噗通！亮藍水彩眼淚池盪開一圈亮晶晶的水紋泡泡！",
      "cmn": "噗通！亮蓝水彩眼泪池荡开一圈亮晶晶的水纹泡泡！",
      "en": "Splash! Bright sparkling ripples spread across the watercolor Pool of Tears!"
    },
    "dodo_bird": {
      "yue": "渡渡鳥神氣地拍拍翅膀轉了一圈，開心喊著：「人人都有獎！」",
      "cmn": "渡渡鸟神气地拍拍翅膀转了一圈，开心喊着：「人人都有奖！」",
      "en": "The solemn Dodo flaps his wings proudly: 'Everybody has won, and all must have prizes!'"
    },
    "giant_mushroom": {
      "yue": "彩點大蘑菇一彈一彈，飄出一串閃閃發亮的彩色魔法泡泡！",
      "cmn": "彩点大蘑菇一弹一弹，飘出一串闪闪发亮的彩色魔法泡泡！",
      "en": "The giant spotted mushroom bounces and floats up shimmering colorful magic bubbles!"
    },
    "blue_caterpillar": {
      "yue": "鮮藍毛蟲悠閒地吹出一個大大的七彩發光魔法泡泡圈！",
      "cmn": "鲜蓝毛虫悠闲地吹出一个大大的七彩发光魔法泡泡圈！",
      "en": "The blue Caterpillar leisurely blows a big ring of rainbow magic bubbles!"
    },
    "wonder_signpost": {
      "yue": "奇特木路牌俏皮地晃了晃，指向左邊瘋帽匠與右邊三月兔的家！",
      "cmn": "奇特木路牌俏皮地晃了晃，指向左边疯帽匠与右边三月兔的家！",
      "en": "The whimsical signposts wiggle playfully toward the Hatter's and March Hare's houses!"
    },
    "cheshire_cat": {
      "yue": "柴郡貓咧嘴眨眼，閃出一道彎彎發光的可愛微笑光痕！",
      "cmn": "柴郡猫咧嘴眨眼，闪出一道弯弯发光的可爱微笑光痕！",
      "en": "The Cheshire Cat winks and leaves a glowing curved grin floating in the air!"
    },
    "mad_tea_table": {
      "yue": "彩繪茶壺蓋噗噗輕跳，冒出香甜溫暖的下午茶香氣！",
      "cmn": "彩绘茶壶盖噗噗轻跳，冒出香甜温暖的下午茶香气！",
      "en": "The painted teapot lid jiggles merrily with sweet, cozy afternoon tea steam!"
    },
    "six_clock_watch": {
      "yue": "叮噹！巨型懷錶指針晃了晃，依然頑皮地指回下午六點鐘！",
      "cmn": "叮当！巨型怀表指针晃了晃，依然顽皮地指回下午六点钟！",
      "en": "Ding! The giant pocket watch hands wiggle and snap right back to six o'clock!"
    },
    "trunk_secret_door": {
      "yue": "大樹幹上的神秘小門微微開啟一條縫，透出長廊的暖金燈火！",
      "cmn": "大树干上的神秘小门微微开启一条缝，透出长廊的暖金灯火！",
      "en": "The secret tree-trunk door creaks open a crack, glowing with the hall's golden lamps!"
    },
    "rose_tree": {
      "yue": "玫瑰樹輕輕搖曳，刷刷飄落白與紅交織的水彩玫瑰花瓣！",
      "cmn": "玫瑰树轻轻摇曳，刷刷飘落白与红交织的水彩玫瑰花瓣！",
      "en": "The rose-tree rustles softly, scattering hand-painted white and crimson petals!"
    },
    "giant_flowerpot": {
      "yue": "大赤陶花盆裡偷偷探出三個撲克牌小腦袋，眨眨眼感激地縮了回去！",
      "cmn": "大赤陶花盆里偷偷探出三个扑克牌小脑袋，眨眨眼感激地缩了回去！",
      "en": "Three little playing-card gardeners peek out of the flowerpot, wink gratefully, and duck back in!"
    },
    "flamingo_croquet": {
      "yue": "粉紅鶴歪頭眨眨眼，圓滾滾的小刺蝟咕嚕滾了一小圈！",
      "cmn": "粉红鹤歪头眨眨眼，圆滚滚的小刺猬咕噜滚了一小圈！",
      "en": "The pink flamingo tilts its head with a blink while the plump hedgehog rolls a happy circle!"
    },
    "jam_tarts_tray": {
      "yue": "法庭大桌上的果醬餡餅閃出香甜暖金星光，看起來美味極了！",
      "cmn": "法庭大桌上的果酱馅饼闪出香甜暖金星光，看起来美味极了！",
      "en": "The tray of sweet jam tarts sparkles warmly on the grand courtroom table!"
    },
    "moon_lantern": {
      "yue": "彎彎紙月亮灑下溫柔星光，願你好夢，晚安。",
      "cmn": "弯弯纸月亮洒下温柔星光，愿你好梦，晚安。",
      "en": "The crescent paper moon showers gentle starlight. Sweet dreams and goodnight."
    }
  },
  "scenes": [
    {
      "id": "scene_0",
      "durationSec": 58.05,
      "bgmMood": "meadow",
      "interactionMode": "normal",
      "stage": {
        "yue": "一・平靜日常",
        "cmn": "一・平静日常",
        "en": "I · Ordinary World"
      },
      "chapterLabel": {
        "yue": "第一章・河岸邊的夏日白日夢",
        "cmn": "第一章・河岸边的夏日白日梦",
        "en": "Chapter 1 · Daydreams by the Riverbank"
      },
      "camera": {
        "x": -21.8,
        "y": 10.8,
        "z": 13.8,
        "lookX": -22.0,
        "lookY": 1.35,
        "lookZ": -0.2
      },
      "portraitCamera": {
        "x": -21.9,
        "y": 8.4,
        "z": 10.6,
        "lookX": -22.1,
        "lookY": 1.45,
        "lookZ": 0.4
      },
      "lighting": {
        "skyTop": "#f6e5be",
        "skyBottom": "#fdf4e1",
        "fog": "#f4e7cd",
        "sunColor": "#fff1cc",
        "sunIntensity": 1.56,
        "sunPos": [
          -14,
          24,
          14
        ],
        "ambientColor": "#ecdab8",
        "ambientIntensity": 0.92,
        "windowGlow": 0.14,
        "starsOpacity": 0
      },
      "unlockZones": [
        0
      ],
      "sceneState": {
        "aliceZone": 0,
        "alicePos": {
          "x": -22.6,
          "y": 0,
          "z": 0.8,
          "rotY": 0.18
        },
        "aliceScale": 1.0,
        "alicePose": "sit_bored",
        "sisterVisible": true,
        "dinahVisible": true,
        "rabbitMode": "hidden",
        "hallDoorOpen": false,
        "hallKeyOnTable": true,
        "hallDoorLocked": true,
        "hallItemsMode": "full",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch1_cutscene_daydream",
        "type": "puppet",
        "sceneKey": "ch1_riverbank_daydream",
        "triggerPhrase": "愛麗絲一邊輕輕摸住懷入面瞇埋眼瞓緊覺嘅小花貓黛娜",
        "endPhrase": "暖暖嘅陽光曬喺草地上",
        "title": {
          "yue": "第一章・懷抱黛娜與夏日白日夢",
          "cmn": "第一章・怀抱黛娜与夏日白日梦",
          "en": "Chapter 1 · Dinah & Summer Daydreams"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.4,
            "caption": {
              "yue": "愛麗絲溫柔撫摸懷中打盹的小花貓黛娜",
              "cmn": "爱丽丝温柔抚摸怀中打盹的小花猫黛娜",
              "en": "Gently Stroking Drowsy Kitten Dinah"
            }
          },
          {
            "from": 0.4,
            "to": 0.75,
            "caption": {
              "yue": "微風拂過白色雛菊草地・想編美麗花環",
              "cmn": "微风拂过白色雏菊草地・想编美丽花环",
              "en": "Breezy Daisy Meadow Daydreams"
            }
          },
          {
            "from": 0.75,
            "to": 1.0,
            "caption": {
              "yue": "暖陽輕灑眼簾・慢慢合眼進入白日夢",
              "cmn": "暖阳轻洒眼帘・慢慢合眼进入白日梦",
              "en": "Warm Sunlight & Sleepy Eyes"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch1_post_sleepy",
            "type": "alice_drowsy"
          }
        ],
        "triggerAt": 0.575,
        "endAt": 0.885
      },
      "cues": [
        {
          "eventId": "ch1_peek_book",
          "type": "alice_peek_book",
          "sfx": "soft_chime",
          "triggerPhrase": "偷偷望咗一眼家姐睇緊嗰本厚厚嘅書",
          "at": 0.24
        },
        {
          "eventId": "ch1_drowsy_sun",
          "type": "alice_drowsy",
          "sfx": "soft_chime",
          "triggerPhrase": "暖暖嘅陽光曬喺草地上",
          "at": 0.885
        }
      ],
      "subtitle": {
        "yue": "一個陽光溫暖的夏日午後，小女孩愛麗絲坐在青草綿軟的河岸樹蔭下，靠在姐姐身旁，覺得有些無聊。她偷偷瞄了一眼姐姐正在讀的厚書，發現裡面既沒有插畫，也沒有有趣的對話，忍不住輕輕嘆了口氣：「一本沒有圖畫、也沒有對話的書，究竟有什麼意思呀？」愛麗絲一邊溫柔地撫摸懷裡打盹的小貓黛娜，一邊望著微風輕拂的雛菊草地，心想著要不要起身採些小花，編一條漂亮的花環。陽光暖暖地照在草地上，讓她的眼皮漸漸沉了下來。",
        "cmn": "一个阳光温暖的夏日午后，小女孩爱丽丝坐在青草绵软的河岸树荫下，靠在姐姐身旁，觉得有些无聊。她偷偷瞄了一眼姐姐正在读的厚书，发现里面既没有插画，也没有有趣的对话，忍不住轻轻叹了口气：「一本没有图画、也没有对话的书，究竟有什么意思呀？」爱丽丝一边温柔地抚摸怀里打盹的小猫黛娜，一边望着微风轻拂的雏菊草地，心想着要不要起身采些小花，编一条漂亮的花环。阳光暖暖地照在草地上，让她的眼皮渐渐沉了下来。",
        "en": "On a warm, golden summer afternoon, little Alice sat on the soft grassy riverbank beside her sister, growing rather sleepy and bored. She peeked into the thick book her sister was reading, but it had no pictures and no conversations at all. \"What is the use of a book,\" thought Alice, \"without pictures or conversations?\" Gently stroking her drowsy kitten Dinah, she gazed across the sunny meadow of daisies, wondering if she should weave a daisy-chain as the warm breeze drifted softly by."
      },
      "narration": {
        "yue": "喺一個陽光暖笠笠嘅夏日下晝，細路女愛麗絲坐喺青草軟綿綿嘅河邊樹蔭下，挨住家姐身邊，覺得有啲悶。佢偷偷望咗一眼家姐睇緊嗰本厚厚嘅書，發現入面又冇圖畫，又冇得意嘅對話，忍唔住輕輕嘆咗口氣話：「一本冇圖畫又冇對話嘅書，到底有咩好玩呀？」愛麗絲一邊輕輕摸住懷入面瞇埋眼瞓緊覺嘅小花貓黛娜，一邊望住微風吹過嘅小花草地，心諗好唔好起身摘啲白色小花，編一條靚靚嘅花環。暖暖嘅陽光曬喺草地上，令佢嘅眼皮慢慢覺得好重。",
        "cmn": "一个阳光温暖的夏日午后，小女孩爱丽丝坐在青草绵软的河岸树荫下，靠在姐姐身旁，觉得有些无聊。她偷偷瞄了一眼姐姐正在读的厚书，发现里面既没有插画，也没有有趣的对话，忍不住轻轻叹了口气：「一本没有图画、也没有对话的书，究竟有什么意思呀？」爱丽丝一边温柔地抚摸怀里打盹的小猫黛娜，一边望着微风轻拂的雏菊草地，心想着要不要起身采些小花，编一条漂亮的花环。阳光暖暖地照在草地上，让她的眼皮渐渐沉了下来。",
        "en": "On a warm, golden summer afternoon, little Alice sat on the soft grassy riverbank beside her sister, growing rather sleepy and bored. She peeked into the thick book her sister was reading, but it had no pictures and no conversations at all. \"What is the use of a book,\" thought Alice, \"without pictures or conversations?\" Gently stroking her drowsy kitten Dinah, she gazed across the sunny meadow of daisies, wondering if she should weave a daisy-chain as the warm breeze drifted softly by."
      },
      "interactables": [
        "river_willow",
        "daisy_patch",
        "dinah_cat"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 42.02,
          "cutscene": {
            "eventId": "ch1_cutscene_daydream",
            "startSec": 24.02,
            "endSec": 36.3
          },
          "cues": [
            {
              "eventId": "ch1_peek_book",
              "type": "alice_peek_book",
              "sfx": "soft_chime",
              "triggerPhrase": "偷偷瞄了一眼姐姐正在读的厚书",
              "atSec": 24.02
            },
            {
              "eventId": "ch1_drowsy_sun",
              "type": "alice_drowsy",
              "sfx": "soft_chime",
              "triggerPhrase": "阳光暖暖地照在草地上",
              "atSec": 36.3
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 33.65,
          "cutscene": {
            "eventId": "ch1_cutscene_daydream",
            "startSec": 22.54,
            "endSec": 32.85
          },
          "cues": [
            {
              "eventId": "ch1_peek_book",
              "type": "alice_peek_book",
              "sfx": "soft_chime",
              "triggerPhrase": "She peeked into the thick book",
              "atSec": 9.63
            },
            {
              "eventId": "ch1_drowsy_sun",
              "type": "alice_drowsy",
              "sfx": "soft_chime",
              "triggerPhrase": "as the warm breeze drifted softly by",
              "atSec": 31.11
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 58.05,
          "cutscene": {
            "eventId": "ch1_cutscene_daydream",
            "startSec": 33.2,
            "endSec": 44.7
          },
          "cues": [
            {
              "eventId": "ch1_peek_book",
              "type": "alice_peek_book",
              "sfx": "soft_chime",
              "triggerPhrase": "偷偷望咗一眼家姐睇緊嗰本厚厚嘅書",
              "atSec": 13.5
            },
            {
              "eventId": "ch1_drowsy_sun",
              "type": "alice_drowsy",
              "sfx": "soft_chime",
              "triggerPhrase": "暖暖嘅陽光曬喺草地上",
              "atSec": 51.0
            }
          ]
        }
      }
    },
    {
      "id": "scene_1",
      "durationSec": 56.67,
      "bgmMood": "meadow",
      "interactionMode": "normal",
      "stage": {
        "yue": "二・觸發啟程",
        "cmn": "二・触发启程",
        "en": "II · Call to Adventure"
      },
      "chapterLabel": {
        "yue": "第二章・穿背心的白兔先生",
        "cmn": "第二章・穿背心的白兔先生",
        "en": "Chapter 2 · The White Rabbit in a Waistcoat"
      },
      "camera": {
        "x": -20.5,
        "y": 10.6,
        "z": 14.0,
        "lookX": -20.5,
        "lookY": 1.25,
        "lookZ": 0.2
      },
      "portraitCamera": {
        "x": -20.0,
        "y": 8.2,
        "z": 10.8,
        "lookX": -20.0,
        "lookY": 1.35,
        "lookZ": 0.4
      },
      "lighting": {
        "skyTop": "#f5e3b8",
        "skyBottom": "#fdf3dc",
        "fog": "#f3e5c7",
        "sunColor": "#ffefc2",
        "sunIntensity": 1.6,
        "sunPos": [
          -10,
          24,
          14
        ],
        "ambientColor": "#ecdab6",
        "ambientIntensity": 0.92,
        "windowGlow": 0.16,
        "starsOpacity": 0
      },
      "unlockZones": [
        0
      ],
      "sceneState": {
        "aliceZone": 0,
        "alicePos": {
          "x": -22.4,
          "y": 0,
          "z": 0.8,
          "rotY": 0.45
        },
        "aliceScale": 1.0,
        "alicePose": "drowsy",
        "sisterVisible": true,
        "dinahVisible": true,
        "rabbitMode": "hidden",
        "hallDoorOpen": false,
        "hallKeyOnTable": true,
        "hallDoorLocked": true,
        "hallItemsMode": "full",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch2_cutscene_fall",
        "type": "puppet",
        "sceneKey": "ch2_rabbit_hole_fall",
        "triggerPhrase": "噗通一聲，佢竟然喺一個掛滿書架、地圖同果醬樽嘅深井入面",
        "endRatio": 0.98,
        "title": {
          "yue": "第二章・深井裡如羽毛般緩緩飄落",
          "cmn": "第二章・深井里如羽毛般缓缓飘落",
          "en": "Chapter 2 · Floating Down the Rabbit-Hole"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.25,
            "caption": {
              "yue": "愛麗絲輕盈飄入深井・裙襬如紙傘張開",
              "cmn": "爱丽丝轻盈飘入深井・裙摆如纸伞张开",
              "en": "Floating Gently Into the Deep Well"
            }
          },
          {
            "from": 0.25,
            "to": 0.78,
            "caption": {
              "yue": "書架、地圖與果醬罐緩緩滑過身旁",
              "cmn": "书架、地图与果酱罐缓缓滑过身旁",
              "en": "Bookshelves, Maps & Marmalade Jars"
            }
          },
          {
            "from": 0.78,
            "to": 1.0,
            "caption": {
              "yue": "暖黃柔光浮現・安全落到乾樹葉堆上",
              "cmn": "暖黄柔光浮现・安全落到干树叶堆上",
              "en": "Landing Softly on Dry Leaves"
            }
          }
        ],
        "triggerAt": 0.831,
        "endAt": 0.98
      },
      "cues": [
        {
          "eventId": "ch2_rabbit_enter",
          "type": "rabbit_dash",
          "sfx": "pop",
          "triggerPhrase": "一隻有對粉紅色眼仔嘅可愛白兔，竟然著住件整整齊齊嘅紅色背心",
          "at": 0.056
        },
        {
          "eventId": "ch2_rabbit_watch",
          "type": "rabbit_check_watch",
          "sfx": "clock_tick",
          "triggerPhrase": "哎呀！哎呀！我就快遲到喇",
          "at": 0.433
        },
        {
          "eventId": "ch2_alice_chase",
          "type": "alice_chase_rabbit",
          "sfx": "sparkle",
          "triggerPhrase": "充滿好奇心嘅愛麗絲即刻跳起身，沿住草地一路追上去",
          "at": 0.563
        },
        {
          "eventId": "ch2_dive_hole",
          "type": "dive_rabbit_hole",
          "sfx": "soft_chime",
          "triggerPhrase": "愛麗絲諗都唔諗就跟住鑽入去",
          "at": 0.766
        }
      ],
      "subtitle": {
        "yue": "就在愛麗絲快要睡著的時候，一隻有著粉紅眼睛的可愛白兔，竟然穿著整齊的紅背心，急匆匆地從她眼前跑了過去！更令愛麗絲驚訝的是，白兔一邊奔跑，一邊從背心口袋裡掏出一塊閃亮的懷錶，著急地大叫：「天啊！天啊！我快要遲到了！」從來沒見過穿背心還會看錶的兔子，好奇心滿滿的愛麗絲立刻跳起身，沿著草地一路追了上去。只見白兔一溜煙鑽進樹籬底下的大兔子洞，愛麗絲想都沒想便跟著鑽了進去——噗通一聲，她竟然在一個掛滿書架、地圖與果醬罐的深井裡，像羽毛般緩緩飄落下去！",
        "cmn": "就在爱丽丝快要睡着的时候，一只有着粉红眼睛的可爱白兔，竟然穿着整齐的红背心，急匆匆地从她眼前跑了过去！更令爱丽丝惊讶的是，白兔一边奔跑，一边从背心口袋里掏出一块闪亮的怀表，着急地大叫：「天啊！天啊！我快要迟到了！」从来没见过穿背心还会看表的兔子，好奇心满满的爱丽丝立刻跳起身，沿着草地一路追了上去。只见白兔一溜烟钻进树篱底下的大兔子洞，爱丽丝想都没想便跟着钻了进去——噗通一声，她竟然在一个挂满书架、地图与果酱罐的深井里，像羽毛般缓缓飘落下去！",
        "en": "Just as Alice was drifting off to sleep, a fluffy White Rabbit with pink eyes dashed right past her wearing a tidy red waistcoat! To her utter amazement, the rabbit pulled a gleaming pocket watch from his waistcoat pocket and cried out, \"Oh dear! Oh dear! I shall be too late!\" Never having seen a rabbit with a pocket watch before, curious Alice sprang to her feet and chased him across the meadow. She watched him pop down a large rabbit-hole under the hedge, and in she went after him—floating gently like a feather down a deep well lined with bookshelves, maps, and jars of marmalade!"
      },
      "narration": {
        "yue": "就喺愛麗絲就快瞓著嘅時候，一隻有對粉紅色眼仔嘅可愛白兔，竟然著住件整整齊齊嘅紅色背心，急急腳咁喺佢眼前跑過去！最令愛麗絲驚訝嘅係，隻白兔一邊跑，一邊喺背心衫袋入面拎出一個閃令令嘅懷錶，好心急咁大叫：「哎呀！哎呀！我就快遲到喇！」從來未見過著背心又會睇錶嘅兔仔，充滿好奇心嘅愛麗絲即刻跳起身，沿住草地一路追上去。點知隻白兔一轉眼就鑽咗入樹叢下面個大兔仔窿，愛麗絲諗都唔諗就跟住鑽入去——噗通一聲，佢竟然喺一個掛滿書架、地圖同果醬樽嘅深井入面，好似羽毛咁慢慢飄落去！",
        "cmn": "就在爱丽丝快要睡着的时候，一只有着粉红眼睛的可爱白兔，竟然穿着整齐的红背心，急匆匆地从她眼前跑了过去！更令爱丽丝惊讶的是，白兔一边奔跑，一边从背心口袋里掏出一块闪亮的怀表，着急地大叫：「天啊！天啊！我快要迟到了！」从来没见过穿背心还会看表的兔子，好奇心满满的爱丽丝立刻跳起身，沿着草地一路追了上去。只见白兔一溜烟钻进树篱底下的大兔子洞，爱丽丝想都没想便跟着钻了进去——噗通一声，她竟然在一个挂满书架、地图与果酱罐的深井里，像羽毛般缓缓飘落下去！",
        "en": "Just as Alice was drifting off to sleep, a fluffy White Rabbit with pink eyes dashed right past her wearing a tidy red waistcoat! To her utter amazement, the rabbit pulled a gleaming pocket watch from his waistcoat pocket and cried out, \"Oh dear! Oh dear! I shall be too late!\" Never having seen a rabbit with a pocket watch before, curious Alice sprang to her feet and chased him across the meadow. She watched him pop down a large rabbit-hole under the hedge, and in she went after him—floating gently like a feather down a deep well lined with bookshelves, maps, and jars of marmalade!"
      },
      "interactables": [
        "river_willow",
        "daisy_patch",
        "dinah_cat",
        "white_rabbit",
        "rabbit_hole"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 48.05,
          "cutscene": {
            "eventId": "ch2_cutscene_fall",
            "startSec": 39.83,
            "endSec": 47.25
          },
          "cues": [
            {
              "eventId": "ch2_rabbit_enter",
              "type": "rabbit_dash",
              "sfx": "pop",
              "triggerPhrase": "一只有着粉红眼睛的可爱白兔",
              "atSec": 10.49
            },
            {
              "eventId": "ch2_rabbit_watch",
              "type": "rabbit_check_watch",
              "sfx": "clock_tick",
              "triggerPhrase": "天啊！天啊！我快要迟到了",
              "atSec": 20.55
            },
            {
              "eventId": "ch2_alice_chase",
              "type": "alice_chase_rabbit",
              "sfx": "sparkle",
              "triggerPhrase": "好奇心满满的爱丽丝立刻跳起身",
              "atSec": 32.35
            },
            {
              "eventId": "ch2_dive_hole",
              "type": "dive_rabbit_hole",
              "sfx": "soft_chime",
              "triggerPhrase": "爱丽丝想都没想便跟着钻了进去",
              "atSec": 36.36
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 40.25,
          "cutscene": {
            "eventId": "ch2_cutscene_fall",
            "startSec": 33.4,
            "endSec": 39.45
          },
          "cues": [
            {
              "eventId": "ch2_rabbit_enter",
              "type": "rabbit_dash",
              "sfx": "pop",
              "triggerPhrase": "a fluffy White Rabbit with pink eyes",
              "atSec": 8.6
            },
            {
              "eventId": "ch2_rabbit_watch",
              "type": "rabbit_check_watch",
              "sfx": "clock_tick",
              "triggerPhrase": "Oh dear! Oh dear! I shall be too late",
              "atSec": 16.28
            },
            {
              "eventId": "ch2_alice_chase",
              "type": "alice_chase_rabbit",
              "sfx": "sparkle",
              "triggerPhrase": "curious Alice sprang to her feet",
              "atSec": 27.95
            },
            {
              "eventId": "ch2_dive_hole",
              "type": "dive_rabbit_hole",
              "sfx": "soft_chime",
              "triggerPhrase": "and in she went after him",
              "atSec": 31.62
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 56.67,
          "cutscene": {
            "eventId": "ch2_cutscene_fall",
            "startSec": 46.2,
            "endSec": 55.8
          },
          "cues": [
            {
              "eventId": "ch2_rabbit_enter",
              "type": "rabbit_dash",
              "sfx": "pop",
              "triggerPhrase": "一隻有對粉紅色眼仔嘅可愛白兔，竟然著住件整整齊齊嘅紅色背心",
              "atSec": 3.2
            },
            {
              "eventId": "ch2_rabbit_watch",
              "type": "rabbit_check_watch",
              "sfx": "clock_tick",
              "triggerPhrase": "哎呀！哎呀！我就快遲到喇",
              "atSec": 22.8
            },
            {
              "eventId": "ch2_alice_chase",
              "type": "alice_chase_rabbit",
              "sfx": "sparkle",
              "triggerPhrase": "充滿好奇心嘅愛麗絲即刻跳起身，沿住草地一路追上去",
              "atSec": 31.2
            },
            {
              "eventId": "ch2_dive_hole",
              "type": "dive_rabbit_hole",
              "sfx": "soft_chime",
              "triggerPhrase": "愛麗絲諗都唔諗就跟住鑽入去",
              "atSec": 43.2
            }
          ]
        }
      }
    },
    {
      "id": "scene_2",
      "durationSec": 85.82,
      "bgmMood": "meadow",
      "interactionMode": "normal",
      "stage": {
        "yue": "三・初入奇境",
        "cmn": "三・初入奇境",
        "en": "III · Entering Wonderland"
      },
      "chapterLabel": {
        "yue": "第三章・神秘長廊與金鑰匙",
        "cmn": "第三章・神秘长廊与金钥匙",
        "en": "Chapter 3 · The Hall of Doors & Golden Key"
      },
      "camera": {
        "x": -6.0,
        "y": 10.6,
        "z": 13.8,
        "lookX": -6.0,
        "lookY": 1.5,
        "lookZ": -0.3
      },
      "portraitCamera": {
        "x": -6.0,
        "y": 8.6,
        "z": 11.2,
        "lookX": -6.0,
        "lookY": 1.55,
        "lookZ": 0.0
      },
      "lighting": {
        "skyTop": "#3f4b78",
        "skyBottom": "#8a7899",
        "fog": "#6e6285",
        "sunColor": "#ffe6a8",
        "sunIntensity": 1.42,
        "sunPos": [
          -6,
          20,
          12
        ],
        "ambientColor": "#bfa6c4",
        "ambientIntensity": 0.94,
        "windowGlow": 0.78,
        "starsOpacity": 0.15
      },
      "unlockZones": [
        0,
        1
      ],
      "sceneState": {
        "aliceZone": 1,
        "alicePos": {
          "x": -7.4,
          "y": 0,
          "z": 1.0,
          "rotY": 0.35
        },
        "aliceScale": 1.0,
        "alicePose": "stand",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "hidden",
        "hallDoorOpen": false,
        "hallKeyOnTable": true,
        "hallDoorLocked": true,
        "hallItemsMode": "full",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch3_cutscene_shrink",
        "type": "puppet",
        "sceneKey": "ch3_shrink_key_reach",
        "triggerPhrase": "佢飲咗一啖，即刻縮細到得十吋咁高",
        "endPhrase": "好彩枱底有個寫住「食我啦」嘅提子乾小蛋糕",
        "title": {
          "yue": "第三章・縮小十吋與夠不到的金鑰匙",
          "cmn": "第三章・缩小十寸与够不到的金钥匙",
          "en": "Chapter 3 · Shrinking & Reaching for the Key"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.35,
            "caption": {
              "yue": "喝下「喝我吧」藥水・瞬間縮小成十吋高",
              "cmn": "喝下「喝我吧」药水・瞬间缩小成十寸高",
              "en": "Drinking the Potion & Shrinking Small"
            }
          },
          {
            "from": 0.35,
            "to": 0.75,
            "caption": {
              "yue": "跑到玻璃桌腳邊踮高伸手・卻摸不到金鑰匙",
              "cmn": "跑到玻璃桌脚边踮高伸手・却摸不到金钥匙",
              "en": "Tiptoeing Up Toward the Golden Key"
            }
          },
          {
            "from": 0.75,
            "to": 1.0,
            "caption": {
              "yue": "小小愛麗絲低頭苦惱・發現桌底有亮光",
              "cmn": "小小爱丽丝低头苦恼・发现桌底有亮光",
              "en": "Tiny Alice Ponders Beneath the Table"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch3_post_shrink",
            "type": "alice_shrink_ten_inch"
          }
        ],
        "triggerAt": 0.711,
        "endAt": 0.851
      },
      "cues": [
        {
          "eventId": "ch3_open_mini_door",
          "type": "hall_open_door",
          "sfx": "sparkle",
          "triggerPhrase": "愛麗絲試下打開收埋喺布簾後面、一扇得十五吋咁高嘅細門",
          "at": 0.293
        },
        {
          "eventId": "ch3_door_auto_lock",
          "type": "hall_door_auto_lock",
          "sfx": "knock",
          "triggerPhrase": "佢將條金鎖匙放返喺玻璃枱上面，點知嗰道細門「啪」一聲，自己閂埋，仲鎖實咗添",
          "at": 0.479
        },
        {
          "eventId": "ch3_bottle_appear",
          "type": "hall_bottle_glow",
          "sfx": "soft_chime",
          "triggerPhrase": "枱上面出現咗個寫住「飲我啦」嘅細玻璃樽",
          "at": 0.646
        },
        {
          "eventId": "ch3_eat_cake_grow",
          "type": "alice_eat_cake_grow",
          "sfx": "grow",
          "triggerPhrase": "好彩枱底有個寫住「食我啦」嘅提子乾小蛋糕",
          "at": 0.823
        }
      ],
      "subtitle": {
        "yue": "愛麗絲輕輕落在一堆柔軟的乾樹葉上，睜開眼一看，自己正身處一條燈火通明的長廊，四周排滿了大小不一的門，卻全都上了鎖。長廊中央有張透明玻璃小桌，上面放著一把精緻的小金鑰匙。愛麗絲試著打開藏在布簾後一扇只有十五吋高的小門，俯身往裡一望——門外竟是一座陽光燦爛、百花盛開的玫瑰花園！她把金鑰匙放回玻璃小桌上，沒想到小門「啪」的一聲自動關上，又重新鎖實了！正當她煩惱自己進不去時，桌上出現一個寫著「喝我吧」的小瓶子。她喝了一口，頓時縮小得只有十吋高，卻發現忘了先拿桌上的金鑰匙。幸好桌下有個寫著「吃我吧」的葡萄乾小蛋糕，她吃下去後，身體竟然像望遠鏡般一下子長高，頭頂都快碰到天花板了！",
        "cmn": "爱丽丝轻轻落在一堆柔软的干树叶上，睁开眼一看，自己正身处一条灯火通明的长廊，四周排满了大小不一的门，却全都上了锁。长廊中央有张透明玻璃小桌，上面放着一把精致的小金钥匙。爱丽丝试着打开藏在布帘后一扇只有十五寸高的小门，俯身往里一望——门外竟是一座阳光灿烂、百花盛开的玫瑰花园！她把金钥匙放回玻璃小桌上，没想到小门「啪」的一声自动关上，又重新锁实了！正当她烦恼自己进不去时，桌上出现一个写着「喝我吧」的小瓶子。她喝了一口，顿时缩小得只有十寸高，却发现忘了先拿桌上的金钥匙。幸好桌下有个写着「吃我吧」的葡萄干小蛋糕，她吃下去后，身体竟然像望远镜般一下子长高，头顶都快碰到天花板了！",
        "en": "Alice landed safely on a soft heap of dry leaves and found herself in a long, lamp-lit hall surrounded by locked doors. On a tiny glass table sat a dainty golden key, which unlocked a fifteen-inch door hidden behind a curtain. Peering through, she glimpsed the loveliest sunlit rose garden! She set the golden key back on the glass table, when suddenly—click!—the little door swung shut and locked itself tight again! Wishing she could fit inside, she drank from a bottle labeled \"DRINK ME\" and shrank to ten inches tall—only to realize she had left the key up on the table! Thankfully, she spied a little currant cake beneath the table marked \"EAT ME.\" One bite sent her shooting upward like a telescope until her head nearly touched the ceiling!"
      },
      "narration": {
        "yue": "愛麗絲輕輕跌落一堆軟綿綿嘅乾樹葉上面，擘大眼一望，原來自己嚟到一條燈火通明嘅長廊，四周圍排滿咗大大小小嘅門，但係全部都鎖實晒。長廊中間有張透明玻璃小枱，上面放住一條好精緻嘅小金鎖匙。愛麗絲試下打開收埋喺布簾後面、一扇得十五吋咁高嘅細門，彎低身一望——門外面竟然係一個陽光燦爛、開滿晒鮮花嘅玫瑰花園！佢將條金鎖匙放返喺玻璃枱上面，點知嗰道細門「啪」一聲，自己閂埋，仲鎖實咗添！正當佢煩惱自己入唔到去嗰陣，枱上面出現咗個寫住「飲我啦」嘅細玻璃樽。佢飲咗一啖，即刻縮細到得十吋咁高，但係竟然唔記得先拎走枱上面條金鎖匙。好彩枱底有個寫住「食我啦」嘅提子乾小蛋糕，佢食完之後，身體竟然好似望遠鏡咁一嘢拉長晒，個頭都就快頂到天花板喇！",
        "cmn": "爱丽丝轻轻落在一堆柔软的干树叶上，睁开眼一看，自己正身处一条灯火通明的长廊，四周排满了大小不一的门，却全都上了锁。长廊中央有张透明玻璃小桌，上面放着一把精致的小金钥匙。爱丽丝试着打开藏在布帘后一扇只有十五寸高的小门，俯身往里一望——门外竟是一座阳光灿烂、百花盛开的玫瑰花园！她把金钥匙放回玻璃小桌上，没想到小门「啪」的一声自动关上，又重新锁实了！正当她烦恼自己进不去时，桌上出现一个写着「喝我吧」的小瓶子。她喝了一口，顿时缩小得只有十寸高，却发现忘了先拿桌上的金钥匙。幸好桌下有个写着「吃我吧」的葡萄干小蛋糕，她吃下去后，身体竟然像望远镜般一下子长高，头顶都快碰到天花板了！",
        "en": "Alice landed safely on a soft heap of dry leaves and found herself in a long, lamp-lit hall surrounded by locked doors. On a tiny glass table sat a dainty golden key, which unlocked a fifteen-inch door hidden behind a curtain. Peering through, she glimpsed the loveliest sunlit rose garden! She set the golden key back on the glass table, when suddenly—click!—the little door swung shut and locked itself tight again! Wishing she could fit inside, she drank from a bottle labeled \"DRINK ME\" and shrank to ten inches tall—only to realize she had left the key up on the table! Thankfully, she spied a little currant cake beneath the table marked \"EAT ME.\" One bite sent her shooting upward like a telescope until her head nearly touched the ceiling!"
      },
      "interactables": [
        "glass_table",
        "rose_mini_door"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 62.02,
          "cutscene": {
            "eventId": "ch3_cutscene_shrink",
            "startSec": 43.6,
            "endSec": 51.6
          },
          "cues": [
            {
              "eventId": "ch3_open_mini_door",
              "type": "hall_open_door",
              "sfx": "sparkle",
              "triggerPhrase": "爱丽丝试着打开藏在布帘后",
              "atSec": 18.71
            },
            {
              "eventId": "ch3_door_auto_lock",
              "type": "hall_door_auto_lock",
              "sfx": "knock",
              "triggerPhrase": "她把金钥匙放回玻璃小桌上",
              "atSec": 30.21
            },
            {
              "eventId": "ch3_bottle_appear",
              "type": "hall_bottle_glow",
              "sfx": "soft_chime",
              "triggerPhrase": "桌上出现一个写着「喝我吧」的小瓶子",
              "atSec": 43.6
            },
            {
              "eventId": "ch3_eat_cake_grow",
              "type": "alice_eat_cake_grow",
              "sfx": "grow",
              "triggerPhrase": "幸好桌下有个写着「吃我吧」的葡萄干小蛋糕",
              "atSec": 51.04
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 53.11,
          "cutscene": {
            "eventId": "ch3_cutscene_shrink",
            "startSec": 41.13,
            "endSec": 49.13
          },
          "cues": [
            {
              "eventId": "ch3_open_mini_door",
              "type": "hall_open_door",
              "sfx": "sparkle",
              "triggerPhrase": "which unlocked a fifteen-inch door",
              "atSec": 16.25
            },
            {
              "eventId": "ch3_door_auto_lock",
              "type": "hall_door_auto_lock",
              "sfx": "knock",
              "triggerPhrase": "She set the golden key back on the glass table",
              "atSec": 21.16
            },
            {
              "eventId": "ch3_bottle_appear",
              "type": "hall_bottle_glow",
              "sfx": "soft_chime",
              "triggerPhrase": "she drank from a bottle labeled",
              "atSec": 41.13
            },
            {
              "eventId": "ch3_eat_cake_grow",
              "type": "alice_eat_cake_grow",
              "sfx": "grow",
              "triggerPhrase": "Thankfully, she spied a little currant cake",
              "atSec": 41.13
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 85.82,
          "cutscene": {
            "eventId": "ch3_cutscene_shrink",
            "startSec": 64.5,
            "endSec": 73.0
          },
          "cues": [
            {
              "eventId": "ch3_open_mini_door",
              "type": "hall_open_door",
              "sfx": "sparkle",
              "triggerPhrase": "愛麗絲試下打開收埋喺布簾後面、一扇得十五吋咁高嘅細門",
              "atSec": 28.5
            },
            {
              "eventId": "ch3_door_auto_lock",
              "type": "hall_door_auto_lock",
              "sfx": "knock",
              "triggerPhrase": "佢將條金鎖匙放返喺玻璃枱上面，點知嗰道細門「啪」一聲，自己閂埋，仲鎖實咗添",
              "atSec": 45.2
            },
            {
              "eventId": "ch3_bottle_appear",
              "type": "hall_bottle_glow",
              "sfx": "soft_chime",
              "triggerPhrase": "枱上面出現咗個寫住「飲我啦」嘅細玻璃樽",
              "atSec": 59.0
            },
            {
              "eventId": "ch3_eat_cake_grow",
              "type": "alice_eat_cake_grow",
              "sfx": "grow",
              "triggerPhrase": "好彩枱底有個寫住「食我啦」嘅提子乾小蛋糕",
              "atSec": 73.5
            }
          ]
        }
      }
    },
    {
      "id": "scene_3",
      "durationSec": 92.65,
      "bgmMood": "meadow",
      "interactionMode": "normal",
      "stage": {
        "yue": "三・初入奇境",
        "cmn": "三・初入奇境",
        "en": "III · Tests & Friends"
      },
      "chapterLabel": {
        "yue": "第四章・眼淚池與渡渡鳥的賽跑",
        "cmn": "第四章・眼泪池与渡渡鸟的赛跑",
        "en": "Chapter 4 · The Pool of Tears & Caucus-Race"
      },
      "camera": {
        "x": -4.6,
        "y": 11.2,
        "z": 14.4,
        "lookX": -4.6,
        "lookY": 1.25,
        "lookZ": 0.4
      },
      "portraitCamera": {
        "x": -4.8,
        "y": 9.2,
        "z": 12.0,
        "lookX": -4.6,
        "lookY": 1.35,
        "lookZ": 0.5
      },
      "lighting": {
        "skyTop": "#7eb8d6",
        "skyBottom": "#d6eef6",
        "fog": "#b7deec",
        "sunColor": "#fff3d4",
        "sunIntensity": 1.5,
        "sunPos": [
          -2,
          23,
          14
        ],
        "ambientColor": "#b4dce8",
        "ambientIntensity": 0.94,
        "windowGlow": 0.35,
        "starsOpacity": 0
      },
      "unlockZones": [
        0,
        1
      ],
      "sceneState": {
        "aliceZone": 1,
        "alicePos": {
          "x": -6.8,
          "y": 0,
          "z": 0.8,
          "rotY": 0.3
        },
        "aliceScale": 1.82,
        "alicePose": "sad",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "hidden",
        "hallDoorOpen": false,
        "hallKeyOnTable": true,
        "hallDoorLocked": true,
        "hallItemsMode": "empty",
        "tearsPoolLevel": 0.0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch4_cutscene_race",
        "type": "puppet",
        "sceneKey": "ch4_caucus_race",
        "triggerPhrase": "一臉認真嘅渡渡鳥提議舉辦一場「團團轉賽跑」",
        "endRatio": 0.97,
        "title": {
          "yue": "第四章・渡渡鳥的團團轉賽跑",
          "cmn": "第四章・渡渡鸟的团团转赛跑",
          "en": "Chapter 4 · The Dodo's Caucus-Race"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.35,
            "caption": {
              "yue": "渡渡鳥舉起手杖・沒有起點與終點的賽跑開始",
              "cmn": "渡渡鸟举起手杖・没有起点与终点的赛跑开始",
              "en": "The Dodo Starts the Caucus-Race"
            }
          },
          {
            "from": 0.35,
            "to": 0.7,
            "caption": {
              "yue": "大家甩乾水珠開心亂跑・渡渡鳥喊人人有獎",
              "cmn": "大家甩干水珠开心乱跑・渡渡鸟喊人人有奖",
              "en": "Everybody Has Won & All Must Have Prizes!"
            }
          },
          {
            "from": 0.7,
            "to": 1.0,
            "caption": {
              "yue": "愛麗絲派發口袋裡的七彩水果糖給新朋友",
              "cmn": "爱丽丝派发口袋里的七彩水果糖给新朋友",
              "en": "Sharing Sweet Candies with New Friends"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch4_post_race",
            "type": "animals_celebrate_shore"
          }
        ],
        "triggerAt": 0.66,
        "endAt": 0.97
      },
      "cues": [
        {
          "eventId": "ch4_pool_forms",
          "type": "tears_pool_rise",
          "sfx": "splash",
          "triggerPhrase": "轉眼竟然喺長廊地板積成一個深深嘅眼淚池",
          "at": 0.163
        },
        {
          "eventId": "ch4_rabbit_drops_fan",
          "type": "rabbit_drop_fan",
          "sfx": "pop",
          "triggerPhrase": "慌忙之間跌低咗對白手套同埋一把小摺扇",
          "at": 0.343
        },
        {
          "eventId": "ch4_shrink_splash",
          "type": "alice_fan_splash",
          "sfx": "splash",
          "triggerPhrase": "噗通一聲跌咗落自己個眼淚池入面",
          "at": 0.47
        },
        {
          "eventId": "ch4_animals_swim",
          "type": "animals_swim_ashore",
          "sfx": "soft_chime",
          "triggerPhrase": "池水入面仲有小老鼠、渡渡鳥、小鴨仔同埋小鸚鵡，大家一齊撐水游上岸",
          "at": 0.518
        }
      ],
      "subtitle": {
        "yue": "變得太高大的愛麗絲既無法穿過玫瑰小門，又不知道該怎麼恢復原狀，委屈得哭了起來。誰知道她流下的大滴眼淚，轉眼竟在長廊地板匯成了一個深深的眼淚池！這時白兔先生又匆匆跑進來，看見高大的愛麗絲嚇了一大跳，急忙逃走，慌亂間掉了白手套和一把小摺扇。愛麗絲拾起扇子輕輕一搧，身體竟又迅速縮小，噗通一聲掉進了自己的眼淚池裡！池水裡還有小老鼠、渡渡鳥、小鴨子和小鸚鵡，大家手划著水一起游上岸。為了把濕答答的羽毛和衣裙弄乾，一本正經的渡渡鳥提議舉辦「團團轉賽跑」，沒有起點也沒有終點，大家想跑就跑、想停就停。半小時後渡渡鳥宣布比賽結束，高喊：「每個人都贏了，通通都有獎！」愛麗絲笑著從口袋裡掏出一把水果糖，開心地分給了每一位可愛的新朋友。",
        "cmn": "变得太高大的爱丽丝既无法穿过玫瑰小门，又不知道该怎么恢复原状，委屈得哭了起来。谁知道她流下的大滴眼泪，转眼竟在长廊地板汇成了一个深深的眼泪池！这时白兔先生又匆匆跑进来，看见高大的爱丽丝吓了一大跳，急忙逃走，慌乱间掉了白手套和一把小折扇。爱丽丝拾起扇子轻轻一扇，身体竟又迅速缩小，噗通一声掉进了自己的眼泪池里！池水里还有小老鼠、渡渡鸟、小鸭子和小鹦鹉，大家手划着水一起游上岸。为了把湿答答的羽毛和衣裙弄干，一本正经的渡渡鸟提议举办「团团转赛跑」，没有起点也没有终点，大家想跑就跑、想停就停。半小时后渡渡鸟宣布比赛结束，高喊：「每个人都赢了，通通都有奖！」爱丽丝笑着从口袋里掏出一把水果糖，开心地分给了每一位可爱的新朋友。",
        "en": "Too tall to reach the little garden door, Alice burst into giant tears that soon flooded the hall into a deep Pool of Tears! Just then the White Rabbit hurried back, gave a startled jump at seeing her, and scurried away, dropping his white kid gloves and a dainty fan. As Alice fanned herself, she shrank rapidly and splash—fell right into her own salty pool! Alongside a Mouse, a Dodo, a Duck, and a Lory, she swam ashore. To help everyone dry off, the solemn Dodo organized a \"Caucus-Race\" with no start and no finish. When the Dodo called time, he proudly declared, \"Everybody has won, and all must have prizes!\" Alice laughed and shared sweet candies from her pocket with every single friend."
      },
      "narration": {
        "yue": "變得太高大嘅愛麗絲既行唔過道玫瑰細門，又唔知點樣先可以變返原本咁大，委屈到喊起上嚟。點知佢流落嚟嘅大大滴眼淚，轉眼竟然喺長廊地板積成一個深深嘅眼淚池！就喺依個時候，白兔先生又急急腳跑入嚟，見到高高大大嘅愛麗絲嚇到跳起，即刻轉身走人，慌忙之間跌低咗對白手套同埋一把小摺扇。愛麗絲執起把扇輕輕一撥，身體竟然又好快咁縮返細，噗通一聲跌咗落自己個眼淚池入面！池水入面仲有小老鼠、渡渡鳥、小鴨仔同埋小鸚鵡，大家一齊撐水游上岸。為咗整乾濕漉漉嘅羽毛同埋條裙，一臉認真嘅渡渡鳥提議舉辦一場「團團轉賽跑」，冇起點又冇終點，大家想跑就跑、想停就停。跑咗一輪之後，渡渡鳥宣佈比賽完結，大聲話：「每一個人都贏咗，全部都有獎！」愛麗絲笑住喺衫袋入面拎出一把水果糖，開開心心咁派晒畀每一位得意嘅新朋友。",
        "cmn": "变得太高大的爱丽丝既无法穿过玫瑰小门，又不知道该怎么恢复原状，委屈得哭了起来。谁知道她流下的大滴眼泪，转眼竟在长廊地板汇成了一个深深的眼泪池！这时白兔先生又匆匆跑进来，看见高大的爱丽丝吓了一大跳，急忙逃走，慌乱间掉了白手套和一把小折扇。爱丽丝拾起扇子轻轻一扇，身体竟又迅速缩小，噗通一声掉进了自己的眼泪池里！池水里还有小老鼠、渡渡鸟、小鸭子和小鹦鹉，大家手划着水一起游上岸。为了把湿答答的羽毛和衣裙弄干，一本正经的渡渡鸟提议举办「团团转赛跑」，没有起点也没有终点，大家想跑就跑、想停就停。半小时后渡渡鸟宣布比赛结束，高喊：「每个人都赢了，通通都有奖！」爱丽丝笑着从口袋里掏出一把水果糖，开心地分给了每一位可爱的新朋友。",
        "en": "Too tall to reach the little garden door, Alice burst into giant tears that soon flooded the hall into a deep Pool of Tears! Just then the White Rabbit hurried back, gave a startled jump at seeing her, and scurried away, dropping his white kid gloves and a dainty fan. As Alice fanned herself, she shrank rapidly and splash—fell right into her own salty pool! Alongside a Mouse, a Dodo, a Duck, and a Lory, she swam ashore. To help everyone dry off, the solemn Dodo organized a \"Caucus-Race\" with no start and no finish. When the Dodo called time, he proudly declared, \"Everybody has won, and all must have prizes!\" Alice laughed and shared sweet candies from her pocket with every single friend."
      },
      "interactables": [
        "glass_table",
        "tears_pool",
        "dodo_bird"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 68.83,
          "cutscene": {
            "eventId": "ch4_cutscene_race",
            "startSec": 54.68,
            "endSec": 66.18
          },
          "cues": [
            {
              "eventId": "ch4_pool_forms",
              "type": "tears_pool_rise",
              "sfx": "splash",
              "triggerPhrase": "转眼竟在长廊地板汇成了一个深深的眼泪池",
              "atSec": 15.29
            },
            {
              "eventId": "ch4_rabbit_drops_fan",
              "type": "rabbit_drop_fan",
              "sfx": "pop",
              "triggerPhrase": "慌乱间掉了白手套和一把小折扇",
              "atSec": 26.37
            },
            {
              "eventId": "ch4_shrink_splash",
              "type": "alice_fan_splash",
              "sfx": "splash",
              "triggerPhrase": "噗通一声掉进了自己的眼泪池里",
              "atSec": 34.48
            },
            {
              "eventId": "ch4_animals_swim",
              "type": "animals_swim_ashore",
              "sfx": "soft_chime",
              "triggerPhrase": "池水里还有小老鼠、渡渡鸟",
              "atSec": 34.48
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 52.42,
          "cutscene": {
            "eventId": "ch4_cutscene_race",
            "startSec": 39.65,
            "endSec": 51.15
          },
          "cues": [
            {
              "eventId": "ch4_pool_forms",
              "type": "tears_pool_rise",
              "sfx": "splash",
              "triggerPhrase": "soon flooded the hall into a deep Pool of Tears",
              "atSec": 8.9
            },
            {
              "eventId": "ch4_rabbit_drops_fan",
              "type": "rabbit_drop_fan",
              "sfx": "pop",
              "triggerPhrase": "dropping his white kid gloves and a dainty fan",
              "atSec": 18.76
            },
            {
              "eventId": "ch4_shrink_splash",
              "type": "alice_fan_splash",
              "sfx": "splash",
              "triggerPhrase": "fell right into her own salty pool",
              "atSec": 26.02
            },
            {
              "eventId": "ch4_animals_swim",
              "type": "animals_swim_ashore",
              "sfx": "soft_chime",
              "triggerPhrase": "Alongside a Mouse, a Dodo",
              "atSec": 26.02
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 92.65,
          "cutscene": {
            "eventId": "ch4_cutscene_race",
            "startSec": 62.2,
            "endSec": 74.2
          },
          "cues": [
            {
              "eventId": "ch4_pool_forms",
              "type": "tears_pool_rise",
              "sfx": "splash",
              "triggerPhrase": "轉眼竟然喺長廊地板積成一個深深嘅眼淚池",
              "atSec": 15.5
            },
            {
              "eventId": "ch4_rabbit_drops_fan",
              "type": "rabbit_drop_fan",
              "sfx": "pop",
              "triggerPhrase": "慌忙之間跌低咗對白手套同埋一把小摺扇",
              "atSec": 31.0
            },
            {
              "eventId": "ch4_shrink_splash",
              "type": "alice_fan_splash",
              "sfx": "splash",
              "triggerPhrase": "噗通一聲跌咗落自己個眼淚池入面",
              "atSec": 43.2
            },
            {
              "eventId": "ch4_animals_swim",
              "type": "animals_swim_ashore",
              "sfx": "soft_chime",
              "triggerPhrase": "池水入面仲有小老鼠、渡渡鳥、小鴨仔同埋小鸚鵡，大家一齊撐水游上岸",
              "atSec": 47.2
            }
          ]
        }
      }
    },
    {
      "id": "scene_4",
      "durationSec": 94.58,
      "bgmMood": "meadow",
      "interactionMode": "normal",
      "stage": {
        "yue": "三・初入奇境",
        "cmn": "三・初入奇境",
        "en": "III · Advice in the Woods"
      },
      "chapterLabel": {
        "yue": "第五章・蘑菇上的藍毛蟲",
        "cmn": "第五章・蘑菇上的蓝毛虫",
        "en": "Chapter 5 · Advice from a Blue Caterpillar"
      },
      "camera": {
        "x": 8.6,
        "y": 10.6,
        "z": 13.8,
        "lookX": 8.6,
        "lookY": 1.45,
        "lookZ": -0.2
      },
      "portraitCamera": {
        "x": 8.8,
        "y": 8.8,
        "z": 11.4,
        "lookX": 8.8,
        "lookY": 1.55,
        "lookZ": 0.0
      },
      "lighting": {
        "skyTop": "#86c8a8",
        "skyBottom": "#e5f5d8",
        "fog": "#c7e6cf",
        "sunColor": "#fff5ce",
        "sunIntensity": 1.52,
        "sunPos": [
          10,
          24,
          14
        ],
        "ambientColor": "#b4dbb8",
        "ambientIntensity": 0.94,
        "windowGlow": 0.28,
        "starsOpacity": 0
      },
      "unlockZones": [
        0,
        1,
        2
      ],
      "sceneState": {
        "aliceZone": 2,
        "alicePos": {
          "x": 3.4,
          "y": 0,
          "z": 1.2,
          "rotY": 0.45
        },
        "aliceScale": 0.65,
        "alicePose": "walk",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "hidden",
        "hallDoorOpen": false,
        "hallKeyOnTable": true,
        "hallDoorLocked": true,
        "hallItemsMode": "empty",
        "tearsPoolLevel": 0.25,
        "animalsMode": "shore",
        "caterpillarMode": "mushroom",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch5_cutscene_mushroom",
        "type": "puppet",
        "sceneKey": "ch5_mushroom_size_adjust",
        "triggerPhrase": "愛麗絲小心翼翼咁喺蘑菇兩邊各摘咗一小塊",
        "endRatio": 0.97,
        "title": {
          "yue": "第五章・剛剛好、最舒服的高度",
          "cmn": "第五章・刚刚好、最舒服的高度",
          "en": "Chapter 5 · Just the Right Height"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.35,
            "caption": {
              "yue": "先輕咬一口「變矮」蘑菇・俏皮縮低一截",
              "cmn": "先轻咬一口「变矮」蘑菇・俏皮缩低一截",
              "en": "Nibbling the Shorter Side"
            }
          },
          {
            "from": 0.35,
            "to": 0.7,
            "caption": {
              "yue": "再輕咬一口「變高」蘑菇・長回最舒服的高度",
              "cmn": "再轻咬一口「变高」蘑菇・长回最舒服的高度",
              "en": "Growing Back to Just the Right Size"
            }
          },
          {
            "from": 0.7,
            "to": 1.0,
            "caption": {
              "yue": "收好蘑菇小塊・滿懷信心繼續出發",
              "cmn": "收好蘑菇小块・满怀信心继续出发",
              "en": "Tucking the Mushroom Away with a Smile"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch5_post_size",
            "type": "alice_normal_size_forest"
          }
        ],
        "triggerAt": 0.827,
        "endAt": 0.97
      },
      "cues": [
        {
          "eventId": "ch5_walk_to_forest",
          "type": "alice_walk_to_mushroom",
          "sfx": "soft_chime",
          "triggerPhrase": "愛麗絲沿住岸邊條小路一路向前行",
          "at": 0.048
        },
        {
          "eventId": "ch5_magic_bubbles",
          "type": "caterpillar_magic_bubbles",
          "sfx": "bubble",
          "triggerPhrase": "正悠閒咁吹出一圈又一圈閃閃發亮嘅彩色魔法泡泡",
          "at": 0.348
        },
        {
          "eventId": "ch5_mushroom_sides",
          "type": "mushroom_glow_sides",
          "sfx": "chime",
          "triggerPhrase": "依朵蘑菇嘅一邊會令妳變高，另一邊就會令妳變矮",
          "at": 0.717
        }
      ],
      "subtitle": {
        "yue": "告別眼淚池的動物朋友後，愛麗絲沿著岸邊的小路一路向前走，漸漸走進一片夢幻而靜謐的森林，心裡仍惦記著那座美麗的玫瑰花園。沒走多遠，她看見一朵跟自己一樣高的大蘑菇，踮起腳尖往上一看，上面竟端坐著一條亮藍色的毛蟲，正悠閒地吹出一圈又一圈閃閃發亮的彩色魔法泡泡。藍毛蟲慢條斯理地問道：「請問，妳是誰呀？」愛麗絲搔了搔頭，有些困惑地回答：「我早上出門時還知道自己是誰，可是今天變大變小好多次，現在我都快認不出自己了。」藍毛蟲聽完，語氣平靜地指點她：「這朵蘑菇的一邊會讓妳長高，另一邊會讓妳變矮。」說完便慢悠悠地滑進草叢裡。愛麗絲小心地從蘑菇兩邊各掰下一小塊，輪流輕輕咬了一點，終於把身體調整到剛剛好、最舒服的高度，滿懷信心地繼續踏上旅程。",
        "cmn": "告别眼泪池的动物朋友后，爱丽丝沿着岸边的小路一路向前走，渐渐走进一片梦幻而静谧的森林，心里仍惦记着那座美丽的玫瑰花园。没走多远，她看见一朵跟自己一样高的大蘑菇，踮起脚尖往上一看，上面竟端坐着一条亮蓝色的毛虫，正悠闲地吹出一圈又一圈闪闪发亮的彩色魔法泡泡。蓝毛虫慢条斯理地问道：「请问，你是谁呀？」爱丽丝搔了搔头，有些困惑地回答：「我早上出门时还知道自己是谁，可是今天变大变小好多次，现在我都快认不出自己了。」蓝毛虫听完，语气平静地指点她：「这朵蘑菇的一边会让你长高，另一边会让你变矮。」说完便慢悠悠地滑进草丛里。爱丽丝小心地从蘑菇两边各掰下一小块，轮流轻轻咬了一点，终于把身体调整到刚刚好、最舒服的高度，满怀信心地继续踏上旅程。",
        "en": "Bidding farewell to her poolside friends, Alice followed a little path along the shore until she wandered into a dreamy, quiet forest, still hoping to find that lovely rose garden. Soon she came upon a giant mushroom as tall as herself, where a bright blue Caterpillar sat lazily blowing ring after ring of shimmering, colorful magic bubbles. \"Who are you?\" asked the Caterpillar unhurriedly. Alice sighed, \"I knew who I was when I got up this morning, sir, but I have changed size so many times today that I can hardly tell anymore.\" Calmly, the Caterpillar offered his advice: \"One side will make you grow taller, and the other side will make you grow shorter.\" Alice carefully nibbled a tiny bit from each side until she returned to her very own comfortable height, ready to explore onward."
      },
      "narration": {
        "yue": "同眼淚池嘅動物朋友講完再見之後，愛麗絲沿住岸邊條小路一路向前行，行下行下，就行入咗一片又靚又安靜嘅森林，心入面依然掛住嗰個開滿鮮花嘅玫瑰花園。行咗冇幾耐，佢見到一朵同自己一樣高嘅大蘑菇，踮起腳尖往上一望，上面竟然坐住一條鮮藍色嘅毛蟲，正悠閒咁吹出一圈又一圈閃閃發亮嘅彩色魔法泡泡。藍毛蟲慢慢噉、斯斯文文咁問：「請問，妳係邊個呀？」愛麗絲輕輕摸下頭，有啲迷惘咁答：「我今朝出門口嗰陣仲知道自己係邊個，點知今日變大變細咁多次，依家我都就快唔認得自己喇。」藍毛蟲聽完，語氣平靜咁提點佢：「依朵蘑菇嘅一邊會令妳變高，另一邊就會令妳變矮。」講完就慢慢滑咗落草叢入面。愛麗絲小心翼翼咁喺蘑菇兩邊各摘咗一小塊，輪流輕輕咬咗一啲，終於將身體調整到啱啱好、最舒服嘅高度，充滿信心咁繼續出發。",
        "cmn": "告别眼泪池的动物朋友后，爱丽丝沿着岸边的小路一路向前走，渐渐走进一片梦幻而静谧的森林，心里仍惦记着那座美丽的玫瑰花园。没走多远，她看见一朵跟自己一样高的大蘑菇，踮起脚尖往上一看，上面竟端坐着一条亮蓝色的毛虫，正悠闲地吹出一圈又一圈闪闪发亮的彩色魔法泡泡。蓝毛虫慢条斯理地问道：「请问，你是谁呀？」爱丽丝搔了搔头，有些困惑地回答：「我早上出门时还知道自己是谁，可是今天变大变小好多次，现在我都快认不出自己了。」蓝毛虫听完，语气平静地指点她：「这朵蘑菇的一边会让你长高，另一边会让你变矮。」说完便慢悠悠地滑进草丛里。爱丽丝小心地从蘑菇两边各掰下一小块，轮流轻轻咬了一点，终于把身体调整到刚刚好、最舒服的高度，满怀信心地继续踏上旅程。",
        "en": "Bidding farewell to her poolside friends, Alice followed a little path along the shore until she wandered into a dreamy, quiet forest, still hoping to find that lovely rose garden. Soon she came upon a giant mushroom as tall as herself, where a bright blue Caterpillar sat lazily blowing ring after ring of shimmering, colorful magic bubbles. \"Who are you?\" asked the Caterpillar unhurriedly. Alice sighed, \"I knew who I was when I got up this morning, sir, but I have changed size so many times today that I can hardly tell anymore.\" Calmly, the Caterpillar offered his advice: \"One side will make you grow taller, and the other side will make you grow shorter.\" Alice carefully nibbled a tiny bit from each side until she returned to her very own comfortable height, ready to explore onward."
      },
      "interactables": [
        "giant_mushroom",
        "blue_caterpillar"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 67.54,
          "cutscene": {
            "eventId": "ch5_cutscene_mushroom",
            "startSec": 54.93,
            "endSec": 66.43
          },
          "cues": [
            {
              "eventId": "ch5_walk_to_forest",
              "type": "alice_walk_to_mushroom",
              "sfx": "soft_chime",
              "triggerPhrase": "爱丽丝沿着岸边的小路一路向前走",
              "atSec": 13.09
            },
            {
              "eventId": "ch5_magic_bubbles",
              "type": "caterpillar_magic_bubbles",
              "sfx": "bubble",
              "triggerPhrase": "正悠闲地吹出一圈又一圈闪闪发亮的彩色魔法泡泡",
              "atSec": 27.93
            },
            {
              "eventId": "ch5_mushroom_sides",
              "type": "mushroom_glow_sides",
              "sfx": "chime",
              "triggerPhrase": "这朵蘑菇的一边会让你长高",
              "atSec": 51.69
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 52.97,
          "cutscene": {
            "eventId": "ch5_cutscene_mushroom",
            "startSec": 44.27,
            "endSec": 52.17
          },
          "cues": [
            {
              "eventId": "ch5_walk_to_forest",
              "type": "alice_walk_to_mushroom",
              "sfx": "soft_chime",
              "triggerPhrase": "Alice followed a little path along the shore",
              "atSec": 11.91
            },
            {
              "eventId": "ch5_magic_bubbles",
              "type": "caterpillar_magic_bubbles",
              "sfx": "bubble",
              "triggerPhrase": "blowing ring after ring of shimmering",
              "atSec": 22.77
            },
            {
              "eventId": "ch5_mushroom_sides",
              "type": "mushroom_glow_sides",
              "sfx": "chime",
              "triggerPhrase": "One side will make you grow taller",
              "atSec": 44.27
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 94.58,
          "cutscene": {
            "eventId": "ch5_cutscene_mushroom",
            "startSec": 78.5,
            "endSec": 90.0
          },
          "cues": [
            {
              "eventId": "ch5_walk_to_forest",
              "type": "alice_walk_to_mushroom",
              "sfx": "soft_chime",
              "triggerPhrase": "愛麗絲沿住岸邊條小路一路向前行",
              "atSec": 4.2
            },
            {
              "eventId": "ch5_magic_bubbles",
              "type": "caterpillar_magic_bubbles",
              "sfx": "bubble",
              "triggerPhrase": "正悠閒咁吹出一圈又一圈閃閃發亮嘅彩色魔法泡泡",
              "atSec": 33.2
            },
            {
              "eventId": "ch5_mushroom_sides",
              "type": "mushroom_glow_sides",
              "sfx": "chime",
              "triggerPhrase": "依朵蘑菇嘅一邊會令妳變高，另一邊就會令妳變矮",
              "atSec": 67.5
            }
          ]
        }
      }
    },
    {
      "id": "scene_5",
      "durationSec": 87.16,
      "bgmMood": "meadow",
      "interactionMode": "normal",
      "stage": {
        "yue": "四・奇遇與盟友",
        "cmn": "四・奇遇与盟友",
        "en": "IV · Allies & Wonders"
      },
      "chapterLabel": {
        "yue": "第六章・樹梢上愛笑的柴郡貓",
        "cmn": "第六章・树梢上爱笑的柴郡猫",
        "en": "Chapter 6 · The Grinning Cheshire Cat"
      },
      "camera": {
        "x": 14.2,
        "y": 10.6,
        "z": 13.8,
        "lookX": 14.2,
        "lookY": 1.7,
        "lookZ": -0.3
      },
      "portraitCamera": {
        "x": 14.2,
        "y": 8.9,
        "z": 11.8,
        "lookX": 14.2,
        "lookY": 1.85,
        "lookZ": -0.2
      },
      "lighting": {
        "skyTop": "#b89cc8",
        "skyBottom": "#f2dff2",
        "fog": "#d9c4e2",
        "sunColor": "#ffebc8",
        "sunIntensity": 1.44,
        "sunPos": [
          16,
          22,
          13
        ],
        "ambientColor": "#cfaed8",
        "ambientIntensity": 0.94,
        "windowGlow": 0.42,
        "starsOpacity": 0.08
      },
      "unlockZones": [
        0,
        1,
        2
      ],
      "sceneState": {
        "aliceZone": 2,
        "alicePos": {
          "x": 13.8,
          "y": 0,
          "z": 1.5,
          "rotY": 0.08
        },
        "aliceScale": 1.0,
        "alicePose": "lookup",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "hidden",
        "hallDoorOpen": false,
        "hallKeyOnTable": true,
        "hallDoorLocked": true,
        "hallItemsMode": "clean",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch6_cutscene_vanish",
        "type": "puppet",
        "sceneKey": "ch6_cheshire_vanish",
        "triggerPhrase": "柴郡貓竟然由尾巴尖開始慢慢變透明",
        "endRatio": 0.97,
        "title": {
          "yue": "第六章・空中留下一道彎彎笑容",
          "cmn": "第六章・空中留下一道弯弯笑容",
          "en": "Chapter 6 · Vanishing to a Grin"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.35,
            "caption": {
              "yue": "柴郡貓眨眼微笑・粉紫星塵自尾巴尖散開",
              "cmn": "柴郡猫眨眼微笑・粉紫星尘自尾巴尖散开",
              "en": "Fading Gently from the Tip of His Tail"
            }
          },
          {
            "from": 0.35,
            "to": 0.75,
            "caption": {
              "yue": "圓滾滾的身體與尖耳朵一點一點變透明",
              "cmn": "圆滚滚的身体与尖耳朵一点一点变透明",
              "en": "Melting Into Woodland Sparkles"
            }
          },
          {
            "from": 0.75,
            "to": 1.0,
            "caption": {
              "yue": "半空只留彎彎發光微笑・愛麗絲驚奇大笑",
              "cmn": "半空只留弯弯发光微笑・爱丽丝惊奇大笑",
              "en": "Only a Floating Grin Remains!"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch6_post_grin",
            "type": "cheshire_grin_only"
          }
        ],
        "triggerAt": 0.817,
        "endAt": 0.97
      },
      "cues": [
        {
          "eventId": "ch6_cheshire_appear",
          "type": "cheshire_appear_tree",
          "sfx": "purr_chime",
          "triggerPhrase": "頭頂嘅樹枝上面忽然傳嚟一聲好溫柔嘅呼嚕聲",
          "at": 0.147
        },
        {
          "eventId": "ch6_point_left_hatter",
          "type": "signpost_highlight_left",
          "sfx": "soft_chime",
          "triggerPhrase": "行左邊條路，就會去到瘋帽匠屋企",
          "at": 0.631
        },
        {
          "eventId": "ch6_point_right_hare",
          "type": "signpost_highlight_right",
          "sfx": "soft_chime",
          "triggerPhrase": "行右邊條路，就會去到三月兔屋企",
          "at": 0.683
        }
      ],
      "subtitle": {
        "yue": "走過長滿奇特路標的林間小道，愛麗絲來到一個分岔路口，一時不知道該往哪邊走才好。就在這時，頭頂的樹枝間忽然傳來一聲輕柔的呼嚕聲——原來是一隻圓滾滾、身上帶著粉紫條紋的柴郡貓，正咧開大大的嘴，露出無比燦爛的笑容！愛麗絲禮貌地抬頭問道：「柴郡貓先生，請問我應該走哪一條路呀？」柴郡貓眨了眨眼，笑著反問：「那要看妳想去哪裡呀。只要妳一直走，總會走到一個地方的。」牠接著抬起爪子指了指兩旁：「走左邊的路會到瘋帽匠家，走右邊的路會到三月兔家，他們兩個都很古怪，去拜訪誰都一樣有趣！」話剛說完，柴郡貓竟從尾巴尖開始慢慢變透明，最後整隻貓都不見了，半空中只留下一道彎彎的微笑，讓愛麗絲忍不住驚奇地笑了出來。",
        "cmn": "走过长满奇特路标的林间小道，爱丽丝来到一个分岔路口，一时不知道该往哪边走才好。就在这时，头顶的树枝间忽然传来一声轻柔的呼噜声——原来是一只圆滚滚、身上带着粉紫条纹的柴郡猫，正咧开大大的嘴，露出无比灿烂的笑容！爱丽丝礼貌地抬头问道：「柴郡猫先生，请问我应该走哪一条路呀？」柴郡猫眨了眨眼，笑着反问：「那要看你想去哪里呀。只要你一直走，总会走到一个地方的。」它接着抬起爪子指了指两旁：「走左边的路会到疯帽匠家，走右边的路会到三月兔家，他们两个都很古怪，去拜访谁都一样有趣！」话刚说完，柴郡猫竟从尾巴尖开始慢慢变透明，最后整只猫都不见了，半空中只留下一道弯弯的微笑，让爱丽丝忍不住惊奇地笑了出来。",
        "en": "Along a winding woodland path covered in peculiar signposts, Alice paused at a fork in the road, unsure which way to turn. A soft purr drifted down from the branches above—there curled a plump purple-striped Cheshire Cat, grinning from ear to ear! \"Would you tell me, please, which way I ought to go from here?\" asked Alice politely. \"That depends a good deal on where you want to get to,\" chuckled the Cat. \"Take the path to the left, and you'll find the Mad Hatter's house; take the path to the right, and you'll find the March Hare's house. Visit either you like—they are both wonderfully mad!\" With that, the Cheshire Cat faded slowly from the tip of his tail until nothing remained in the air except his broad, cheerful grin."
      },
      "narration": {
        "yue": "行過插滿得意路牌嘅樹林小路，愛麗絲嚟到一個分岔路口，一時唔知道應該行邊條路好。就喺依個時候，頭頂嘅樹枝上面忽然傳嚟一聲好溫柔嘅呼嚕聲——原來係一隻圓碌碌、身上有粉紫色花紋嘅柴郡貓，正咧開大大個嘴，笑得好開心！愛麗絲好有禮貌咁抬高頭問：「柴郡貓先生，請問我應該行邊條路呀？」柴郡貓眨一眨眼，笑住問返佢：「咁就要睇下妳想去邊度喇。只要妳一直行落去，總會去到一個地方嘅。」佢跟住舉起貓爪指一指兩邊：「行左邊條路，就會去到瘋帽匠屋企；行右邊條路，就會去到三月兔屋企，佢哋兩個都好古怪，去探邊個都一樣咁得意！」講完之後，柴郡貓竟然由尾巴尖開始慢慢變透明，最後成隻貓都唔見咗，半空入面淨係留低一道彎彎嘅笑容，令愛麗絲忍唔住又驚奇又想笑。",
        "cmn": "走过长满奇特路标的林间小道，爱丽丝来到一个分岔路口，一时不知道该往哪边走才好。就在这时，头顶的树枝间忽然传来一声轻柔的呼噜声——原来是一只圆滚滚、身上带着粉紫条纹的柴郡猫，正咧开大大的嘴，露出无比灿烂的笑容！爱丽丝礼貌地抬头问道：「柴郡猫先生，请问我应该走哪一条路呀？」柴郡猫眨了眨眼，笑着反问：「那要看你想去哪里呀。只要你一直走，总会走到一个地方的。」它接着抬起爪子指了指两旁：「走左边的路会到疯帽匠家，走右边的路会到三月兔家，他们两个都很古怪，去拜访谁都一样有趣！」话刚说完，柴郡猫竟从尾巴尖开始慢慢变透明，最后整只猫都不见了，半空中只留下一道弯弯的微笑，让爱丽丝忍不住惊奇地笑了出来。",
        "en": "Along a winding woodland path covered in peculiar signposts, Alice paused at a fork in the road, unsure which way to turn. A soft purr drifted down from the branches above—there curled a plump purple-striped Cheshire Cat, grinning from ear to ear! \"Would you tell me, please, which way I ought to go from here?\" asked Alice politely. \"That depends a good deal on where you want to get to,\" chuckled the Cat. \"Take the path to the left, and you'll find the Mad Hatter's house; take the path to the right, and you'll find the March Hare's house. Visit either you like—they are both wonderfully mad!\" With that, the Cheshire Cat faded slowly from the tip of his tail until nothing remained in the air except his broad, cheerful grin."
      },
      "interactables": [
        "wonder_signpost",
        "cheshire_cat"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 62.74,
          "cutscene": {
            "eventId": "ch6_cutscene_vanish",
            "startSec": 51.04,
            "endSec": 61.94
          },
          "cues": [
            {
              "eventId": "ch6_cheshire_appear",
              "type": "cheshire_appear_tree",
              "sfx": "purr_chime",
              "triggerPhrase": "头顶的树枝间忽然传来一声轻柔的呼噜声",
              "atSec": 22.47
            },
            {
              "eventId": "ch6_point_left_hatter",
              "type": "signpost_highlight_left",
              "sfx": "soft_chime",
              "triggerPhrase": "走左边的路会到疯帽匠家",
              "atSec": 40.62
            },
            {
              "eventId": "ch6_point_right_hare",
              "type": "signpost_highlight_right",
              "sfx": "soft_chime",
              "triggerPhrase": "走右边的路会到三月兔家",
              "atSec": 43.17
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 50.02,
          "cutscene": {
            "eventId": "ch6_cutscene_vanish",
            "startSec": 41.73,
            "endSec": 49.22
          },
          "cues": [
            {
              "eventId": "ch6_cheshire_appear",
              "type": "cheshire_appear_tree",
              "sfx": "purr_chime",
              "triggerPhrase": "A soft purr drifted down from the branches above",
              "atSec": 8.9
            },
            {
              "eventId": "ch6_point_left_hatter",
              "type": "signpost_highlight_left",
              "sfx": "soft_chime",
              "triggerPhrase": "Take the path to the left",
              "atSec": 28.3
            },
            {
              "eventId": "ch6_point_right_hare",
              "type": "signpost_highlight_right",
              "sfx": "soft_chime",
              "triggerPhrase": "take the path to the right",
              "atSec": 36.88
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 87.16,
          "cutscene": {
            "eventId": "ch6_cutscene_vanish",
            "startSec": 70.2,
            "endSec": 82.0
          },
          "cues": [
            {
              "eventId": "ch6_cheshire_appear",
              "type": "cheshire_appear_tree",
              "sfx": "purr_chime",
              "triggerPhrase": "頭頂嘅樹枝上面忽然傳嚟一聲好溫柔嘅呼嚕聲",
              "atSec": 12.5
            },
            {
              "eventId": "ch6_point_left_hatter",
              "type": "signpost_highlight_left",
              "sfx": "soft_chime",
              "triggerPhrase": "行左邊條路，就會去到瘋帽匠屋企",
              "atSec": 55.0
            },
            {
              "eventId": "ch6_point_right_hare",
              "type": "signpost_highlight_right",
              "sfx": "soft_chime",
              "triggerPhrase": "行右邊條路，就會去到三月兔屋企",
              "atSec": 59.2
            }
          ]
        }
      }
    },
    {
      "id": "scene_6",
      "durationSec": 99.99,
      "bgmMood": "meadow",
      "interactionMode": "normal",
      "stage": {
        "yue": "四・奇遇與盟友",
        "cmn": "四・奇遇与盟友",
        "en": "IV · Six O'Clock Tea-Party"
      },
      "chapterLabel": {
        "yue": "第七章・永遠六點的瘋茶會",
        "cmn": "第七章・永远六点的疯茶会",
        "en": "Chapter 7 · A Mad Tea-Party"
      },
      "camera": {
        "x": 27.0,
        "y": 10.6,
        "z": 14.2,
        "lookX": 27.0,
        "lookY": 1.35,
        "lookZ": -0.2
      },
      "portraitCamera": {
        "x": 25.4,
        "y": 8.4,
        "z": 11.2,
        "lookX": 25.8,
        "lookY": 1.4,
        "lookZ": 0.2
      },
      "lighting": {
        "skyTop": "#f0b97e",
        "skyBottom": "#fbe6be",
        "fog": "#f3d9ae",
        "sunColor": "#ffdda0",
        "sunIntensity": 1.54,
        "sunPos": [
          22,
          18,
          15
        ],
        "ambientColor": "#ebd1a7",
        "ambientIntensity": 0.92,
        "windowGlow": 0.45,
        "starsOpacity": 0
      },
      "unlockZones": [
        0,
        1,
        2,
        3
      ],
      "sceneState": {
        "aliceZone": 3,
        "alicePos": {
          "x": 23.6,
          "y": 0,
          "z": 1.6,
          "rotY": 0.45
        },
        "aliceScale": 1.0,
        "alicePose": "stand",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "hidden",
        "hallDoorOpen": false,
        "hallKeyOnTable": true,
        "hallDoorLocked": true,
        "hallItemsMode": "clean",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "crowded",
        "rosesRed": 0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch7_cutscene_tea",
        "type": "puppet",
        "sceneKey": "ch7_mad_tea_party",
        "triggerPhrase": "竟然一齊大叫：「冇位喇！冇位喇！」",
        "endPhrase": "原來瘋帽匠同「時間」鬧交",
        "title": {
          "yue": "第七章・空椅笑話與烏鴉書桌謎語",
          "cmn": "第七章・空椅笑话与乌鸦书桌谜语",
          "en": "Chapter 7 · Empty Chairs & the Raven Riddle"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.32,
            "caption": {
              "yue": "瘋帽匠與三月兔大喊冇位・鏡頭露出整排空椅",
              "cmn": "疯帽匠与三月兔大喊没位・镜头露出整排空椅",
              "en": "Shouting 'No Room!' Beside Empty Chairs"
            }
          },
          {
            "from": 0.32,
            "to": 0.62,
            "caption": {
              "yue": "愛麗絲笑著挑選大扶手椅從容坐下",
              "cmn": "爱丽丝笑着挑选大扶手椅从容坐下",
              "en": "Alice Smiles and Takes a Seat"
            }
          },
          {
            "from": 0.62,
            "to": 1.0,
            "caption": {
              "yue": "烏鴉為何像書桌？問號飛舞・瘋帽匠自己也沒答案",
              "cmn": "乌鸦为何像书桌？问号飞舞・疯帽匠自己也没答案",
              "en": "Why Is a Raven Like a Writing-Desk?"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch7_post_sit",
            "type": "alice_seated_tea"
          }
        ],
        "triggerAt": 0.27,
        "endAt": 0.481
      },
      "cues": [
        {
          "eventId": "ch7_no_room",
          "type": "tea_no_room",
          "sfx": "pop",
          "triggerPhrase": "竟然一齊大叫：「冇位喇！冇位喇！」",
          "at": 0.27
        },
        {
          "eventId": "ch7_six_oclock",
          "type": "tea_watch_six",
          "sfx": "clock_tick",
          "triggerPhrase": "從此佢哋個懷錶永遠停喺下晝六點鐘",
          "at": 0.516
        },
        {
          "eventId": "ch7_shift_seats",
          "type": "tea_shift_seats",
          "sfx": "soft_chime",
          "triggerPhrase": "每次飲完茶，就要轉個位，用第二隻乾淨嘅茶杯",
          "at": 0.59
        },
        {
          "eventId": "ch7_trunk_door",
          "type": "tea_trunk_portal",
          "sfx": "sparkle",
          "triggerPhrase": "佢喺隔離棵大樹幹上面發現一扇神秘細門",
          "at": 0.741
        },
        {
          "eventId": "ch7_key_then_mushroom",
          "type": "hall_key_then_shrink_enter",
          "sfx": "sparkle",
          "triggerPhrase": "今次聰明嘅愛麗絲先拎起玻璃枱上面條金鎖匙打開道細門",
          "at": 0.841
        }
      ],
      "subtitle": {
        "yue": "愛麗絲沿著小路來到一棵大樹底下，只見一張長長的茶桌擺滿了五顏六色的茶壺、茶杯與點心，戴著高禮帽的瘋帽匠、活潑的三月兔，還有正揉著眼睛打瞌睡的睡鼠，全都擠在桌子的一角喝茶。他們一見愛麗絲走近，竟齊聲大喊：「沒位子了！沒位子了！」愛麗絲看了看整排空椅子，笑著坐了下來。瘋帽匠高興地出了一個謎語：「為什麼烏鴉像一張書桌？」可是連他自己也不知道答案！原來瘋帽匠和「時間」鬧翻了，從此他們的懷錶永遠停在下午六點鐘，每天每刻都是喝茶時間，每次喝完茶，都要換個位子，改用下一個乾淨茶杯。愛麗絲覺得這場茶會實在既滑稽又熱鬧，禮貌地揮手道別。沒走幾步，她在旁邊的大樹幹上發現一扇神秘小門，推開走進去，竟然又回到了剛才那條長廊！這次聰明的愛麗絲先拿起玻璃桌上的金鑰匙打開小門，再輕輕咬了一小口蘑菇縮小身體，終於歡喜地踏進了夢寐以求的玫瑰花園！",
        "cmn": "爱丽丝沿着小路来到一棵大树底下，只见一张长长的茶桌摆满了五颜六色的茶壶、茶杯与点心，戴着高礼帽的疯帽匠、活泼的三月兔，还有正揉着眼睛打瞌睡的睡鼠，全都挤在桌子的一角喝茶。他们一见爱丽丝走近，竟齐声大喊：「没位子了！没位子了！」爱丽丝看了看整排空椅子，笑着坐了下来。疯帽匠高兴地出了一个谜语：「为什么乌鸦像一张书桌？」可是连他自己也不知道答案！原来疯帽匠和「时间」闹翻了，从此他们的怀表永远停在下午六点钟，每天每刻都是喝茶时间，每次喝完茶，都要换个位子，改用下一个干净茶杯。爱丽丝觉得这场茶会实在既滑稽又热闹，礼貌地挥手道别。没走几步，她在旁边的大树干上发现一扇神秘小门，推开走进去，竟然又回到了刚才那条长廊！这次聪明的爱丽丝先拿起玻璃桌上的金钥匙打开小门，再轻轻咬了一小口蘑菇缩小身体，终于欢喜地踏进了梦寐以求的玫瑰花园！",
        "en": "Under a wide shady tree stood a long tea table covered with colorful teapots and pastries. The Mad Hatter, the March Hare, and a sleepy Dormouse sat crowded at one corner, shouting, \"No room! No room!\" even though dozens of chairs stood empty. Alice sat down anyway, and the Hatter eagerly asked, \"Why is a raven like a writing-desk?\"—a riddle even he had no answer to! Because the Hatter had quarreled with Time, their pocket watch was forever stuck at six o'clock, leaving them in an endless tea-time—so whenever they finish a cup, they simply move one seat down to a fresh teacup. Smiling at their nonsense, Alice bid them farewell and spotted a curious door right inside a tree trunk. Stepping through, she was right back in that very same long hall! This time she wisely took the golden key first to unlock the little door, nibbled a speck of mushroom to shrink, and stepped joyfully into the sunlit rose garden at last!"
      },
      "narration": {
        "yue": "愛麗絲沿住小路嚟到一棵大樹下面，見到一張長長嘅茶枱擺滿咗七彩繽紛嘅茶壺、茶杯同埋點心，戴住頂高高禮帽嘅瘋帽匠、活潑嘅三月兔，仲有正喺度揉住眼打瞌睡嘅睡鼠，全部逼晒喺茶枱一角飲緊茶。佢哋一見到愛麗絲行埋嚟，竟然一齊大叫：「冇位喇！冇位喇！」愛麗絲望一望成排空凳，笑住自己坐咗落去。瘋帽匠好開心咁出咗條謎語：「點解烏鴉會好似一張書枱呀？」點知原來連佢自己都唔知道答案！原來瘋帽匠同「時間」鬧交，從此佢哋個懷錶永遠停喺下晝六點鐘，時時刻刻都係飲茶時間，每次飲完茶，就要轉個位，用第二隻乾淨嘅茶杯。愛麗絲覺得依場茶會真係又搞笑又熱鬧，好有禮貌咁揮手講再見。行咗冇幾步，佢喺隔離棵大樹幹上面發現一扇神秘細門，推開行入去，竟然又返到去頭先嗰條長廊！今次聰明嘅愛麗絲先拎起玻璃枱上面條金鎖匙打開道細門，再輕輕咬咗一小口蘑菇縮細身體，終於開開心心咁踏入夢寐以求嘅玫瑰花園！",
        "cmn": "爱丽丝沿着小路来到一棵大树底下，只见一张长长的茶桌摆满了五颜六色的茶壶、茶杯与点心，戴着高礼帽的疯帽匠、活泼的三月兔，还有正揉着眼睛打瞌睡的睡鼠，全都挤在桌子的一角喝茶。他们一见爱丽丝走近，竟齐声大喊：「没位子了！没位子了！」爱丽丝看了看整排空椅子，笑着坐了下来。疯帽匠高兴地出了一个谜语：「为什么乌鸦像一张书桌？」可是连他自己也不知道答案！原来疯帽匠和「时间」闹翻了，从此他们的怀表永远停在下午六点钟，每天每刻都是喝茶时间，每次喝完茶，都要换个位子，改用下一个干净茶杯。爱丽丝觉得这场茶会实在既滑稽又热闹，礼貌地挥手道别。没走几步，她在旁边的大树干上发现一扇神秘小门，推开走进去，竟然又回到了刚才那条长廊！这次聪明的爱丽丝先拿起玻璃桌上的金钥匙打开小门，再轻轻咬了一小口蘑菇缩小身体，终于欢喜地踏进了梦寐以求的玫瑰花园！",
        "en": "Under a wide shady tree stood a long tea table covered with colorful teapots and pastries. The Mad Hatter, the March Hare, and a sleepy Dormouse sat crowded at one corner, shouting, \"No room! No room!\" even though dozens of chairs stood empty. Alice sat down anyway, and the Hatter eagerly asked, \"Why is a raven like a writing-desk?\"—a riddle even he had no answer to! Because the Hatter had quarreled with Time, their pocket watch was forever stuck at six o'clock, leaving them in an endless tea-time—so whenever they finish a cup, they simply move one seat down to a fresh teacup. Smiling at their nonsense, Alice bid them farewell and spotted a curious door right inside a tree trunk. Stepping through, she was right back in that very same long hall! This time she wisely took the golden key first to unlock the little door, nibbled a speck of mushroom to shrink, and stepped joyfully into the sunlit rose garden at last!"
      },
      "interactables": [
        "mad_tea_table",
        "six_clock_watch",
        "trunk_secret_door",
        "glass_table",
        "rose_mini_door"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 77.86,
          "cutscene": {
            "eventId": "ch7_cutscene_tea",
            "startSec": 23.25,
            "endSec": 35.75
          },
          "cues": [
            {
              "eventId": "ch7_no_room",
              "type": "tea_no_room",
              "sfx": "pop",
              "triggerPhrase": "竟齐声大喊：「没位子了！没位子了！」",
              "atSec": 23.25
            },
            {
              "eventId": "ch7_six_oclock",
              "type": "tea_watch_six",
              "sfx": "clock_tick",
              "triggerPhrase": "从此他们的怀表永远停在下午六点钟",
              "atSec": 49.75
            },
            {
              "eventId": "ch7_shift_seats",
              "type": "tea_shift_seats",
              "sfx": "soft_chime",
              "triggerPhrase": "每次喝完茶，都要换个位子",
              "atSec": 49.75
            },
            {
              "eventId": "ch7_trunk_door",
              "type": "tea_trunk_portal",
              "sfx": "sparkle",
              "triggerPhrase": "她在旁边的大树干上发现一扇神秘小门",
              "atSec": 65.32
            },
            {
              "eventId": "ch7_key_then_mushroom",
              "type": "hall_key_then_shrink_enter",
              "sfx": "sparkle",
              "triggerPhrase": "这次聪明的爱丽丝先拿起玻璃桌上的金钥匙打开小门",
              "atSec": 65.32
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 66.19,
          "cutscene": {
            "eventId": "ch7_cutscene_tea",
            "startSec": 14.76,
            "endSec": 27.26
          },
          "cues": [
            {
              "eventId": "ch7_no_room",
              "type": "tea_no_room",
              "sfx": "pop",
              "triggerPhrase": "No room! No room!",
              "atSec": 14.76
            },
            {
              "eventId": "ch7_six_oclock",
              "type": "tea_watch_six",
              "sfx": "clock_tick",
              "triggerPhrase": "their pocket watch was forever stuck at six o'clock",
              "atSec": 42.77
            },
            {
              "eventId": "ch7_shift_seats",
              "type": "tea_shift_seats",
              "sfx": "soft_chime",
              "triggerPhrase": "they simply move one seat down to a fresh teacup",
              "atSec": 42.77
            },
            {
              "eventId": "ch7_trunk_door",
              "type": "tea_trunk_portal",
              "sfx": "sparkle",
              "triggerPhrase": "spotted a curious door right inside a tree trunk",
              "atSec": 49.97
            },
            {
              "eventId": "ch7_key_then_mushroom",
              "type": "hall_key_then_shrink_enter",
              "sfx": "sparkle",
              "triggerPhrase": "This time she wisely took the golden key first",
              "atSec": 54.95
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 99.99,
          "cutscene": {
            "eventId": "ch7_cutscene_tea",
            "startSec": 26.5,
            "endSec": 39.0
          },
          "cues": [
            {
              "eventId": "ch7_no_room",
              "type": "tea_no_room",
              "sfx": "pop",
              "triggerPhrase": "竟然一齊大叫：「冇位喇！冇位喇！」",
              "atSec": 26.5
            },
            {
              "eventId": "ch7_six_oclock",
              "type": "tea_watch_six",
              "sfx": "clock_tick",
              "triggerPhrase": "從此佢哋個懷錶永遠停喺下晝六點鐘",
              "atSec": 52.0
            },
            {
              "eventId": "ch7_shift_seats",
              "type": "tea_shift_seats",
              "sfx": "soft_chime",
              "triggerPhrase": "每次飲完茶，就要轉個位，用第二隻乾淨嘅茶杯",
              "atSec": 60.0
            },
            {
              "eventId": "ch7_trunk_door",
              "type": "tea_trunk_portal",
              "sfx": "sparkle",
              "triggerPhrase": "佢喺隔離棵大樹幹上面發現一扇神秘細門",
              "atSec": 75.0
            },
            {
              "eventId": "ch7_key_then_mushroom",
              "type": "hall_key_then_shrink_enter",
              "sfx": "sparkle",
              "triggerPhrase": "今次聰明嘅愛麗絲先拎起玻璃枱上面條金鎖匙打開道細門",
              "atSec": 86.2
            }
          ]
        }
      }
    },
    {
      "id": "scene_7",
      "durationSec": 88.1,
      "bgmMood": "suspense",
      "interactionMode": "normal",
      "stage": {
        "yue": "五・最大危機",
        "cmn": "五・最大危机",
        "en": "V · The Rose Garden"
      },
      "chapterLabel": {
        "yue": "第八章・漆成紅色的白玫瑰",
        "cmn": "第八章・漆成红色的白玫瑰",
        "en": "Chapter 8 · Painting the Roses Red"
      },
      "camera": {
        "x": 41.2,
        "y": 10.6,
        "z": 14.0,
        "lookX": 41.2,
        "lookY": 1.4,
        "lookZ": -0.2
      },
      "portraitCamera": {
        "x": 40.4,
        "y": 8.4,
        "z": 11.0,
        "lookX": 40.5,
        "lookY": 1.45,
        "lookZ": 0.1
      },
      "lighting": {
        "skyTop": "#f5deb8",
        "skyBottom": "#fdf1dc",
        "fog": "#f3e2c8",
        "sunColor": "#ffefc6",
        "sunIntensity": 1.56,
        "sunPos": [
          44,
          24,
          14
        ],
        "ambientColor": "#ebd7ba",
        "ambientIntensity": 0.92,
        "windowGlow": 0.25,
        "starsOpacity": 0
      },
      "unlockZones": [
        0,
        1,
        2,
        3,
        4
      ],
      "sceneState": {
        "aliceZone": 4,
        "alicePos": {
          "x": 38.4,
          "y": 0,
          "z": 1.4,
          "rotY": 0.35
        },
        "aliceScale": 1.0,
        "alicePose": "stand",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "hidden",
        "hallDoorOpen": true,
        "hallKeyOnTable": false,
        "hallDoorLocked": false,
        "hallItemsMode": "clean",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 0.0,
        "gardenersMode": "painting",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch8_cutscene_hide",
        "type": "puppet",
        "sceneKey": "ch8_hide_in_flowerpot",
        "triggerPhrase": "聰明又善良嘅愛麗絲趁亂靜靜拉過三個花匠",
        "endPhrase": "唔使驚，匿喺度好安全㗎",
        "title": {
          "yue": "第八章・把紙牌花匠藏進大花盆",
          "cmn": "第八章・把纸牌花匠藏进大花盆",
          "en": "Chapter 8 · Safely Hidden in the Flowerpot"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.35,
            "caption": {
              "yue": "愛麗絲趁亂輕牽發抖的三個紙牌花匠",
              "cmn": "爱丽丝趁乱轻牵发抖的三个纸牌花匠",
              "en": "Guiding the Trembling Card Gardeners"
            }
          },
          {
            "from": 0.35,
            "to": 0.7,
            "caption": {
              "yue": "紅心二、五、七靈巧鑽進大赤陶花盆藏好",
              "cmn": "红心二、五、七灵巧钻进大赤陶花盆藏好",
              "en": "Tucking All Three Inside the Giant Flowerpot"
            }
          },
          {
            "from": 0.7,
            "to": 1.0,
            "caption": {
              "yue": "愛麗絲溫柔微笑安撫：「別怕，這裡很安全！」",
              "cmn": "爱丽丝温柔微笑安抚：「别怕，这里很安全！」",
              "en": "'Don't Worry — You're Safe Right Here!'"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch8_post_hidden",
            "type": "gardeners_hidden_pot"
          }
        ],
        "triggerAt": 0.82,
        "endAt": 0.962
      },
      "cues": [
        {
          "eventId": "ch8_paint_roses",
          "type": "paint_roses_red",
          "sfx": "brush",
          "triggerPhrase": "手忙腳亂咁將每一朵白玫瑰都油成紅色",
          "at": 0.226
        },
        {
          "eventId": "ch8_queen_procession",
          "type": "queen_garden_enter",
          "sfx": "fanfare",
          "triggerPhrase": "花園遠處忽然響起好大聲嘅號角聲",
          "at": 0.493
        },
        {
          "eventId": "ch8_queen_furious",
          "type": "queen_scold_roses",
          "sfx": "stomp",
          "triggerPhrase": "係邊個將白玫瑰油成紅色㗎？快啲捉住佢哋！我要好好噉罰佢哋",
          "at": 0.733
        },
        {
          "eventId": "ch8_hide_gardeners_handoff",
          "type": "gardeners_hidden_pot",
          "interactionMode": "emotional",
          "sfx": "chime",
          "triggerPhrase": "唔使驚，匿喺度好安全㗎",
          "at": 0.962
        }
      ],
      "subtitle": {
        "yue": "剛踏進玫瑰花園，愛麗絲就被眼前有趣的一幕吸引住了：花園入口有一棵高大的白玫瑰樹，三個扁扁平平的撲克牌花匠——紅心二、紅心五和紅心七——正拿著大畫筆和紅油漆桶，手忙腳亂地把每一朵白玫瑰都塗成紅色！愛麗絲好奇地問他們為什麼要這樣做，紅心二緊張得直發抖，小聲說：「我們不小心種錯了白玫瑰！如果讓脾氣暴躁的紅心皇后看見，她一定會大發雷霆的！」話音未落，花園遠處忽然響起響亮的號角聲，整齊威風的紙牌士兵列隊開路，紅心國王和紅心皇后浩浩蕩蕩地走了進來。皇后一眼便瞥見了滴落的紅油漆，氣得漲紅了臉，大聲喝道：「是誰把白玫瑰塗成紅色的？快抓住他們！我要好好懲罰他們！」機智又善良的愛麗絲趁亂悄悄拉過三個花匠，靈巧地把他們藏進身旁的大花盆裡，溫柔地安撫道：「別怕，躲在這裡很安全！」",
        "cmn": "刚踏进玫瑰花园，爱丽丝就被眼前有趣的一幕吸引住了：花园入口有一棵高大的白玫瑰树，三个扁扁平平的扑克牌花匠——红心二、红心五和红心七——正拿着大画笔和红油漆桶，手忙脚乱地把每一朵白玫瑰都涂成红色！爱丽丝好奇地问他们为什么要这样做，红心二紧张得直发抖，小声说：「我们不小心种错了白玫瑰！如果让脾气暴躁的红心皇后看见，她一定会大发雷霆的！」话音未落，花园远处忽然响起响亮的号角声，整齐威风的纸牌士兵列队开路，红心国王和红心皇后浩浩荡荡地走了进来。皇后一眼便瞥见了滴落的红油漆，气得涨红了脸，大声喝道：「是谁把白玫瑰涂成红色的？快抓住他们！我要好好惩罚他们！」机智又善良的爱丽丝趁乱悄悄拉过三个花匠，灵巧地把他们藏进身旁的大花盆里，温柔地安抚道：「别怕，躲在这里很安全！」",
        "en": "Just inside the rose garden, Alice spotted a most amusing sight: three flat playing-card gardeners—Two, Five, and Seven—were frantically painting a tall white rose-tree bright red! \"We planted a white rose-tree by mistake,\" whispered Two nervously. \"If the fiery Queen of Hearts finds out, we'll be in terrible trouble!\" Suddenly, trumpets blared as marching card soldiers announced the arrival of the King and Queen of Hearts. Spotting the dripping red paint at once, the Queen turned scarlet and boomed, \"Who painted my white roses red? Seize them at once! I shall give them a terrible punishment!\" Quick-witted and kind, Alice quietly ushered the three trembling gardeners into a giant flowerpot nearby and whispered, \"Don't worry—you're safe right here!\""
      },
      "narration": {
        "yue": "啱啱踏入玫瑰花園，愛麗絲就畀眼前得意嘅一幕吸引住：花園入口有棵高大嘅白玫瑰樹，三個扁扁平平嘅紙牌花匠——紅心二、紅心五同紅心七——正拎住大畫筆同紅色油漆桶，手忙腳亂咁將每一朵白玫瑰都油成紅色！愛麗絲好奇咁問佢哋點解要咁做，紅心二緊張到不停震，細細聲話：「我哋唔小心種錯咗白玫瑰呀！如果畀脾氣暴躁嘅紅心皇后見到，佢一定會好嬲㗎！」話都未講完，花園遠處忽然響起好大聲嘅號角聲，整整齊齊又威風嘅紙牌士兵排好隊行出嚟，紅心國王同紅心皇后浩浩蕩蕩咁行入花園。皇后一眼就見到滴咗落嚟嘅紅油漆，嬲到成塊面紅晒，大聲嗌：「係邊個將白玫瑰油成紅色㗎？快啲捉住佢哋！我要好好噉罰佢哋！」聰明又善良嘅愛麗絲趁亂靜靜拉過三個花匠，好靈巧咁將佢哋收埋喺身邊個大花盆入面，溫柔咁安慰佢哋話：「唔使驚，匿喺度好安全㗎！」",
        "cmn": "刚踏进玫瑰花园，爱丽丝就被眼前有趣的一幕吸引住了：花园入口有一棵高大的白玫瑰树，三个扁扁平平的扑克牌花匠——红心二、红心五和红心七——正拿着大画笔和红油漆桶，手忙脚乱地把每一朵白玫瑰都涂成红色！爱丽丝好奇地问他们为什么要这样做，红心二紧张得直发抖，小声说：「我们不小心种错了白玫瑰！如果让脾气暴躁的红心皇后看见，她一定会大发雷霆的！」话音未落，花园远处忽然响起响亮的号角声，整齐威风的纸牌士兵列队开路，红心国王和红心皇后浩浩荡荡地走了进来。皇后一眼便瞥见了滴落的红油漆，气得涨红了脸，大声喝道：「是谁把白玫瑰涂成红色的？快抓住他们！我要好好惩罚他们！」机智又善良的爱丽丝趁乱悄悄拉过三个花匠，灵巧地把他们藏进身旁的大花盆里，温柔地安抚道：「别怕，躲在这里很安全！」",
        "en": "Just inside the rose garden, Alice spotted a most amusing sight: three flat playing-card gardeners—Two, Five, and Seven—were frantically painting a tall white rose-tree bright red! \"We planted a white rose-tree by mistake,\" whispered Two nervously. \"If the fiery Queen of Hearts finds out, we'll be in terrible trouble!\" Suddenly, trumpets blared as marching card soldiers announced the arrival of the King and Queen of Hearts. Spotting the dripping red paint at once, the Queen turned scarlet and boomed, \"Who painted my white roses red? Seize them at once! I shall give them a terrible punishment!\" Quick-witted and kind, Alice quietly ushered the three trembling gardeners into a giant flowerpot nearby and whispered, \"Don't worry—you're safe right here!\""
      },
      "interactables": [
        "rose_tree",
        "giant_flowerpot"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 72.1,
          "cutscene": {
            "eventId": "ch8_cutscene_hide",
            "startSec": 59.94,
            "endSec": 69.49
          },
          "cues": [
            {
              "eventId": "ch8_paint_roses",
              "type": "paint_roses_red",
              "sfx": "brush",
              "triggerPhrase": "手忙脚乱地把每一朵白玫瑰都涂成红色",
              "atSec": 21.22
            },
            {
              "eventId": "ch8_queen_procession",
              "type": "queen_garden_enter",
              "sfx": "fanfare",
              "triggerPhrase": "花园远处忽然响起响亮的号角声",
              "atSec": 47.5
            },
            {
              "eventId": "ch8_queen_furious",
              "type": "queen_scold_roses",
              "sfx": "stomp",
              "triggerPhrase": "是谁把白玫瑰涂成红色的？快抓住他们",
              "atSec": 56.49
            },
            {
              "eventId": "ch8_hide_gardeners_handoff",
              "type": "gardeners_hidden_pot",
              "interactionMode": "emotional",
              "sfx": "chime",
              "triggerPhrase": "别怕，躲在这里很安全",
              "atSec": 69.49
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 54.7,
          "cutscene": {
            "eventId": "ch8_cutscene_hide",
            "startSec": 44.31,
            "endSec": 52.97
          },
          "cues": [
            {
              "eventId": "ch8_paint_roses",
              "type": "paint_roses_red",
              "sfx": "brush",
              "triggerPhrase": "frantically painting a tall white rose-tree bright red",
              "atSec": 13.83
            },
            {
              "eventId": "ch8_queen_procession",
              "type": "queen_garden_enter",
              "sfx": "fanfare",
              "triggerPhrase": "Suddenly, trumpets blared",
              "atSec": 24.06
            },
            {
              "eventId": "ch8_queen_furious",
              "type": "queen_scold_roses",
              "sfx": "stomp",
              "triggerPhrase": "Who painted my white roses red",
              "atSec": 38.92
            },
            {
              "eventId": "ch8_hide_gardeners_handoff",
              "type": "gardeners_hidden_pot",
              "interactionMode": "emotional",
              "sfx": "chime",
              "triggerPhrase": "you're safe right here",
              "atSec": 52.97
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 88.1,
          "cutscene": {
            "eventId": "ch8_cutscene_hide",
            "startSec": 72.5,
            "endSec": 84.8
          },
          "cues": [
            {
              "eventId": "ch8_paint_roses",
              "type": "paint_roses_red",
              "sfx": "brush",
              "triggerPhrase": "手忙腳亂咁將每一朵白玫瑰都油成紅色",
              "atSec": 20.2
            },
            {
              "eventId": "ch8_queen_procession",
              "type": "queen_garden_enter",
              "sfx": "fanfare",
              "triggerPhrase": "花園遠處忽然響起好大聲嘅號角聲",
              "atSec": 42.5
            },
            {
              "eventId": "ch8_queen_furious",
              "type": "queen_scold_roses",
              "sfx": "stomp",
              "triggerPhrase": "係邊個將白玫瑰油成紅色㗎？快啲捉住佢哋！我要好好噉罰佢哋",
              "atSec": 65.2
            },
            {
              "eventId": "ch8_hide_gardeners_handoff",
              "type": "gardeners_hidden_pot",
              "interactionMode": "emotional",
              "sfx": "chime",
              "triggerPhrase": "唔使驚，匿喺度好安全㗎",
              "atSec": 85.2
            }
          ]
        }
      }
    },
    {
      "id": "scene_8",
      "durationSec": 93.41,
      "bgmMood": "fireplace",
      "interactionMode": "normal",
      "stage": {
        "yue": "五・最大危機",
        "cmn": "五・最大危机",
        "en": "V · Flamingo Croquet"
      },
      "chapterLabel": {
        "yue": "第九章・奇特的紅鶴槌球場",
        "cmn": "第九章・奇特的红鹤槌球场",
        "en": "Chapter 9 · The Peculiar Flamingo Croquet"
      },
      "camera": {
        "x": 45.2,
        "y": 10.8,
        "z": 14.2,
        "lookX": 45.2,
        "lookY": 1.4,
        "lookZ": -0.2
      },
      "portraitCamera": {
        "x": 45.0,
        "y": 8.6,
        "z": 11.4,
        "lookX": 45.0,
        "lookY": 1.5,
        "lookZ": 0.2
      },
      "lighting": {
        "skyTop": "#f3dab5",
        "skyBottom": "#fcedd4",
        "fog": "#f1dec3",
        "sunColor": "#ffebc0",
        "sunIntensity": 1.52,
        "sunPos": [
          48,
          22,
          14
        ],
        "ambientColor": "#e9d4b5",
        "ambientIntensity": 0.92,
        "windowGlow": 0.28,
        "starsOpacity": 0
      },
      "unlockZones": [
        0,
        1,
        2,
        3,
        4
      ],
      "sceneState": {
        "aliceZone": 4,
        "alicePos": {
          "x": 44.2,
          "y": 0,
          "z": 1.2,
          "rotY": 0.25
        },
        "aliceScale": 1.0,
        "alicePose": "croquet",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "hidden",
        "hallDoorOpen": true,
        "hallKeyOnTable": false,
        "hallDoorLocked": false,
        "hallItemsMode": "clean",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 1.0,
        "gardenersMode": "hidden_in_pot",
        "queenMode": "croquet",
        "croquetMode": "active",
        "courtMode": "hidden",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch9_cutscene_croquet",
        "type": "puppet",
        "sceneKey": "ch9_flamingo_croquet",
        "triggerPhrase": "每次愛麗絲好唔容易對準隻小刺蝟，隻粉紅鶴就擰轉頭眨下眼",
        "endPhrase": "就喺紅心皇后嬲爆爆咁周圍跺腳嗰陣",
        "title": {
          "yue": "第九章・粉紅鶴、小刺蝟與走位紙牌拱門",
          "cmn": "第九章・粉红鹤、小刺猬与走位纸牌拱门",
          "en": "Chapter 9 · Flamingos, Hedgehogs & Marching Arches"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.35,
            "caption": {
              "yue": "愛麗絲瞄準小刺蝟・粉紅鶴竟回頭好奇眨眼",
              "cmn": "爱丽丝瞄准小刺猬・粉红鹤竟回头好奇眨眼",
              "en": "The Flamingo Twists Round with a Curious Blink"
            }
          },
          {
            "from": 0.35,
            "to": 0.7,
            "caption": {
              "yue": "圓滾滾小刺蝟伸出小腳仔咕嚕溜得老遠",
              "cmn": "圆滚滚小刺猬伸出小脚仔咕噜溜得老远",
              "en": "The Plump Hedgehog Uncurls and Scurries Away"
            }
          },
          {
            "from": 0.7,
            "to": 1.0,
            "caption": {
              "yue": "紙牌士兵拱門自己起身換位・草坪笑鬧成團",
              "cmn": "纸牌士兵拱门自己起身换位・草坪笑闹成团",
              "en": "Card Soldier Arches Wander Off Across the Lawn"
            }
          }
        ],
        "triggerAt": 0.491,
        "endAt": 0.684
      },
      "cues": [
        {
          "eventId": "ch9_croquet_setup",
          "type": "croquet_play",
          "sfx": "pop",
          "triggerPhrase": "愛麗絲點一點頭，就跟住大家行去皇家大草地",
          "at": 0.099
        },
        {
          "eventId": "ch9_queen_stomp",
          "type": "queen_croquet_stomp",
          "sfx": "stomp",
          "triggerPhrase": "就喺紅心皇后嬲爆爆咁周圍跺腳嗰陣",
          "at": 0.684
        },
        {
          "eventId": "ch9_cheshire_comfort",
          "type": "cheshire_croquet_comfort",
          "interactionMode": "emotional",
          "sfx": "chime",
          "triggerPhrase": "半空入面忽然浮現出柴郡貓嗰道熟悉嘅彎彎笑容",
          "at": 0.734
        }
      ],
      "subtitle": {
        "yue": "紅心皇后轉過身看見愛麗絲，高傲地揚起下巴問道：「妳會打槌球嗎？」愛麗絲點了點頭，便跟著大家來到皇家草坪。可是這場槌球賽實在古怪極了！球場上既沒有木頭球棒，也沒有真正的木球——大家手裡抱著的球棒，竟是一隻隻會轉過頭來好奇盯著人看的粉紅鶴；地上的球是一團團會自己展開小腳溜走的圓滾滾小刺蝟；而球門則是由撲克牌士兵彎下腰扮成的拱門！每次愛麗絲好不容易對準刺蝟，紅鶴就扭回頭眨眨眼，小刺蝟也趁機滾得老遠，紙牌拱門還常常起身換位子，整個球場笑鬧成一團。就在紅心皇后氣鼓鼓地四處跺腳時，半空中忽然浮現出柴郡貓那道熟悉的彎彎笑容！「又見面了，愛麗絲！」柴郡貓眨了眨眼，輕聲說道：「別擔心，我在這裡陪著妳呀。」愛麗絲看見那抹熟悉的笑容，也忍不住笑了出來，心裡頓時安穩了許多。",
        "cmn": "红心皇后转过身看见爱丽丝，高傲地扬起下巴问道：「你会打槌球吗？」爱丽丝点了点头，便跟着大家来到皇家草坪。可是这场槌球赛实在古怪极了！球场上既没有木头球棒，也没有真正的木球——大家手里抱着的球棒，竟是一只只会转过头来好奇盯着人看的粉红鹤；地上的球是一团团会自己展开小脚溜走的圆滚滚小刺猬；而球门则是由扑克牌士兵弯下腰扮成的拱门！每次爱丽丝好不容易对准刺猬，红鹤就扭回头眨眨眼，小刺猬也趁机滚得老远，纸牌拱门还常常起身换位子，整个球场笑闹成一团。就在红心皇后气鼓鼓地四处跺脚时，半空中忽然浮现出柴郡猫那道熟悉的弯弯笑容！「又见面了，爱丽丝！」柴郡猫眨了眨眼，轻声说道：「别担心，我在这里陪着你呀。」爱丽丝看见那抹熟悉的笑容，也忍不住笑了出来，心里顿时安稳了许多。",
        "en": "Turning to Alice, the Queen of Hearts lifted her chin and asked, \"Can you play croquet?\" Alice nodded and joined the royal game—the strangest match she had ever seen! The mallets were live pink flamingos that kept twisting their necks to peer curiously into players' faces; the balls were plump little hedgehogs that uncurled and scurried away; and the arches were card soldiers bending double, who wandered off whenever they pleased! While the Queen stamped her foot across the chaotic lawn, the Cheshire Cat's familiar broad grin suddenly floated into view in midair! \"Hello again, Alice!\" the Cat winked and whispered softly. \"Don't you worry—I'm right here beside you.\" Seeing that familiar smile, Alice couldn't help smiling back, and her heart grew calm and steady at once."
      },
      "narration": {
        "yue": "紅心皇后轉過身見到愛麗絲，好高傲咁抬高下巴問：「妳識唔識打槌球呀？」愛麗絲點一點頭，就跟住大家行去皇家大草地。點知依場槌球賽真係古怪到極！球場上面既冇木頭球棍，又冇真正嘅木球——大家手入面抱住嘅球棍，竟然係一隻隻會轉過頭嚟好奇咁望住人嘅粉紅鶴；地下嘅球係一粒粒會自己伸出小腳仔走開嘅圓碌碌小刺蝟；而球門竟然係由紙牌士兵彎低腰扮成嘅拱門！每次愛麗絲好唔容易對準隻小刺蝟，隻粉紅鶴就擰轉頭眨下眼，小刺蝟又趁機轆到好遠，紙牌拱門仲成日自己起身走位，成個球場亂晒大龍又好好笑。就喺紅心皇后嬲爆爆咁周圍跺腳嗰陣，半空入面忽然浮現出柴郡貓嗰道熟悉嘅彎彎笑容！「又見面喇，愛麗絲！」柴郡貓眨一眨眼，細細聲話：「唔使擔心，我喺度陪住妳呀。」愛麗絲見到個熟悉嘅笑容，都忍唔住笑咗出嚟，個心即刻定咗好多。",
        "cmn": "红心皇后转过身看见爱丽丝，高傲地扬起下巴问道：「你会打槌球吗？」爱丽丝点了点头，便跟着大家来到皇家草坪。可是这场槌球赛实在古怪极了！球场上既没有木头球棒，也没有真正的木球——大家手里抱着的球棒，竟是一只只会转过头来好奇盯着人看的粉红鹤；地上的球是一团团会自己展开小脚溜走的圆滚滚小刺猬；而球门则是由扑克牌士兵弯下腰扮成的拱门！每次爱丽丝好不容易对准刺猬，红鹤就扭回头眨眨眼，小刺猬也趁机滚得老远，纸牌拱门还常常起身换位子，整个球场笑闹成一团。就在红心皇后气鼓鼓地四处跺脚时，半空中忽然浮现出柴郡猫那道熟悉的弯弯笑容！「又见面了，爱丽丝！」柴郡猫眨了眨眼，轻声说道：「别担心，我在这里陪着你呀。」爱丽丝看见那抹熟悉的笑容，也忍不住笑了出来，心里顿时安稳了许多。",
        "en": "Turning to Alice, the Queen of Hearts lifted her chin and asked, \"Can you play croquet?\" Alice nodded and joined the royal game—the strangest match she had ever seen! The mallets were live pink flamingos that kept twisting their necks to peer curiously into players' faces; the balls were plump little hedgehogs that uncurled and scurried away; and the arches were card soldiers bending double, who wandered off whenever they pleased! While the Queen stamped her foot across the chaotic lawn, the Cheshire Cat's familiar broad grin suddenly floated into view in midair! \"Hello again, Alice!\" the Cat winked and whispered softly. \"Don't you worry—I'm right here beside you.\" Seeing that familiar smile, Alice couldn't help smiling back, and her heart grew calm and steady at once."
      },
      "interactables": [
        "rose_tree",
        "giant_flowerpot",
        "flamingo_croquet",
        "cheshire_cat"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 72.6,
          "cutscene": {
            "eventId": "ch9_cutscene_croquet",
            "startSec": 35.41,
            "endSec": 47.91
          },
          "cues": [
            {
              "eventId": "ch9_croquet_setup",
              "type": "croquet_play",
              "sfx": "pop",
              "triggerPhrase": "爱丽丝点了点头，便跟着大家来到皇家草坪",
              "atSec": 11.3
            },
            {
              "eventId": "ch9_queen_stomp",
              "type": "queen_croquet_stomp",
              "sfx": "stomp",
              "triggerPhrase": "就在红心皇后气鼓鼓地四处跺脚时",
              "atSec": 48.96
            },
            {
              "eventId": "ch9_cheshire_comfort",
              "type": "cheshire_croquet_comfort",
              "interactionMode": "emotional",
              "sfx": "chime",
              "triggerPhrase": "半空中忽然浮现出柴郡猫那道熟悉的弯弯笑容",
              "atSec": 57.43
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 52.97,
          "cutscene": {
            "eventId": "ch9_cutscene_croquet",
            "startSec": 11.97,
            "endSec": 24.47
          },
          "cues": [
            {
              "eventId": "ch9_croquet_setup",
              "type": "croquet_play",
              "sfx": "pop",
              "triggerPhrase": "Alice nodded and joined the royal game",
              "atSec": 6.14
            },
            {
              "eventId": "ch9_queen_stomp",
              "type": "queen_croquet_stomp",
              "sfx": "stomp",
              "triggerPhrase": "While the Queen stamped her foot",
              "atSec": 28.16
            },
            {
              "eventId": "ch9_cheshire_comfort",
              "type": "cheshire_croquet_comfort",
              "interactionMode": "emotional",
              "sfx": "chime",
              "triggerPhrase": "the Cheshire Cat's familiar broad grin suddenly floated",
              "atSec": 37.09
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 93.41,
          "cutscene": {
            "eventId": "ch9_cutscene_croquet",
            "startSec": 46.5,
            "endSec": 58.5
          },
          "cues": [
            {
              "eventId": "ch9_croquet_setup",
              "type": "croquet_play",
              "sfx": "pop",
              "triggerPhrase": "愛麗絲點一點頭，就跟住大家行去皇家大草地",
              "atSec": 10.0
            },
            {
              "eventId": "ch9_queen_stomp",
              "type": "queen_croquet_stomp",
              "sfx": "stomp",
              "triggerPhrase": "就喺紅心皇后嬲爆爆咁周圍跺腳嗰陣",
              "atSec": 65.5
            },
            {
              "eventId": "ch9_cheshire_comfort",
              "type": "cheshire_croquet_comfort",
              "interactionMode": "emotional",
              "sfx": "chime",
              "triggerPhrase": "半空入面忽然浮現出柴郡貓嗰道熟悉嘅彎彎笑容",
              "atSec": 70.0
            }
          ]
        }
      }
    },
    {
      "id": "scene_9",
      "durationSec": 86.36,
      "bgmMood": "suspense",
      "interactionMode": "normal",
      "stage": {
        "yue": "五・最大危機",
        "cmn": "五・最大危机",
        "en": "V · The Royal Court"
      },
      "chapterLabel": {
        "yue": "第十章・誰偷了皇后的果醬餡餅",
        "cmn": "第十章・谁偷了皇后的果酱馅饼",
        "en": "Chapter 10 · Who Stole the Queen's Tarts?"
      },
      "camera": {
        "x": 58.0,
        "y": 11.0,
        "z": 14.6,
        "lookX": 58.0,
        "lookY": 1.55,
        "lookZ": -0.3
      },
      "portraitCamera": {
        "x": 58.0,
        "y": 8.6,
        "z": 11.4,
        "lookX": 58.0,
        "lookY": 1.55,
        "lookZ": 0.0
      },
      "lighting": {
        "skyTop": "#dca98b",
        "skyBottom": "#f7dfc5",
        "fog": "#ebd0b5",
        "sunColor": "#ffe4b5",
        "sunIntensity": 1.5,
        "sunPos": [
          58,
          22,
          14
        ],
        "ambientColor": "#e5c5a6",
        "ambientIntensity": 0.92,
        "windowGlow": 0.56,
        "starsOpacity": 0.04
      },
      "unlockZones": [
        0,
        1,
        2,
        3,
        4,
        5
      ],
      "sceneState": {
        "aliceZone": 5,
        "alicePos": {
          "x": 55.2,
          "y": 0,
          "z": 2.0,
          "rotY": 0.42
        },
        "aliceScale": 0.92,
        "alicePose": "stand",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "court_herald",
        "hallDoorOpen": true,
        "hallKeyOnTable": false,
        "hallDoorLocked": false,
        "hallItemsMode": "clean",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 1.0,
        "gardenersMode": "hidden_in_pot",
        "queenMode": "court",
        "croquetMode": "hidden",
        "courtMode": "trial",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch10_cutscene_testimony",
        "type": "puppet",
        "sceneKey": "ch10_mad_hatter_testimony",
        "triggerPhrase": "第一位被叫出嚟問話嘅竟然係瘋帽匠",
        "endPhrase": "就喺法庭上面亂七八糟嗰陣",
        "title": {
          "yue": "第十章・發抖作證的瘋帽匠與小動物陪審團",
          "cmn": "第十章・发抖作证的疯帽匠与小动物陪审团",
          "en": "Chapter 10 · The Nervous Hatter & Squeaky Slates"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.45,
            "caption": {
              "yue": "瘋帽匠捧著茶杯與牛油麵包緊張發抖作證",
              "cmn": "疯帽匠捧着茶杯与牛油面包紧张发抖作证",
              "en": "The Hatter Trembles with Teacup & Bread"
            }
          },
          {
            "from": 0.45,
            "to": 0.8,
            "caption": {
              "yue": "小蜥蜴比爾與天竺鼠猛拿粉筆寫石板吱吱響",
              "cmn": "小蜥蜴比尔与天竺鼠猛拿粉笔写石板吱吱响",
              "en": "Bill the Lizard & Guinea-Pigs Scribble Away"
            }
          },
          {
            "from": 0.8,
            "to": 1.0,
            "caption": {
              "yue": "瘋帽匠偷喝一口茶壓驚・庭上熱鬧滑稽",
              "cmn": "疯帽匠偷喝一口茶压惊・庭上热闹滑稽",
              "en": "A Nervous Sip of Tea in the Bustling Court"
            }
          }
        ],
        "triggerAt": 0.574,
        "endAt": 0.832
      },
      "cues": [
        {
          "eventId": "ch10_tarts_table",
          "type": "court_focus_tarts",
          "sfx": "sparkle",
          "triggerPhrase": "雖然之後搵返晒啲果醬撻，仲放咗喺法庭正中間張大枱上面",
          "at": 0.182
        },
        {
          "eventId": "ch10_rabbit_scroll",
          "type": "court_rabbit_scroll",
          "sfx": "fanfare",
          "triggerPhrase": "白兔先生就吹響支金色小號，打開一張長長嘅羊皮紙",
          "at": 0.471
        },
        {
          "eventId": "ch10_alice_grows_back",
          "type": "court_alice_grow",
          "sfx": "grow",
          "triggerPhrase": "坐喺旁邊嘅愛麗絲忽然覺得件衫袖變緊咗",
          "at": 0.871
        }
      ],
      "subtitle": {
        "yue": "槌球賽還沒分出勝負，花園裡忽然響起響亮的號角聲——「開庭囉！」原來紅心皇后親手烤了一大盤香噴噴的果醬餡餅，卻突然不見了！雖然後來找回了所有的果醬餡餅，並擺在法庭中央的大桌上，但大家依然不知道究竟是誰拿走的。有人懷疑是紅心傑克偷的，於是大家齊聚皇家法庭，想把這件事查個水落石出。紅心國王戴著法官假髮與皇冠端坐寶座，白兔先生吹響金色小號，展開長長的羊皮紙捲軸，大聲唸出事情的經過。第一位被請出來問話的竟是瘋帽匠，他一手端著茶杯、一手拿著奶油麵包，緊張得渾身發抖，連一句完整的話也說不清楚；一旁的小蜥蜴比爾和小天竺鼠們，則拿著粉筆在石板上不停地寫，發出吱吱嘎嘎的聲音。就在庭上亂哄哄的時候，坐在旁邊的愛麗絲忽然覺得衣袖變緊了——原來，她不知不覺又開始慢慢長高，變回原本的身高了！",
        "cmn": "槌球赛还没分出胜负，花园里忽然响起响亮的号角声——「开庭啰！」原来红心皇后亲手烤了一大盘香喷喷的果酱馅饼，却突然不见了！虽然后来找回了所有的果酱馅饼，并摆在法庭中央的大桌上，但大家依然不知道究竟是谁拿走的。有人怀疑是红心杰克偷的，于是大家齐聚皇家法庭，想把这件事查个水落石出。红心国王戴着法官假发与皇冠端坐宝座，白兔先生吹响金色小号，展开长长的羊皮纸卷轴，大声念出事情的经过。第一位被请出来问话的竟是疯帽匠，他一手端着茶杯、一手拿着奶油面包，紧张得浑身发抖，连一句完整的话也说不清楚；一旁的小蜥蜴比尔和小天竺鼠们，则拿着粉笔在石板上不停地写，发出吱吱嘎嘎的声音。就在庭上乱哄哄的时候，坐在旁边的爱丽丝忽然觉得衣袖变紧了——原来，她不知不觉又开始慢慢长高，变回原本的身高了！",
        "en": "Before the croquet match could end, loud trumpets echoed across the garden—\"The trial is beginning!\" The Queen of Hearts had baked a big tray of sweet jam tarts, and suddenly they had vanished! Although every single tart had since been found and set right on the big courtroom table, nobody knew who had taken them. Some suspected the Knave of Hearts, so everyone gathered at the Royal Court to get to the bottom of it. The King sat grandly wearing his crown over a judge's wig, while the White Rabbit blew his golden trumpet, unrolled a long parchment scroll, and read the whole story aloud. First to be questioned was the Mad Hatter, trembling so nervously with his teacup and bread-and-butter that he could barely speak, while Bill the Lizard and the little guinea-pigs scribbled away with squeaky chalk on their slates. Amid all the commotion, Alice felt her sleeves growing snug—without even nibbling a mushroom, she was quietly growing back to her own full height!"
      },
      "narration": {
        "yue": "槌球賽仲未分出勝負，花園入面忽然響起好大聲嘅號角聲——「開庭喇！」原來紅心皇后親手焗咗一大盤香噴噴嘅果醬撻，點知突然唔見晒！雖然之後搵返晒啲果醬撻，仲放咗喺法庭正中間張大枱上面，但係大家仲未知究竟係邊個攞走咗。有人懷疑係紅心傑克偷嘅，所以大家就嚟到皇家法庭，想查清楚件事。紅心國王戴住法官假髮同埋皇冠坐喺高高嘅寶座上面，白兔先生就吹響支金色小號，打開一張長長嘅羊皮紙，大聲讀出成件事嘅經過。第一位被叫出嚟問話嘅竟然係瘋帽匠，佢一手捧住茶杯、一手拎住牛油麵包，緊張到成個人震晒，連一句完整嘅說話都講唔清楚；旁邊嘅小蜥蜴比爾同埋小天竺鼠，就拎住粉筆不停咁寫，寫到吱吱聲。就喺法庭上面亂七八糟嗰陣，坐喺旁邊嘅愛麗絲忽然覺得件衫袖變緊咗——原來，佢唔覺唔覺又開始慢慢長高返，變返之前咁高！",
        "cmn": "槌球赛还没分出胜负，花园里忽然响起响亮的号角声——「开庭啰！」原来红心皇后亲手烤了一大盘香喷喷的果酱馅饼，却突然不见了！虽然后来找回了所有的果酱馅饼，并摆在法庭中央的大桌上，但大家依然不知道究竟是谁拿走的。有人怀疑是红心杰克偷的，于是大家齐聚皇家法庭，想把这件事查个水落石出。红心国王戴着法官假发与皇冠端坐宝座，白兔先生吹响金色小号，展开长长的羊皮纸卷轴，大声念出事情的经过。第一位被请出来问话的竟是疯帽匠，他一手端着茶杯、一手拿着奶油面包，紧张得浑身发抖，连一句完整的话也说不清楚；一旁的小蜥蜴比尔和小天竺鼠们，则拿着粉笔在石板上不停地写，发出吱吱嘎嘎的声音。就在庭上乱哄哄的时候，坐在旁边的爱丽丝忽然觉得衣袖变紧了——原来，她不知不觉又开始慢慢长高，变回原本的身高了！",
        "en": "Before the croquet match could end, loud trumpets echoed across the garden—\"The trial is beginning!\" The Queen of Hearts had baked a big tray of sweet jam tarts, and suddenly they had vanished! Although every single tart had since been found and set right on the big courtroom table, nobody knew who had taken them. Some suspected the Knave of Hearts, so everyone gathered at the Royal Court to get to the bottom of it. The King sat grandly wearing his crown over a judge's wig, while the White Rabbit blew his golden trumpet, unrolled a long parchment scroll, and read the whole story aloud. First to be questioned was the Mad Hatter, trembling so nervously with his teacup and bread-and-butter that he could barely speak, while Bill the Lizard and the little guinea-pigs scribbled away with squeaky chalk on their slates. Amid all the commotion, Alice felt her sleeves growing snug—without even nibbling a mushroom, she was quietly growing back to her own full height!"
      },
      "interactables": [
        "jam_tarts_tray"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 73.58,
          "cutscene": {
            "eventId": "ch10_cutscene_testimony",
            "startSec": 41.7,
            "endSec": 54.2
          },
          "cues": [
            {
              "eventId": "ch10_tarts_table",
              "type": "court_focus_tarts",
              "sfx": "sparkle",
              "triggerPhrase": "虽然后来找回了所有的果酱馅饼",
              "atSec": 12.61
            },
            {
              "eventId": "ch10_rabbit_scroll",
              "type": "court_rabbit_scroll",
              "sfx": "fanfare",
              "triggerPhrase": "白兔先生吹响金色小号",
              "atSec": 41.7
            },
            {
              "eventId": "ch10_alice_grows_back",
              "type": "court_alice_grow",
              "sfx": "grow",
              "triggerPhrase": "坐在旁边的爱丽丝忽然觉得衣袖变紧了",
              "atSec": 63.94
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 63.6,
          "cutscene": {
            "eventId": "ch10_cutscene_testimony",
            "startSec": 39.91,
            "endSec": 52.41
          },
          "cues": [
            {
              "eventId": "ch10_tarts_table",
              "type": "court_focus_tarts",
              "sfx": "sparkle",
              "triggerPhrase": "Although every single tart had since been found",
              "atSec": 13.55
            },
            {
              "eventId": "ch10_rabbit_scroll",
              "type": "court_rabbit_scroll",
              "sfx": "fanfare",
              "triggerPhrase": "while the White Rabbit blew his golden trumpet",
              "atSec": 39.91
            },
            {
              "eventId": "ch10_alice_grows_back",
              "type": "court_alice_grow",
              "sfx": "grow",
              "triggerPhrase": "Alice felt her sleeves growing snug",
              "atSec": 55.6
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 86.36,
          "cutscene": {
            "eventId": "ch10_cutscene_testimony",
            "startSec": 50.2,
            "endSec": 62.5
          },
          "cues": [
            {
              "eventId": "ch10_tarts_table",
              "type": "court_focus_tarts",
              "sfx": "sparkle",
              "triggerPhrase": "雖然之後搵返晒啲果醬撻，仲放咗喺法庭正中間張大枱上面",
              "atSec": 16.0
            },
            {
              "eventId": "ch10_rabbit_scroll",
              "type": "court_rabbit_scroll",
              "sfx": "fanfare",
              "triggerPhrase": "白兔先生就吹響支金色小號，打開一張長長嘅羊皮紙",
              "atSec": 39.8
            },
            {
              "eventId": "ch10_alice_grows_back",
              "type": "court_alice_grow",
              "sfx": "grow",
              "triggerPhrase": "坐喺旁邊嘅愛麗絲忽然覺得件衫袖變緊咗",
              "atSec": 74.8
            }
          ]
        }
      }
    },
    {
      "id": "scene_10",
      "durationSec": 83.33,
      "bgmMood": "suspense",
      "interactionMode": "focus",
      "stage": {
        "yue": "五・高潮轉折",
        "cmn": "五・高潮转折",
        "en": "V · Brave Climax"
      },
      "chapterLabel": {
        "yue": "第十一章・勇敢的聲音與漫天紙牌",
        "cmn": "第十一章・勇敢的声音与漫天纸牌",
        "en": "Chapter 11 · 'Nothing But a Pack of Cards!'"
      },
      "camera": {
        "x": 57.6,
        "y": 10.8,
        "z": 14.2,
        "lookX": 57.6,
        "lookY": 1.8,
        "lookZ": -0.2
      },
      "portraitCamera": {
        "x": 56.6,
        "y": 8.6,
        "z": 11.4,
        "lookX": 56.8,
        "lookY": 1.85,
        "lookZ": 0.4
      },
      "lighting": {
        "skyTop": "#cf9482",
        "skyBottom": "#f6d7b9",
        "fog": "#e6c3a9",
        "sunColor": "#ffe0ac",
        "sunIntensity": 1.5,
        "sunPos": [
          56,
          22,
          14
        ],
        "ambientColor": "#e2bd9f",
        "ambientIntensity": 0.92,
        "windowGlow": 0.65,
        "starsOpacity": 0.08
      },
      "unlockZones": [
        0,
        1,
        2,
        3,
        4,
        5
      ],
      "sceneState": {
        "aliceZone": 5,
        "alicePos": {
          "x": 55.6,
          "y": 0,
          "z": 1.8,
          "rotY": 0.35
        },
        "aliceScale": 1.48,
        "alicePose": "tall_brave",
        "sisterVisible": false,
        "dinahVisible": false,
        "rabbitMode": "court_herald",
        "hallDoorOpen": true,
        "hallKeyOnTable": false,
        "hallDoorLocked": false,
        "hallItemsMode": "clean",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 1.0,
        "gardenersMode": "hidden_in_pot",
        "queenMode": "court",
        "croquetMode": "hidden",
        "courtMode": "alice_witness",
        "cardsSwirl": 0,
        "leavesMode": 0
      },
      "cutscene": {
        "eventId": "ch11_cutscene_cards",
        "type": "puppet",
        "sceneKey": "ch11_pack_of_cards",
        "triggerPhrase": "件事都未查清楚，點可以罰人先㗎？咁樣一啲都唔公平",
        "endPhrase": "向住愛麗絲呼呼咁旋轉飛過嚟",
        "title": {
          "yue": "第十一章・你們不過是一副紙牌罷了！",
          "cmn": "第十一章・你们不过是一副纸牌罢了！",
          "en": "Chapter 11 · 'You're Nothing But a Pack of Cards!'"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.38,
            "caption": {
              "yue": "愛麗絲挺直腰板勇敢反駁不公平",
              "cmn": "爱丽丝挺直腰板勇敢反驳不公平",
              "en": "Standing Tall Against Unfairness"
            }
          },
          {
            "from": 0.38,
            "to": 0.7,
            "caption": {
              "yue": "喊出「不過是一副紙牌」・紙牌紛紛飄起",
              "cmn": "喊出「不过是一副纸牌」・纸牌纷纷飘起",
              "en": "'You're Nothing But a Pack of Cards!'"
            }
          },
          {
            "from": 0.7,
            "to": 1.0,
            "caption": {
              "yue": "暖金微光中・七彩撲克牌優雅盤旋起舞",
              "cmn": "暖金微光中・七彩扑克牌优雅盘旋起舞",
              "en": "A Dreamy Swirl of Floating Paper Cards"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch11_post_swirl",
            "type": "court_cards_swirl"
          }
        ],
        "triggerAt": 0.671,
        "endAt": 0.956
      },
      "cues": [
        {
          "eventId": "ch11_tip_jury_box",
          "type": "court_tip_jury",
          "sfx": "pop",
          "triggerPhrase": "條裙擺唔小心輕輕撞冧咗陪審團個小木箱",
          "at": 0.157
        },
        {
          "eventId": "ch11_help_animals",
          "type": "court_help_jury",
          "sfx": "chime",
          "triggerPhrase": "好溫柔咁將每一隻小動物小心翼翼扶返上座位",
          "at": 0.313
        },
        {
          "eventId": "ch11_queen_unfair",
          "type": "court_queen_unfair",
          "sfx": "stomp",
          "triggerPhrase": "咁就罰咗佢先，之後再慢慢查",
          "at": 0.536
        },
        {
          "eventId": "ch11_cards_swirl_3d",
          "type": "court_cards_swirl",
          "sfx": "soft_chime",
          "triggerPhrase": "向住愛麗絲呼呼咁旋轉飛過嚟",
          "at": 0.956
        }
      ],
      "subtitle": {
        "yue": "「下一位證人——愛麗絲！」白兔先生高聲唸出了她的名字。愛麗絲連忙站起身，卻忘了自己已經長得這麼高大，裙襬不小心輕輕碰翻了陪審團的小木箱，裡面的小蜥蜴和小天竺鼠全滾了出來！愛麗絲趕緊連聲道歉，溫柔地把每一隻小動物小心翼翼扶回座位上。紅心國王搖搖頭問她知道些什麼，愛麗絲坦率地回答：「我什麼也不知道。」不耐煩的紅心皇后立刻拍案大喊：「那就先懲罰他，之後再慢慢查！」這回，愛麗絲不再退縮了！她挺直腰板，清脆而勇敢地說道：「事情都還沒查清楚，怎麼可以先罰人呀？這樣一點也不公平！誰會怕你們呀？你們不過是一副撲克牌罷了！」話音剛落，整座法庭的撲克牌士兵竟嘩啦啦全部騰空飛起，化作一場五彩繽紛的紙牌漩渦，朝著愛麗絲呼嘯盤旋而來！",
        "cmn": "「下一位证人——爱丽丝！」白兔先生高声念出了她的名字。爱丽丝连忙站起身，却忘了自己已经长得这么高大，裙摆不小心轻轻碰翻了陪审团的小木箱，里面的小蜥蜴和小天竺鼠全滚了出来！爱丽丝赶紧连声道歉，温柔地把每一只小动物小心翼翼扶回座位上。红心国王摇摇头问她知道些什么，爱丽丝坦率地回答：「我什么也不知道。」不耐烦的红心皇后立刻拍案大喊：「那就先惩罚他，之后再慢慢查！」这回，爱丽丝不再退缩了！她挺直腰板，清脆而勇敢地说道：「事情都还没查清楚，怎么可以先罚人呀？这样一点也不公平！谁会怕你们呀？你们不过是一副扑克牌罢了！」话音刚落，整座法庭的扑克牌士兵竟哗啦啦全部腾空飞起，化作一场五彩缤纷的纸牌漩涡，朝着爱丽丝呼啸盘旋而来！",
        "en": "\"Alice!\" cried the White Rabbit at the top of his voice. Jumping up quickly, Alice forgot how tall she had grown and accidentally tipped over the jury box, tumbling the little lizard and guinea-pigs out! Apologizing at once, she gently tucked every tiny creature safely back into its seat. When the King asked what she knew, Alice replied honestly, \"Nothing whatever.\" Impatiently, the Queen shouted, \"Punish him first, and investigate later!\" Standing tall and brave, Alice spoke out clearly: \"How can you punish someone before you even know what happened? That's not fair at all! Who cares for you? You're nothing but a pack of cards!\" At those words, the whole pack rose glittering into the air and swirled around her in a dazzling shower of flying cards!"
      },
      "narration": {
        "yue": "「下一位證人——愛麗絲！」白兔先生大大聲讀出佢個名。愛麗絲即刻企起身，點知唔記得自己已經長高咗咁多，條裙擺唔小心輕輕撞冧咗陪審團個小木箱，入面嘅小蜥蜴同埋小天竺鼠全部轆晒出嚟！愛麗絲連忙不停講對唔住，好溫柔咁將每一隻小動物小心翼翼扶返上座位。紅心國王搖一搖頭問佢知道啲咩，愛麗絲好坦白咁答：「我咩都唔知道。」好唔耐煩嘅紅心皇后即刻拍枱大嗌：「咁就罰咗佢先，之後再慢慢查！」今次，愛麗絲唔再退縮喇！佢企到直一直，清脆又勇敢咁講：「件事都未查清楚，點可以罰人先㗎？咁樣一啲都唔公平！邊個會驚你哋呀？你哋只不過係一副紙牌嚟㗎咋！」講完嗰一秒，成個法庭嘅紙牌士兵竟然嘩啦啦全部飛晒上半空，變成一場七彩繽紛嘅紙牌大漩渦，向住愛麗絲呼呼咁旋轉飛過嚟！",
        "cmn": "「下一位证人——爱丽丝！」白兔先生高声念出了她的名字。爱丽丝连忙站起身，却忘了自己已经长得这么高大，裙摆不小心轻轻碰翻了陪审团的小木箱，里面的小蜥蜴和小天竺鼠全滚了出来！爱丽丝赶紧连声道歉，温柔地把每一只小动物小心翼翼扶回座位上。红心国王摇摇头问她知道些什么，爱丽丝坦率地回答：「我什么也不知道。」不耐烦的红心皇后立刻拍案大喊：「那就先惩罚他，之后再慢慢查！」这回，爱丽丝不再退缩了！她挺直腰板，清脆而勇敢地说道：「事情都还没查清楚，怎么可以先罚人呀？这样一点也不公平！谁会怕你们呀？你们不过是一副扑克牌罢了！」话音刚落，整座法庭的扑克牌士兵竟哗啦啦全部腾空飞起，化作一场五彩缤纷的纸牌漩涡，朝着爱丽丝呼啸盘旋而来！",
        "en": "\"Alice!\" cried the White Rabbit at the top of his voice. Jumping up quickly, Alice forgot how tall she had grown and accidentally tipped over the jury box, tumbling the little lizard and guinea-pigs out! Apologizing at once, she gently tucked every tiny creature safely back into its seat. When the King asked what she knew, Alice replied honestly, \"Nothing whatever.\" Impatiently, the Queen shouted, \"Punish him first, and investigate later!\" Standing tall and brave, Alice spoke out clearly: \"How can you punish someone before you even know what happened? That's not fair at all! Who cares for you? You're nothing but a pack of cards!\" At those words, the whole pack rose glittering into the air and swirled around her in a dazzling shower of flying cards!"
      },
      "interactables": [
        "jam_tarts_tray"
      ],
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 66.53,
          "cutscene": {
            "eventId": "ch11_cutscene_cards",
            "startSec": 48.68,
            "endSec": 61.18
          },
          "cues": [
            {
              "eventId": "ch11_tip_jury_box",
              "type": "court_tip_jury",
              "sfx": "pop",
              "triggerPhrase": "裙摆不小心轻轻碰翻了陪审团的小木箱",
              "atSec": 18.51
            },
            {
              "eventId": "ch11_help_animals",
              "type": "court_help_jury",
              "sfx": "chime",
              "triggerPhrase": "温柔地把每一只小动物小心翼翼扶回座位上",
              "atSec": 25.32
            },
            {
              "eventId": "ch11_queen_unfair",
              "type": "court_queen_unfair",
              "sfx": "stomp",
              "triggerPhrase": "那就先惩罚他，之后再慢慢查",
              "atSec": 41.49
            },
            {
              "eventId": "ch11_cards_swirl_3d",
              "type": "court_cards_swirl",
              "sfx": "soft_chime",
              "triggerPhrase": "朝着爱丽丝呼啸盘旋而来",
              "atSec": 63.94
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 55.61,
          "cutscene": {
            "eventId": "ch11_cutscene_cards",
            "startSec": 40.07,
            "endSec": 52.57
          },
          "cues": [
            {
              "eventId": "ch11_tip_jury_box",
              "type": "court_tip_jury",
              "sfx": "pop",
              "triggerPhrase": "accidentally tipped over the jury box",
              "atSec": 14.32
            },
            {
              "eventId": "ch11_help_animals",
              "type": "court_help_jury",
              "sfx": "chime",
              "triggerPhrase": "she gently tucked every tiny creature",
              "atSec": 20.85
            },
            {
              "eventId": "ch11_queen_unfair",
              "type": "court_queen_unfair",
              "sfx": "stomp",
              "triggerPhrase": "Punish him first, and investigate later",
              "atSec": 32.7
            },
            {
              "eventId": "ch11_cards_swirl_3d",
              "type": "court_cards_swirl",
              "sfx": "soft_chime",
              "triggerPhrase": "in a dazzling shower of flying cards",
              "atSec": 52.9
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 83.33,
          "cutscene": {
            "eventId": "ch11_cutscene_cards",
            "startSec": 56.2,
            "endSec": 67.5
          },
          "cues": [
            {
              "eventId": "ch11_tip_jury_box",
              "type": "court_tip_jury",
              "sfx": "pop",
              "triggerPhrase": "條裙擺唔小心輕輕撞冧咗陪審團個小木箱",
              "atSec": 13.2
            },
            {
              "eventId": "ch11_help_animals",
              "type": "court_help_jury",
              "sfx": "chime",
              "triggerPhrase": "好溫柔咁將每一隻小動物小心翼翼扶返上座位",
              "atSec": 26.5
            },
            {
              "eventId": "ch11_queen_unfair",
              "type": "court_queen_unfair",
              "sfx": "stomp",
              "triggerPhrase": "咁就罰咗佢先，之後再慢慢查",
              "atSec": 45.2
            },
            {
              "eventId": "ch11_cards_swirl_3d",
              "type": "court_cards_swirl",
              "sfx": "soft_chime",
              "triggerPhrase": "向住愛麗絲呼呼咁旋轉飛過嚟",
              "atSec": 79.2
            }
          ]
        }
      }
    },
    {
      "id": "scene_11",
      "durationSec": 94.03,
      "bgmMood": "lullaby",
      "interactionMode": "bedtime",
      "stage": {
        "yue": "六・凱旋歸來",
        "cmn": "六・凯旋归来",
        "en": "VI · Sweet Dreams"
      },
      "chapterLabel": {
        "yue": "第十二章・河岸微風與甜美夢境",
        "cmn": "第十二章・河岸微风与甜美梦境",
        "en": "Chapter 12 · Gentle Breeze & Sweet Dreams"
      },
      "camera": {
        "x": -21.8,
        "y": 10.6,
        "z": 13.8,
        "lookX": -21.8,
        "lookY": 1.45,
        "lookZ": -0.2
      },
      "portraitCamera": {
        "x": -21.9,
        "y": 8.4,
        "z": 10.8,
        "lookX": -21.9,
        "lookY": 1.55,
        "lookZ": 0.3
      },
      "lighting": {
        "skyTop": "#f2b886",
        "skyBottom": "#fde2be",
        "fog": "#f0cfa9",
        "sunColor": "#ffd8a4",
        "sunIntensity": 1.32,
        "sunPos": [
          -18,
          16,
          14
        ],
        "ambientColor": "#e4c2a2",
        "ambientIntensity": 0.88,
        "windowGlow": 0.45,
        "starsOpacity": 0.12
      },
      "unlockZones": [
        0,
        1,
        2,
        3,
        4,
        5
      ],
      "sceneState": {
        "aliceZone": 0,
        "alicePos": {
          "x": -22.5,
          "y": 0,
          "z": 0.78,
          "rotY": 0.18
        },
        "aliceScale": 1.0,
        "alicePose": "nap_lap",
        "sisterVisible": true,
        "dinahVisible": true,
        "rabbitMode": "hidden",
        "hallDoorOpen": true,
        "hallKeyOnTable": false,
        "hallDoorLocked": false,
        "hallItemsMode": "clean",
        "tearsPoolLevel": 0,
        "animalsMode": "hidden",
        "caterpillarMode": "hidden",
        "cheshireMode": "hidden",
        "teaPartyMode": "idle",
        "rosesRed": 1.0,
        "gardenersMode": "hidden_in_pot",
        "queenMode": "hidden",
        "croquetMode": "hidden",
        "courtMode": "hidden",
        "cardsSwirl": 0.45,
        "leavesMode": 0.25,
        "instantPortal": true
      },
      "cutscene": {
        "eventId": "ch12_cutscene_goodnight",
        "type": "puppet",
        "sceneKey": "ch12_sunset_goodnight",
        "triggerPhrase": "夕陽染紅咗成條河岸",
        "endRatio": 0.96,
        "title": {
          "yue": "第十二章・夕陽牽手與柔藍星夜晚安",
          "cmn": "第十二章・夕阳牵手与柔蓝星夜晚安",
          "en": "Chapter 12 · Sunset Walk & Starry Goodnight"
        },
        "beats": [
          {
            "from": 0.0,
            "to": 0.35,
            "caption": {
              "yue": "暖橘夕陽照河岸・姊妹牽手與黛娜漫步",
              "cmn": "暖橘夕阳照河岸・姐妹牵手与黛娜漫步",
              "en": "Walking Home in the Warm Sunset Glow"
            }
          },
          {
            "from": 0.35,
            "to": 0.7,
            "caption": {
              "yue": "走向暖燈小屋・雲朵隱約映出白兔與柴郡貓輪廓",
              "cmn": "走向暖灯小屋・云朵隐约映出白兔与柴郡猫轮廓",
              "en": "Dreamy Clouds Over the Cozy Cottage"
            }
          },
          {
            "from": 0.7,
            "to": 1.0,
            "caption": {
              "yue": "天空沉澱為柔藍星夜・彎彎紙月亮道晚安",
              "cmn": "天空沉淀为柔蓝星夜・弯弯纸月亮道晚安",
              "en": "Starry Night & Paper Moon · Goodnight"
            }
          }
        ],
        "postCutscene3DCues": [
          {
            "eventId": "ch12_post_night",
            "type": "riverbank_starry_goodnight"
          }
        ],
        "triggerAt": 0.638,
        "endAt": 0.96
      },
      "cues": [
        {
          "eventId": "ch12_cards_to_leaves",
          "type": "cards_dissolve_to_leaves",
          "sfx": "soft_wind",
          "triggerPhrase": "轉眼變成幾片隨風飄落佢塊面度嘅嫩綠樹葉",
          "at": 0.096
        },
        {
          "eventId": "ch12_sister_brush_leaf",
          "type": "sister_brush_leaf",
          "sfx": "soft_chime",
          "triggerPhrase": "家姐正溫柔咁掃走佢塊面上面嘅落葉",
          "at": 0.263
        },
        {
          "eventId": "ch12_share_dream",
          "type": "alice_share_dream_bubbles",
          "sfx": "soft_chime",
          "triggerPhrase": "愛麗絲好驚喜咁坐起身，開開心心咁拖住家姐隻手",
          "at": 0.372
        },
        {
          "eventId": "ch12_starry_night",
          "type": "riverbank_starry_goodnight",
          "sfx": "lullaby_chime",
          "triggerPhrase": "夜色慢慢降臨，滿天星星喺天空溫柔咁眨眼",
          "at": 0.792
        }
      ],
      "subtitle": {
        "yue": "愛麗絲抬起雙手輕輕一揮，漫天飛舞的撲克牌在柔和的金色微光中，瞬間化作幾片隨風飄落臉頰的嫩綠樹葉。她輕輕揉了揉眼睛醒過來，發現自己正舒舒服服地枕在姐姐的膝蓋上，姐姐正溫柔地替她拂去臉上的落葉。「醒啦，愛麗絲？妳睡了好久！」愛麗絲驚喜地坐起身，興高采烈地拉著姐姐的手，把穿背心的白兔、神奇的變身藥水、愛笑的柴郡貓、瘋狂的六點茶會，還有撲克牌玫瑰花園裡的奇妙冒險，一口氣全講給了姐姐聽。夕陽染紅了河岸，柔和的晚風輕輕吹過青草地，姊妹倆牽著手，伴著小貓黛娜慢慢走回溫暖的家。夜幕漸漸降臨，星星在天際溫柔眨眼，珍藏著這顆永遠好奇又勇敢的童心。願這場奇幻的紙雕夢境，陪著你進入最甜美的夢鄉，晚安。",
        "cmn": "爱丽丝抬起双手轻轻一挥，漫天飞舞的扑克牌在柔和的金色微光中，瞬间化作几片随风飘落脸颊的嫩绿树叶。她轻轻揉了揉眼睛醒过来，发现自己正舒舒服服地枕在姐姐的膝盖上，姐姐正温柔地替她拂去脸上的落叶。「醒啦，爱丽丝？你睡了好久！」爱丽丝惊喜地坐起身，兴高采烈地拉着姐姐的手，把穿背心的白兔、神奇的变身药水、爱笑的柴郡猫、疯狂的六点茶会，还有扑克牌玫瑰花园里的奇妙冒险，一口气全讲给了姐姐听。夕阳染红了河岸，柔和的晚风轻轻吹过青草地，姐妹俩牵着手，伴着小猫黛娜慢慢走回温暖的家。夜幕渐渐降临，星星在天际温柔眨眼，珍藏着这颗永远好奇又勇敢的童心。愿这场奇幻的纸雕梦境，陪着你进入最甜美的梦乡，晚安。",
        "en": "Alice raised her hands with a gentle wave, and in a wash of golden sunlight the whirling cards turned into soft green leaves fluttering onto her cheek. Blinking awake, she found her head resting comfortably in her sister's lap, as her sister brushed the leaves tenderly away. \"Wake up, Alice dear! What a long sleep you've had!\" Sitting up with sparkling eyes, Alice happily told her sister all about the White Rabbit, the shrinking potion, the grinning Cheshire Cat, the endless six o'clock tea-party, and the wondrous garden of playing cards. As the sunset painted the riverbank in warm gold, the two sisters walked home hand in hand with little Dinah. Soon gentle stars twinkled across the quiet night sky, keeping that curious, brave young heart safe. May this magical papercraft dream carry you into the sweetest sleep. Goodnight."
      },
      "narration": {
        "yue": "愛麗絲舉起雙手輕輕一撥，滿天飛舞嘅紙牌喺柔和嘅金色微光之中，轉眼變成幾片隨風飄落佢塊面度嘅嫩綠樹葉。佢輕輕揉一揉眼醒返過嚟，發現自己正舒舒服服咁枕喺家姐嘅膝頭上面，家姐正溫柔咁掃走佢塊面上面嘅落葉。「瞓醒喇，愛麗絲？妳瞓咗好耐喇！」愛麗絲好驚喜咁坐起身，開開心心咁拖住家姐隻手，將著背心嘅白兔、神奇嘅變身藥水、愛笑嘅柴郡貓、瘋狂嘅六點鐘茶會，仲有紙牌玫瑰花園入面嘅奇妙冒險，一氣過全部講晒畀家姐聽。夕陽染紅咗成條河岸，柔和嘅晚風輕輕吹過青草地，兩姊妹拖住手，陪住小花貓黛娜慢慢行返去溫暖嘅屋企。夜色慢慢降臨，滿天星星喺天空溫柔咁眨眼，守護住依顆永遠充滿好奇心又勇敢嘅童心。願依場奇幻嘅紙雕夢境，陪住你進入最甜美嘅夢鄉，晚安。",
        "cmn": "爱丽丝抬起双手轻轻一挥，漫天飞舞的扑克牌在柔和的金色微光中，瞬间化作几片随风飘落脸颊的嫩绿树叶。她轻轻揉了揉眼睛醒过来，发现自己正舒舒服服地枕在姐姐的膝盖上，姐姐正温柔地替她拂去脸上的落叶。「醒啦，爱丽丝？你睡了好久！」爱丽丝惊喜地坐起身，兴高采烈地拉着姐姐的手，把穿背心的白兔、神奇的变身药水、爱笑的柴郡猫、疯狂的六点茶会，还有扑克牌玫瑰花园里的奇妙冒险，一口气全讲给了姐姐听。夕阳染红了河岸，柔和的晚风轻轻吹过青草地，姐妹俩牵着手，伴着小猫黛娜慢慢走回温暖的家。夜幕渐渐降临，星星在天际温柔眨眼，珍藏着这颗永远好奇又勇敢的童心。愿这场奇幻的纸雕梦境，陪着你进入最甜美的梦乡，晚安。",
        "en": "Alice raised her hands with a gentle wave, and in a wash of golden sunlight the whirling cards turned into soft green leaves fluttering onto her cheek. Blinking awake, she found her head resting comfortably in her sister's lap, as her sister brushed the leaves tenderly away. \"Wake up, Alice dear! What a long sleep you've had!\" Sitting up with sparkling eyes, Alice happily told her sister all about the White Rabbit, the shrinking potion, the grinning Cheshire Cat, the endless six o'clock tea-party, and the wondrous garden of playing cards. As the sunset painted the riverbank in warm gold, the two sisters walked home hand in hand with little Dinah. Soon gentle stars twinkled across the quiet night sky, keeping that curious, brave young heart safe. May this magical papercraft dream carry you into the sweetest sleep. Goodnight."
      },
      "interactables": [
        "river_willow",
        "daisy_patch",
        "dinah_cat",
        "moon_lantern"
      ],
      "bedtimeHoldSec": 6.5,
      "syncTimeline": {
        "cmn": {
          "audited": true,
          "durationSec": 69.79,
          "cutscene": {
            "eventId": "ch12_cutscene_goodnight",
            "startSec": 44.42,
            "endSec": 55.92
          },
          "cues": [
            {
              "eventId": "ch12_cards_to_leaves",
              "type": "cards_dissolve_to_leaves",
              "sfx": "soft_wind",
              "triggerPhrase": "瞬间化作几片随风飘落脸颊的嫩绿树叶",
              "atSec": 11.76
            },
            {
              "eventId": "ch12_sister_brush_leaf",
              "type": "sister_brush_leaf",
              "sfx": "soft_chime",
              "triggerPhrase": "姐姐正温柔地替她拂去脸上的落叶",
              "atSec": 22.39
            },
            {
              "eventId": "ch12_share_dream",
              "type": "alice_share_dream_bubbles",
              "sfx": "soft_chime",
              "triggerPhrase": "爱丽丝惊喜地坐起身，兴高采烈地拉着姐姐的手",
              "atSec": 44.42
            },
            {
              "eventId": "ch12_starry_night",
              "type": "riverbank_starry_goodnight",
              "sfx": "lullaby_chime",
              "triggerPhrase": "夜幕渐渐降临，星星在天际温柔眨眼",
              "atSec": 54.99
            }
          ]
        },
        "en": {
          "audited": true,
          "durationSec": 63.19,
          "cutscene": {
            "eventId": "ch12_cutscene_goodnight",
            "startSec": 39.85,
            "endSec": 51.35
          },
          "cues": [
            {
              "eventId": "ch12_cards_to_leaves",
              "type": "cards_dissolve_to_leaves",
              "sfx": "soft_wind",
              "triggerPhrase": "turned into soft green leaves fluttering onto her cheek",
              "atSec": 10.49
            },
            {
              "eventId": "ch12_sister_brush_leaf",
              "type": "sister_brush_leaf",
              "sfx": "soft_chime",
              "triggerPhrase": "as her sister brushed the leaves tenderly away",
              "atSec": 19.27
            },
            {
              "eventId": "ch12_share_dream",
              "type": "alice_share_dream_bubbles",
              "sfx": "soft_chime",
              "triggerPhrase": "Sitting up with sparkling eyes",
              "atSec": 24.7
            },
            {
              "eventId": "ch12_starry_night",
              "type": "riverbank_starry_goodnight",
              "sfx": "lullaby_chime",
              "triggerPhrase": "Soon gentle stars twinkled across the quiet night sky",
              "atSec": 47.87
            }
          ]
        },
        "yue": {
          "audited": true,
          "durationSec": 94.03,
          "cutscene": {
            "eventId": "ch12_cutscene_goodnight",
            "startSec": 56.5,
            "endSec": 68.5
          },
          "cues": [
            {
              "eventId": "ch12_cards_to_leaves",
              "type": "cards_dissolve_to_leaves",
              "sfx": "soft_wind",
              "triggerPhrase": "轉眼變成幾片隨風飄落佢塊面度嘅嫩綠樹葉",
              "atSec": 8.2
            },
            {
              "eventId": "ch12_sister_brush_leaf",
              "type": "sister_brush_leaf",
              "sfx": "soft_chime",
              "triggerPhrase": "家姐正溫柔咁掃走佢塊面上面嘅落葉",
              "atSec": 23.0
            },
            {
              "eventId": "ch12_share_dream",
              "type": "alice_share_dream_bubbles",
              "sfx": "soft_chime",
              "triggerPhrase": "愛麗絲好驚喜咁坐起身，開開心心咁拖住家姐隻手",
              "atSec": 34.2
            },
            {
              "eventId": "ch12_starry_night",
              "type": "riverbank_starry_goodnight",
              "sfx": "lullaby_chime",
              "triggerPhrase": "夜色慢慢降臨，滿天星星喺天空溫柔咁眨眼",
              "atSec": 73.0
            }
          ]
        }
      }
    }
  ]
};
