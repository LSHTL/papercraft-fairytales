// 三語自然神經網絡 AI 配音播放器（內建 MP3 主播 + 瀏覽器 Web Speech API 備援）
export class VoiceManager {
  constructor({ onSpeakingChange, onNarrationComplete } = {}) {
    this.onSpeakingChange = onSpeakingChange || (() => {});
    this.onNarrationComplete = onNarrationComplete || (() => {});

    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.voiceEnabled = true;
    this.playToken = 0;
    this.currentFallbackUtterance = null;
  }

  setEnabled(enabled) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  stop() {
    this.playToken++;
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

  play({ audioBasePath, sceneId, lang, fallbackText }) {
    this.stop();
    if (!this.voiceEnabled) {
      return;
    }
    const token = ++this.playToken;
    const url = `${audioBasePath}/${lang}/${sceneId}.mp3`;

    this.audio.src = url;
    this.audio.volume = 1.0;

    this.audio.onended = () => {
      if (token !== this.playToken) return;
      this.onSpeakingChange(false);
      this.onNarrationComplete(token);
    };

    this.audio.onerror = () => {
      if (token !== this.playToken) return;
      this._speakFallback(fallbackText, lang, token);
    };

    const playPromise = this.audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      this.onSpeakingChange(true);
      playPromise.catch(() => {
        if (token !== this.playToken) return;
        this._speakFallback(fallbackText, lang, token);
      });
    } else {
      this.onSpeakingChange(true);
    }
  }

  _speakFallback(text, lang, token) {
    if (!('speechSynthesis' in window) || !text) {
      this.onSpeakingChange(false);
      return;
    }
    const utt = new SpeechSynthesisUtterance(text);
    const langMap = { yue: 'zh-HK', cmn: 'zh-CN', en: 'en-GB' };
    utt.lang = langMap[lang] || 'zh-HK';
    utt.rate = 0.94;
    utt.pitch = 1.04;

    const voices = window.speechSynthesis.getVoices() || [];
    const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(utt.lang.toLowerCase()));
    if (match) utt.voice = match;

    utt.onstart = () => {
      if (token === this.playToken) this.onSpeakingChange(true);
    };
    utt.onend = () => {
      if (token !== this.playToken) return;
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
