// 溫馨八音盒／木吉他風程式合成配樂與互動紙雕音效系統（Web Audio API）
export class CozySoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.bgmEnabled = true;
    this.bgmTimer = null;
    this.step = 0;
    this.isDucked = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.85;
    this.masterGain.connect(this.ctx.destination);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.bgmEnabled ? 0.22 : 0;
    this.bgmGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.55;
    this.sfxGain.connect(this.masterGain);
  }

  setBgmEnabled(enabled) {
    this.bgmEnabled = enabled;
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    const target = enabled ? (this.isDucked ? 0.12 : 0.24) : 0;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(target, now, 0.25);
  }

  setNarrationDucking(ducked) {
    this.isDucked = ducked;
    if (!this.ctx || !this.bgmGain || !this.bgmEnabled) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(ducked ? 0.12 : 0.24, now, 0.35);
  }

  startBgm() {
    this.init();
    if (this.bgmTimer || !this.ctx) return;

    // Cozy warm F-major music-box / acoustic lullaby motif (MIDI notes)
    const melody = [
      65, 69, 72, 74, 72, 69, 65, null,
      67, 70, 74, 77, 74, 70, 67, null,
      69, 72, 76, 79, 76, 72, 69, null,
      65, 69, 72, 74, 72, null, 65, null,
    ];
    const bass = [53, 53, 55, 55, 57, 57, 53, 48];

    const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

    const scheduleStep = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = this.step % melody.length;
      const note = melody[idx];

      if (note !== null) {
        this._playMusicBoxNote(midiToFreq(note), now, 1.35, 0.36);
      }
      if (idx % 4 === 0) {
        const bNote = bass[Math.floor(idx / 4) % bass.length];
        this._playWarmPluck(midiToFreq(bNote), now, 1.7, 0.32);
      }
      this.step++;
    };

    scheduleStep();
    this.bgmTimer = setInterval(scheduleStep, 560);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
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

  // Soft filtered noise burst helper (paper rustle, wind whoosh, fireplace crackle)
  _playNoiseBurst({ duration = 0.25, freq = 1200, q = 1.2, vol = 0.25, sweepTo = null } = {}) {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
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
    // Tactile staggered paper-fold pops
    [0, 0.09, 0.19].forEach((offset, idx) => {
      const t = this.ctx.currentTime + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220 + idx * 55, t);
      osc.frequency.exponentialRampToValueAtTime(420 + idx * 90, t + 0.08);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.14);
    });
    this._playNoiseBurst({ duration: 0.28, freq: 1800, sweepTo: 700, q: 1.0, vol: 0.16 });
  }

  playSparkle() {
    this.init();
    if (!this.ctx) return;
    const notes = [880, 1174.66, 1396.91, 1760];
    notes.forEach((f, i) => {
      const t = this.ctx.currentTime + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  // Narrative sync cue SFX
  playDoorKnock() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.18, 0.36].forEach((off) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, now + off);
      osc.frequency.exponentialRampToValueAtTime(82, now + off + 0.08);
      gain.gain.setValueAtTime(0.36, now + off);
      gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.1);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + off);
      osc.stop(now + off + 0.11);
    });
  }

  playHammerBuild() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.22, 0.44, 0.66].forEach((off, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360 + (i % 2) * 80, now + off);
      osc.frequency.exponentialRampToValueAtTime(150, now + off + 0.08);
      gain.gain.setValueAtTime(0.24, now + off);
      gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + off);
      osc.stop(now + off + 0.1);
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
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210 - i * 42, now + off);
      osc.frequency.exponentialRampToValueAtTime(55, now + off + 0.16);
      gain.gain.setValueAtTime(0.28, now + off);
      gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + off);
      osc.stop(now + off + 0.2);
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

  playPropSfx(id) {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (id === 'wolf_actor') {
      // Playful huff & puff wind whoosh
      this._playNoiseBurst({ duration: 0.72, freq: 380, sweepTo: 1150, q: 2.2, vol: 0.4 });
      return;
    }

    if (id === 'straw_house' || id === 'hay_bale') {
      this._playNoiseBurst({ duration: 0.36, freq: 2400, sweepTo: 1200, q: 1.4, vol: 0.28 });
      this.playSparkle();
      return;
    }

    if (id === 'wood_bridge' || id === 'stick_house' || id === 'log_pile' || id === 'signpost_start') {
      // Warm wooden knock-knock
      [0, 0.14].forEach((off, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240 + i * 45, now + off);
        osc.frequency.exponentialRampToValueAtTime(110, now + off + 0.09);
        gain.gain.setValueAtTime(0.32, now + off);
        gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + off);
        osc.stop(now + off + 0.12);
      });
      return;
    }

    if (id === 'brick_house' || id === 'brick_pile' || id === 'mom_house') {
      // Sturdy warm masonry tap + cozy hearth chord
      [330, 440, 554.37].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        gain.gain.setValueAtTime(0.18, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + i * 0.04);
        osc.stop(now + 0.6);
      });
      return;
    }

    if (id === 'brick_chimney') {
      // Cozy fireplace pop + steam puff
      this._playNoiseBurst({ duration: 0.5, freq: 800, sweepTo: 2200, q: 1.8, vol: 0.3 });
      this.playSparkle();
      return;
    }

    if (id.startsWith('sheep_') || id.startsWith('pig_')) {
      // Cute bouncy dual-tone animal giggle/bleat
      const base = id.startsWith('sheep_') ? 460 : 540;
      [0, 0.11].forEach((off, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base + i * 110, now + off);
        osc.frequency.exponentialRampToValueAtTime(base + 180 + i * 90, now + off + 0.09);
        gain.gain.setValueAtTime(0.22, now + off);
        gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + off);
        osc.stop(now + off + 0.15);
      });
      return;
    }

    this.playSparkle();
  }
}
