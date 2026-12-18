// 溫馨八音盒／木吉他風程式合成配樂與互動紙雕音效系統（Web Audio API）
export class CozySoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.bgmEnabled = true;
    this.bgmTimer = null;
    this.ambientTimer = null;
    this.windNode = null;
    this.windFilter = null;
    this.windGain = null;
    this.sceneMood = 'meadow'; // 'meadow' | 'suspense' | 'fireplace' | 'lullaby'
    this.step = 0;
    this.isDucked = false;
    this.isPaused = false;
    this.propSfxScale = 1.0;
  }

  // Attenuate interactive prop SFX during active narration/emotional scenes; full 1.0 when paused!
  setPropSfxVolume(scale = 1.0) {
    this.propSfxScale = Math.max(0.05, Math.min(1.0, scale));
    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(0.55 * this.propSfxScale, now, 0.08);
    }
  }

  // Smooth bedtime BGM & ambient fade-out after final "Goodnight"
  fadeOutBgm(durationSec = 5.5) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const tau = Math.max(0.4, durationSec / 3.2);
    if (this.bgmGain) {
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(0.0001, now, tau);
    }
    if (this.ambientGain) {
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(0.0001, now, tau);
    }
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.isPaused) {
      // Keep AudioContext running so interactive 3D prop SFX still play while paused,
      // while smoothly muting BGM and ambient bed!
      if (this.bgmGain) {
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(0, now, 0.06);
      }
      if (this.ambientGain) {
        this.ambientGain.gain.cancelScheduledValues(now);
        this.ambientGain.gain.setTargetAtTime(0, now, 0.06);
      }
    } else {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmGain) {
        this.bgmGain.gain.cancelScheduledValues(now);
        const target = this.bgmEnabled ? (this.isDucked ? 0.105 : 0.24) : 0;
        this.bgmGain.gain.setTargetAtTime(target, now, 0.2);
      }
      if (this.ambientGain) {
        this.ambientGain.gain.cancelScheduledValues(now);
        const ambTarget = this.bgmEnabled ? (this.isDucked ? 0.12 : 0.19) : 0;
        this.ambientGain.gain.setTargetAtTime(ambTarget, now, 0.25);
      }
    }
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
    } catch (_) {
      return;
    }

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.85;
    this.masterGain.connect(this.ctx.destination);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.bgmEnabled ? 0.2 : 0;
    this.bgmGain.connect(this.masterGain);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.bgmEnabled ? 0.16 : 0;
    this.ambientGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.55;
    this.sfxGain.connect(this.masterGain);
  }

  setSceneMood(sceneIndexOrMood) {
    if (typeof sceneIndexOrMood === 'string') {
      this.sceneMood = sceneIndexOrMood;
    } else if (sceneIndexOrMood <= 4) this.sceneMood = 'meadow';
    else if (sceneIndexOrMood <= 7) this.sceneMood = 'suspense';
    else if (sceneIndexOrMood === 8) this.sceneMood = 'fireplace';
    else this.sceneMood = 'lullaby';

    if (!this.ctx || !this.windFilter || !this.windGain) return;
    const now = this.ctx.currentTime;
    const freqMap = { meadow: 420, suspense: 680, fireplace: 340, lullaby: 260 };
    const gainMap = { meadow: 0.045, suspense: 0.085, fireplace: 0.055, lullaby: 0.04 };
    this.windFilter.frequency.setTargetAtTime(freqMap[this.sceneMood], now, 0.8);
    this.windGain.gain.setTargetAtTime(gainMap[this.sceneMood], now, 0.8);
  }

  setBgmEnabled(enabled) {
    this.bgmEnabled = enabled;
    if (!this.ctx || !this.bgmGain || this.isPaused) return;
    const now = this.ctx.currentTime;
    const target = enabled ? (this.isDucked ? 0.11 : 0.24) : 0;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(target, now, 0.25);
    if (this.ambientGain) {
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(enabled ? (this.isDucked ? 0.12 : 0.19) : 0, now, 0.3);
    }
  }

  setNarrationDucking(ducked) {
    this.isDucked = ducked;
    if (!this.ctx || !this.bgmGain || !this.bgmEnabled || this.isPaused) return;
    const now = this.ctx.currentTime;
    // Broadcast-drama ducking: music gently tucks under the storyteller's voice, then blooms warmly in pauses!
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(ducked ? 0.105 : 0.24, now, ducked ? 0.22 : 0.55);
    if (this.ambientGain) {
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(ducked ? 0.12 : 0.19, now, 0.45);
    }
  }

  startBgm() {
    this.init();
    if (this.bgmTimer || !this.ctx) return;

    // Scene-adaptive storybook motifs (Meadow F-major, Wolf Suspense D-minor pizzicato, Cozy Lullaby)
    const motifs = {
      meadow: {
        melody: [
          65, 69, 72, 74, 72, 69, 65, null,
          67, 70, 74, 77, 74, 70, 67, null,
          69, 72, 76, 79, 76, 72, 69, null,
          65, 69, 72, 74, 72, null, 65, null,
        ],
        bass: [53, 53, 55, 55, 57, 57, 53, 48],
      },
      suspense: {
        melody: [
          62, null, 65, null, 69, 68, 65, null,
          62, null, 64, null, 67, 65, 64, null,
          62, null, 65, 69, 70, null, 69, null,
          67, null, 64, null, 62, null, null, null,
        ],
        bass: [50, 50, 48, 48, 46, 46, 45, 50],
      },
      fireplace: {
        melody: [
          65, 69, 72, null, 74, 72, 69, null,
          67, 70, 74, null, 72, 70, 67, null,
          65, 69, 72, 77, 74, 72, 69, null,
          65, null, 69, null, 65, null, null, null,
        ],
        bass: [53, 53, 55, 55, 53, 53, 48, 53],
      },
      lullaby: {
        melody: [
          65, null, 69, null, 72, null, 69, null,
          67, null, 70, null, 74, null, 70, null,
          69, null, 72, null, 74, null, 72, null,
          65, null, 69, null, 65, null, null, null,
        ],
        bass: [53, 53, 55, 55, 57, 57, 53, 53],
      },
    };

    const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

    const scheduleStep = () => {
      if (!this.ctx || this.ctx.state !== 'running' || this.isPaused) return;
      const now = this.ctx.currentTime;
      const set = motifs[this.sceneMood] || motifs.meadow;
      const idx = this.step % set.melody.length;
      const note = set.melody[idx];

      if (note !== null) {
        const vol = this.sceneMood === 'lullaby' ? 0.30 : this.sceneMood === 'suspense' ? 0.28 : 0.35;
        this._playMusicBoxNote(midiToFreq(note), now, this.sceneMood === 'lullaby' ? 1.8 : 1.35, vol);
      }
      if (idx % 4 === 0) {
        const bNote = set.bass[Math.floor(idx / 4) % set.bass.length];
        this._playWarmPluck(midiToFreq(bNote), now, 1.7, 0.30);
      }
      this.step++;
    };

    scheduleStep();
    this.bgmTimer = setInterval(scheduleStep, 560);
    this._startAmbientBed();
  }

  _startAmbientBed() {
    if (!this.ctx || !this.ambientGain || this.windNode) return;
    // Continuous warm soft breeze / room air noise bed
    const len = this.ctx.sampleRate * 3;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03; // warm brown-pink air
      data[i] = last * 2.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.7;

    const wg = this.ctx.createGain();
    wg.gain.value = 0.045;

    src.connect(filter);
    filter.connect(wg);
    wg.connect(this.ambientGain);
    src.start();
    this.windNode = src;
    this.windFilter = filter;
    this.windGain = wg;

    // Gentle broadcast-drama environmental details (morning birds, hearth crackles, night crickets!)
    this.ambientTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.bgmEnabled || this.isPaused) return;
      const now = this.ctx.currentTime;
      if (this.sceneMood === 'meadow' && Math.random() < 0.38) {
        // Soft distant pastoral songbird chirp
        const base = 1850 + Math.random() * 650;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(base * 0.96, now + 0.19);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.035, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(g);
        g.connect(this.ambientGain);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if ((this.sceneMood === 'fireplace' || this.sceneMood === 'lullaby') && Math.random() < 0.65) {
        // Cozy warm hearth ember crackle pop
        const cLen = Math.floor(this.ctx.sampleRate * 0.025);
        const cBuf = this.ctx.createBuffer(1, cLen, this.ctx.sampleRate);
        const cd = cBuf.getChannelData(0);
        for (let i = 0; i < cLen; i++) {
          cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (cLen * 0.22));
        }
        const cs = this.ctx.createBufferSource();
        cs.buffer = cBuf;
        const cf = this.ctx.createBiquadFilter();
        cf.type = 'bandpass';
        cf.frequency.value = 1400 + Math.random() * 1200;
        const cg = this.ctx.createGain();
        cg.gain.value = 0.14;
        cs.connect(cf);
        cf.connect(cg);
        cg.connect(this.ambientGain);
        cs.start(now);
      }
    }, 1150);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.windNode) {
      try {
        this.windNode.stop();
      } catch (_) {}
      this.windNode = null;
      this.windFilter = null;
      this.windGain = null;
    }
  }

  _playMusicBoxNote(freq, startTime, duration, vol = 0.35) {
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.14;

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  _playWarmPluck(freq, startTime, duration, vol = 0.28) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, startTime);
    filter.frequency.exponentialRampToValueAtTime(260, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  // Reusable Web Audio tone helper (eliminates repetitive oscillator + envelope boilerplate!)
  _playTone({
    freq,
    endFreq = null,
    type = 'sine',
    startTime = null,
    duration = 0.25,
    attack = 0.015,
    peak = 0.16,
    dest = null,
  }) {
    if (!this.ctx) return;
    const t = startTime ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + Math.max(0.02, duration * 0.85));
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(dest || this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  _playSequence(notes, { step = 0.06, duration = 0.45, type = 'sine', peak = 0.16, attack = 0.015 } = {}) {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    notes.forEach((f, i) => {
      this._playTone({ freq: f, type, startTime: now + i * step, duration, attack, peak });
    });
  }

  // Soft filtered noise burst helper (paper rustle, wind whoosh, fireplace crackle)
  _playNoiseBurst({ duration = 0.25, freq = 1200, q = 1.2, vol = 0.25, sweepTo = null, startOffset = 0 } = {}) {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + Math.max(0, startOffset);
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    if (sweepTo) {
      filter.frequency.exponentialRampToValueAtTime(sweepTo, now + duration);
    }
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + duration * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  playPageTurn() {
    this._playNoiseBurst({ duration: 0.34, freq: 1400, sweepTo: 520, q: 0.9, vol: 0.26 });
  }

  playPopUp() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.09, 0.19].forEach((offset, idx) => {
      this._playTone({
        freq: 220 + idx * 55,
        endFreq: 420 + idx * 90,
        startTime: now + offset,
        duration: 0.12,
        peak: 0.14,
      });
    });
    this._playNoiseBurst({ duration: 0.28, freq: 1800, sweepTo: 700, q: 1.0, vol: 0.16 });
  }

  playSparkle() {
    this._playSequence([880, 1174.66, 1396.91, 1760], { step: 0.055, duration: 0.42, peak: 0.16, attack: 0.01 });
  }

  // Narrative sync cue SFX
  playDoorKnock() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.18, 0.36].forEach((off) => {
      this._playTone({ freq: 195, endFreq: 82, type: 'triangle', startTime: now + off, duration: 0.1, attack: 0.004, peak: 0.36 });
    });
  }

  playHammerBuild() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.22, 0.44, 0.66].forEach((off, i) => {
      this._playTone({
        freq: 360 + (i % 2) * 80,
        endFreq: 150,
        type: 'triangle',
        startTime: now + off,
        duration: 0.09,
        attack: 0.004,
        peak: 0.24,
      });
    });
  }

  playWolfBlow() {
    this._playNoiseBurst({ duration: 1.25, freq: 340, sweepTo: 1350, q: 1.9, vol: 0.44 });
  }

  playHouseCollapse() {
    this.init();
    if (!this.ctx) return;
    this._playNoiseBurst({ duration: 0.72, freq: 1100, sweepTo: 240, q: 0.85, vol: 0.42 });
    const now = this.ctx.currentTime;
    [0, 0.14, 0.28].forEach((off, i) => {
      this._playTone({ freq: 210 - i * 42, endFreq: 55, startTime: now + off, duration: 0.18, attack: 0.005, peak: 0.28 });
    });
  }

  playDizzyWhistle() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.65);
    osc.frequency.exponentialRampToValueAtTime(260, now + 1.0);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 1.1);
  }

  playSteamPop() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this._playNoiseBurst({ duration: 0.95, freq: 720, sweepTo: 2600, q: 1.4, vol: 0.42 });
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.28);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  // Original recurring Mermaid core singing melody (shared across Ch 1, 3, 7, 9 & slow lullaby Ch 10!)
  playMermaidSong({ lullaby = false } = {}) {
    this.init();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25];
    const stepSec = lullaby ? 0.42 : 0.27;
    const vol = lullaby ? 0.12 : 0.16;
    notes.forEach((f, i) => {
      const t = this.ctx.currentTime + i * stepSec;
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(f * 2, t);
      const hGain = this.ctx.createGain();
      hGain.gain.value = 0.08;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + stepSec * 2.1);
      osc.connect(gain);
      harm.connect(hGain);
      hGain.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      harm.start(t);
      osc.stop(t + stepSec * 2.2);
      harm.stop(t + stepSec * 2.2);
    });
  }

  playOceanWave() {
    this._playNoiseBurst({ duration: 0.95, freq: 520, sweepTo: 240, q: 0.75, vol: 0.22 });
  }

  playFireworkPop() {
    this._playNoiseBurst({ duration: 0.22, freq: 1400, sweepTo: 500, q: 1.1, vol: 0.22 });
    this.playSparkle();
  }

  playSeagullCall() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.22].forEach((off) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now + off);
      osc.frequency.exponentialRampToValueAtTime(1620, now + off + 0.08);
      osc.frequency.exponentialRampToValueAtTime(980, now + off + 0.18);
      gain.gain.setValueAtTime(0.0001, now + off);
      gain.gain.linearRampToValueAtTime(0.14, now + off + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + off);
      osc.stop(now + off + 0.22);
    });
  }

  playShellShatter() {
    this._playSequence([1318.5, 1567.98, 2093.0, 2637.02], { step: 0.045, duration: 0.55, peak: 0.16, attack: 0.01 });
  }

  playTridentFlash() {
    this._playSequence([392.0, 523.25, 659.25, 1046.5], { step: 0.05, duration: 0.9, type: 'triangle', peak: 0.18, attack: 0.04 });
  }

  playSoftGlowChime() {
    this._playSequence([523.25, 659.25], { step: 0.11, duration: 0.72, peak: 0.075, attack: 0.05 });
  }

  playCastleBell() {
    this._playSequence([783.99, 1046.5, 1318.5], { step: 0.16, duration: 0.85, type: 'triangle', peak: 0.16 });
  }

  playSongbirdChirp() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.15, 0.3].forEach((off, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const base = 1320 + i * 160;
      osc.frequency.setValueAtTime(base, now + off);
      osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + off + 0.07);
      osc.frequency.exponentialRampToValueAtTime(base * 0.96, now + off + 0.12);
      gain.gain.setValueAtTime(0.0001, now + off);
      gain.gain.linearRampToValueAtTime(0.13, now + off + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + off);
      osc.stop(now + off + 0.15);
    });
  }

  // Expressive, kid-friendly acoustic foley SFX for pre-literate 4-5yo instant joy!
  playSheepBaa() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Gentle vibrato formant bleat ("Baa~")
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.linearRampToValueAtTime(390, now + 0.08);
    osc.frequency.linearRampToValueAtTime(310, now + 0.38);
    lfo.type = 'sine';
    lfo.frequency.value = 17;
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(980, now);
    filter.Q.value = 2.6;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.45);
    lfo.stop(now + 0.45);
  }

  playPigGiggle(variant = 0) {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = variant === 1 ? [520, 660, 780] : [480, 620, 560];
    notes.forEach((f, i) => {
      this._playTone({ freq: f, endFreq: f * 1.28, startTime: now + i * 0.085, duration: 0.11, peak: 0.2 });
    });
  }

  playWolfSneeze() {
    this.init();
    if (!this.ctx) return;
    // Playful inhale "Ah..." -> accurately audio-clock-scheduled "...CHOO!"
    this._playTone({ freq: 220, endFreq: 440, type: 'triangle', duration: 0.21, attack: 0.12, peak: 0.16 });
    this._playNoiseBurst({ duration: 0.34, freq: 1700, sweepTo: 520, q: 1.5, vol: 0.38, startOffset: 0.17 });
  }

  playDiscoveryFanfare() {
    this._playSequence([523.25, 659.25, 783.99, 1046.5, 1318.5], { step: 0.085, duration: 0.65, type: 'triangle', peak: 0.18, attack: 0.02 });
  }

  _playWoodKnock() {
    const now = this.ctx.currentTime;
    [0, 0.14].forEach((off, i) => {
      this._playTone({ freq: 240 + i * 45, endFreq: 110, type: 'triangle', startTime: now + off, duration: 0.11, attack: 0.004, peak: 0.32 });
    });
  }

  playPropSfx(id, mode = 'normal', variant = 0) {
    this.init();
    if (!this.ctx || !id) return;

    // Bedtime & focus calm modes: NEVER play bells, loud bird chirps, or sharp pops — only hushed warm glow chime!
    if (mode === 'bedtime' || mode === 'focus') {
      this.playSoftGlowChime();
      return;
    }

    if (id.startsWith('sheep_')) return this.playSheepBaa();
    if (id.startsWith('pig_')) return this.playPigGiggle(variant);

    // O(1) dictionary lookup for prop sound categories
    const propDispatch = {
      wolf_actor: () => (variant === 1 ? this.playDizzyWhistle() : this.playWolfSneeze()),
      straw_house: () => { this._playNoiseBurst({ duration: 0.36, freq: 2400, sweepTo: 1200, q: 1.4, vol: 0.28 }); this.playSparkle(); },
      hay_bale: () => { this._playNoiseBurst({ duration: 0.36, freq: 2400, sweepTo: 1200, q: 1.4, vol: 0.28 }); this.playSparkle(); },
      wood_bridge: () => this._playWoodKnock(),
      stick_house: () => this._playWoodKnock(),
      log_pile: () => this._playWoodKnock(),
      signpost_start: () => this._playWoodKnock(),
      brick_house: () => this._playSequence([330, 440, 554.37], { step: 0.04, duration: 0.55, type: 'triangle', peak: 0.18, attack: 0.005 }),
      brick_pile: () => this._playSequence([330, 440, 554.37], { step: 0.04, duration: 0.55, type: 'triangle', peak: 0.18, attack: 0.005 }),
      mom_house: () => this._playSequence([330, 440, 554.37], { step: 0.04, duration: 0.55, type: 'triangle', peak: 0.18, attack: 0.005 }),
      brick_chimney: () => { this._playNoiseBurst({ duration: 0.5, freq: 800, sweepTo: 2200, q: 1.8, vol: 0.3 }); this.playSparkle(); },
      moon_lantern: () => this.playSoftGlowChime(),
      firework_lantern: () => this.playFireworkPop(),
      seagull_friend: () => this.playSeagullCall(),
      sandy_beach: () => this.playOceanWave(),
      lake_rowboat: () => this.playOceanWave(),
      kelp_forest: () => this.playOceanWave(),
      king_trident: () => this.playTridentFlash(),
      golden_shell_prop: () => this.playShellShatter(),
      golden_shell_stardust: () => this.playShellShatter(),
      coral_palace: () => this.playShellShatter(),
      woodland_songbird: () => (mode === 'emotional' ? this.playSoftGlowChime() : this.playSongbirdChirp()),
      sun_banner_castle: () => (mode === 'emotional' ? this.playSoftGlowChime() : this.playCastleBell()),
      magic_golden_flower: () => this.playSoftGlowChime(),
      royal_cradle_sun: () => this.playSoftGlowChime(),
      floating_lanterns: () => this.playSoftGlowChime(),
      paper_moon: () => this.playSoftGlowChime(),
    };

    const fn = propDispatch[id];
    if (fn) {
      fn();
    } else {
      this.playSparkle();
    }
  }
}
