import { CreatureId, FAMILY_MEMBERS } from '../types';
import { sound } from './audioSynth';

class VoiceManager {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  public isMuted: boolean = false;
  public characterMuted: Record<CreatureId, boolean> = {
    papa: false,
    mama: false,
    sibling: false,
    baby: false,
  };
  private fallbackTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  private loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
  }

  public setCharacterMuted(id: CreatureId, muted: boolean) {
    this.characterMuted[id] = muted;
    if (muted) {
      this.stopSpeaking();
    }
  }

  public stopSpeaking() {
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    sound.setSpeechActive(false);
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch {}
    }
  }

  public speakCharacter(
    characterId: CreatureId,
    text: string,
    onStart?: () => void,
    onEnd?: () => void
  ) {
    // Respect both global mute AND per-character mute!
    if (this.isMuted || this.characterMuted[characterId] || !text.trim()) {
      sound.setSpeechActive(false);
      if (onEnd) onEnd();
      return;
    }

    const member = FAMILY_MEMBERS[characterId];
    sound.setSpeechActive(true);
    sound.playCharacterSignature(characterId);

    const cleanedSpeech = text.replace(/\([^)]*\)/g, '').trim();
    if (!this.synth || !cleanedSpeech) {
      this.fallbackTimer = setTimeout(() => {
        sound.setSpeechActive(false);
        if (onEnd) onEnd();
      }, 1400);
      return;
    }

    try {
      this.synth.cancel();
      if (this.fallbackTimer) clearTimeout(this.fallbackTimer);

      const utterance = new SpeechSynthesisUtterance(cleanedSpeech);
      utterance.pitch = member.voicePitch;
      utterance.rate = member.voiceRate;
      utterance.volume = 0.95;

      if (this.voices.length > 0) {
        if (characterId === 'papa') {
          const maleVoice = this.voices.find(
            (v) =>
              (v.name.includes('Male') ||
                v.name.includes('David') ||
                v.name.includes('Daniel') ||
                v.name.includes('Guy') ||
                v.name.includes('Aaron')) &&
              v.lang.startsWith('en')
          );
          if (maleVoice) utterance.voice = maleVoice;
        } else if (characterId === 'mama') {
          const femaleVoice = this.voices.find(
            (v) =>
              (v.name.includes('Female') ||
                v.name.includes('Zira') ||
                v.name.includes('Samantha') ||
                v.name.includes('Google US English')) &&
              v.lang.startsWith('en')
          );
          if (femaleVoice) utterance.voice = femaleVoice;
        } else if (characterId === 'sibling') {
          const youngVoice = this.voices.find(
            (v) =>
              (v.name.includes('Victoria') ||
                v.name.includes('Karen') ||
                v.name.includes('Tessa') ||
                v.name.includes('en-US')) &&
              v.lang.startsWith('en')
          );
          if (youngVoice) utterance.voice = youngVoice;
        }
      }

      const finish = () => {
        if (this.fallbackTimer) {
          clearTimeout(this.fallbackTimer);
          this.fallbackTimer = null;
        }
        sound.setSpeechActive(false);
        if (onEnd) onEnd();
      };

      utterance.onstart = () => {
        sound.setSpeechActive(true);
        if (onStart) onStart();
      };
      utterance.onend = finish;
      utterance.onerror = finish;

      // Safety fallback in case browser TTS stalls on an utterance
      this.fallbackTimer = setTimeout(finish, Math.max(2500, cleanedSpeech.length * 85));

      this.synth.speak(utterance);
    } catch {
      sound.setSpeechActive(false);
      if (onEnd) onEnd();
    }
  }
}

export const voiceManager = new VoiceManager();
