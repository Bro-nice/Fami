import React from 'react';
import {
  Brain,
  BookOpen,
  X,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  HelpCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CharacterBrainState,
  CreatureId,
  FAMILY_MEMBERS,
  RoomObjectId,
  RoomObjectState,
  StoryPuzzle,
} from '../types';

interface MindAndStoryDrawerProps {
  isOpen: boolean;
  activeTab: 'brains' | 'stories';
  focusedBrain: CreatureId;
  brains: Record<CreatureId, CharacterBrainState>;
  mutedCharacters: Record<CreatureId, boolean>;
  stories: StoryPuzzle[];
  activeStory: StoryPuzzle;
  solvedStories: string[];
  objectStates: Record<RoomObjectId, RoomObjectState>;
  isThinkingStep: boolean;
  onClose: () => void;
  onTabChange: (tab: 'brains' | 'stories') => void;
  onSelectBrain: (id: CreatureId) => void;
  onToggleCharMute: (id: CreatureId) => void;
  onTriggerThinkStep: () => void;
  onSelectStory: (index: number) => void;
  onSolveAttempt: (answerText: string) => void;
  onResetStudio: () => void;
}

const CREATURES: CreatureId[] = ['papa', 'mama', 'sibling', 'baby'];

export const MindAndStoryDrawer: React.FC<MindAndStoryDrawerProps> = ({
  isOpen,
  activeTab,
  focusedBrain,
  brains,
  mutedCharacters,
  stories,
  activeStory,
  solvedStories,
  objectStates,
  isThinkingStep,
  onClose,
  onTabChange,
  onSelectBrain,
  onToggleCharMute,
  onTriggerThinkStep,
  onSelectStory,
  onSolveAttempt,
  onResetStudio,
}) => {
  const [guessInput, setGuessInput] = React.useState('');

  if (!isOpen) return null;

  const activeBrain = brains[focusedBrain];
  const member = FAMILY_MEMBERS[focusedBrain];

  const foundClues = (Object.values(objectStates) as RoomObjectState[]).filter((o) => o.clueFound && o.clueText);
  const isCurrentSolved = solvedStories.includes(activeStory.id);

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim()) return;
    onSolveAttempt(guessInput.trim());
    setGuessInput('');
  };

  return (
    <aside
      aria-label="4-Brain Mind & Story Studio"
      className="fixed top-16 right-4 bottom-20 w-[340px] sm:w-[390px] max-w-[calc(100vw-2rem)] z-40 rounded-2xl bg-[#181411]/92 backdrop-blur-2xl border border-amber-100/15 shadow-[0_24px_60px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => onTabChange('brains')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'brains'
                ? 'bg-amber-200/15 text-amber-100'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5 text-teal-300" />
            4 Brains
          </button>
          <button
            type="button"
            onClick={() => onTabChange('stories')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'stories'
                ? 'bg-amber-200/15 text-amber-100'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            Stories & Puzzles
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab 1: 4 Independent AI Brains */}
      {activeTab === 'brains' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Brain Selector Row */}
          <div className="grid grid-cols-4 gap-1.5">
            {CREATURES.map((id) => {
              const info = FAMILY_MEMBERS[id];
              const isSelected = focusedBrain === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectBrain(id)}
                  className={`px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white/12 border-amber-200/40 text-white'
                      : 'bg-white/[0.03] border-white/10 text-white/65 hover:bg-white/[0.07]'
                  }`}
                >
                  <div
                    className="text-xs font-semibold truncate"
                    style={{ color: info.accentColor, fontFamily: "'Bricolage Grotesque', sans-serif" }}
                  >
                    {info.name}
                  </div>
                  <div className="text-[10px] text-white/50 truncate">{brains[id].moodLabel}</div>
                </button>
              );
            })}
          </div>

          {/* Active Brain Cognitive Breakdown */}
          <div className="space-y-3 pt-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3
                  className="text-base font-semibold text-amber-50"
                  style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
                >
                  {member.name}
                  <span className="text-xs font-normal text-white/50 ml-2">
                    {member.relation} · {member.cognitiveStyle}
                  </span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onToggleCharMute(focusedBrain)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 text-[11px] text-white/80 cursor-pointer shrink-0"
              >
                {mutedCharacters[focusedBrain] ? (
                  <>
                    <VolumeX className="w-3 h-3 text-rose-400" />
                    Muted
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3 h-3 text-teal-300" />
                    Voice On
                  </>
                )}
              </button>
            </div>

            {/* Inner Thought */}
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
              <div className="text-[11px] font-medium text-teal-300 mb-1">Active Inner Thought</div>
              <p className="text-xs text-white/90 leading-relaxed">"{activeBrain.currentThought}"</p>
            </div>

            {/* Multi-Step Thinking Process */}
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
              <div className="text-[11px] font-medium text-amber-300 mb-1.5">Reasoning Process</div>
              <ol className="space-y-1.5">
                {activeBrain.reasoningChain.map((step, i) => (
                  <li key={i} className="text-xs text-white/80 leading-snug">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* Current Goal, Curiosity & Relationship Warmth */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/75 px-1">
              <span>
                Goal: <strong className="text-amber-100 font-medium">{activeBrain.goal}</strong>
              </span>
              <span className="text-white/55 tabular-nums">
                Warmth {activeBrain.warmth}% · Pokes {activeBrain.pokeCount}
              </span>
            </div>

            {/* Persistent Memory Stream */}
            <div className="border-t border-white/10 pt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-medium text-white/60">Persistent Memories</span>
                <button
                  type="button"
                  onClick={onResetStudio}
                  className="text-[11px] text-white/40 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Reset Studio
                </button>
              </div>
              <ul className="space-y-1.5">
                {activeBrain.memories.slice(0, 5).map((mem, idx) => (
                  <li key={idx} className="text-[11px] text-white/75 leading-snug">
                    · {mem}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Manual Trigger for Deep Think Step */}
          <button
            type="button"
            onClick={onTriggerThinkStep}
            disabled={isThinkingStep}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-teal-400/15 hover:bg-teal-400/25 border border-teal-300/35 text-xs font-semibold text-teal-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isThinkingStep ? 'animate-spin' : ''}`} />
            {isThinkingStep ? 'All 4 Brains Thinking...' : 'Trigger Autonomous Brain Debate'}
          </button>
        </div>
      )}

      {/* Tab 2: Stories, Puzzles & Room Clues */}
      {activeTab === 'stories' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Challenge Selector */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-white/55">Select Story Challenge</div>
            <div className="grid grid-cols-1 gap-1.5">
              {stories.map((st, idx) => {
                const isActive = st.id === activeStory.id;
                const solved = solvedStories.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStory(idx)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-300/15 border-amber-300/45 text-amber-50'
                        : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{st.title}</div>
                      <div className="text-[11px] text-white/50">{st.category}</div>
                    </div>
                    {solved && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Story Details */}
          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-sm font-semibold text-amber-100"
                style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
              >
                {activeStory.title}
              </span>
              {isCurrentSolved && (
                <span className="text-[11px] font-medium text-emerald-300">Solved</span>
              )}
            </div>
            <p className="text-xs text-white/80 leading-relaxed">{activeStory.premise}</p>
            <p className="text-[11px] text-amber-200/80">{activeStory.goal}</p>
          </div>

          {/* Discovered Clues Across Room Objects */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-white/60">
              <span>Clues Discovered in Room</span>
              <span className="tabular-nums">
                {foundClues.length}/{activeStory.cluesNeeded}
              </span>
            </div>
            {foundClues.length === 0 ? (
              <p className="text-xs text-white/45 py-2">
                Click furniture & objects in the room or watch the 4 brains investigate to uncover clues!
              </p>
            ) : (
              <ul className="space-y-1.5">
                {foundClues.map((obj) => (
                  <li
                    key={obj.id}
                    className="rounded-lg bg-amber-300/10 border border-amber-300/25 px-3 py-2 text-xs text-amber-50"
                  >
                    <span className="font-semibold text-amber-200">{obj.name}: </span>
                    {obj.clueText}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Solve / Answer Box */}
          <form onSubmit={handleGuessSubmit} className="space-y-2 border-t border-white/10 pt-3">
            <label className="flex items-center gap-1.5 text-xs font-medium text-teal-200">
              <HelpCircle className="w-3.5 h-3.5" />
              {activeStory.riddlePrompt}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                placeholder="Type your answer to the family..."
                className="flex-1 bg-white/[0.07] border border-white/15 focus:border-teal-300/60 rounded-lg px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!guessInput.trim()}
                className="px-3 py-2 rounded-lg bg-teal-400 hover:bg-teal-300 text-[#181411] text-xs font-semibold disabled:opacity-35 cursor-pointer shrink-0"
              >
                Solve
              </button>
            </div>
          </form>

          <button
            type="button"
            onClick={onTriggerThinkStep}
            disabled={isThinkingStep}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/8 hover:bg-white/12 border border-white/15 text-xs font-medium text-amber-100 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Ask Family to Search Next Clue
          </button>
        </div>
      )}
    </aside>
  );
};
