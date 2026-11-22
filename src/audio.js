/**
 * Arabel's Traveling Plan - Web Audio API Synthesizer
 * Gentle, warm, kid-friendly sound effects and cheerful Children's Song Background Music.
 */

class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmGainNode = null;

    const saved = localStorage.getItem('arabel_sound_enabled');
    if (saved !== null) {
      this.enabled = saved === 'true';
    }
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.ctx && !this.bgmGainNode) {
      this.bgmGainNode = this.ctx.createGain();
      this.bgmGainNode.gain.setValueAtTime(0.065, this.ctx.currentTime);
      this.bgmGainNode.connect(this.ctx.destination);
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('arabel_sound_enabled', this.enabled);
    if (this.enabled) {
      this.init();
      this.playPop();
      this.startBGM();
    } else {
      this.stopBGM();
    }
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  // ==========================================================================
  // BACKGROUND MUSIC (BGM): Lagu Anak-Anak "Naik Kereta Api" & "Bintang Kecil"
  // ==========================================================================

  startBGM() {
    if (!this.enabled || this.bgmPlaying) return;
    this.init();
    if (!this.ctx) return;

    this.bgmPlaying = true;
    this.scheduleBgmLoop();
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  scheduleBgmLoop() {
    if (!this.bgmPlaying || !this.enabled || !this.ctx) return;

    const beat = 0.28; // ~107 BPM cheerful tempo
    const now = this.ctx.currentTime + 0.05;

    // Frequencies (Hz)
    const N = {
      C3: 130.81, G3: 196.00, F3: 174.61, A3: 220.00,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
    };

    // Part 1: "Naik Kereta Api" (Cheerful Indonesian Children's Theme)
    const melody1 = [
      // "Na-ik ke-re-ta a-pi tut tut tut"
      [N.G4, 0.5], [N.C5, 0.75], [N.C5, 0.5], [N.C5, 0.5], [N.E5, 0.75], [N.D5, 0.5], [N.C5, 0.5], [N.D5, 0.5], [N.E5, 1.0],
      // "Si-a-pa hen-dak tu-rut"
      [N.C5, 0.5], [N.D5, 0.5], [N.E5, 0.5], [N.F5, 0.5], [N.G5, 0.75], [N.F5, 0.5], [N.E5, 0.5], [N.D5, 0.5], [N.C5, 1.0],
      // "Ke Ban-dung Su-ra-ba-ya"
      [N.G4, 0.5], [N.C5, 0.5], [N.D5, 0.5], [N.E5, 0.5], [N.F5, 0.5], [N.G5, 0.5], [N.E5, 0.5], [N.C5, 0.5], [N.D5, 1.0],
      // "Bo-leh-lah na-ik de-ngan per-cu-ma"
      [N.C5, 0.5], [N.D5, 0.5], [N.E5, 0.5], [N.F5, 0.5], [N.G5, 0.75], [N.E5, 0.5], [N.D5, 0.5], [N.C5, 1.5]
    ];

    // Part 2: "Bintang Kecil" (Gentle variation)
    const melody2 = [
      [N.C5, 0.75], [N.C5, 0.75], [N.G5, 0.75], [N.G5, 0.75], [N.A5, 0.75], [N.A5, 0.75], [N.G5, 1.5],
      [N.F5, 0.75], [N.F5, 0.75], [N.E5, 0.75], [N.E5, 0.75], [N.D5, 0.75], [N.D5, 0.75], [N.C5, 1.5],
      [N.G5, 0.75], [N.G5, 0.75], [N.F5, 0.75], [N.F5, 0.75], [N.E5, 0.75], [N.E5, 0.75], [N.D5, 1.5],
      [N.C5, 0.75], [N.C5, 0.75], [N.G5, 0.75], [N.G5, 0.75], [N.A5, 0.75], [N.A5, 0.75], [N.G5, 1.5]
    ];

    const fullMelody = [...melody1, ...melody2];

    let t = now;
    fullMelody.forEach(([freq, dur]) => {
      this.playMusicBoxNote(freq, t, dur * beat * 0.9);
      t += dur * beat;
    });

    // Gentle Bass Line
    const bassChords = [
      N.C3, N.G3, N.C3, N.F3, N.C3, N.G3, N.C3, N.G3,
      N.C3, N.G3, N.C3, N.F3, N.C3, N.G3, N.C3, N.G3,
      N.C3, N.F3, N.C3, N.G3, N.C3, N.F3, N.G3, N.C3
    ];
    let bt = now;
    bassChords.forEach(freq => {
      this.playBassNote(freq, bt, beat * 1.5);
      bt += beat * 2;
    });

    const totalDuration = (t - now) * 1000;
    this.bgmTimer = setTimeout(() => {
      this.scheduleBgmLoop();
    }, totalDuration - 50);
  }

  playMusicBoxNote(freq, time, duration) {
    if (!this.ctx || !this.bgmGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.3, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.bgmGainNode);

    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  playBassNote(freq, time, duration) {
    if (!this.ctx || !this.bgmGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.18, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.bgmGainNode);

    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  // ==========================================================================
  // SOUND EFFECTS (SFX)
  // ==========================================================================

  playPop() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.08);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  playMeow() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.25, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.42);
  }

  playMunch() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [0, 0.12, 0.24].forEach((delay) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(350 + Math.random() * 50, now + delay);
      osc.frequency.exponentialRampToValueAtTime(200, now + delay + 0.08);

      gain.gain.setValueAtTime(0.18, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.09);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.1);
    });
  }

  playCoin() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [987.77, 1318.51];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);

      gain.gain.setValueAtTime(0.22, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.36);
    });
  }

  playVictory() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.50];
    melody.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);

      const noteDuration = idx === melody.length - 1 ? 0.6 : 0.25;
      gain.gain.setValueAtTime(0.22, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + noteDuration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + noteDuration + 0.05);
    });
  }

  playWater() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800 + Math.random() * 400, now + i * 0.07);
      osc.frequency.exponentialRampToValueAtTime(1400, now + i * 0.07 + 0.06);

      gain.gain.setValueAtTime(0.08, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.09);
    }
  }

  playCarHonk() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [0, 0.14].forEach((delay) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(430, now + delay);

      gain.gain.setValueAtTime(0.18, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.11);
    });
  }
}

export const sound = new SoundManager();
