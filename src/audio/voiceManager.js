// 三語自然神經網絡 AI 配音播放器（支援精準播放進度 0..1 供 3D 音畫同步＋Web Speech 備援）
export class VoiceManager {
  constructor({ onSpeakingChange, onNarrationComplete } = {}) {
    this.onSpeakingChange = onSpeakingChange || (() => {});
    this.onNarrationComplete = onNarrationComplete || (() => {});

    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.audio.playsInline = true;
    this.unlocked = false;
    this.voiceEnabled = true;
    this.playToken = 0;
    this.currentFallbackUtterance = null;
    this.usingAudioFile = false;
    this.fallbackStartMs = 0;
    this.fallbackDurationMs = 15000;
    this.hasEnded = false;
    this.isPaused = false;
    this.pausedAtMs = 0;
    this.accumulatedPauseMs = 0;
  }

  // Synchronously unlock HTMLAudioElement inside a direct user click/tap gesture (critical for iOS/macOS Safari!)
  unlock() {
    if (this.unlocked || !this.audio) return;
    this.unlocked = true;
    try {
      // Tiny silent WAV data URI unlocks Safari autoplay without audible pop
      this.audio.muted = true;
      this.audio.src =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const p = this.audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          this.audio.pause();
          this.audio.muted = false;
        }).catch(() => {
          this.audio.muted = false;
        });
      } else {
        this.audio.pause();
        this.audio.muted = false;
      }
    } catch (_) {
      this.audio.muted = false;
    }
  }

  setEnabled(enabled) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  pause() {
    if (this.isPaused || this.hasEnded) return;
    this.isPaused = true;
    this.pausedAtMs = performance.now();
    try {
      if (this.audio) {
        this.audio.pause();
      }
    } catch (_) {}
    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
        }
      } catch (_) {}
    }
    this.onSpeakingChange(false);
  }

  resume() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.accumulatedPauseMs += Math.max(0, performance.now() - this.pausedAtMs);
    this.pausedAtMs = 0;
    if (this.hasEnded || !this.voiceEnabled) return;

    if (this.usingAudioFile && this.audio && this.audio.src) {
      const p = this.audio.play();
      this.onSpeakingChange(true);
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } else if ('speechSynthesis' in window && window.speechSynthesis.paused) {
      try {
        window.speechSynthesis.resume();
        this.onSpeakingChange(true);
      } catch (_) {}
    }
  }

  stop() {
    this.playToken++;
    this.usingAudioFile = false;
    this.hasEnded = false;
    this.isPaused = false;
    this.pausedAtMs = 0;
    this.accumulatedPauseMs = 0;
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
    const ext = lang === 'yue' ? 'm4a' : 'mp3';
    const url = encodeURI(`${audioBasePath}/${lang}/${sceneId}.${ext}?v=26`);
    const fallbackMp3 = encodeURI(`${audioBasePath}/${lang}/${sceneId}.mp3?v=26`);
    let triedMp3Fallback = ext === 'mp3';

    this.usingAudioFile = true;
    this.audio.muted = false;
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
      if (!triedMp3Fallback) {
        triedMp3Fallback = true;
        this.audio.src = fallbackMp3;
        const p2 = this.audio.play();
        if (p2 && typeof p2.catch === 'function') p2.catch(() => {});
        return;
      }
      this.usingAudioFile = false;
      this._speakFallback(fallbackText, lang, token);
    };

    const playPromise = this.audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      this.onSpeakingChange(true);
      playPromise
        .then(() => {
          if (token !== this.playToken || this.isPaused) {
            this.audio.pause();
            this.onSpeakingChange(false);
          }
        })
        .catch((err) => {
          if (token !== this.playToken || this.isPaused) return;
          if (err && err.name === 'AbortError') return;
          this.usingAudioFile = false;
          this._speakFallback(fallbackText, lang, token);
        });
    } else {
      this.onSpeakingChange(true);
    }
  }

  // Seek audio or virtual timer to a normalized progress [0..1] (used when jumping directly to a cutscene highlight)
  seekToProgress(normProgress) {
    const p = Math.max(0, Math.min(0.95, normProgress));
    this.fallbackStartMs = performance.now() - p * this.fallbackDurationMs;
    this.accumulatedPauseMs = 0;
    if (this.usingAudioFile && this.audio) {
      const applySeek = () => {
        if (Number.isFinite(this.audio.duration) && this.audio.duration > 0.5) {
          this.audio.currentTime = p * this.audio.duration;
        }
      };
      if (this.audio.readyState >= 1) {
        applySeek();
      } else {
        this.audio.addEventListener('loadedmetadata', applySeek, { once: true });
      }
    }
  }

  // Seek audio or virtual timer to an exact time in seconds (Audio-Master Sync)
  seekToSec(sec) {
    const dur = this.getDurationSec();
    const clamped = Math.max(0, Math.min(Math.max(0.1, dur - 0.1), sec));
    this.fallbackStartMs = performance.now() - clamped * 1000;
    this.accumulatedPauseMs = 0;
    if (this.usingAudioFile && this.audio) {
      const applySeek = () => {
        if (Number.isFinite(this.audio.duration) && this.audio.duration > 0.5) {
          this.audio.currentTime = Math.min(this.audio.duration - 0.1, clamped);
        }
      };
      if (this.audio.readyState >= 1) {
        applySeek();
      } else {
        this.audio.addEventListener('loadedmetadata', applySeek, { once: true });
      }
    }
  }

  // Exact current playback time in seconds (single master clock for audio-visual sync)
  getCurrentTimeSec() {
    if (this.hasEnded) return this.getDurationSec();
    if (
      this.voiceEnabled &&
      this.usingAudioFile &&
      this.audio &&
      Number.isFinite(this.audio.duration) &&
      this.audio.duration > 0.5
    ) {
      return Math.max(0, this.audio.currentTime);
    }
    const now = this.isPaused ? this.pausedAtMs : performance.now();
    const elapsed = Math.max(0, now - this.fallbackStartMs - this.accumulatedPauseMs);
    return Math.min(this.fallbackDurationMs / 1000, elapsed / 1000);
  }

  getDurationSec() {
    if (
      this.voiceEnabled &&
      this.usingAudioFile &&
      this.audio &&
      Number.isFinite(this.audio.duration) &&
      this.audio.duration > 0.5
    ) {
      return this.audio.duration;
    }
    return this.fallbackDurationMs / 1000;
  }

  // Returns normalized playback progress [0..1] locked to real MP3/M4A audio time (or smooth timer fallback)
  getProgress() {
    if (this.hasEnded) return 1.0;
    const dur = this.getDurationSec();
    if (dur <= 0.05) return 0;
    return Math.max(0, Math.min(1, this.getCurrentTimeSec() / dur));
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
