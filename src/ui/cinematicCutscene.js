// Ps + Ae 風格 60fps 2D 多層手繪動畫播放器（支援多故事動態注入各自 60fps 2D 偶動畫引擎與配音時間軸精準同步）
export class CinematicCutscene {
  constructor(container, { onClose, onReplay, onSelectLang, onTogglePause }) {
    this.container = container;
    this.onClose = onClose || (() => {});
    this.onReplay = onReplay || (() => {});
    this.onSelectLang = onSelectLang || (() => {});
    this.onTogglePause = onTogglePause || (() => {});

    this.active = false;
    this.isPaused = false;
    this.cutscene = null;
    this.puppetScenes = {};
    this.puppetScene = null;
    this.currentShotIdx = -1;
    this.rafId = null;
    this.clockStart = 0;
    this.lastTime = 0;
    this.elapsed = 0;
    this.progress = 0;
    this.flashAlpha = 0;
    this.particles = [];
    this.smokePuffs = [];
    this.smokeTimer = 0;
    this.propImage = null;
    this.shotEls = [];
    this.firedShotSfx = new Set();

    this._mount();
    this._initParticles();
  }

  _mount() {
    this.container.innerHTML = `
      <div class="cinema-shell" id="cinemaShell">
        <div class="cinema-bar cinema-bar-top">
          <div class="cinema-title-wrap">
            <span class="cinema-tag">✦ 紙雕繪本動畫</span>
            <span class="cinema-title" id="cinemaTitle"></span>
          </div>
          <div class="cinema-controls">
            <div class="lang-switcher cinema-lang" role="group" aria-label="Language">
              <button type="button" class="lang-pill" data-lang="yue">粵</button>
              <button type="button" class="lang-pill" data-lang="cmn">普</button>
              <button type="button" class="lang-pill" data-lang="en">EN</button>
            </div>
            <button type="button" class="cinema-btn" id="btnCinemaPause"><span id="iconCinemaPause">⏸</span> <span id="lblCinemaPause">暫停</span></button>
            <button type="button" class="cinema-btn" id="btnCinemaReplay">↻ <span id="lblCinemaReplay">重播動畫</span></button>
            <button type="button" class="cinema-btn primary" id="btnCinemaClose">✕ <span id="lblCinemaClose">返回 3D 紙雕</span></button>
          </div>
        </div>

        <div class="cinema-viewport" id="cinemaViewport">
          <div class="cinema-shots-stage" id="cinemaShotsStage"></div>
          <canvas class="cinema-fx-canvas" id="cinemaFxCanvas"></canvas>
          <div class="cinema-film-grade" aria-hidden="true"></div>
          <div class="cinema-sun-flash" id="cinemaSunFlash" aria-hidden="true"></div>
          <div class="cinema-shot-caption" id="cinemaShotCaption"></div>

          <div class="cinema-bar-bottom">
            <div class="cinema-subtitles">
              <p class="cinema-sub-primary" id="cinemaSubPrimary"></p>
              <p class="cinema-sub-secondary" id="cinemaSubSecondary"></p>
            </div>
            <div class="cinema-timeline">
              <div class="cinema-timeline-fill" id="cinemaTimelineFill"></div>
              <div class="cinema-shot-ticks" id="cinemaShotTicks"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.els = {
      shell: this.container.querySelector('#cinemaShell'),
      title: this.container.querySelector('#cinemaTitle'),
      stage: this.container.querySelector('#cinemaShotsStage'),
      canvas: this.container.querySelector('#cinemaFxCanvas'),
      viewport: this.container.querySelector('#cinemaViewport'),
      sunFlash: this.container.querySelector('#cinemaSunFlash'),
      shotCaption: this.container.querySelector('#cinemaShotCaption'),
      subPrimary: this.container.querySelector('#cinemaSubPrimary'),
      subSecondary: this.container.querySelector('#cinemaSubSecondary'),
      timelineFill: this.container.querySelector('#cinemaTimelineFill'),
      shotTicks: this.container.querySelector('#cinemaShotTicks'),
      btnPause: this.container.querySelector('#btnCinemaPause'),
      iconPause: this.container.querySelector('#iconCinemaPause'),
      lblPause: this.container.querySelector('#lblCinemaPause'),
      btnReplay: this.container.querySelector('#btnCinemaReplay'),
      btnClose: this.container.querySelector('#btnCinemaClose'),
      lblReplay: this.container.querySelector('#lblCinemaReplay'),
      lblClose: this.container.querySelector('#lblCinemaClose'),
    };

    this.ctx = this.els.canvas.getContext('2d');

    this.els.btnPause.addEventListener('click', () => {
      this.onTogglePause();
    });
    this.els.btnClose.addEventListener('click', () => {
      this.close();
      this.onClose();
    });
    this.els.btnReplay.addEventListener('click', () => {
      this.onReplay();
    });
    this.container.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.addEventListener('click', () => this.onSelectLang(btn.dataset.lang));
    });

    const handleResize = () => {
      if (this.active) this._resizeCanvas();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', () => {
      setTimeout(handleResize, 120);
    });
  }

  _initParticles() {
    this.particles = [];
    for (let i = 0; i < 84; i++) {
      this.particles.push(this._makeParticle(i < 28 ? 'straw' : 'mote', true));
    }
  }

  _makeParticle(kind, randomX = false) {
    return {
      kind,
      x: randomX ? Math.random() : -0.08,
      y: Math.random(),
      vx: kind === 'straw' ? 0.05 + Math.random() * 0.09 : 0.012 + Math.random() * 0.025,
      vy: kind === 'straw' ? (Math.random() - 0.52) * 0.05 : -0.015 - Math.random() * 0.02,
      size: kind === 'straw' ? 10 + Math.random() * 14 : 2 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 3.8,
      alpha: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    };
  }

  _resizeCanvas() {
    const rect = this.els.viewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, rect.width <= 768 ? 1.75 : 2);
    this.els.canvas.width = Math.max(2, Math.floor(rect.width * dpr));
    this.els.canvas.height = Math.max(2, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.viewW = rect.width;
    this.viewH = rect.height;
    this.dpr = dpr;
  }

  // Inject the active story's 2D puppet cutscene map when opening a book from the bookshelf
  setPuppetScenes(scenesMap) {
    this.puppetScenes = scenesMap || {};
  }

  open(cutscene, { scene, lang, secondaryLang, onShotSfx } = {}) {
    this.cutscene = cutscene;
    this.onShotSfx = onShotSfx || (() => {});
    this.active = true;
    this.currentShotIdx = -1;
    this.progress = 0;
    this.elapsed = 0;
    this.smokePuffs = [];
    this.smokeTimer = 0;
    this.propImage = null;
    if (cutscene.propImg) {
      const pi = new Image();
      pi.src = cutscene.propImg;
      this.propImage = pi;
    }
    this.firedShotSfx.clear();
    this.puppetScene =
      cutscene.type === 'puppet' && cutscene.sceneKey ? this.puppetScenes[cutscene.sceneKey] || null : null;

    if (this.puppetScene) {
      this.puppetScene.reset();
      this.els.stage.innerHTML = '';
      this.els.stage.style.display = 'none';
      this.shotEls = [];
      const beats = cutscene.beats || [];
      this.els.shotTicks.innerHTML = beats
        .slice(1)
        .map((b) => `<span class="cinema-tick" style="left:${(b.from * 100).toFixed(1)}%"></span>`)
        .join('');
    } else {
      this.els.stage.style.display = 'block';
      // Build shot DOM layers
      this.els.stage.innerHTML = (cutscene.shots || [])
        .map(
          (shot, idx) => `
          <div class="cinema-shot" data-shot-idx="${idx}">
            <img src="${shot.img}" alt="Cutscene shot ${idx + 1}" decoding="async" />
          </div>`
        )
        .join('');
      this.shotEls = Array.from(this.els.stage.querySelectorAll('.cinema-shot'));

      // Build timeline shot dividers
      this.els.shotTicks.innerHTML = (cutscene.shots || [])
        .slice(1)
        .map((shot) => `<span class="cinema-tick" style="left:${(shot.from * 100).toFixed(1)}%"></span>`)
        .join('');
    }

    this.updateText({ scene, lang, secondaryLang });

    this.container.classList.add('active');
    this._resizeCanvas();
    this.lastTime = performance.now();
    this._startLoop();
  }

  updateText({ scene, lang, secondaryLang }) {
    if (!this.cutscene) return;
    this.els.title.textContent = this.cutscene.title[lang] || this.cutscene.title.yue;
    this.els.lblReplay.textContent = lang === 'en' ? 'Replay' : lang === 'cmn' ? '重播动画' : '重播動畫';
    this.els.lblClose.textContent = lang === 'en' ? 'Back to 3D' : lang === 'cmn' ? '返回 3D 纸雕' : '返回 3D 紙雕';
    this._syncPauseButton(lang);

    this.container.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    if (scene) {
      const subSrc = scene.subtitle || scene.text;
      this.els.subPrimary.textContent = subSrc[lang] || '';
      if (secondaryLang && secondaryLang !== lang) {
        this.els.subSecondary.textContent = subSrc[secondaryLang] || '';
        this.els.subSecondary.style.display = 'block';
      } else {
        this.els.subSecondary.style.display = 'none';
      }
    }
    this.activeLang = lang;
    this._updateShotCaption();
  }

  setLiveSubtitle(primaryText, secondaryText = '') {
    if (this.els.subPrimary.textContent !== primaryText) {
      this.els.subPrimary.textContent = primaryText || '';
    }
    if (secondaryText) {
      if (this.els.subSecondary.textContent !== secondaryText) {
        this.els.subSecondary.textContent = secondaryText;
      }
      this.els.subSecondary.style.display = 'block';
    } else {
      this.els.subSecondary.style.display = 'none';
    }
  }

  _syncPauseButton(lang) {
    const l = lang || this.activeLang || 'yue';
    if (this.isPaused) {
      this.els.iconPause.textContent = '▶';
      this.els.lblPause.textContent = l === 'en' ? 'Resume' : l === 'cmn' ? '继续' : '繼續';
    } else {
      this.els.iconPause.textContent = '⏸';
      this.els.lblPause.textContent = l === 'en' ? 'Pause' : l === 'cmn' ? '暂停' : '暫停';
    }
    this.els.btnPause.classList.toggle('is-paused', this.isPaused);
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
    this.lastTime = performance.now();
    this._syncPauseButton(this.activeLang);
  }

  _updateShotCaption() {
    if (!this.cutscene || this.currentShotIdx < 0) return;
    const list = this.puppetScene ? this.cutscene.beats || [] : this.cutscene.shots || [];
    const item = list[this.currentShotIdx];
    const cap = item && item.caption && item.caption[this.activeLang || 'yue'];
    if (cap) {
      this.els.shotCaption.textContent = cap;
      this.els.shotCaption.classList.add('visible');
    } else {
      this.els.shotCaption.classList.remove('visible');
    }
  }

  setProgress(normProgress) {
    if (!this.active || !this.cutscene) return;
    const p = Math.max(0, Math.min(1, normProgress));
    this.progress = p;
    this.els.timelineFill.style.width = `${(p * 100).toFixed(2)}%`;

    if (this.puppetScene) {
      const beats = this.cutscene.beats || [];
      let beatIdx = Math.max(0, beats.length - 1);
      for (let i = 0; i < beats.length; i++) {
        if (p >= beats[i].from && p < beats[i].to) {
          beatIdx = i;
          break;
        }
      }
      if (beatIdx !== this.currentShotIdx) {
        this.currentShotIdx = beatIdx;
        this._updateShotCaption();
      }
      return;
    }

    const shots = this.cutscene.shots || [];
    let activeIdx = shots.length - 1;
    for (let i = 0; i < shots.length; i++) {
      if (p >= shots[i].from && p < shots[i].to) {
        activeIdx = i;
        break;
      }
    }

    if (activeIdx !== this.currentShotIdx) {
      const prevIdx = this.currentShotIdx;
      this.currentShotIdx = activeIdx;
      this.shotEls.forEach((el, idx) => {
        el.classList.toggle('is-active', idx === activeIdx);
      });
      if (prevIdx >= 0) {
        // Warm Studio Bind golden sunlight dissolve flash on shot cut
        this.flashAlpha = 0.42;
      }
      const shot = shots[activeIdx];
      if (shot && shot.sfx && !this.firedShotSfx.has(activeIdx)) {
        this.firedShotSfx.add(activeIdx);
        this.onShotSfx(shot.sfx);
      }
      this._updateShotCaption();
    }

    // Smooth choreographed Ken Burns + subtle Studio Bind film-weave camera transform
    const shot = shots[activeIdx];
    const shotEl = this.shotEls[activeIdx];
    if (shot && shotEl) {
      const span = Math.max(0.001, shot.to - shot.from);
      const localT = Math.max(0, Math.min(1, (p - shot.from) / span));
      // Smooth sine ease-in-out
      const ease = localT < 0.5 ? 2 * localT * localT : 1 - Math.pow(-2 * localT + 2, 2) / 2;

      const s0 = shot.camStart || { scale: 1.04, x: 0, y: 0, rot: 0 };
      const s1 = shot.camEnd || { scale: 1.12, x: 0, y: 0, rot: 0 };
      const scale = s0.scale + (s1.scale - s0.scale) * ease;
      let tx = s0.x + (s1.x - s0.x) * ease;
      let ty = s0.y + (s1.y - s0.y) * ease;
      const rot = s0.rot + (s1.rot - s0.rot) * ease;

      // Subtle hand-drawn paper breathe + cheerful rhythmic trotting bounce during active building shots
      const weaveX = Math.sin(this.elapsed * 3.1) * 0.08;
      const weaveY = Math.cos(this.elapsed * 2.4) * 0.08;
      const trotBounceY =
        shot.effect === 'straw_action'
          ? -Math.abs(Math.sin(this.elapsed * 7.2)) * 0.65
          : shot.effect === 'roof_build'
            ? Math.sin(this.elapsed * 5.6) * 0.38
            : 0;
      const actionShake =
        shot.effect === 'straw_action' || shot.effect === 'roof_build'
          ? Math.sin(this.elapsed * 16) * 0.14
          : 0;

      tx += weaveX + actionShake;
      ty += weaveY + trotBounceY;

      const img = shotEl.querySelector('img');
      if (img) {
        img.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      }
    }
  }

  close() {
    this.active = false;
    this.container.classList.remove('active');
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _startLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const frame = (now) => {
      if (!this.active) return;
      this.rafId = requestAnimationFrame(frame);
      if (this.isPaused) {
        this.lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.elapsed += dt;
      if (this.puppetScene) {
        const W = this.viewW || 1280;
        const H = this.viewH || 720;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, W, H);

        // Adaptive framing: on narrow portrait phones/tablets (W/H < 1.22), preserve clean 16:10
        // widescreen storybook framing inside warm dark-wood study matting so characters never squish or overlap!
        if (W / H < 1.22) {
          ctx.fillStyle = '#342216';
          ctx.fillRect(0, 0, W, H);
          const stageW = W;
          const stageH = Math.min(H * 0.72, Math.round(W / 1.5));
          // Slightly above dead-center so bottom subtitles sit cleanly in the lower dark-wood matting
          const offsetY = Math.max(12, Math.round((H - stageH) * 0.42));
          const virtualW = 960;
          const virtualH = Math.round(virtualW * (stageH / stageW));
          const scale = stageW / virtualW;

          ctx.save();
          ctx.beginPath();
          ctx.rect(0, offsetY, stageW, stageH);
          ctx.clip();
          ctx.translate(0, offsetY);
          ctx.scale(scale, scale);
          this.puppetScene.render(ctx, virtualW, virtualH, this.progress, dt, (sfx) => this.onShotSfx(sfx));
          ctx.restore();

          // Subtle warm gold storybook frame border top & bottom
          ctx.strokeStyle = 'rgba(244, 211, 140, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, offsetY + 0.5);
          ctx.lineTo(W, offsetY + 0.5);
          ctx.moveTo(0, offsetY + stageH - 0.5);
          ctx.lineTo(W, offsetY + stageH - 0.5);
          ctx.stroke();
        } else {
          this.puppetScene.render(ctx, W, H, this.progress, dt, (sfx) => this.onShotSfx(sfx));
        }
      } else {
        this._renderEffects(dt);
      }
    };
    this.rafId = requestAnimationFrame(frame);
  }

  _renderEffects(dt) {
    const ctx = this.ctx;
    const W = this.viewW || 1280;
    const H = this.viewH || 720;
    ctx.clearRect(0, 0, W, H);

    const shot = this.cutscene && this.cutscene.shots[Math.max(0, this.currentShotIdx)];
    const mode = shot ? shot.effect : 'meadow_pollen';
    const isAction = mode === 'straw_action' || mode === 'roof_build';

    // 1. Studio Bind Volumetric Diagonal Sunbeams (God Rays)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayCount = 4;
    for (let i = 0; i < rayCount; i++) {
      const sway = Math.sin(this.elapsed * 0.45 + i * 1.4) * 28;
      const rx = W * (0.14 + i * 0.22) + sway;
      const rw = W * (0.11 + (i % 2) * 0.05);
      const pulse = 0.08 + Math.sin(this.elapsed * 0.8 + i) * 0.035;
      const grad = ctx.createLinearGradient(rx, 0, rx + W * 0.18, H);
      grad.addColorStop(0, `rgba(255, 244, 198, ${(pulse * 1.35).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(255, 224, 148, ${(pulse * 0.65).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 210, 120, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.4, 0);
      ctx.lineTo(rx + rw * 0.6, 0);
      ctx.lineTo(rx + rw * 1.1 + W * 0.16, H);
      ctx.lineTo(rx - rw * 0.1 + W * 0.12, H);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Subtle Warm Sunlight Corner Lens Bloom
    const bloom = ctx.createRadialGradient(W * 0.16, H * 0.14, 12, W * 0.16, H * 0.14, W * 0.45);
    bloom.addColorStop(0, 'rgba(255, 245, 204, 0.22)');
    bloom.addColorStop(0.5, 'rgba(255, 218, 138, 0.07)');
    bloom.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 3. Swirling Golden Straw Blades & Sunlit Pollen Dust Motes
    const speedMul = isAction ? 2.1 : 0.85;
    for (const p of this.particles) {
      if (p.kind === 'straw' && !isAction && mode !== 'cottage_reveal') {
        // Fewer stray straw wisps during calm nap/discovery
        if (p.phase > 2.2) continue;
      }

      p.x += p.vx * speedMul * dt;
      p.y += (p.vy * speedMul + Math.sin(this.elapsed * 2.2 + p.phase) * 0.015) * dt;
      p.rot += p.vrot * speedMul * dt;

      if (p.x > 1.08 || p.y < -0.08 || p.y > 1.08) {
        Object.assign(p, this._makeParticle(p.kind, false));
        p.y = 0.12 + Math.random() * 0.82;
      }

      const px = p.x * W;
      const py = p.y * H;

      if (p.kind === 'straw') {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(248, 212, 108, ${(p.alpha * (isAction ? 0.92 : 0.55)).toFixed(2)})`;
        ctx.strokeStyle = `rgba(112, 74, 34, ${(p.alpha * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        // Warm glowing sunlit wheat pollen / bokeh mote
        const tw = 0.65 + Math.sin(this.elapsed * 3.2 + p.phase) * 0.35;
        const r = p.size * (mode === 'golden_nap' ? 1.35 : 1.0);
        const mg = ctx.createRadialGradient(px, py, 0, px, py, r * 2.2);
        mg.addColorStop(0, `rgba(255, 250, 216, ${(p.alpha * tw).toFixed(2)})`);
        mg.addColorStop(0.5, `rgba(255, 224, 140, ${(p.alpha * tw * 0.45).toFixed(2)})`);
        mg.addColorStop(1, 'rgba(255, 210, 120, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(px, py, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Subtle Hand-Drawn Breeze Arcs & Playful Hand-Painted Straw Bundle Toss during straw_action
    if (isAction) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 222, 0.32)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const t = (this.elapsed * 0.95 + i * 0.31) % 1;
        const sx = t * W * 1.15 - W * 0.1;
        const sy = H * (0.2 + ((i * 0.17) % 0.65));
        const len = 55 + (i % 3) * 35;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + len * 0.5, sy - 8, sx + len, sy - 3);
        ctx.stroke();
      }
      ctx.restore();

      // Genuine hand-painted watercolor straw bundle gracefully tossing across frame!
      if (mode === 'straw_action' && this.propImage && this.propImage.complete && this.propImage.naturalWidth > 0) {
        const arc = (this.elapsed * 0.62) % 1;
        const bx = W * (0.14 + arc * 0.72);
        const by = H * (0.76 - Math.sin(arc * Math.PI) * 0.44);
        const bw = Math.min(185, W * 0.145);
        const bh = bw * (this.propImage.naturalHeight / this.propImage.naturalWidth);
        const fade = Math.sin(arc * Math.PI);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(-0.35 + arc * 1.35);
        ctx.globalAlpha = Math.min(0.92, fade * 1.35);
        ctx.shadowColor = 'rgba(74, 48, 24, 0.25)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(this.propImage, -bw * 0.5, -bh * 0.5, bw, bh);
        ctx.restore();
      }
    }

    // 4b. Soft Hand-Painted Watercolor Chimney Smoke Puffs during cottage_reveal
    if (shot && shot.chimney) {
      this.smokeTimer += dt;
      if (this.smokeTimer > 0.38) {
        this.smokeTimer = 0;
        this.smokePuffs.push({
          x: shot.chimney.x * W + (Math.random() - 0.5) * 14,
          y: shot.chimney.y * H,
          vx: 14 + Math.random() * 18,
          vy: -26 - Math.random() * 18,
          r: 12 + Math.random() * 10,
          life: 1.0,
        });
      }
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const sp = this.smokePuffs[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.r += 14 * dt;
      sp.life -= 0.42 * dt;
      if (sp.life <= 0) {
        this.smokePuffs.splice(i, 1);
        continue;
      }
      const sg = ctx.createRadialGradient(sp.x, sp.y, sp.r * 0.15, sp.x, sp.y, sp.r);
      sg.addColorStop(0, `rgba(255, 251, 240, ${(sp.life * 0.48).toFixed(2)})`);
      sg.addColorStop(1, 'rgba(255, 248, 232, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Golden sunlight cross-cut flash fade
    if (this.flashAlpha > 0.005) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.4);
      this.els.sunFlash.style.opacity = this.flashAlpha.toFixed(3);
    } else {
      this.els.sunFlash.style.opacity = '0';
    }
  }
}
