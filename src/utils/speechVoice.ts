import { CreatureId } from '../types';
import { sound } from './audioSynth';

class VoiceManager {
  public isMuted: boolean = false;
  public characterMuted: Record<CreatureId, boolean> = {
    papa: false,
    mama: false,
    sibling: false,
    baby: false,
  };

  private activeAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private activeSpeakerId: CreatureId | null = null;
  private audioCache = new Map<string, Blob>();
  private speakSeq = 0;

  public setCharacterMuted(id: CreatureId, muted: boolean) {
    this.characterMuted[id] = muted;
    // Only interrupt playback if the character being muted is the one currently speaking
    if (muted && this.activeSpeakerId === id) {
      this.stopSpeaking();
    }
  }

  public stopSpeaking() {
    this.speakSeq += 1;
    this.activeSpeakerId = null;
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.src = '';
      } catch {}
      this.activeAudio = null;
    }
    if (this.activeObjectUrl) {
      try {
        URL.revokeObjectURL(this.activeObjectUrl);
      } catch {}
      this.activeObjectUrl = null;
    }
    sound.setSpeechActive(false);
  }

  /**
   * Instant zero-latency cartoon syllable voice for rapid Talking-Tom pokes
   */
  public speakQuickCartoon(characterId: CreatureId, text: string, onEnd?: () => void) {
    if (this.isMuted || this.characterMuted[characterId] || !text.trim()) {
      sound.setSpeechActive(false);
      if (onEnd) onEnd();
      return;
    }

    this.stopSpeaking();
    this.activeSpeakerId = characterId;
    sound.setSpeechActive(true);
    sound.playCartoonBabble(characterId, text, () => {
      if (this.activeSpeakerId === characterId) {
        this.activeSpeakerId = null;
      }
      sound.setSpeechActive(false);
      if (onEnd) onEnd();
    });
  }

  /**
   * Expressive Gemini Neural TTS (`gemini-3.8-flash-lite-tts` binary WAV stream) with automatic
   * fallback to melodic cartoon syllable babble if offline/unavailable.
   */
  public async speakCharacter(
    characterId: CreatureId,
    text: string,
    onStart?: () => void,
    onEnd?: () => void
  ) {
    if (this.isMuted || this.characterMuted[characterId] || !text.trim()) {
      sound.setSpeechActive(false);
      if (onEnd) onEnd();
      return;
    }

    const cleanedSpeech = text.replace(/\([^)]*\)/g, '').trim();
    if (!cleanedSpeech) {
      sound.setSpeechActive(false);
      if (onEnd) onEnd();
      return;
    }

    this.stopSpeaking();
    const mySeq = this.speakSeq;
    this.activeSpeakerId = characterId;
    sound.setSpeechActive(true);
    sound.playCharacterSignature(characterId);
    if (onStart) onStart();

    const cacheKey = `${characterId}:${cleanedSpeech}`;
    let wavBlob = this.audioCache.get(cacheKey);

    if (!wavBlob) {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ characterId, text: cleanedSpeech }),
        });

        if (mySeq !== this.speakSeq) return;

        if (res.ok && res.status === 200) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('audio/')) {
            const blob = await res.blob();
            if (blob.size > 0) {
              wavBlob = blob;
              if (this.audioCache.size > 40) {
                const firstKey = this.audioCache.keys().next().value;
                if (firstKey) this.audioCache.delete(firstKey);
              }
              this.audioCache.set(cacheKey, wavBlob);
            }
          }
        }
      } catch {
        // Network error -> fall back cleanly below
      }
    }

    if (mySeq !== this.speakSeq || this.isMuted || this.characterMuted[characterId]) {
      sound.setSpeechActive(false);
      if (onEnd) onEnd();
      return;
    }

    if (wavBlob) {
      try {
        const objectUrl = URL.createObjectURL(wavBlob);
        this.activeObjectUrl = objectUrl;
        const audio = new Audio(objectUrl);
        this.activeAudio = audio;
        const finish = () => {
          if (this.activeAudio === audio) {
            this.activeAudio = null;
          }
          if (this.activeObjectUrl === objectUrl) {
            URL.revokeObjectURL(objectUrl);
            this.activeObjectUrl = null;
          }
          if (mySeq === this.speakSeq) {
            this.activeSpeakerId = null;
          }
          sound.setSpeechActive(false);
          if (onEnd) onEnd();
        };
        audio.onended = finish;
        audio.onerror = () => {
          sound.playCartoonBabble(characterId, cleanedSpeech, finish);
        };
        await audio.play();
        return;
      } catch {
        // Autoplay blocked or audio error -> play melodic cartoon babble
      }
    }

    // Melodic cartoon babble fallback (never stiff robotic browser TTS!)
    sound.playCartoonBabble(characterId, cleanedSpeech, () => {
      if (mySeq === this.speakSeq) {
        this.activeSpeakerId = null;
        sound.setSpeechActive(false);
      }
      if (onEnd) onEnd();
    });
  }
}

export const voiceManager = new VoiceManager();
