// 實時逐句字幕同步工具：將每章書面語旁白切分為自然短句，隨配音進度只顯示正在朗讀的 1～2 行字幕，不遮擋畫面

const MAX_CACHE_SIZE = 120;
const cache = new Map();

function splitIntoReadableSegments(text) {
  if (!text) return [{ text: '', from: 0, to: 1 }];
  if (cache.has(text)) return cache.get(text);

  // 1. Split on sentence-ending punctuation while keeping closing quotes attached
  const rawSentences = [];
  const regex = /[^。！？!?]+(?:[。！？!?]+[」』”"']*|$)/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    const s = m[0].trim();
    if (s) rawSentences.push(s);
  }
  if (rawSentences.length === 0) rawSentences.push(text.trim());

  // 2. Sub-split long sentences at commas/colons/semicolons so each subtitle stays 1–2 concise lines
  const isLatin = /[a-zA-Z]{6,}/.test(text);
  const maxLen = isLatin ? 96 : 36;
  const segments = [];

  for (const sent of rawSentences) {
    if (sent.length <= maxLen) {
      segments.push(sent);
      continue;
    }
    const parts = sent.split(/(?<=[，；：,;—])\s*/).filter(Boolean);
    let buf = '';
    for (const part of parts) {
      if (buf && (buf + part).length > maxLen) {
        segments.push(buf.trim());
        buf = part;
      } else {
        buf += part;
      }
    }
    if (buf.trim()) segments.push(buf.trim());
  }

  // Build weighted progress ranges [from, to]
  const weights = segments.map((s) => {
    const pauseBonus = /[。！？!?.][」』”"']*$/.test(s) ? 5 : 2;
    return Math.max(6, s.length) + pauseBonus;
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const timeline = segments.map((seg, i) => {
    const from = acc / total;
    acc += weights[i];
    const to = acc / total;
    return { text: seg, from, to };
  });

  if (cache.size >= MAX_CACHE_SIZE) {
    cache.delete(cache.keys().next().value);
  }
  cache.set(text, timeline);
  return timeline;
}

// O(log n) binary search over sorted subtitle intervals
export function getActiveSubtitleSegment(fullText, progress = 0) {
  if (!fullText) return '';
  const timeline = splitIntoReadableSegments(fullText);
  if (!timeline.length) return '';
  const p = Math.max(0, Math.min(0.9999, Number.isFinite(progress) ? progress : 0));
  let lo = 0;
  let hi = timeline.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const seg = timeline[mid];
    if (p < seg.from) {
      hi = mid - 1;
    } else if (p >= seg.to) {
      lo = mid + 1;
    } else {
      return seg.text;
    }
  }
  return timeline[timeline.length - 1].text;
}
