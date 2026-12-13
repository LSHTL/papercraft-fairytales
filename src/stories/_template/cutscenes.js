// ⭐ 新故事 2D 手繪水彩紙雕動畫範本（直接呼叫共用 puppetKit.js 畫筆與緩動工具！）
import {
  clamp,
  easeInOut,
  lerp,
  drawWatercolorSky,
  drawRollingHills,
  drawPaperCloud,
  drawSparkle,
} from '../../ui/puppetKit.js?v=20';

function createOpeningHighlightScene() {
  return {
    reset() {},
    render(ctx, W, H, p) {
      drawWatercolorSky(ctx, W, H, '#f9ebcb', '#fdf6e4');
      drawRollingHills(ctx, W, H, ['#c9d386', '#9fb362'], H * 0.62);

      // 柔和飄動的紙雕雲朵
      const drift = easeInOut(clamp(p, 0, 1));
      drawPaperCloud(ctx, lerp(W * 0.18, W * 0.30, drift), H * 0.22, W * 0.09);
      drawPaperCloud(ctx, lerp(W * 0.78, W * 0.66, drift), H * 0.18, W * 0.11);

      // 閃耀的暖金童話星芒
      for (let i = 0; i < 5; i++) {
        const phase = (p * 2.4 + i * 0.2) % 1;
        const alpha = Math.sin(phase * Math.PI);
        drawSparkle(
          ctx,
          W * (0.25 + i * 0.13),
          H * (0.42 - Math.sin(phase * Math.PI) * 0.08),
          12 + alpha * 10,
          alpha * 0.9
        );
      }
    },
  };
}

export const PUPPET_SCENES = {
  ch1_opening: createOpeningHighlightScene(),
};
