import type { LevelTheme, SettingsData } from './types';

// Traditional Persian Dastgah-inspired intervals (frequencies in Hz)
// Rooted around D for warm Zurkhaneh / Bayat-e Esfahan & Shur flavor
const SCALES: Record<LevelTheme, number[]> = {
  bazaar: [293.66, 319.5, 349.23, 392.0, 440.0, 466.16, 523.25, 587.33],
  neighborhood: [261.63, 293.66, 311.13, 349.23, 392.0, 415.3, 466.16, 523.25],
  zurkhaneh: [220.0, 240.0, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0],
  fortress: [196.0, 220.0, 233.08, 261.63, 293.66, 311.13, 349.23, 392.0],
  palace: [185.0, 207.65, 220.0, 246.94, 277.18, 293.66, 329.63, 369.99],
};

class PersianAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private theme: LevelTheme = 'bazaar';
  private isPlayingMusic = false;
  private bossMode = false;
  private settings: SettingsData = {
    musicVolume: 0.45,
    sfxVolume: 0.72,
    muted: false,
    touchMode: 'auto',
    language: 'en',
    heroStyle: 'art',
  };

  public setSettings(settings: SettingsData) {
    this.settings = settings;
    if (settings.muted && this.isPlayingMusic) {
      this.stopMusicLoop();
    } else if (!settings.muted && this.isPlayingMusic && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public startMusic(theme: LevelTheme, bossMode = false) {
    this.theme = theme;
    this.bossMode = bossMode;
    this.isPlayingMusic = true;
    this.step = 0;
    this.stopMusicLoop();
    if (!this.settings.muted) {
      this.startMusicLoop();
    }
  }

  public setBossMode(bossMode: boolean) {
    if (this.bossMode === bossMode) return;
    this.bossMode = bossMode;
    if (this.isPlayingMusic && !this.settings.muted) {
      this.stopMusicLoop();
      this.startMusicLoop();
    }
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    this.stopMusicLoop();
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startMusicLoop() {
    this.stopMusicLoop();
    const interval = this.bossMode ? 170 : this.theme === 'zurkhaneh' ? 190 : 215;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.settings.muted || this.settings.musicVolume <= 0.01) return;
      this.tickMusic();
    }, interval);
  }

  private tickMusic() {
    const s = this.step % 16;
    const scale = SCALES[this.theme];
    const vol = this.settings.musicVolume * 0.25;

    // 6/8 Iranian Tombak / Zarb rhythmic pattern (Dum & Tak)
    const dumPattern = this.bossMode
      ? [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1]
      : [1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0];
    const takPattern = this.bossMode
      ? [0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0]
      : [0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1];

    if (dumPattern[s]) this.playTombakDum(vol * (this.bossMode ? 1.15 : 0.9));
    if (takPattern[s]) this.playTombakTak(vol * 0.45);

    // Tar / Setar plucked phrase
    const melody = this.bossMode
      ? [0, 2, 3, 2, 4, 3, 5, 4, 2, 0, 3, 2, 6, 5, 4, 3]
      : this.theme === 'zurkhaneh'
        ? [0, -1, 3, 4, -1, 3, 2, -1, 4, 5, 4, 3, 2, -1, 1, 0]
        : [0, -1, 2, 3, 4, -1, 3, 2, 5, -1, 4, 3, 2, 1, -1, 0];

    const idx = melody[s];
    if (idx >= 0) {
      const freq = scale[idx % scale.length];
      this.playTarPluck(freq, vol * (this.bossMode ? 0.65 : 0.55));
    }

    // Subtle bass drone on beat 0 and 8
    if (s === 0 || s === 8) {
      this.playDrone(scale[0] * 0.5, vol * 0.42);
    }

    // Faint Zurkhaneh bell shimmer in Arena
    if (this.theme === 'zurkhaneh' && s === 0 && this.step % 32 === 0) {
      this.playZang(vol * 0.35);
    }

    this.step++;
  }

  private playTombakDum(vol: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, t);
    osc.frequency.exponentialRampToValueAtTime(56, t + 0.14);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  private playTombakTak(vol: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.05);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  private playTarPluck(freq: number, vol: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    // Tiny Persian microtonal bend on entry
    osc.frequency.exponentialRampToValueAtTime(freq * 1.006, t + 0.03);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.12);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, t);
    filter.frequency.exponentialRampToValueAtTime(600, t + 0.24);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.29);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.31);
  }

  private playDrone(freq: number, vol: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 1.4);
  }

  private playZang(vol: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [880, 1320, 2110].forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(vol / (i + 1.4), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.75 - i * 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  // --- Gameplay SFX ---
  private sfxGain(): number {
    if (this.settings.muted) return 0;
    return this.settings.sfxVolume * 0.35;
  }

  public sfxSwing(heavy = false) {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 180 : 280, t);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 75 : 115, t + 0.09);
    gain.gain.setValueAtTime(g * 0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  public sfxHit(heavy = false) {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = heavy ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(heavy ? 140 : 200, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + (heavy ? 0.16 : 0.1));
    gain.gain.setValueAtTime(g * (heavy ? 0.9 : 0.6), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.18 : 0.11));

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(heavy ? 700 : 950, t);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);

    if (heavy) {
      this.playTombakDum(g * 0.95);
    }
  }

  public sfxBlock(parry = false) {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(parry ? 920 : 520, t);
    osc.frequency.exponentialRampToValueAtTime(parry ? 1420 : 320, t + 0.14);
    gain.gain.setValueAtTime(g * (parry ? 0.85 : 0.55), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  public sfxJump() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.12);
    gain.gain.setValueAtTime(g * 0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  public sfxCoin() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.055);
      gain.gain.setValueAtTime(g * 0.4, t + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.2);
    });
  }

  public sfxHeal() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.07);
      gain.gain.setValueAtTime(g * 0.38, t + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t + i * 0.07);
      osc.stop(t + i * 0.07 + 0.3);
    });
  }

  public sfxSpecial() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    this.playZang(g * 0.75);
    this.playTombakDum(g * 1.1);
  }

  public sfxBell() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    this.playZang(g * 0.95);
  }

  public sfxBreak() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.14;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(g * 0.55, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(t);
  }

  public sfxHurt() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.18);
    gain.gain.setValueAtTime(g * 0.6, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  public sfxVictory() {
    const g = this.sfxGain();
    if (!this.ctx || g <= 0) return;
    const notes = [293.66, 392.0, 440.0, 587.33];
    notes.forEach((n, i) => {
      setTimeout(() => {
        this.playTarPluck(n, g * 0.7);
        if (i === 3) this.playZang(g * 0.8);
      }, i * 150);
    });
  }
}

export const audio = new PersianAudioEngine();
