import React from 'react';
import { Volume2, VolumeX, Brain } from 'lucide-react';
import { CharacterBrainState, CreatureId, FAMILY_MEMBERS } from '../types';

interface VoiceAndMindDockProps {
  brains: Record<CreatureId, CharacterBrainState>;
  mutedCharacters: Record<CreatureId, boolean>;
  speakingChar: CreatureId | null;
  onToggleCharacterMute: (id: CreatureId) => void;
  onInspectBrain: (id: CreatureId) => void;
}

const CREATURES: CreatureId[] = ['papa', 'mama', 'sibling', 'baby'];

export const VoiceAndMindDock: React.FC<VoiceAndMindDockProps> = ({
  brains,
  mutedCharacters,
  speakingChar,
  onToggleCharacterMute,
  onInspectBrain,
}) => {
  return (
    <div
      aria-label="Individual Character Voice Controls"
      className="fixed bottom-4 left-4 z-30 flex items-center gap-1.5 rounded-2xl bg-[#181411]/82 backdrop-blur-xl border border-amber-100/15 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
    >
      {CREATURES.map((id) => {
        const member = FAMILY_MEMBERS[id];
        const isMuted = mutedCharacters[id];
        const isSpeaking = speakingChar === id;
        const brain = brains[id];

        return (
          <div
            key={id}
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 border transition-colors ${
              isSpeaking
                ? 'bg-white/14 border-amber-300/45'
                : 'bg-white/[0.04] border-white/8 hover:bg-white/[0.08]'
            }`}
          >
            <button
              type="button"
              onClick={() => onInspectBrain(id)}
              title={`Inspect ${member.name}'s brain (${brain.moodLabel})`}
              className="flex items-center gap-1.5 text-left cursor-pointer focus:outline-none"
            >
              <Brain className="w-3 h-3 shrink-0" style={{ color: member.accentColor }} />
              <div className="hidden sm:block">
                <div
                  className="text-xs font-semibold leading-none"
                  style={{ color: member.accentColor, fontFamily: "'Bricolage Grotesque', sans-serif" }}
                >
                  {member.name}
                </div>
                <div className="text-[10px] text-white/55 leading-tight max-w-[68px] truncate">
                  {isSpeaking ? 'Speaking' : brain.moodLabel}
                </div>
              </div>
              <span
                className="sm:hidden text-[11px] font-semibold"
                style={{ color: member.accentColor }}
              >
                {member.name}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleCharacterMute(id)}
              aria-label={isMuted ? `Unmute ${member.name}` : `Mute ${member.name}`}
              title={isMuted ? `Unmute ${member.name}` : `Mute ${member.name}`}
              className="p-1 rounded-md hover:bg-white/12 text-white/70 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-teal-300" />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
};
