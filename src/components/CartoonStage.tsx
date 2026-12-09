import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AICommandResult,
  BrainStepResult,
  CharacterBrainState,
  CreatureId,
  EmotionType,
  FAMILY_MEMBERS,
  PokeReactionType,
  PropType,
  RoomObjectId,
  RoomObjectState,
  SceneActionType,
  StoryPuzzle,
} from '../types';
import { CartoonCharacter } from './CartoonCharacters';
import { CartoonRoomBackground } from './CartoonRoomBackground';
import { sound } from '../utils/audioSynth';
import { voiceManager } from '../utils/speechVoice';
import { CheckCircle2, Sparkles, MessageCircle } from 'lucide-react';

interface CartoonStageProps {
  sceneAction: SceneActionType;
  lastResponse: AICommandResult | null;
  lastBrainStep: BrainStepResult | null;
  brains: Record<CreatureId, CharacterBrainState>;
  activeStory: StoryPuzzle;
  objectStates: Record<RoomObjectId, RoomObjectState>;
  isProcessing: boolean;
  soundMuted: boolean;
  mutedCharacters: Record<CreatureId, boolean>;
  puzzleSolved: boolean;
  onSpeakingChange: (charId: CreatureId | null) => void;
  onPokeCharacter: (charId: CreatureId, reaction: PokeReactionType, line: string) => void;
  onInspectObject: (objectId: RoomObjectId, inspectorId: CreatureId) => void;
  onQuickReply: (replyText: string) => void;
  onFinishTask: () => void;
}

const OBJECT_STAND_SPOTS: Record<RoomObjectId, { x: number; y: number }> = {
  bookshelf: { x: 16, y: 60 },
  easel: { x: 26, y: 58 },
  forest_window: { x: 39, y: 56 },
  wall_clock: { x: 56, y: 56 },
  tea_table: { x: 80, y: 61 },
  toy_chest: { x: 69, y: 78 },
  woven_rug: { x: 50, y: 76 },
};

const PERSONAL_OFFSET: Record<CreatureId, { dx: number; dy: number }> = {
  papa: { dx: -4, dy: 0 },
  mama: { dx: 4, dy: 0 },
  sibling: { dx: -2, dy: 4 },
  baby: { dx: 3, dy: 4 },
};

const HUDDLE_SPOTS: Record<CreatureId, { x: number; y: number; facing: 'left' | 'right' }> = {
  papa: { x: 35, y: 69, facing: 'right' },
  mama: { x: 65, y: 69, facing: 'left' },
  sibling: { x: 43, y: 79, facing: 'right' },
  baby: { x: 56, y: 80, facing: 'left' },
};

const POKE_REACTIONS: {
  type: PokeReactionType;
  emotion: EmotionType;
  pop: '!' | '♥' | '★' | '?';
  linesByChar: Record<CreatureId, string[]>;
}[] = [
  {
    type: 'shock_jump',
    emotion: 'shocked',
    pop: '!',
    linesByChar: {
      papa: ['Whoa! Watch the sweater, buddy!', 'Yikes! You made me drop my thought!'],
      mama: ['Oh goodness! You startled me!', 'Eek! Nearly spilled my warm chamomile!'],
      sibling: ['YOWZA! Ninja ambush!', 'Whoa! My fur stood straight up!'],
      baby: ['EEP! Big bounce!', 'Waa-haha! Jump high!'],
    },
  },
  {
    type: 'tickle_laugh',
    emotion: 'tickled',
    pop: '♥',
    linesByChar: {
      papa: ['Haha—hey! My ribs are ticklish!', 'Stop—hahaha—my horns are sensitive!'],
      mama: ['Hehe, stop it! That tickles so much!', 'Hahahaha! You cheeky tickler!'],
      sibling: ['Bahaha! Tickle emergency! Mercy!', 'Hehehe! I cannot stop wiggling!'],
      baby: ['Giggle-goo! Tickle tummy!', 'Hehehehe! More-more!'],
    },
  },
  {
    type: 'spin_dizzy',
    emotion: 'dizzy',
    pop: '?',
    linesByChar: {
      papa: ['Whoa... why are there three bookshelves now?', 'Dizzy... wooden planks are spinning!'],
      mama: ['Oh my... the room just did a waltz!', 'Everything looks swirled like tea!'],
      sibling: ['Wheee-woozy! Spin cycle complete!', 'Whoa, five Tobys floating around!'],
      baby: ['Woozy-woo! Spinning birdy!', 'Bap-bap... floor wiggling!'],
    },
  },
  {
    type: 'grumpy_huff',
    emotion: 'grumpy',
    pop: '!',
    linesByChar: {
      papa: ['Hmph! I was right in the middle of solving this!', 'Hey! Do I poke YOU while you read?'],
      mama: ['Hmmph! Polite monsters knock first, dear!', 'Wait one second, I was thinking!'],
      sibling: ['HEY! You ruined my genius doodle streak!', 'Excuse me, busy genius at work!'],
      baby: ['Hmph! Toby busy!', 'No poke! Toby thinking!'],
    },
  },
  {
    type: 'boop_back',
    emotion: 'happy',
    pop: '♥',
    linesByChar: {
      papa: ['Boop right back atcha, human!', 'Gotcha! Now help me crack this clue!'],
      mama: ['Boop! Sending a warm virtual hug back!', 'Boop on your nose too, sweetheart!'],
      sibling: ['BOOP! Tag, you are it now!', 'Counter-boop! Double points!'],
      baby: ['Boop! Nose boop!', 'Pip-pip! Boop you!'],
    },
  },
  {
    type: 'upside_down_flip',
    emotion: 'excited',
    pop: '★',
    linesByChar: {
      papa: ['WHOA—backflip! Still got it!', 'Did you see that acrobatic papa spin?!'],
      mama: ['Wheee! Unexpected tumble!', 'Ta-da! Twirled right into a new idea!'],
      sibling: ['SUPERSONIC BARREL ROLL!', 'Ten out of ten gymnastics flip!'],
      baby: ['WEEE! Flip-flop Toby!', 'Tumble-bee! Wheee!'],
    },
  },
  {
    type: 'sneeze_poof',
    emotion: 'curious',
    pop: '?',
    linesByChar: {
      papa: ['Ah—CHOO! Dust from that old bookshelf!', 'Achoo! Must be pollen from the forest!'],
      mama: ['Achoo! Bless me—and bless you!', 'Sniffle-choo! Excuse me!'],
      sibling: ['ACHOO! Blew my own horns sideways!', 'Pff-choo! Glitter sneeze!'],
      baby: ['A-tishoo! Tiny sneeze!', 'Choo! Nose tickle!'],
    },
  },
];

interface CharSimState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  facing: 'left' | 'right';
  isWalking: boolean;
  walkPhase: number;
  idlePhase: number;
  prop: PropType;
  emotion: EmotionType;
  task: string;
  targetObject: RoomObjectId;
  timer: number;
  isBlinking: boolean;
  blinkTimer: number;
  alertPop: '!' | '♥' | '★' | '?' | null;
  alertTimer: number;
  pokeReaction: PokeReactionType | null;
  pokeTimer: number;
  lastPokeType: PokeReactionType | null;
}

interface FloatingBubble {
  characterId: CreatureId;
  text: string;
  subLabel?: string;
  thoughtHint?: string;
}

const CREATURE_ORDER: CreatureId[] = ['papa', 'mama', 'sibling', 'baby'];

export const CartoonStage: React.FC<CartoonStageProps> = ({
  sceneAction,
  lastResponse,
  lastBrainStep,
  brains,
  activeStory,
  objectStates,
  isProcessing,
  soundMuted,
  mutedCharacters,
  puzzleSolved,
  onSpeakingChange,
  onPokeCharacter,
  onInspectObject,
  onQuickReply,
  onFinishTask,
}) => {
  const isCollaborating = sceneAction !== 'idle' && lastResponse !== null;

  const simRef = useRef<Record<CreatureId, CharSimState>>({
    papa: {
      x: 16,
      y: 61,
      tx: 16,
      ty: 61,
      facing: 'right',
      isWalking: false,
      walkPhase: 0,
      idlePhase: 0,
      prop: 'book',
      emotion: 'focused',
      task: brains.papa.goal,
      targetObject: 'bookshelf',
      timer: 3.5,
      isBlinking: false,
      blinkTimer: 2.1,
      alertPop: null,
      alertTimer: 0,
      pokeReaction: null,
      pokeTimer: 0,
      lastPokeType: null,
    },
    mama: {
      x: 80,
      y: 62,
      tx: 80,
      ty: 62,
      facing: 'left',
      isWalking: false,
      walkPhase: 1.2,
      idlePhase: 1.4,
      prop: 'tea',
      emotion: 'caring',
      task: brains.mama.goal,
      targetObject: 'tea_table',
      timer: 4.5,
      isBlinking: false,
      blinkTimer: 3.0,
      alertPop: null,
      alertTimer: 0,
      pokeReaction: null,
      pokeTimer: 0,
      lastPokeType: null,
    },
    sibling: {
      x: 27,
      y: 60,
      tx: 27,
      ty: 60,
      facing: 'left',
      isWalking: false,
      walkPhase: 2.3,
      idlePhase: 2.8,
      prop: 'sketchpad',
      emotion: 'excited',
      task: brains.sibling.goal,
      targetObject: 'easel',
      timer: 2.8,
      isBlinking: false,
      blinkTimer: 1.8,
      alertPop: null,
      alertTimer: 0,
      pokeReaction: null,
      pokeTimer: 0,
      lastPokeType: null,
    },
    baby: {
      x: 52,
      y: 77,
      tx: 52,
      ty: 77,
      facing: 'right',
      isWalking: false,
      walkPhase: 0.6,
      idlePhase: 3.9,
      prop: 'bird',
      emotion: 'curious',
      task: brains.baby.goal,
      targetObject: 'woven_rug',
      timer: 3.2,
      isBlinking: false,
      blinkTimer: 2.6,
      alertPop: null,
      alertTimer: 0,
      pokeReaction: null,
      pokeTimer: 0,
      lastPokeType: null,
    },
  });

  const [renderSnapshot, setRenderSnapshot] = useState<Record<CreatureId, CharSimState>>(() => ({
    ...simRef.current,
  }));
  const [hoveredChar, setHoveredChar] = useState<CreatureId | null>(null);
  const [activeBubble, setActiveBubble] = useState<FloatingBubble | null>(null);
  const [speakingChar, setSpeakingChar] = useState<CreatureId | null>(null);
  const [activeObjectHighlight, setActiveObjectHighlight] = useState<RoomObjectId | null>(null);
  const [celebrating, setCelebrating] = useState(false);

  const isCollaboratingRef = useRef(isCollaborating);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const beatTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    isCollaboratingRef.current = isCollaborating;
  }, [isCollaborating]);

  useEffect(() => {
    voiceManager.isMuted = soundMuted;
  }, [soundMuted]);

  const clearBeatTimers = useCallback(() => {
    beatTimersRef.current.forEach((t) => clearTimeout(t));
    beatTimersRef.current = [];
  }, []);

  const showSpeechBubble = useCallback(
    (
      charId: CreatureId,
      text: string,
      subLabel?: string,
      thoughtHint?: string,
      speakOutLoud = true,
      durationMs = 4800
    ) => {
      setActiveBubble({ characterId: charId, text, subLabel, thoughtHint });
      setSpeakingChar(charId);
      onSpeakingChange(charId);

      if (speakOutLoud) {
        voiceManager.speakCharacter(charId, text, undefined, () => {
          setSpeakingChar((prev) => (prev === charId ? null : prev));
          onSpeakingChange(null);
        });
      }

      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = setTimeout(() => {
        setActiveBubble(null);
        setSpeakingChar(null);
        onSpeakingChange(null);
      }, durationMs);
    },
    [onSpeakingChange]
  );

  // React to autonomous 4-Brain Reasoning Step (characters walk to objects, interact with each other, debate clues!)
  useEffect(() => {
    if (!lastBrainStep || isCollaboratingRef.current) return;

    clearBeatTimers();

    // Update all 4 characters' physical destinations & props from their independent AI brains
    CREATURE_ORDER.forEach((id) => {
      const b = lastBrainStep.brains?.[id];
      if (!b) return;
      const objSpot = OBJECT_STAND_SPOTS[b.targetObject] || OBJECT_STAND_SPOTS.woven_rug;
      const offset = PERSONAL_OFFSET[id];
      const charState = simRef.current[id];
      charState.tx = Math.max(10, Math.min(88, objSpot.x + offset.dx));
      charState.ty = Math.max(54, Math.min(86, objSpot.y + offset.dy));
      charState.targetObject = b.targetObject;
      charState.prop = b.prop || 'none';
      charState.emotion = b.emotion || 'curious';
      charState.task = b.goal;
    });

    // If two brains are interacting with each other, have them meet near the shared target object!
    const pair = lastBrainStep.interactionPair;
    if (Array.isArray(pair) && pair.length >= 2) {
      const [firstId, secondId] = pair;
      if (simRef.current[firstId] && simRef.current[secondId]) {
        const meetObj = lastBrainStep.brains?.[firstId]?.targetObject || 'woven_rug';
        const spot = OBJECT_STAND_SPOTS[meetObj] || OBJECT_STAND_SPOTS.woven_rug;
        simRef.current[firstId].tx = Math.max(12, spot.x - 5);
        simRef.current[firstId].ty = spot.y + 2;
        simRef.current[secondId].tx = Math.min(86, spot.x + 5);
        simRef.current[secondId].ty = spot.y + 3;
      }
    }

    if (lastBrainStep.discoveredObject) {
      setActiveObjectHighlight(lastBrainStep.discoveredObject);
      sound.playCreatureChirp('cheerful_bounce');
      setTimeout(() => setActiveObjectHighlight(null), 4000);
    }

    // Play out the 2-beat autonomous conversation between the characters
    const beats = lastBrainStep.dialogueBeats || [];
    beats.forEach((beat, idx) => {
      const t = setTimeout(() => {
        if (isCollaboratingRef.current) return;
        const speakerId: CreatureId = CREATURE_ORDER.includes(beat.speaker) ? beat.speaker : 'papa';
        if (beat.targetObject) {
          setActiveObjectHighlight(beat.targetObject);
        }
        showSpeechBubble(speakerId, beat.line, beat.actionNote, beat.thought, true, 3800);
      }, idx * 4100);
      beatTimersRef.current.push(t);
    });

    return () => clearBeatTimers();
  }, [lastBrainStep, clearBeatTimers, showSpeechBubble]);

  // Trigger collaborative huddle when user sends a command or solves a puzzle
  useEffect(() => {
    if (!lastResponse || sceneAction === 'idle') return;

    clearBeatTimers();
    sound.playCreatureChirp(lastResponse.soundMood || 'playful_chirps');

    CREATURE_ORDER.forEach((id) => {
      const charState = simRef.current[id];
      const spot = HUDDLE_SPOTS[id];
      const aiChar = lastResponse.characters?.[id];

      charState.tx = spot.x;
      charState.ty = spot.y;
      charState.alertPop = lastResponse.puzzleSolved ? '★' : '!';
      charState.alertTimer = 1.6;
      if (aiChar) {
        charState.prop = aiChar.prop || 'none';
        charState.emotion = aiChar.emotion || 'happy';
        charState.task = aiChar.task || 'Helping together';
      }
    });

    const beats = lastResponse.dialogueBeats || [];
    beats.forEach((beat, idx) => {
      const delay = idx === 0 ? 450 : idx * 3800;
      const t = setTimeout(() => {
        const speakerId: CreatureId = CREATURE_ORDER.includes(beat.speaker) ? beat.speaker : 'papa';
        showSpeechBubble(speakerId, beat.line, beat.actionNote, beat.thought, true, 3600);
      }, delay);
      beatTimersRef.current.push(t);
    });

    return () => clearBeatTimers();
  }, [lastResponse, sceneAction, clearBeatTimers, showSpeechBubble]);

  // 60fps real-time cartoon movement & Talking-Tom poke physics loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const nextState: Record<CreatureId, CharSimState> = { ...simRef.current };

      CREATURE_ORDER.forEach((id) => {
        const c = { ...simRef.current[id] };
        c.idlePhase += dt * 3.2;

        // Blink timer
        c.blinkTimer -= dt;
        if (c.blinkTimer <= 0) {
          c.isBlinking = !c.isBlinking;
          c.blinkTimer = c.isBlinking ? 0.14 : 2.1 + Math.random() * 3.2;
        }

        // Alert pop timer
        if (c.alertTimer > 0) {
          c.alertTimer -= dt;
          if (c.alertTimer <= 0) c.alertPop = null;
        }

        // Talking-Tom Poke reaction timer
        if (c.pokeTimer > 0) {
          c.pokeTimer -= dt;
          if (c.pokeTimer <= 0) {
            c.pokeReaction = null;
            c.emotion = isCollaboratingRef.current ? 'focused' : 'happy';
          }
        }

        // Steering toward target (paused briefly if currently reacting to a poke!)
        const dx = c.tx - c.x;
        const dy = c.ty - c.y;
        const dist = Math.hypot(dx, dy);

        const speed = isCollaboratingRef.current
          ? id === 'sibling'
            ? 23
            : id === 'baby'
            ? 15
            : 19
          : id === 'sibling'
          ? 12.5
          : id === 'baby'
          ? 8
          : 10;

        if (c.pokeTimer <= 0.3 && dist > 0.8) {
          c.isWalking = true;
          c.walkPhase += dt * (isCollaboratingRef.current ? 15 : 10);
          const step = Math.min(dist, speed * dt);
          c.x += (dx / dist) * step;
          c.y += (dy / dist) * step;
          if (Math.abs(dx) > 0.2) {
            c.facing = dx > 0 ? 'right' : 'left';
          }
        } else {
          if (dist <= 0.8) {
            c.x = c.tx;
            c.y = c.ty;
          }
          c.isWalking = false;

          if (isCollaboratingRef.current) {
            c.facing = HUDDLE_SPOTS[id].facing;
          } else {
            // Wander periodically to another room object between AI brain steps
            c.timer -= dt;
            if (c.timer <= 0) {
              const objIds: RoomObjectId[] = [
                'bookshelf',
                'easel',
                'forest_window',
                'wall_clock',
                'tea_table',
                'toy_chest',
                'woven_rug',
              ];
              const nextObj = objIds[Math.floor(Math.random() * objIds.length)];
              const spot = OBJECT_STAND_SPOTS[nextObj];
              const off = PERSONAL_OFFSET[id];
              c.targetObject = nextObj;
              c.tx = Math.max(10, Math.min(88, spot.x + off.dx + (Math.random() * 4 - 2)));
              c.ty = Math.max(55, Math.min(86, spot.y + off.dy + (Math.random() * 3 - 1.5)));
              c.timer = 5.5 + Math.random() * 5;
            }
          }
        }

        simRef.current[id] = c;
        nextState[id] = c;
      });

      setRenderSnapshot(nextState);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Talking-Tom-style Random Poke / Disturb Interaction!
  const handleCharacterPoke = useCallback(
    (id: CreatureId) => {
      sound.ensureUnlocked();
      const c = simRef.current[id];

      // Pick a random reaction different from the last one
      const pool = POKE_REACTIONS.filter((r) => r.type !== c.lastPokeType);
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const lines = chosen.linesByChar[id];
      const randomLine = lines[Math.floor(Math.random() * lines.length)];

      c.pokeReaction = chosen.type;
      c.lastPokeType = chosen.type;
      c.pokeTimer = 1.85;
      c.emotion = chosen.emotion;
      c.alertPop = chosen.pop;
      c.alertTimer = 1.5;

      // Play comedic poke sound if character is not individually muted
      if (!mutedCharacters[id]) {
        sound.playPokeReactionSound(id, chosen.type);
      }

      onPokeCharacter(id, chosen.type, randomLine);
      showSpeechBubble(id, randomLine, 'Disturbed!', brains[id]?.currentThought, true, 4400);
    },
    [brains, mutedCharacters, onPokeCharacter, showSpeechBubble]
  );

  // User clicks any interactive object in the room (Bookshelf, Tea Table, Window, Clock, etc.)
  const handleRoomObjectClick = useCallback(
    (objectId: RoomObjectId) => {
      sound.ensureUnlocked();
      setActiveObjectHighlight(objectId);
      setTimeout(() => setActiveObjectHighlight(null), 3500);

      // Find nearest character to walk over & inspect it with the user!
      const spot = OBJECT_STAND_SPOTS[objectId];
      let nearest: CreatureId = 'papa';
      let bestDist = Infinity;
      CREATURE_ORDER.forEach((id) => {
        const c = simRef.current[id];
        const d = Math.hypot(c.x - spot.x, c.y - spot.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = id;
        }
      });

      if (!isCollaboratingRef.current) {
        simRef.current[nearest].tx = spot.x;
        simRef.current[nearest].ty = spot.y + 2;
        simRef.current[nearest].prop = 'magnifying_glass';
        simRef.current[nearest].emotion = 'curious';
        simRef.current[nearest].alertPop = '?';
        simRef.current[nearest].alertTimer = 1.4;
      }

      const clue = activeStory.objectClues[objectId];
      const objInfo = objectStates[objectId];

      if (clue) {
        sound.playCreatureChirp('cheerful_bounce');
        showSpeechBubble(
          nearest,
          `Aha! Look what we found at the ${objInfo.name}: ${clue}`,
          'Clue Discovered!',
          `Adding clue from ${objInfo.name} to "${activeStory.title}"`,
          true,
          5600
        );
      } else {
        sound.playClick(540);
        showSpeechBubble(
          nearest,
          `Checking the ${objInfo.name}—${objInfo.statusText}. Let's check another spot for clues!`,
          objInfo.name,
          undefined,
          true,
          4400
        );
      }

      onInspectObject(objectId, nearest);
    },
    [activeStory, objectStates, onInspectObject, showSpeechBubble]
  );

  const handleCompleteTask = () => {
    clearBeatTimers();
    setCelebrating(true);
    sound.playCreatureChirp('cheerful_bounce');
    CREATURE_ORDER.forEach((id) => {
      simRef.current[id].alertPop = '★';
      simRef.current[id].alertTimer = 1.8;
      simRef.current[id].emotion = 'excited';
    });
    showSpeechBubble('sibling', 'Awesome teamwork! Back to exploring the room!', 'Task finished', undefined, true, 3200);

    setTimeout(() => {
      setCelebrating(false);
      CREATURE_ORDER.forEach((id) => {
        const b = brains[id];
        const spot = OBJECT_STAND_SPOTS[b.targetObject] || OBJECT_STAND_SPOTS.woven_rug;
        const off = PERSONAL_OFFSET[id];
        simRef.current[id].tx = spot.x + off.dx;
        simRef.current[id].ty = spot.y + off.dy;
      });
      onFinishTask();
    }, 1100);
  };

  const sortedIds = [...CREATURE_ORDER].sort((a, b) => renderSnapshot[a].y - renderSnapshot[b].y);

  return (
    <div id="creature-family-stage" className="relative w-full h-full overflow-hidden">
      <CartoonRoomBackground
        sceneAction={sceneAction}
        isCollaborating={isCollaborating}
        taskTitle={lastResponse?.taskTitle}
        objectStates={objectStates}
        activeObjectHighlight={activeObjectHighlight}
        puzzleSolved={puzzleSolved}
        onInspectObject={handleRoomObjectClick}
      />

      {/* Animated Cartoon Characters Layer */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        {sortedIds.map((id) => {
          const c = renderSnapshot[id];
          const isTalking = speakingChar === id;
          const isSleeping = sceneAction === 'sleep' && !c.isWalking && !c.pokeReaction;
          const isHighlighted = hoveredChar === id || speakingChar === id;
          const member = FAMILY_MEMBERS[id];

          return (
            <div
              key={id}
              style={{
                left: `${c.x}%`,
                top: `${c.y}%`,
                zIndex: Math.round(c.y * 10),
                transform: 'translate(-50%, -92%)',
              }}
              className="absolute pointer-events-auto"
            >
              {/* Dynamic Cartoon Speech Bubble + Thought Peek */}
              <AnimatePresence>
                {activeBubble && activeBubble.characterId === id && (
                  <motion.div
                    key={`bubble-${id}-${activeBubble.text}`}
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.92 }}
                    transition={{ duration: 0.22 }}
                    className="absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-56 sm:w-64 z-50 pointer-events-none"
                  >
                    <div className="rounded-2xl bg-[#181411]/94 backdrop-blur-md border border-amber-200/35 px-3.5 py-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.5)] text-left">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className="text-xs font-bold tracking-wide"
                          style={{ color: member.accentColor, fontFamily: "'Bricolage Grotesque', sans-serif" }}
                        >
                          {member.name}
                        </span>
                        <span className="text-[11px] text-amber-100/55">
                          {mutedCharacters[id] ? 'Muted' : member.relation}
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-amber-50 leading-snug">
                        "{activeBubble.text}"
                      </p>
                      {activeBubble.thoughtHint && (
                        <p className="mt-1.5 text-[11px] text-teal-200/75 italic line-clamp-2">
                          Thinking: {activeBubble.thoughtHint}
                        </p>
                      )}
                    </div>
                    <div className="w-3 h-3 bg-[#181411]/94 border-r border-b border-amber-200/35 rotate-45 mx-auto -mt-1.5" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Clickable / Pokeable Character */}
              <button
                id={`character-btn-${id}`}
                type="button"
                onClick={() => handleCharacterPoke(id)}
                onMouseEnter={() => setHoveredChar(id)}
                onMouseLeave={() => setHoveredChar((prev) => (prev === id ? null : prev))}
                aria-label={`Poke or talk to ${member.name} (${member.relation})`}
                className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1"
              >
                <CartoonCharacter
                  id={id}
                  facing={c.facing}
                  isWalking={c.isWalking}
                  isTalking={isTalking}
                  isSleeping={isSleeping}
                  isBlinking={c.isBlinking}
                  walkPhase={c.walkPhase}
                  idlePhase={c.idlePhase}
                  prop={c.prop}
                  emotion={c.emotion}
                  alertPop={c.alertPop}
                  pokeReaction={c.pokeReaction}
                  pokeTimer={c.pokeTimer}
                  isHighlighted={isHighlighted}
                />

                {hoveredChar === id && (
                  <div className="mt-1 text-center pointer-events-none">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#181411]/90 text-[11px] font-medium text-amber-100 whitespace-nowrap shadow">
                      {member.name} · {c.task}
                    </span>
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Victory / Teamwork Banner */}
      <AnimatePresence>
        {celebrating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none flex items-center justify-center z-40"
          >
            <div className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#181411]/92 border border-amber-300/60 text-amber-200 shadow-2xl">
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span className="font-semibold text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
                Great Teamwork!
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="fixed top-16 left-4 z-30 px-3.5 py-2 rounded-xl bg-[#181411]/88 backdrop-blur-xl border border-amber-200/20 text-amber-100 text-xs font-medium shadow-lg">
          All 4 brains collaborating...
        </div>
      )}

      {/* Interactive Team Task & Puzzle Dock (Center-Bottom only while working together!) */}
      <AnimatePresence>
        {isCollaborating && lastResponse && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-16 sm:bottom-4 right-4 left-4 sm:left-auto sm:w-[440px] z-30"
          >
            <div className="rounded-2xl bg-[#181411]/90 backdrop-blur-xl border border-amber-200/25 px-4 py-3 shadow-[0_14px_40px_rgba(0,0,0,0.48)]">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <MessageCircle className="w-4 h-4 text-teal-300 shrink-0" />
                  <span
                    className="text-sm font-semibold text-amber-100 truncate"
                    style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
                  >
                    {lastResponse.taskTitle}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCompleteTask}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Free Play
                </button>
              </div>

              <p className="text-xs text-white/90 mb-2.5 leading-relaxed">
                {lastResponse.userQuestion || lastResponse.companionshipNote}
              </p>

              {lastResponse.quickReplies && lastResponse.quickReplies.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {lastResponse.quickReplies.slice(0, 3).map((reply, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        if (reply.toLowerCase().includes('free play') || reply.toLowerCase().includes('wrap up')) {
                          handleCompleteTask();
                        } else {
                          onQuickReply(reply);
                        }
                      }}
                      disabled={isProcessing}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-teal-400/25 border border-white/15 hover:border-teal-300/50 text-xs font-medium text-amber-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
