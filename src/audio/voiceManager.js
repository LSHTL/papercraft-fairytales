// 三語自然神經網絡 AI 配音播放器（支援精準播放進度 0..1 供 3D 音畫同步＋Web Speech 備援）
export class VoiceManager {
  constructor({ onSpeakingChange, onNarrationComplete } = {}) {
    this.onSpeakingChange = onSpeakingChange || (() => {});
    this.onNarrationComplete = onNarrationComplete || (() => {});

    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.voiceEnabled = true;
    this.playToken = 0;
    this.currentFallbackUtterance = null;
    this.usingAudioFile = false;
    this.fallbackStartMs = 0;
    this.fallbackDurationMs = 15000;
    this.hasEnded = false;
  }

  setEnabled(enabled) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  stop() {
    this.playToken++;
    this.usingAudioFile = false;
    this.hasEnded = false;
    try {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio.onended = null;
      this.audio.onerror = null;
    } catch (_) {}
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.currentFallbackUtterance = null;
    this.onSpeakingChange(false);
  }

  play({ audioBasePath, sceneId, lang, fallbackText, estimatedDurationSec = 16 }) {
    this.stop();
    this.fallbackDurationMs = Math.max(6000, estimatedDurationSec * 1000);
    this.fallbackStartMs = performance.now();
    this.hasEnded = false;

    if (!this.voiceEnabled) {
      return;
    }
    const token = ++this.playToken;
    const url = `${audioBasePath}/${lang}/${sceneId}.mp3`;

    this.usingAudioFile = true;
    this.audio.src = url;
    this.audio.volume = 1.0;

    this.audio.onended = () => {
      if (token !== this.playToken) return;
      this.hasEnded = true;
      this.onSpeakingChange(false);
      this.onNarrationComplete(token);
    };

    this.audio.onerror = () => {
      if (token !== this.playToken) return;
      this.usingAudioFile = false;
      this._speakFallback(fallbackText, lang, token);
    };

    const playPromise = this.audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      this.onSpeakingChange(true);
      playPromise.catch(() => {
        if (token !== this.playToken) return;
        this.usingAudioFile = false;
        this._speakFallback(fallbackText, lang, token);
      });
    } else {
      this.onSpeakingChange(true);
    }
  }

  // Returns normalized playback progress [0..1] locked to real MP3 audio time (or smooth timer fallback)
  getProgress() {
    if (this.hasEnded) return 1.0;
    if (
      this.voiceEnabled &&
      this.usingAudioFile &&
      this.audio &&
      Number.isFinite(this.audio.duration) &&
      this.audio.duration > 0.5
    ) {
      return Math.max(0, Math.min(1, this.audio.currentTime / this.audio.duration));
    }
    // Smooth virtual narration clock when muted, loading metadata, or using Web Speech fallback
    const elapsed = Math.max(0, performance.now() - this.fallbackStartMs);
    return Math.max(0, Math.min(1, elapsed / this.fallbackDurationMs));
  }

  _speakFallback(text, lang, token) {
    if (!('speechSynthesis' in window) || !text) {
      this.onSpeakingChange(false);
      return;
    }
    this.fallbackStartMs = performance.now();
    const utt = new SpeechSynthesisUtterance(text);
    const langMap = { yue: 'zh-HK', cmn: 'zh-CN', en: 'en-GB' };
    utt.lang = langMap[lang] || 'zh-HK';
    utt.rate = 0.94;
    utt.pitch = 1.04;

    const voices = window.speechSynthesis.getVoices() || [];
    const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(utt.lang.toLowerCase()));
    if (match) utt.voice = match;

    utt.onstart = () => {
      if (token === this.playToken) {
        this.fallbackStartMs = performance.now();
        this.onSpeakingChange(true);
      }
    };
    utt.onend = () => {
      if (token !== this.playToken) return;
      this.hasEnded = true;
      this.onSpeakingChange(false);
      this.onNarrationComplete(token);
    };
    utt.onerror = () => {
      if (token === this.playToken) this.onSpeakingChange(false);
    };
    this.currentFallbackUtterance = utt;
    window.speechSynthesis.speak(utt);
  }
}
