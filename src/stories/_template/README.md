# ✨ 新故事製作模板（Story Pack）

這是一個可直接複製來開新故事的標準模板。共用引擎（書架、三設備適配、3D 鏡頭與雙指縮放、暫停微調、字幕同步、配音與音樂系統）都會自動調用，**完全不會影響書架上已經做好的《三隻小豬》或其他故事！**

## 5 步開一個新故事

1. **複製資料夾**
   將整個 `src/stories/_template/` 複製並改名為你的故事英文 ID（例如 `src/stories/cinderella/`）。

2. **填寫劇本（`story.js`）**
   - 改好 `id`、`title`、`subtitle`、`audioBasePath`、`propReactions` 與 `scenes`（書面語 `subtitle` ＋ 廣東話口語 `narration.yue`）。

3. **搭建 3D 舞台（`world.js`）**
   - 直接繼承共用 `BasePapercraftWorld`，並呼叫 `src/engine/papercraft.js` 裡的樹、草、圍欄、雲朵與立體翻折工具；只需補上本故事的專屬角色與建築。

4. **繪製 10 秒 2D 重點動畫（`cutscenes.js`）**
   - 直接呼叫共用 `src/ui/puppetKit.js` 的手繪水彩剪紙畫筆，為每章重點情節撰寫 `PUPPET_SCENES`。

5. **放入配音檔並在書架登記（`src/stories/registry.js`）**
   - 將生成的廣東話配音放入 `assets/audio/<故事ID>/yue/scene_0.m4a` ...
   - 在 `src/stories/registry.js` 的 `STORY_REGISTRY` 新增一筆登記：
     - 製作測試期間設 `status: 'draft'`（一般讀者看不到，網址加上 `?preview=1` 即可自己預覽測試！）
     - 審核完成準備公開上架時改為 `status: 'published'`，推上 GitHub 就會與《三隻小豬》並排顯示在書架上！
