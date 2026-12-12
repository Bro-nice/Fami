import React from 'react';
import { VolumeX } from 'lucide-react';
import { CharacterBrainState, CreatureId, FAMILY_MEMBERS } from '../types';

interface VoiceAndMindDockProps {
  brains: Record<CreatureId, CharacterBrainState>;
  mutedCharacters: Record<CreatureId, boolean>;
  speakingChar: CreatureId | null;
  onToggleCharacterMute: (id: CreatureId) => void;
  onInspectBrain: (id: CreatureId) => void;
}

const CREATURES: CreatureId[] = ['papa', 'mama', 'sibling', 'baby'];

/**
 * Minimal top-left character dot strip:
 * - Click dot to inspect that character's brain
 * - Muted characters show a tiny subtle cross icon
 */
export const VoiceAndMindDock: React.FC<VoiceAndMindDockProps> = ({
  mutedCharacters,
  speakingChar,
  onToggleCharacterMute,
  onInspectBrain,
}) => {
  return (
    <div
      aria-label="Family members"
      className="fixed top-4 left-4 z-30 flex items-center gap-1 rounded-full bg-[#1f1914]/60 backdrop-blur-xl border border-amber-100/12 p-1 shadow-[0_6px_18px_rgba(0,0,0,0.22)]"
    >
      {CREATURES.map((id) => {
        const member = FAMILY_MEMBERS[id];
        const isMuted = mutedCharacters[id];
        const isSpeaking = speakingChar === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onInspectBrain(id)}
            onContextMenu={(e) => {
              e.preventDefault();
              onToggleCharacterMute(id);
            }}
            title={`${member.name} (click to inspect, right-click to ${isMuted ? 'unmute' : 'mute'})`}
            aria-label={`Inspect ${member.name}${isMuted ? ' (muted)' : ''}`}
            className={`relative w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold transition-all cursor-pointer ${
              isSpeaking
                ? 'ring-2 ring-amber-200/80 bg-white/15 scale-105'
                : 'hover:bg-white/10'
            }`}
            style={{ color: isMuted ? 'rgba(255,255,255,0.35)' : member.accentColor }}
          >
            {member.name.charAt(0)}
            {isMuted && (
              <VolumeX className="w-2.5 h-2.5 text-rose-300 absolute -bottom-0.5 -right-0.5" />
            )}
          </button>
        );
      })}
    </div>
  );
};
