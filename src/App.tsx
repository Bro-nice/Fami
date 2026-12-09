import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Bird, Brain, BookOpen } from 'lucide-react';
import {
  AICommandResult,
  BrainStepResult,
  CharacterBrainState,
  CreatureId,
  PokeReactionType,
  RoomObjectId,
  RoomObjectState,
  SceneActionType,
} from './types';
import { INITIAL_ROOM_OBJECTS, STORY_PUZZLES } from './data/storiesAndPuzzles';
import { CompactLiquidBar } from './components/CompactLiquidBar';
import { CartoonStage } from './components/CartoonStage';
import { VoiceAndMindDock } from './components/VoiceAndMindDock';
import { MindAndStoryDrawer } from './components/MindAndStoryDrawer';
import { sound } from './utils/audioSynth';
import { voiceManager } from './utils/speechVoice';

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
  },
  sibling: {
    id: 'sibling',
    currentThought: 'What if the clock mystery connects to the patterns I sketched on the easel?!',
    reasoningChain: [
      '1. Compare crayon colors to clock gears',
      '2. Brainstorm 3 wild explanations at once',
      '3. Ask Barnaby what he thinks',
    ],
    observation: 'Art Easel & Crayon Sketches',
    goal: 'Sketch puzzle map at Easel',
    targetObject: 'easel',
    interactedWith: 'papa',
    memories: ['Started a colorful woodland sketch on the easel'],
    moodLabel: 'Inventive',
    curiosity: 94,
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
  },
};

export default function App() {
  const [sceneAction, setSceneAction] = useState<SceneActionType>('idle');
  const [lastResponse, setLastResponse] = useState<AICommandResult | null>(null);
  const [lastBrainStep, setLastBrainStep] = useState<BrainStepResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isThinkingStep, setIsThinkingStep] = useState<boolean>(false);

  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [birdsEnabled, setBirdsEnabled] = useState<boolean>(true);
  const [mutedCharacters, setMutedCharacters] = useState<Record<CreatureId, boolean>>({
    papa: false,
    mama: false,
    sibling: false,
    baby: false,
  });
  const [speakingChar, setSpeakingChar] = useState<CreatureId | null>(null);

  const [brains, setBrains] = useState<Record<CreatureId, CharacterBrainState>>(INITIAL_BRAINS);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number>(0);
  const [solvedStories, setSolvedStories] = useState<string[]>([]);
  const [objectStates, setObjectStates] = useState<Record<RoomObjectId, RoomObjectState>>(() => ({
    ...INITIAL_ROOM_OBJECTS,
  }));

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<'brains' | 'stories'>('brains');
  const [focusedBrain, setFocusedBrain] = useState<CreatureId>('papa');

  const activeStory = STORY_PUZZLES[activeStoryIndex];
  const isThinkingRef = useRef(false);
  const sceneActionRef = useRef(sceneAction);
  sceneActionRef.current = sceneAction;

  // Unlock Web Audio cleanly on first user interaction anywhere so forest birds begin singing
  useEffect(() => {
    const unlock = () => {
      sound.ensureUnlocked();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Trigger an autonomous 4-brain reasoning step
  const triggerBrainStep = useCallback(async () => {
    if (isThinkingRef.current || sceneActionRef.current !== 'idle') return;
    isThinkingRef.current = true;
    setIsThinkingStep(true);

    try {
      const discoveredClues = (Object.values(objectStates) as RoomObjectState[])
        .filter((o) => o.clueFound && o.clueText)
        .map((o) => `${o.name}: ${o.clueText}`);

      const unfoundObjects = (Object.keys(activeStory.objectClues) as RoomObjectId[]).filter(
        (objId) => !objectStates[objId]?.clueFound
      );

      const recentMemories = (Object.keys(brains) as CreatureId[]).flatMap((id) =>
        brains[id].memories.slice(0, 2).map((m) => `${id}: ${m}`)
      );

      const res = await fetch('/api/brains/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story: activeStory,
          discoveredClues,
          unfoundObjects,
          objectStates,
          recentMemories,
          currentBrains: {
            papa: brains.papa.goal,
            mama: brains.mama.goal,
            sibling: brains.sibling.goal,
            baby: brains.baby.goal,
          },
        }),
      });

      if (!res.ok) throw new Error('Brain step failed');
      const data: BrainStepResult = await res.json();

      setLastBrainStep(data);

      // Update all 4 independent brain states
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
              memories: [b.memoryEntry, ...prev[id].memories].slice(0, 6),
              interactedWith:
                data.interactionPair?.includes(id)
                  ? data.interactionPair.find((p) => p !== id) || null
                  : null,
            };
          }
        });
        return next;
      });

      // Reveal clue on room object if discovered by the autonomous brains
      if (data.discoveredObject && data.discoveredClue) {
        setObjectStates((prev) => ({
          ...prev,
          [data.discoveredObject as RoomObjectId]: {
            ...prev[data.discoveredObject as RoomObjectId],
            clueFound: true,
            clueText: data.discoveredClue || undefined,
          },
        }));
      }
    } catch (err) {
      console.warn('Brain step error:', err);
    } finally {
      isThinkingRef.current = false;
      setIsThinkingStep(false);
    }
  }, [activeStory, brains, objectStates]);

  // Periodic autonomous 4-brain interaction loop while in Free Play
  useEffect(() => {
    const initialTimer = setTimeout(() => {
      if (sceneActionRef.current === 'idle') {
        triggerBrainStep();
      }
    }, 3500);

    const interval = setInterval(() => {
      if (sceneActionRef.current === 'idle') {
        triggerBrainStep();
      }
    }, 15000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [triggerBrainStep]);

  // Send user command or puzzle solution -> all 4 brains converge together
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
            activeStory,
            discoveredClues,
          }),
        });

        if (!response.ok) throw new Error(`Server returned ${response.status}`);
        const data: AICommandResult = await response.json();

        setSceneAction(data.sceneAction || 'collaborate');
        setLastResponse(data);

        if (data.puzzleSolved && !solvedStories.includes(activeStory.id)) {
          setSolvedStories((prev) => [...prev, activeStory.id]);
        }

        // Sync each character's collaborative reasoning into their brain state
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
                memories: [`Worked with user on "${data.taskTitle}"`, ...prev[id].memories].slice(0, 6),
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
    [sceneAction, lastResponse, activeStory, objectStates, solvedStories]
  );

  // Record Talking-Tom poke disturbance into the character's brain memory
  const handlePokeCharacter = useCallback(
    (charId: CreatureId, reaction: PokeReactionType, line: string) => {
      setBrains((prev) => ({
        ...prev,
        [charId]: {
          ...prev[charId],
          currentThought: `Whoa! User poked me (${reaction.replace('_', ' ')})! "${line}"`,
          moodLabel: reaction === 'grumpy_huff' ? 'Startled' : 'Playful',
          memories: [`User poked me (${reaction.replace('_', ' ')})`, ...prev[charId].memories].slice(0, 6),
        },
      }));
    },
    []
  );

  // User clicks a room object to inspect it & reveal clues
  const handleInspectObject = useCallback(
    (objectId: RoomObjectId, inspectorId: CreatureId) => {
      const clue = activeStory.objectClues[objectId];
      const obj = objectStates[objectId];
      if (clue && !obj.clueFound) {
        setObjectStates((prev) => ({
          ...prev,
          [objectId]: {
            ...prev[objectId],
            clueFound: true,
            clueText: clue,
          },
        }));
      }

      setBrains((prev) => ({
        ...prev,
        [inspectorId]: {
          ...prev[inspectorId],
          targetObject: objectId,
          observation: obj.name,
          currentThought: clue
            ? `Found a clue on ${obj.name}: ${clue}`
            : `Inspected ${obj.name} with the user—no puzzle piece here yet.`,
          memories: [
            clue ? `Discovered clue at ${obj.name}` : `Checked ${obj.name} with user`,
            ...prev[inspectorId].memories,
          ].slice(0, 6),
        },
      }));
    },
    [activeStory, objectStates]
  );

  const handleSelectStory = useCallback((index: number) => {
    setActiveStoryIndex(index);
    setObjectStates({ ...INITIAL_ROOM_OBJECTS });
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

  const cluesFoundCount = (Object.values(objectStates) as RoomObjectState[]).filter((o) => o.clueFound).length;
  const isCurrentStorySolved = solvedStories.includes(activeStory.id);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#181411] text-white select-none">
      {/* Top-Left Sleek Liquid Glass Command Box */}
      <CompactLiquidBar
        sceneAction={sceneAction}
        taskTitle={lastResponse?.taskTitle}
        isProcessing={isProcessing}
        onSendCommand={handleSendCommand}
        soundMuted={soundMuted}
        onToggleSound={handleToggleGlobalSound}
      />

      {/* Top-Right Clean Studio Controls: Forest Birds · Story Challenge · 4 Brains */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleBirds}
          title={birdsEnabled ? 'Forest bird chirping is on (pauses during speech)' : 'Forest birds muted'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium backdrop-blur-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            birdsEnabled && !soundMuted
              ? 'bg-[#181411]/80 border-emerald-300/35 text-emerald-200 hover:bg-[#181411]/95'
              : 'bg-[#181411]/75 border-white/15 text-white/55 hover:text-white'
          }`}
        >
          <Bird className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {birdsEnabled && !soundMuted ? (speakingChar ? 'Birds Ducked' : 'Forest Birds') : 'Birds Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.ensureUnlocked();
            setDrawerTab('stories');
            setDrawerOpen((o) => (drawerTab === 'stories' ? !o : true));
          }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium backdrop-blur-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            drawerOpen && drawerTab === 'stories'
              ? 'bg-amber-300/20 border-amber-300/50 text-amber-100'
              : 'bg-[#181411]/80 border-white/15 text-amber-100/90 hover:bg-[#181411]/95'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-300" />
          <span className="hidden md:inline max-w-[160px] truncate">{activeStory.title}</span>
          <span className="tabular-nums text-amber-200/80">
            {isCurrentStorySolved ? 'Solved' : `${cluesFoundCount}/${activeStory.cluesNeeded}`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.ensureUnlocked();
            setDrawerTab('brains');
            setDrawerOpen((o) => (drawerTab === 'brains' ? !o : true));
          }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium backdrop-blur-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            drawerOpen && drawerTab === 'brains'
              ? 'bg-teal-300/20 border-teal-300/50 text-teal-100'
              : 'bg-[#181411]/80 border-white/15 text-white/85 hover:bg-[#181411]/95'
          }`}
        >
          <Brain className="w-3.5 h-3.5 text-teal-300" />
          <span>4 Brains</span>
        </button>
      </div>

      {/* Main Sunlit Forest-Edge Animated Cartoon Room */}
      <CartoonStage
        sceneAction={sceneAction}
        lastResponse={lastResponse}
        lastBrainStep={lastBrainStep}
        brains={brains}
        activeStory={activeStory}
        objectStates={objectStates}
        isProcessing={isProcessing}
        soundMuted={soundMuted}
        mutedCharacters={mutedCharacters}
        puzzleSolved={isCurrentStorySolved}
        onSpeakingChange={setSpeakingChar}
        onPokeCharacter={handlePokeCharacter}
        onInspectObject={handleInspectObject}
        onQuickReply={handleSendCommand}
        onFinishTask={handleFinishTask}
      />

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
      />
    </div>
  );
}
