/**
 * Arabel's Traveling Plan - Web Audio API Synthesizer
 * Gentle, kid-friendly sound effects and original location-inspired background music.
 */

const LOCATION_MUSIC = {
  cisauk: { bpm: 108, root: 60, scale: [0, 2, 4, 7, 9, 12, 14], voice: 'pluck', melody: [[4, .5], [4, .5], [5, 1], [2, 1], [4, .75], [5, .25], [4, 1], [2, 1], [0, 1], [2, .5], [4, .5], [2, 1], [5, .5], [4, .5], [2, 1], [0, 1]], bass: [0, 3, 4, 3] },
  serang: { bpm: 96, root: 62, scale: [0, 2, 4, 7, 9, 12, 14], voice: 'bamboo', melody: [[0, 1], [2, .5], [4, .5], [5, 1], [4, 1], [2, 1], [0, .5], [2, .5], [4, 1], [2, .5], [0, .5], [5, 1], [4, 1], [2, .5], [4, .5], [0, 1]], bass: [0, 4, 3, 4] },
  magelang: { bpm: 92, root: 60, scale: [0, 2, 4, 7, 9, 12, 14], voice: 'gamelan', melody: [[0, 1], [2, 1], [4, .5], [2, .5], [0, 1], [4, 1], [5, 1], [4, 1], [2, .5], [0, .5], [2, 1], [4, 1], [2, 1], [0, 1]], bass: [0, 4, 2, 4] },
  jogja: { bpm: 88, root: 65, scale: [0, 2, 3, 7, 9, 12, 14], voice: 'gamelan', melody: [[4, 1], [2, .5], [1, .5], [0, 1], [1, 1], [4, 1], [5, .5], [4, .5], [2, 1], [0, 1], [2, .5], [4, .5], [2, 1], [0, 1]], bass: [0, 3, 4, 3] },
  bali: { bpm: 116, root: 67, scale: [0, 2, 4, 7, 11, 12, 14], voice: 'gamelan-bright', melody: [[4, .5], [2, .5], [4, .5], [5, .5], [4, 1], [2, .5], [4, .5], [0, 1], [2, .5], [4, .5], [5, .5], [4, .5], [2, 1], [4, .5], [2, .5], [0, 1]], bass: [0, 4, 2, 4] },
  bunaken: { bpm: 100, root: 64, scale: [0, 2, 4, 7, 9, 12, 14], voice: 'water', melody: [[0, 1], [4, .5], [5, .5], [4, 1], [2, 1], [0, .5], [2, .5], [4, 1], [5, 1], [4, .5], [2, .5], [0, 1], [2, .5], [4, .5], [2, 1], [0, 1]], bass: [0, 3, 4, 3] },
  tokyo: { bpm: 98, root: 62, scale: [0, 2, 4, 7, 9, 12, 14], voice: 'koto', melody: [[4, .5], [5, .5], [4, 1], [2, 1], [0, .5], [2, .5], [4, 1], [5, 1], [4, .5], [2, .5], [0, 1], [2, 1], [4, .5], [5, .5], [4, 1], [2, 1]], bass: [0, 4, 2, 4] },
  sahara: { bpm: 104, root: 57, scale: [0, 3, 5, 7, 10, 12, 15], voice: 'kalimba', melody: [[0, .5], [2, .5], [4, 1], [3, .5], [2, .5], [0, 1], [4, .5], [5, .5], [4, 1], [2, 1], [0, .5], [2, .5], [3, 1], [2, .5], [0, .5], [4, 1]], bass: [0, 3, 4, 3] },
  kalimantan: { bpm: 94, root: 62, scale: [0, 2, 4, 7, 9, 12, 14], voice: 'sape', melody: [[0, 1], [2, .5], [4, .5], [2, 1], [5, .5], [4, .5], [2, 1], [0, .5], [2, .5], [4, 1], [5, 1], [4, .5], [2, .5], [0, 1], [2, 1], [0, 1]], bass: [0, 4, 3, 4] },
  sumatra: { bpm: 110, root: 64, scale: [0, 2, 4, 7, 9, 12, 14], voice: 'talempong', melody: [[0, .5], [2, .5], [4, 1], [5, .5], [4, .5], [2, 1], [4, .5], [5, .5], [0, 1], [2, .5], [4, .5], [5, 1], [4, .5], [2, .5], [0, 1], [4, 1]], bass: [0, 4, 3, 4] }
};

class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmGainNode = null;
    this.musicLocation = 'cisauk';
    this.bgmVoices = new Map();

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
  // LOCATION MUSIC: original, gentle motifs with different regional colors.
  // Synthesized timbres are playful nods to local instruments, not samples.

  setLocationMusic(locationId) {
    if (!LOCATION_MUSIC[locationId] || this.musicLocation === locationId) return;
    this.musicLocation = locationId;
    if (!this.bgmPlaying || !this.enabled) return;
    this.cancelBgmVoices();
    this.scheduleBgmLoop();
  }

  startBGM(locationId = this.musicLocation) {
    if (LOCATION_MUSIC[locationId]) this.musicLocation = locationId;
    if (!this.enabled || this.bgmPlaying) return;
    this.init();
    if (!this.ctx) return;
    this.bgmPlaying = true;
    this.scheduleBgmLoop();
  }

  stopBGM() {
    this.bgmPlaying = false;
    this.cancelBgmVoices();
  }

  cancelBgmVoices() {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    const now = this.ctx?.currentTime || 0;
    this.bgmVoices.forEach(({ oscillator, gain }) => {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.045);
        oscillator.stop(now + 0.05);
      } catch { /* A note may already have ended. */ }
    });
    this.bgmVoices.clear();
  }

  scheduleBgmLoop() {
    if (!this.bgmPlaying || !this.enabled || !this.ctx) return;
    const theme = LOCATION_MUSIC[this.musicLocation] || LOCATION_MUSIC.cisauk;
    const beat = 60 / theme.bpm;
    const now = this.ctx.currentTime + 0.06;
    let time = now;
    theme.melody.forEach(([degree, beats]) => {
      const semitone = theme.scale[degree];
      const frequency = 440 * (2 ** ((theme.root + semitone + 12 - 69) / 12));
      this.playBgmNote(frequency, time, beat * beats * 0.88, theme, 0.25);
      time += beat * beats;
    });

    const melodyDuration = time - now;
    theme.bass.forEach((degree, index) => {
      const semitone = theme.scale[degree];
      const frequency = 440 * (2 ** ((theme.root + semitone - 12 - 69) / 12));
      this.playBgmNote(frequency, now + index * beat * 4, beat * 2.8, theme, 0.105, true);
    });
    const bassDuration = beat * ((theme.bass.length - 1) * 4 + 2.8);
    const phraseDuration = Math.max(melodyDuration, bassDuration);
    this.bgmTimer = setTimeout(() => this.scheduleBgmLoop(), Math.max(1000, phraseDuration * 1000 - 80));
  }

  playBgmNote(freq, time, duration, theme, amplitude, isBass = false) {
    if (!this.ctx || !this.bgmGainNode) return;
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const voice = theme.voice;
    oscillator.type = isBass ? 'triangle' : ['bamboo', 'water'].includes(voice) ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(freq, time);
    const attack = voice === 'bamboo' ? 0.055 : 0.014;
    const peak = amplitude * (isBass ? 0.8 : 1);
    gain.gain.setValueAtTime(0.0001, Math.max(0, time - 0.01));
    gain.gain.linearRampToValueAtTime(peak, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.09, duration));
    oscillator.connect(gain);
    gain.connect(this.bgmGainNode);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.025);
    this.bgmVoices.set(oscillator, { oscillator, gain });
    oscillator.onended = () => this.bgmVoices.delete(oscillator);

    if (!isBass && ['gamelan', 'gamelan-bright', 'koto', 'kalimba', 'sape', 'talempong'].includes(voice)) {
      const overtone = this.ctx.createOscillator();
      const overtoneGain = this.ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * (voice.startsWith('gamelan') ? 2.015 : 2), time);
      overtoneGain.gain.setValueAtTime(0.0001, Math.max(0, time - 0.01));
      overtoneGain.gain.linearRampToValueAtTime(peak * 0.16, time + attack);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.08, duration * 0.6));
      overtone.connect(overtoneGain);
      overtoneGain.connect(this.bgmGainNode);
      overtone.start(time);
      overtone.stop(time + duration * 0.6 + 0.025);
      this.bgmVoices.set(overtone, { oscillator: overtone, gain: overtoneGain });
      overtone.onended = () => this.bgmVoices.delete(overtone);
    }
  }
  // ========================================================================
  // SOUND EFFECTS (SFX)
  // ========================================================================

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
