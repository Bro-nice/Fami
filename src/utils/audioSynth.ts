import { CreatureId, PokeReactionType } from '../types';

/**
 * Web Audio procedural sound engine:
 * - Forest bird chirping ambience (ducks/pauses automatically when characters talk)
 * - Distinct per-character musical signatures
 * - Talking-Tom-style cartoon poke & disturb sound effects
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private birdMasterGain: GainNode | null = null;
  private birdTimer: ReturnType<typeof setTimeout> | null = null;
  private breezeSource: AudioBufferSourceNode | null = null;

  public isMuted: boolean = false;
  public birdsEnabled: boolean = true;
  private isSpeechActive: boolean = false;
  private resumeBirdTimer: ReturnType<typeof setTimeout> | null = null;

  public ensureUnlocked() {
    this.initCtx();
    if (this.birdsEnabled && !this.isMuted && !this.isSpeechActive) {
      this.startForestAmbience();
    }
  }

  private initCtx() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      this.ctx = new AudioContextClass();

      this.birdMasterGain = this.ctx.createGain();
      this.birdMasterGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      this.birdMasterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Resumes suspended Web Audio context when returning from background tabs
   * (especially important on Safari / iOS WebKit).
   */
  public handleVisibilityChange() {
    if (typeof document === 'undefined' || document.visibilityState !== 'visible') return;
    if (this.ctx && this.ctx.state === 'suspended' && !this.isMuted) {
      this.ctx.resume().catch(() => {});
    }
    if (!this.isMuted && this.birdsEnabled && !this.isSpeechActive) {
      this.startForestAmbience();
    }
  }

  public setBirdsEnabled(enabled: boolean) {
    this.birdsEnabled = enabled;
    if (!enabled || this.isMuted) {
      this.stopForestAmbience();
    } else if (!this.isSpeechActive) {
      this.startForestAmbience();
    }
  }

  public setGlobalMute(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopForestAmbience();
    } else if (this.birdsEnabled && !this.isSpeechActive) {
      this.startForestAmbience();
    }
  }

  /**
   * Called whenever a character begins or ends speaking so forest birds
   * politely quiet down during dialogue and return when the room is quiet.
   */
  public setSpeechActive(active: boolean) {
    this.isSpeechActive = active;
    if (this.resumeBirdTimer) {
      clearTimeout(this.resumeBirdTimer);
      this.resumeBirdTimer = null;
    }

    if (active) {
      if (this.ctx && this.birdMasterGain) {
        try {
          this.birdMasterGain.gain.cancelScheduledValues(this.ctx.currentTime);
          this.birdMasterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.15);
        } catch {}
      }
      if (this.birdTimer) {
        clearTimeout(this.birdTimer);
        this.birdTimer = null;
      }
    } else if (this.birdsEnabled && !this.isMuted) {
      this.resumeBirdTimer = setTimeout(() => {
        if (!this.isSpeechActive && this.birdsEnabled && !this.isMuted) {
          this.startForestAmbience();
        }
      }, 950);
    }
  }

  public startForestAmbience() {
    if (!this.birdsEnabled || this.isMuted || this.isSpeechActive) return;
    this.initCtx();
    if (!this.ctx || !this.birdMasterGain) return;

    try {
      this.birdMasterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.birdMasterGain.gain.setTargetAtTime(0.65, this.ctx.currentTime, 0.4);
    } catch {}

    // Soft woodland breeze layer (once)
    if (!this.breezeSource) {
      try {
        const bufferSize = this.ctx.sampleRate * 3;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
        }
        const source = this.ctx.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 520;
        filter.Q.value = 0.7;

        const breezeGain = this.ctx.createGain();
        breezeGain.gain.value = 0.045;

        source.connect(filter);
        filter.connect(breezeGain);
        breezeGain.connect(this.birdMasterGain);
        source.start();
        this.breezeSource = source;
      } catch {}
    }

    if (!this.birdTimer) {
      this.scheduleNextBirdChirp(250);
    }
  }

  public stopForestAmbience() {
    if (this.birdTimer) {
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.resumeBirdTimer) {
      clearTimeout(this.resumeBirdTimer);
      this.resumeBirdTimer = null;
    }
    if (this.ctx && this.birdMasterGain) {
      try {
        this.birdMasterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.birdMasterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.12);
      } catch {}
    }
  }

  private scheduleNextBirdChirp(delayMs?: number) {
    if (!this.birdsEnabled || this.isMuted || this.isSpeechActive) {
      this.birdTimer = null;
      return;
    }
    const wait = delayMs ?? 900 + Math.random() * 1900;
    this.birdTimer = setTimeout(() => {
      if (!this.birdsEnabled || this.isMuted || this.isSpeechActive) {
        this.birdTimer = null;
        return;
      }
      this.playSingleForestBird();
      this.scheduleNextBirdChirp();
    }, wait);
  }

  private playSingleForestBird() {
    if (!this.ctx || !this.birdMasterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime((Math.random() * 1.4 - 0.7), now);
      panner.connect(this.birdMasterGain);

      const species = Math.floor(Math.random() * 4);

      if (species === 0) {
        // Song Sparrow: 3 bright rapid warbles
        const count = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
          const t = now + i * 0.14;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          const base = 2300 + Math.random() * 650;
          osc.frequency.setValueAtTime(base, t);
          osc.frequency.exponentialRampToValueAtTime(base * 1.38, t + 0.045);
          osc.frequency.exponentialRampToValueAtTime(base * 0.92, t + 0.1);

          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.045, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

          osc.connect(gain);
          gain.connect(panner);
          osc.start(t);
          osc.stop(t + 0.12);
        }
      } else if (species === 1) {
        // Wood Thrush flute whistle
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1480, now);
        osc.frequency.exponentialRampToValueAtTime(1920, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.28);
        osc.frequency.exponentialRampToValueAtTime(1750, now + 0.4);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

        osc.connect(gain);
        gain.connect(panner);
        osc.start(now);
        osc.stop(now + 0.46);
      } else if (species === 2) {
        // Soft distant forest cuckoo (two gentle notes)
        [720, 560].forEach((freq, idx) => {
          if (!this.ctx) return;
          const t = now + idx * 0.24;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.16);

          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.032, t + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);

          osc.connect(gain);
          gain.connect(panner);
          osc.start(t);
          osc.stop(t + 0.2);
        });
      } else {
        // Chickadee trill
        const notes = [3200, 2900, 2450, 2450];
        notes.forEach((f, idx) => {
          if (!this.ctx) return;
          const t = now + idx * 0.1;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t);

          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.036, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);

          osc.connect(gain);
          gain.connect(panner);
          osc.start(t);
          osc.stop(t + 0.09);
        });
      }
    } catch {}
  }

  public playClick(pitch: number = 480) {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.09, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch {}
  }

  public playCharacterSignature(charId: CreatureId) {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      if (charId === 'papa') {
        // Warm low marimba wood-knock
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.12);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      } else if (charId === 'mama') {
        // Gentle warm chime pair
        [440, 554.37].forEach((f, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.07);
          gain.gain.setValueAtTime(0.08, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.2);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.22);
        });
      } else if (charId === 'sibling') {
        // Bright peppy triad
        [587.33, 739.99, 880].forEach((f, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.055);
          gain.gain.setValueAtTime(0.075, now + idx * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.14);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * 0.055);
          osc.stop(now + idx * 0.055 + 0.15);
        });
      } else {
        // Baby Toby squeaky rattle pop
        [780, 1080].forEach((f, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.06);
          osc.frequency.exponentialRampToValueAtTime(f * 1.25, now + idx * 0.06 + 0.06);
          gain.gain.setValueAtTime(0.08, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.12);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.13);
        });
      }
    } catch {}
  }

  /**
   * Talking-Tom-style randomized cartoon poke sound effects
   */
  public playPokeReactionSound(charId: CreatureId, reaction: PokeReactionType) {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const pitchMult = charId === 'papa' ? 0.65 : charId === 'mama' ? 1.0 : charId === 'sibling' ? 1.3 : 1.65;

      if (reaction === 'shock_jump') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260 * pitchMult, now);
        osc.frequency.exponentialRampToValueAtTime(760 * pitchMult, now + 0.16);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (reaction === 'tickle_laugh') {
        [0, 1, 2, 3, 4].forEach((i) => {
          if (!this.ctx) return;
          const t = now + i * 0.065;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime((420 + (i % 2) * 160) * pitchMult, t);
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.06);
        });
      } else if (reaction === 'spin_dizzy') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(480 * pitchMult, now);
        osc.frequency.linearRampToValueAtTime(240 * pitchMult, now + 0.15);
        osc.frequency.linearRampToValueAtTime(520 * pitchMult, now + 0.3);
        osc.frequency.linearRampToValueAtTime(280 * pitchMult, now + 0.45);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.52);
      } else if (reaction === 'grumpy_huff') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 600;
        osc.frequency.setValueAtTime(210 * pitchMult, now);
        osc.frequency.exponentialRampToValueAtTime(130 * pitchMult, now + 0.22);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } else {
        // boop_back / upside_down_flip / sneeze_poof
        [340, 510, 680].forEach((f, idx) => {
          if (!this.ctx) return;
          const t = now + idx * 0.05;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f * pitchMult, t);
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.11);
        });
      }
    } catch {}
  }

  /**
   * Expressive Animal-Crossing / Talking-Tom style melodic cartoon syllable voice
   * (zero-latency fallback whenever neural TTS isn't fetched or during instant pokes)
   */
  public playCartoonBabble(charId: CreatureId, text: string, onDone?: () => void) {
    if (this.isMuted) {
      if (onDone) onDone();
      return;
    }
    try {
      this.initCtx();
      if (!this.ctx) {
        if (onDone) onDone();
        return;
      }

      const now = this.ctx.currentTime;
      const baseHz =
        charId === 'papa' ? 165 : charId === 'mama' ? 290 : charId === 'sibling' ? 410 : 540;
      const wave: OscillatorType = charId === 'papa' ? 'triangle' : 'sine';

      const words = text.replace(/\([^)]*\)/g, '').trim().split(/\s+/).filter(Boolean);
      const syllableCount = Math.min(9, Math.max(3, words.length));
      const stepSec = charId === 'papa' ? 0.11 : charId === 'baby' ? 0.085 : 0.095;

      for (let i = 0; i < syllableCount; i++) {
        const t = now + i * stepSec;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        filter.type = 'lowpass';
        filter.frequency.value = baseHz * 3.4;

        const pitchVariance = 0.86 + ((i * 37 + text.charCodeAt(i % text.length)) % 32) / 100;
        const freq = baseHz * pitchVariance;

        osc.type = wave;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(
          freq * (i === syllableCount - 1 && text.includes('?') ? 1.28 : 1.08),
          t + stepSec * 0.7
        );

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.075, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + stepSec * 0.85);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + stepSec * 0.9);
      }

      if (onDone) {
        setTimeout(onDone, Math.ceil(syllableCount * stepSec * 1000) + 120);
      }
    } catch {
      if (onDone) onDone();
    }
  }

  public playCreatureChirp(mood: string = 'playful_chirps') {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      if (mood === 'gentle_lullaby') {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.18);
          gain.gain.setValueAtTime(0.06, now + idx * 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.6);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * 0.18);
          osc.stop(now + idx * 0.18 + 0.65);
        });
        return;
      }

      const freqs = mood === 'cheerful_bounce' ? [392, 523.25, 659.25, 784] : [480, 640];
      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.08, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.16);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.18);
      });
    } catch {}
  }
}

export const sound = new SoundEngine();
