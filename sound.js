// ===================== ЗВУКОВОЙ ДВИЖОК (WEB AUDIO API) =====================
const SoundEngine = {
  ctx: null,
  muted: false,
  bgmTimer: null,
  bgmStep: 0,
  isDungeon: false,

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  toggleMute() {
    this.muted = !this.muted;
    const btn = document.getElementById('soundBtn');
    if (btn) btn.textContent = this.muted ? '🔇' : '🔊';
    if (this.muted) {
      this.stopMusic();
    } else {
      this.init();
      this.startMusic(this.isDungeon);
    }
  },

  // Базовый генератор ноты/сигнала
  playTone(freq, type = 'triangle', duration = 0.15, vol = 0.12, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  },

  // Генератор шума (для ударов, взрывов и шагов)
  playNoise(duration = 0.12, vol = 0.12) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  },

  // --- ИГРОВЫЕ ЗВУКОВЫЕ ЭФФЕКТЫ ---
  hitPhys(isCrit = false) {
    this.playNoise(0.11, isCrit ? 0.22 : 0.13);
    this.playTone(isCrit ? 320 : 210, 'sawtooth', 0.14, isCrit ? 0.18 : 0.12, 65);
    if (isCrit) this.playTone(580, 'square', 0.12, 0.12, 220, 0.04);
  },

  hitMag(isCrit = false) {
    this.playTone(520, 'sine', 0.22, 0.14, 980);
    this.playTone(390, 'triangle', 0.25, 0.12, 740, 0.05);
    if (isCrit) this.playTone(880, 'sine', 0.2, 0.14, 1320, 0.08);
  },

  enemyHit() {
    this.playNoise(0.1, 0.15);
    this.playTone(140, 'square', 0.16, 0.14, 48);
  },

  kill() {
    this.playTone(260, 'sawtooth', 0.12, 0.14, 140);
    this.playTone(180, 'sawtooth', 0.22, 0.15, 55, 0.09);
  },

  bossKill() {
    const notes = [261.6, 329.6, 392.0, 523.2, 659.2];
    notes.forEach((n, i) => {
      this.playTone(n, 'triangle', 0.28, 0.16, null, i * 0.11);
    });
  },

  heal() {
    this.playTone(440, 'sine', 0.18, 0.12, 587);
    this.playTone(587, 'sine', 0.24, 0.12, 880, 0.1);
  },

  door() {
    this.playTone(130, 'triangle', 0.14, 0.12, 95);
  },

  loot() {
    this.playTone(660, 'sine', 0.1, 0.11);
    this.playTone(880, 'sine', 0.16, 0.12, null, 0.07);
  },

  levelUp() {
    const chord = [392.0, 493.9, 587.3, 784.0];
    chord.forEach((n, i) => {
      this.playTone(n, 'triangle', 0.25, 0.14, null, i * 0.09);
    });
  },

  // --- ФОНОВАЯ ЧИПТЮН-МЕЛОДИЯ (ХАБ И ПОДЗЕМЕЛЬЕ) ---
  startMusic(inDungeon = false) {
    this.isDungeon = inDungeon;
    if (this.muted) return;
    this.stopMusic();
    this.bgmStep = 0;

    // Спокойная мелодия для Хаба (ля-минор) и напряжённая для подземелья
    const hubNotes     = [220, 0, 261.6, 329.6, 293.7, 0, 261.6, 246.9, 220, 0, 196, 220, 246.9, 0, 164.8, 0];
    const dungeonNotes = [146.8, 146.8, 174.6, 164.8, 146.8, 130.8, 146.8, 0, 196.0, 174.6, 164.8, 146.8, 130.8, 110.0, 146.8, 0];

    const tempoMs = inDungeon ? 340 : 420;
    this.bgmTimer = setInterval(() => {
      if (this.muted) return;
      const melody = this.isDungeon ? dungeonNotes : hubNotes;
      const freq = melody.at(this.bgmStep % melody.length);
      if (freq > 0) {
        this.playTone(freq, this.isDungeon ? 'triangle' : 'sine', 0.28, 0.045);
      }
      this.bgmStep++;
    }, tempoMs);
  },

  stopMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
};
