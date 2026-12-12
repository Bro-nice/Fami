import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  Bird,
  Brain,
  BookOpen,
  Compass,
  Coffee,
  Share2,
  Flame,
  Volume2,
  VolumeX,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AICommandResult,
  BrainStepResult,
  CharacterBrainState,
  CreatureId,
  PokeReactionType,
  RoomObjectId,
  RoomObjectState,
  SceneActionType,
  StudioMode,
} from './types';
import { INITIAL_ROOM_OBJECTS, STORY_PUZZLES } from './data/storiesAndPuzzles';
import { CompactLiquidBar } from './components/CompactLiquidBar';
import { CartoonStage } from './components/CartoonStage';
import { VoiceAndMindDock } from './components/VoiceAndMindDock';
import { MindAndStoryDrawer } from './components/MindAndStoryDrawer';
import { CoWorkTimer } from './components/CoWorkTimer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { sound } from './utils/audioSynth';
import { voiceManager } from './utils/speechVoice';
import { clearStudioState, loadStudioState, saveStudioState } from './utils/memoryStore';
import {
  checkDailyRiddleAnswer,
  computeNextStreak,
  getDailyRiddle,
  getTodayKey,
} from './data/dailyRiddle';
import { exportMomentPostcard } from './utils/shareCard';
import { FAMILY_MEMBERS } from './types';

const INITIAL_BRAINS: Record<CreatureId, CharacterBrainState> = {
  papa: {
    id: 'papa',
    currentThought: 'Why did the cuckoo clock freeze at 3:15? There must be a gear sequence hidden in my almanac.',
    reasoningChain: [
      '1. Observe wall clock hands stopped at 3:15',
      '2. Hypothesis: 3 brass gears need a specific left-to-right order',
      '3. Plan: Check Oak Bookshelf for mechanical notes',
    ],
    observation: 'Oak Bookshelf & Cuckoo Clock',
    goal: 'Check Bookshelf almanacs',
    targetObject: 'bookshelf',
    interactedWith: null,
    memories: ['Woke up to birds chirping outside the forest window'],
    moodLabel: 'Analytical',
    curiosity: 82,
    warmth: 75,
    pokeCount: 0,
    privateCluesKnown: [],
  },
  mama: {
    id: 'mama',
    currentThought: 'Warm chamomile helps everyone think clearer. Let me see if any clues are tucked near the tea table.',
    reasoningChain: [
      '1. Sense Barnaby & Kiki debating clock gears',
      '2. Notice saucer edge looks slightly tilted on tea table',
      '3. Keep everyone hydrated & calm',
    ],
    observation: 'Tea Table & Sunroom Fern',
    goal: 'Steep tea & scan Tea Table',
    targetObject: 'tea_table',
    interactedWith: null,
    memories: ['Brewed fresh forest chamomile tea for the family'],
    moodLabel: 'Attentive',
    curiosity: 76,
    warmth: 85,
    pokeCount: 0,
    privateCluesKnown: [],
  },
  sibling: {
    id: 'sibling',
    currentThought: 'What if the clock mystery connects to the patterns I sketched on the easel?!',
    reasoningChain: [
      '1. Compare crayon colors to clock gears',
      '2. Brainstorm 3 wild explanations at once',
      '3. Challenge Barnaby to prove me wrong',
    ],
    observation: 'Art Easel & Crayon Sketches',
    goal: 'Sketch puzzle map at Easel',
    targetObject: 'easel',
    interactedWith: 'papa',
    memories: ['Started a colorful woodland sketch on the easel'],
    moodLabel: 'Inventive',
    curiosity: 94,
    warmth: 78,
    pokeCount: 0,
    privateCluesKnown: [],
  },
  baby: {
    id: 'baby',
    currentThought: 'Birds go tweet-tweet outside! Shiny gears look yummy like golden cookies!',
    reasoningChain: [
      '1. Listen to bluebirds at Forest Window',
      '2. Guard favorite wooden birdy on the rug',
    ],
    observation: 'Woven Rug & Toy Chest',
    goal: 'Play with Mr. Birdy on Rug',
    targetObject: 'woven_rug',
    interactedWith: null,
    memories: ['Chased Mr. Birdy across the braided rug'],
    moodLabel: 'Curious',
    curiosity: 88,
    warmth: 92,
    pokeCount: 0,
    privateCluesKnown: [],
  },
};

export default function App() {
  const saved = useRef(loadStudioState());

  const [mode, setMode] = useState<StudioMode>(saved.current?.mode || 'story');
  const [sceneAction, setSceneAction] = useState<SceneActionType>('idle');
  const [lastResponse, setLastResponse] = useState<AICommandResult | null>(null);
  const [lastBrainStep, setLastBrainStep] = useState<BrainStepResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isThinkingStep, setIsThinkingStep] = useState<boolean>(false);

  const [soundMuted, setSoundMuted] = useState<boolean>(saved.current?.soundMuted ?? false);
  const [birdsEnabled, setBirdsEnabled] = useState<boolean>(saved.current?.birdsEnabled ?? true);
  const [mutedCharacters, setMutedCharacters] = useState<Record<CreatureId, boolean>>(
    saved.current?.mutedCharacters || {
      papa: false,
      mama: false,
      sibling: false,
      baby: false,
    }
  );
  const [speakingChar, setSpeakingChar] = useState<CreatureId | null>(null);

  const [brains, setBrains] = useState<Record<CreatureId, CharacterBrainState>>(
    saved.current?.brains || INITIAL_BRAINS
  );
  const [activeStoryIndex, setActiveStoryIndex] = useState<number>(saved.current?.activeStoryIndex ?? 0);
  const [solvedStories, setSolvedStories] = useState<string[]>(saved.current?.solvedStories || []);
  const [collectedItems, setCollectedItems] = useState<string[]>(saved.current?.collectedItems || []);
  const [publicChatHistory, setPublicChatHistory] = useState<string[]>(
    saved.current?.publicChatHistory || []
  );
  const [objectStates, setObjectStates] = useState<Record<RoomObjectId, RoomObjectState>>(() =>
    saved.current?.objectStates
      ? { ...INITIAL_ROOM_OBJECTS, ...saved.current.objectStates }
      : { ...INITIAL_ROOM_OBJECTS }
  );

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<'brains' | 'stories'>('brains');
  const [focusedBrain, setFocusedBrain] = useState<CreatureId>('papa');
  const [quotaNotice, setQuotaNotice] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    !(saved.current?.onboardingSeen ?? false)
  );
  const [streak, setStreak] = useState<number>(saved.current?.streak ?? 0);
  const [lastSolvedDate, setLastSolvedDate] = useState<string | null>(
    saved.current?.lastSolvedDate ?? null
  );
  const [dailyOpen, setDailyOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [dailyGuess, setDailyGuess] = useState<string>('');
  const dailyRiddle = useMemo(() => getDailyRiddle(), []);
  const isDailySolvedToday = lastSolvedDate === getTodayKey();

  const activeStory = STORY_PUZZLES[activeStoryIndex] || STORY_PUZZLES[0];
  const isThinkingRef = useRef(false);
  const sceneActionRef = useRef(sceneAction);
  const modeRef = useRef(mode);
  sceneActionRef.current = sceneAction;
  modeRef.current = mode;

  // Sync audio defaults from saved state
  useEffect(() => {
    sound.setGlobalMute(soundMuted);
    sound.setBirdsEnabled(birdsEnabled);
    voiceManager.isMuted = soundMuted;
    (['papa', 'mama', 'sibling', 'baby'] as CreatureId[]).forEach((id) => {
      voiceManager.setCharacterMuted(id, mutedCharacters[id]);
    });
  }, []);

  // Persist memories, clues, chat history, solved trophies, and settings across visits
  useEffect(() => {
    saveStudioState({
      mode,
      activeStoryIndex,
      solvedStories,
      brains,
      mutedCharacters,
      birdsEnabled,
      soundMuted,
      collectedItems,
      objectStates,
      publicChatHistory,
      streak,
      lastSolvedDate,
      onboardingSeen: !showOnboarding,
    });
  }, [
    mode,
    activeStoryIndex,
    solvedStories,
    brains,
    mutedCharacters,
    birdsEnabled,
    soundMuted,
    collectedItems,
    objectStates,
    publicChatHistory,
    streak,
    lastSolvedDate,
    showOnboarding,
  ]);

  // Unlock Web Audio cleanly on first user interaction & resume after background tabs (Safari/iOS)
  useEffect(() => {
    const unlock = () => sound.ensureUnlocked();
    const onVisibility = () => sound.handleVisibilityChange();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Auto-dismiss transient notices so the room stays clean
  useEffect(() => {
    if (!quotaNotice) return;
    const t = window.setTimeout(() => setQuotaNotice(null), 5500);
    return () => window.clearTimeout(t);
  }, [quotaNotice]);

  // Check backend health once on mount (handles static hosting / offline mode gracefully)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (!data || !data.ok) {
          setQuotaNotice('Offline Story Mode active — backend server unreachable.');
        } else if (data.quotaCoolingDown) {
          setQuotaNotice(
            'Free-tier Gemini quota reached; running local companion responses. Add a billing-enabled key in Settings > Secrets for live AI.'
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQuotaNotice('Offline Story Mode active — backend server unreachable.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Earned 4-Brain Autonomous Thinking Step (ONLY runs in Story Mode, never interrupts Quiet Co-Work!)
  const triggerBrainStep = useCallback(async () => {
    if (isThinkingRef.current || sceneActionRef.current !== 'idle' || modeRef.current !== 'story') return;
    isThinkingRef.current = true;
    setIsThinkingStep(true);

    try {
      const res = await fetch('/api/brains/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storyId: activeStory.id,
          currentBrains: brains,
          publicChatHistory,
        }),
      });

      if (res.status === 429) {
        const errData = await res.json().catch(() => ({}));
        setQuotaNotice(errData.error || 'Taking a short breather—please try again in a moment.');
        return;
      }
      if (!res.ok) throw new Error('Brain step failed');
      const data: BrainStepResult = await res.json();

      if (data.quotaNotice) setQuotaNotice(data.quotaNotice);
      setLastBrainStep(data);

      // Append public utterances so other brains hear ONLY what was spoken out loud
      if (data.dialogueBeats?.length) {
        setPublicChatHistory((prev) =>
          [...prev, ...data.dialogueBeats.map((b) => `${b.speaker}: ${b.line}`)].slice(-8)
        );
      }

      setBrains((prev) => {
        const next = { ...prev };
        (['papa', 'mama', 'sibling', 'baby'] as CreatureId[]).forEach((id) => {
          const b = data.brains?.[id];
          if (b) {
            next[id] = {
              ...prev[id],
              currentThought: b.thought,
              reasoningChain: b.reasoningSteps?.length ? b.reasoningSteps : prev[id].reasoningChain,
              goal: b.goal,
              targetObject: b.targetObject || prev[id].targetObject,
              moodLabel: b.moodLabel || prev[id].moodLabel,
              observation: (b.targetObject || prev[id].targetObject).replace('_', ' '),
              memories: [b.memoryEntry, ...prev[id].memories].slice(0, 8),
              interactedWith: data.interactionPair?.includes(id)
                ? data.interactionPair.find((p) => p !== id) || null
                : null,
            };
          }
        });
        return next;
      });

      if (data.discoveredObject && data.discoveredClue) {
        const objId = data.discoveredObject as RoomObjectId;
        const itemLabel = activeStory.objectClues[objId]?.itemLabel;
        setObjectStates((prev) => ({
          ...prev,
          [objId]: {
            ...prev[objId],
            clueFound: true,
            clueText: data.discoveredClue || undefined,
            collected: true,
          },
        }));
        if (itemLabel) {
          setCollectedItems((prev) => (prev.includes(itemLabel) ? prev : [...prev, itemLabel]));
        }
      }
    } catch (err) {
      console.warn('Brain step error:', err);
    } finally {
      isThinkingRef.current = false;
      setIsThinkingStep(false);
    }
  }, [activeStory, brains, publicChatHistory]);

  const handleSendCommand = useCallback(
    async (commandText: string) => {
      if (!commandText.trim()) return;
      sound.ensureUnlocked();
      setIsProcessing(true);

      const discoveredClues = (Object.values(objectStates) as RoomObjectState[])
        .filter((o) => o.clueFound && o.clueText)
        .map((o) => `${o.name}: ${o.clueText}`);

      try {
        const response = await fetch('/api/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            command: commandText,
            currentAction: sceneAction,
            currentTask: lastResponse?.taskTitle,
            storyId: activeStory.id,
            discoveredClues,
            privateBrains: brains,
          }),
        });

        if (response.status === 429) {
          const errData = await response.json().catch(() => ({}));
          setQuotaNotice(errData.error || 'Slow down a touch—the family needs a second to catch up!');
          return;
        }
        if (!response.ok) throw new Error(`Server returned ${response.status}`);
        const data: AICommandResult = await response.json();

        if (data.quotaNotice) setQuotaNotice(data.quotaNotice);
        setSceneAction(data.sceneAction || 'collaborate');
        setLastResponse(data);
        setPublicChatHistory((prev) => [...prev, `User: ${commandText}`].slice(-8));

        if (data.puzzleSolved && !solvedStories.includes(activeStory.id)) {
          setSolvedStories((prev) => [...prev, activeStory.id]);
          setCollectedItems([]);
        }

        setBrains((prev) => {
          const next = { ...prev };
          (['papa', 'mama', 'sibling', 'baby'] as CreatureId[]).forEach((id) => {
            const c = data.characters?.[id];
            if (c) {
              next[id] = {
                ...prev[id],
                currentThought: c.thought || prev[id].currentThought,
                reasoningChain: c.reasoningSteps?.length ? c.reasoningSteps : prev[id].reasoningChain,
                goal: c.task,
                moodLabel: c.mood || prev[id].moodLabel,
                warmth: Math.min(100, prev[id].warmth + 2),
                memories: [`Collaborated with user on "${data.taskTitle}"`, ...prev[id].memories].slice(0, 8),
              };
            }
          });
          return next;
        });
      } catch (err) {
        console.warn('Command error:', err);
      } finally {
        setIsProcessing(false);
      }
    },
    [sceneAction, lastResponse, activeStory, objectStates, solvedStories, brains]
  );

  const handlePokeCharacter = useCallback(
    (charId: CreatureId, reaction: PokeReactionType, line: string) => {
      setBrains((prev) => ({
        ...prev,
        [charId]: {
          ...prev[charId],
          pokeCount: prev[charId].pokeCount + 1,
          warmth: Math.min(100, prev[charId].warmth + 1),
          currentThought: `Whoa! User poked me (${reaction.replace('_', ' ')})! "${line}"`,
          moodLabel: reaction === 'grumpy_huff' ? 'Startled' : 'Playful',
          memories: [`User poked me (${reaction.replace('_', ' ')})`, ...prev[charId].memories].slice(0, 8),
        },
      }));
    },
    []
  );

  const handleInspectObject = useCallback(
    (objectId: RoomObjectId, inspectorId: CreatureId) => {
      const clueObj = activeStory.objectClues[objectId];
      const obj = objectStates[objectId];
      if (clueObj && !obj.clueFound) {
        setObjectStates((prev) => ({
          ...prev,
          [objectId]: {
            ...prev[objectId],
            clueFound: true,
            clueText: clueObj.clue,
            collected: true,
          },
        }));
        setCollectedItems((prev) =>
          prev.includes(clueObj.itemLabel) ? prev : [...prev, clueObj.itemLabel]
        );
      }

      setBrains((prev) => ({
        ...prev,
        [inspectorId]: {
          ...prev[inspectorId],
          targetObject: objectId,
          observation: obj.name,
          currentThought: clueObj
            ? `Found ${clueObj.itemLabel} at ${obj.name}: ${clueObj.clue}`
            : `Inspected ${obj.name} with the user.`,
          memories: [
            clueObj ? `Discovered ${clueObj.itemLabel} at ${obj.name}` : `Checked ${obj.name} with user`,
            ...prev[inspectorId].memories,
          ].slice(0, 8),
        },
      }));
    },
    [activeStory, objectStates]
  );

  const handleUseCollectedItem = useCallback(
    (itemLabel: string) => {
      handleSendCommand(`Here is the ${itemLabel} I found! Let us use it for ${activeStory.title}.`);
    },
    [handleSendCommand, activeStory.title]
  );

  const handleSelectStory = useCallback((index: number) => {
    setActiveStoryIndex(index);
    setObjectStates({ ...INITIAL_ROOM_OBJECTS });
    setCollectedItems([]);
    setSceneAction('idle');
    setLastResponse(null);
    sound.playClick(580);
  }, []);

  const handleFinishTask = useCallback(() => {
    voiceManager.stopSpeaking();
    setSceneAction('idle');
    setLastResponse(null);
  }, []);

  const handleToggleGlobalSound = useCallback(() => {
    sound.ensureUnlocked();
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    sound.setGlobalMute(nextMuted);
    voiceManager.isMuted = nextMuted;
    if (!nextMuted) {
      sound.playClick(640);
    } else {
      voiceManager.stopSpeaking();
    }
  }, [soundMuted]);

  const handleToggleBirds = useCallback(() => {
    sound.ensureUnlocked();
    const next = !birdsEnabled;
    setBirdsEnabled(next);
    sound.setBirdsEnabled(next);
    sound.playClick(next ? 720 : 420);
  }, [birdsEnabled]);

  const handleToggleCharMute = useCallback((id: CreatureId) => {
    sound.ensureUnlocked();
    setMutedCharacters((prev) => {
      const nextMuted = !prev[id];
      voiceManager.setCharacterMuted(id, nextMuted);
      return { ...prev, [id]: nextMuted };
    });
  }, []);

  const handleResetStudio = useCallback(() => {
    clearStudioState();
    setBrains(INITIAL_BRAINS);
    setSolvedStories([]);
    setCollectedItems([]);
    setObjectStates({ ...INITIAL_ROOM_OBJECTS });
    setPublicChatHistory([]);
    setActiveStoryIndex(0);
    setSceneAction('idle');
    setLastResponse(null);
    sound.playClick(420);
  }, []);

  const cluesFoundCount = (Object.values(objectStates) as RoomObjectState[]).filter((o) => o.clueFound).length;
  const isCurrentStorySolved = solvedStories.includes(activeStory.id);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#181411] text-white select-none">
      {/* Top-Left Sleek Liquid Glass Command Box */}
      <CompactLiquidBar
        mode={mode}
        sceneAction={sceneAction}
        taskTitle={lastResponse?.taskTitle}
        isProcessing={isProcessing}
        onSendCommand={handleSendCommand}
        soundMuted={soundMuted}
        onToggleSound={handleToggleGlobalSound}
      />

      {/* Slim centered auto-dismissing toast */}
      {quotaNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-8rem)] sm:max-w-sm rounded-full bg-[#1f1914]/88 backdrop-blur-xl border border-amber-200/25 px-3.5 py-1.5 text-[11px] text-amber-100 shadow-lg flex items-center gap-2">
          <span className="truncate">{quotaNotice}</span>
          <button
            type="button"
            onClick={() => setQuotaNotice(null)}
            className="text-amber-200/60 hover:text-white cursor-pointer shrink-0"
            aria-label="Dismiss notice"
          >
            ✕
          </button>
        </div>
      )}

      {/* Minimal Top-Right Controls: Mute + Studio Menu */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleToggleGlobalSound}
          aria-label={soundMuted ? 'Unmute audio' : 'Mute audio'}
          title={soundMuted ? 'Unmute audio' : 'Mute audio'}
          className="w-9 h-9 rounded-full bg-[#1f1914]/60 hover:bg-[#1f1914]/82 backdrop-blur-xl border border-amber-100/14 flex items-center justify-center text-amber-100/80 hover:text-white transition-colors cursor-pointer"
        >
          {soundMuted ? (
            <VolumeX className="w-4 h-4 text-rose-300" />
          ) : (
            <Volume2 className="w-4 h-4 text-amber-200" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            sound.ensureUnlocked();
            setMenuOpen((v) => !v);
            setDailyOpen(false);
            sound.playClick(540);
          }}
          aria-label="Open Studio menu"
          title="Studio menu"
          className={`w-9 h-9 rounded-full backdrop-blur-xl border flex items-center justify-center transition-colors cursor-pointer ${
            menuOpen
              ? 'bg-amber-200/25 border-amber-200/45 text-amber-50'
              : 'bg-[#1f1914]/60 hover:bg-[#1f1914]/82 border-amber-100/14 text-amber-100/80 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Minimal Studio Menu Popover */}
      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed top-15 right-4 z-40 w-60 rounded-2xl bg-[#1f1914]/92 backdrop-blur-2xl border border-amber-100/18 p-2 shadow-2xl flex flex-col gap-1">
            {/* Mode switch */}
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-white/5 mb-1">
              <button
                type="button"
                onClick={() => {
                  sound.ensureUnlocked();
                  setMode('story');
                  sound.playClick(600);
                }}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'story' ? 'bg-amber-200/20 text-amber-100' : 'text-white/55 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Story
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.ensureUnlocked();
                  setMode('cowork');
                  sound.playClick(480);
                }}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'cowork' ? 'bg-teal-300/20 text-teal-100' : 'text-white/55 hover:text-white'
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                Focus
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleBirds}
              className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/8 text-xs text-amber-50/90 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Bird className="w-3.5 h-3.5 text-emerald-300" />
                Forest birds
              </span>
              <span className="text-[11px] text-amber-100/55">
                {birdsEnabled && !soundMuted ? (speakingChar ? 'Ducked' : 'On') : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setDrawerTab('stories');
                setDrawerOpen(true);
              }}
              className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/8 text-xs text-amber-50/90 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                Mysteries
              </span>
              <span className="text-[11px] tabular-nums text-amber-100/55">
                {isCurrentStorySolved ? 'Solved' : `${cluesFoundCount}/${activeStory.cluesNeeded}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setDrawerTab('brains');
                setDrawerOpen(true);
              }}
              className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/8 text-xs text-amber-50/90 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Brain className="w-3.5 h-3.5 text-teal-300" />
                4 Brains
              </span>
              <span className="text-[11px] text-amber-100/55">Voices</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setDailyOpen(true);
                sound.playClick(560);
              }}
              className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/8 text-xs text-amber-50/90 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                Daily riddle
              </span>
              <span className="text-[11px] tabular-nums text-amber-100/55">{streak}d</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                setMenuOpen(false);
                sound.ensureUnlocked();
                const speaker = (speakingChar || lastResponse?.primarySpeaker || 'papa') as CreatureId;
                const safeSpeaker: CreatureId = FAMILY_MEMBERS[speaker] ? speaker : 'papa';
                const quote =
                  lastResponse?.summary ||
                  brains[safeSpeaker]?.currentThought ||
                  'Come solve woodland mysteries with us!';
                const outcome = await exportMomentPostcard({
                  speakerName: FAMILY_MEMBERS[safeSpeaker].name,
                  accentColor: FAMILY_MEMBERS[safeSpeaker].accentColor,
                  quote,
                  storyTitle: activeStory.title,
                  solvedCount: solvedStories.length,
                  streak,
                });
                setQuotaNotice(
                  outcome === 'shared'
                    ? 'Moment postcard shared!'
                    : 'Moment postcard saved as PNG!'
                );
              }}
              className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/8 text-xs text-amber-50/90 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Share2 className="w-3.5 h-3.5 text-teal-300" />
                Share moment
              </span>
              <span className="text-[11px] text-amber-100/55">PNG</span>
            </button>
          </div>
        </>
      )}

      {/* Main Sunlit Forest-Edge Animated Cartoon Room */}
      <ErrorBoundary label="cartoon stage" onReset={handleFinishTask}>
        <CartoonStage
          mode={mode}
          sceneAction={sceneAction}
          lastResponse={lastResponse}
          lastBrainStep={lastBrainStep}
          brains={brains}
          activeStory={activeStory}
          objectStates={objectStates}
          solvedStories={solvedStories}
          collectedItems={collectedItems}
          isProcessing={isProcessing}
          soundMuted={soundMuted}
          mutedCharacters={mutedCharacters}
          onSpeakingChange={setSpeakingChar}
          onPokeCharacter={handlePokeCharacter}
          onInspectObject={handleInspectObject}
          onUseCollectedItem={handleUseCollectedItem}
          onQuickReply={handleSendCommand}
          onFinishTask={handleFinishTask}
        />
      </ErrorBoundary>

      {/* Whisper-clean 1-line starter hint (dismissed after first click) */}
      {showOnboarding && sceneAction === 'idle' && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 rounded-full bg-[#1f1914]/72 backdrop-blur-xl border border-amber-100/14 px-3.5 py-1.5 text-[11px] text-amber-100/80 whitespace-nowrap shadow">
          <span>Tap a character or object to start</span>
          <button
            type="button"
            onClick={() => setShowOnboarding(false)}
            aria-label="Dismiss hint"
            className="text-amber-100/50 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Daily Mini-Riddle Popover (zero API cost, builds streak) */}
      {dailyOpen && (
        <div className="fixed top-20 right-4 z-40 w-[calc(100vw-2rem)] sm:w-80 rounded-2xl bg-[#241c16]/95 backdrop-blur-xl border border-amber-300/35 p-4 shadow-2xl">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span
              className="text-sm font-semibold text-amber-200 flex items-center gap-1.5"
              style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
            >
              <Flame className="w-4 h-4 text-amber-300" />
              Daily Riddle · {streak}d streak
            </span>
            <button
              type="button"
              onClick={() => setDailyOpen(false)}
              aria-label="Close daily riddle"
              className="text-amber-100/60 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
          <p className="text-xs font-medium text-amber-100 mb-1">{dailyRiddle.title}</p>
          <p className="text-xs text-amber-50/85 leading-relaxed mb-2.5 select-text">
            {dailyRiddle.prompt}
          </p>
          {isDailySolvedToday ? (
            <div className="rounded-xl bg-emerald-500/18 border border-emerald-300/35 px-3 py-2 text-xs text-emerald-100">
              Solved today! Come back tomorrow to keep your streak glowing.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (checkDailyRiddleAnswer(dailyRiddle, dailyGuess)) {
                  const today = getTodayKey();
                  setStreak((prev) => computeNextStreak(prev, lastSolvedDate, today));
                  setLastSolvedDate(today);
                  setDailyGuess('');
                  sound.ensureUnlocked();
                  sound.playCreatureChirp('cheerful_bounce');
                  setQuotaNotice('Daily riddle solved! Streak updated.');
                } else {
                  sound.playClick(320);
                  setQuotaNotice(`Hint: ${dailyRiddle.hint}`);
                }
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={dailyGuess}
                onChange={(e) => setDailyGuess(e.target.value)}
                placeholder="Type your answer..."
                className="w-full bg-white/10 border border-white/15 focus:border-amber-300/60 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-white/45 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-amber-300/90 hover:bg-amber-200 text-[#181411] text-xs font-semibold cursor-pointer shrink-0"
              >
                Check
              </button>
            </form>
          )}
        </div>
      )}

      {/* Calm Pomodoro Focus Timer (Co-Work mode only) */}
      {mode === 'cowork' && sceneAction === 'idle' && (
        <CoWorkTimer
          onFocusComplete={() => {
            sound.ensureUnlocked();
            sound.playCreatureChirp('cheerful_bounce');
            setQuotaNotice('Focus session complete! The family gives you a quiet cheer.');
          }}
        />
      )}

      {/* Bottom-Left Per-Character Voice Mute & Brain Dock */}
      <VoiceAndMindDock
        brains={brains}
        mutedCharacters={mutedCharacters}
        speakingChar={speakingChar}
        onToggleCharacterMute={handleToggleCharMute}
        onInspectBrain={(id) => {
          sound.ensureUnlocked();
          setFocusedBrain(id);
          setDrawerTab('brains');
          setDrawerOpen(true);
        }}
      />

      {/* Collapsible 4-Brain Thinking & Story Puzzle Studio Drawer */}
      <MindAndStoryDrawer
        isOpen={drawerOpen}
        activeTab={drawerTab}
        focusedBrain={focusedBrain}
        brains={brains}
        mutedCharacters={mutedCharacters}
        stories={STORY_PUZZLES}
        activeStory={activeStory}
        solvedStories={solvedStories}
        objectStates={objectStates}
        isThinkingStep={isThinkingStep}
        onClose={() => setDrawerOpen(false)}
        onTabChange={setDrawerTab}
        onSelectBrain={setFocusedBrain}
        onToggleCharMute={handleToggleCharMute}
        onTriggerThinkStep={triggerBrainStep}
        onSelectStory={handleSelectStory}
        onSolveAttempt={handleSendCommand}
        onResetStudio={handleResetStudio}
      />
    </div>
  );
}
