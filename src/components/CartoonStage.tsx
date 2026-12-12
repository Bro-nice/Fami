import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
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
  StudioMode,
} from '../types';
import { CartoonCharacter } from './CartoonCharacters';
import { CartoonRoomBackground } from './CartoonRoomBackground';
import { sound } from '../utils/audioSynth';
import { voiceManager } from '../utils/speechVoice';
import { getTimeAtmosphere } from '../utils/timeOfDay';
import { triggerHaptic } from '../utils/platform';
import { CheckCircle2, Sparkles, MessageCircle, Package } from 'lucide-react';

interface CartoonStageProps {
  mode: StudioMode;
  sceneAction: SceneActionType;
  lastResponse: AICommandResult | null;
  lastBrainStep: BrainStepResult | null;
  brains: Record<CreatureId, CharacterBrainState>;
  activeStory: StoryPuzzle;
  objectStates: Record<RoomObjectId, RoomObjectState>;
  solvedStories: string[];
  collectedItems: string[];
  isProcessing: boolean;
  soundMuted: boolean;
  mutedCharacters: Record<CreatureId, boolean>;
  onSpeakingChange: (charId: CreatureId | null) => void;
  onPokeCharacter: (charId: CreatureId, reaction: PokeReactionType, line: string) => void;
  onInspectObject: (objectId: RoomObjectId, inspectorId: CreatureId) => void;
  onUseCollectedItem: (itemLabel: string) => void;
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

const COWORK_SPOTS: Record<CreatureId, { x: number; y: number; prop: PropType; task: string }> = {
  papa: { x: 22, y: 67, prop: 'book', task: 'Studying quietly beside you' },
  mama: { x: 78, y: 66, prop: 'tea', task: 'Sipping warm tea quietly' },
  sibling: { x: 32, y: 78, prop: 'laptop', task: 'Quietly co-working at laptop' },
  baby: { x: 55, y: 79, prop: 'blocks', task: 'Quietly stacking soft blocks' },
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
      papa: ['Hmph! I was right in the middle of thinking!', 'Hey! Do I poke YOU while you read?'],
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
      papa: ['Boop right back atcha, human!', 'Gotcha! Now let us tackle this!'],
      mama: ['Boop! Sending a warm hug back!', 'Boop on your nose too, sweetheart!'],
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
      papa: ['Ah—CHOO! Dust from that old bookshelf!', 'Achoo! Pollen from the pine forest!'],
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
  thoughtHint?: string;
}

const CREATURE_ORDER: CreatureId[] = ['papa', 'mama', 'sibling', 'baby'];

export const CartoonStage: React.FC<CartoonStageProps> = ({
  mode,
  sceneAction,
  lastResponse,
  lastBrainStep,
  brains,
  activeStory,
  objectStates,
  solvedStories,
  collectedItems,
  isProcessing,
  soundMuted,
  mutedCharacters,
  onSpeakingChange,
  onPokeCharacter,
  onInspectObject,
  onUseCollectedItem,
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
      timer: 5.5,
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
      timer: 6.5,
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
      timer: 4.8,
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
      timer: 5.2,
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
  const [atmosphere, setAtmosphere] = useState(() => getTimeAtmosphere());

  useEffect(() => {
    const id = window.setInterval(() => setAtmosphere(getTimeAtmosphere()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const isCollaboratingRef = useRef(isCollaborating);
  const modeRef = useRef(mode);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const beatTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    isCollaboratingRef.current = isCollaborating;
    modeRef.current = mode;
  }, [isCollaborating, mode]);

  useEffect(() => {
    voiceManager.isMuted = soundMuted;
  }, [soundMuted]);

  const clearBeatTimers = useCallback(() => {
    beatTimersRef.current.forEach((t) => clearTimeout(t));
    beatTimersRef.current = [];
  }, []);

  // Instant anticipatory reaction: characters perk up and rush toward the rug BEFORE the API finishes
  useEffect(() => {
    if (!isProcessing) return;
    CREATURE_ORDER.forEach((id) => {
      const charState = simRef.current[id];
      const spot = HUDDLE_SPOTS[id];
      charState.tx = spot.x;
      charState.ty = spot.y;
      charState.alertPop = '!';
      charState.alertTimer = 1.2;
      charState.emotion = 'curious';
    });
  }, [isProcessing]);

  // Switch physical positions immediately when switching between Story Adventure & Quiet Co-Work
  useEffect(() => {
    if (isCollaborating) return;
    if (mode === 'cowork') {
      clearBeatTimers();
      voiceManager.stopSpeaking();
      setActiveBubble(null);
      setSpeakingChar(null);
      onSpeakingChange(null);

      CREATURE_ORDER.forEach((id) => {
        const spot = COWORK_SPOTS[id];
        simRef.current[id].tx = spot.x;
        simRef.current[id].ty = spot.y;
        simRef.current[id].prop = spot.prop;
        simRef.current[id].emotion = 'focused';
        simRef.current[id].task = spot.task;
      });
    }
  }, [mode, isCollaborating, clearBeatTimers, onSpeakingChange]);

  const showSpeechBubble = useCallback(
    (
      charId: CreatureId,
      text: string,
      thoughtHint?: string,
      voiceMode: 'neural' | 'quick' | 'silent' = 'neural',
      durationMs = 4600
    ) => {
      setActiveBubble({ characterId: charId, text, thoughtHint });

      if (voiceMode === 'neural') {
        setSpeakingChar(charId);
        onSpeakingChange(charId);
        voiceManager.speakCharacter(charId, text, undefined, () => {
          setSpeakingChar((prev) => (prev === charId ? null : prev));
          onSpeakingChange(null);
        });
      } else if (voiceMode === 'quick') {
        setSpeakingChar(charId);
        onSpeakingChange(charId);
        voiceManager.speakQuickCartoon(charId, text, () => {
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

  // React to earned 4-Brain Autonomous Cycle in Story Mode
  useEffect(() => {
    if (!lastBrainStep || isCollaboratingRef.current || modeRef.current !== 'story') return;

    clearBeatTimers();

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

    // Play out earned dialogue beats ONLY when a clue is found or two brains debate; keep room calm otherwise!
    const beats = lastBrainStep.dialogueBeats || [];
    beats.forEach((beat, idx) => {
      const t = setTimeout(() => {
        if (isCollaboratingRef.current || modeRef.current !== 'story') return;
        const speakerId: CreatureId = CREATURE_ORDER.includes(beat.speaker) ? beat.speaker : 'papa';
        if (beat.targetObject) {
          setActiveObjectHighlight(beat.targetObject);
        }
        // Use quick cartoon chirp for casual banter, full neural voice when discovering a clue!
        const voiceType = lastBrainStep.discoveredClue ? 'neural' : 'quick';
        showSpeechBubble(speakerId, beat.line, beat.thought, voiceType, 4000);
      }, idx * 4300);
      beatTimersRef.current.push(t);
    });

    return () => clearBeatTimers();
  }, [lastBrainStep, clearBeatTimers, showSpeechBubble]);

  // Trigger collaborative huddle when user sends command or solves puzzle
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
      const delay = idx === 0 ? 450 : idx * 4200;
      const t = setTimeout(() => {
        const speakerId: CreatureId = CREATURE_ORDER.includes(beat.speaker) ? beat.speaker : 'papa';
        showSpeechBubble(speakerId, beat.line, beat.thought, 'neural', 4000);
      }, delay);
      beatTimersRef.current.push(t);
    });

    return () => clearBeatTimers();
  }, [lastResponse, sceneAction, clearBeatTimers, showSpeechBubble]);

  // 60fps real-time cartoon movement & poke physics loop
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

        c.blinkTimer -= dt;
        if (c.blinkTimer <= 0) {
          c.isBlinking = !c.isBlinking;
          c.blinkTimer = c.isBlinking ? 0.14 : 2.1 + Math.random() * 3.2;
        }

        if (c.alertTimer > 0) {
          c.alertTimer -= dt;
          if (c.alertTimer <= 0) c.alertPop = null;
        }

        if (c.pokeTimer > 0) {
          c.pokeTimer -= dt;
          if (c.pokeTimer <= 0) {
            c.pokeReaction = null;
            c.emotion = isCollaboratingRef.current || modeRef.current === 'cowork' ? 'focused' : 'happy';
          }
        }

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
          } else if (modeRef.current === 'cowork') {
            c.facing = id === 'papa' || id === 'sibling' ? 'right' : 'left';
          } else {
            // Silent autonomous wandering in Story Mode (lets forest birds sing peacefully!)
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
              c.timer = 6.5 + Math.random() * 6;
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

  // Talking-Tom-style Random Poke with persistent memory awareness!
  const handleCharacterPoke = useCallback(
    (id: CreatureId) => {
      sound.ensureUnlocked();
      triggerHaptic(18);
      const c = simRef.current[id];
      const brain = brains[id];

      const pool = POKE_REACTIONS.filter((r) => r.type !== c.lastPokeType);
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const lines = chosen.linesByChar[id];
      let randomLine = lines[Math.floor(Math.random() * lines.length)];

      // Persistent memory callback if poked many times across visits!
      if (brain && brain.pokeCount >= 4 && Math.random() > 0.65) {
        randomLine =
          id === 'sibling'
            ? `That is poke #${brain.pokeCount + 1}! You seriously love bugging me!`
            : id === 'papa'
            ? `Poke #${brain.pokeCount + 1}, buddy! Still keeping me on my toes!`
            : id === 'mama'
            ? `Oh my, poke #${brain.pokeCount + 1}! You never get tired of tickling us!`
            : `Hehe! Poke ${brain.pokeCount + 1}! Toby tickle champion!`;
      }

      c.pokeReaction = chosen.type;
      c.lastPokeType = chosen.type;
      c.pokeTimer = 1.85;
      c.emotion = chosen.emotion;
      c.alertPop = chosen.pop;
      c.alertTimer = 1.5;

      if (!mutedCharacters[id]) {
        sound.playPokeReactionSound(id, chosen.type);
      }

      onPokeCharacter(id, chosen.type, randomLine);
      showSpeechBubble(id, randomLine, brain?.currentThought, 'quick', 4200);
    },
    [brains, mutedCharacters, onPokeCharacter, showSpeechBubble]
  );

  // Tactile room object click -> collect item & reveal clue!
  const handleRoomObjectClick = useCallback(
    (objectId: RoomObjectId) => {
      sound.ensureUnlocked();
      setActiveObjectHighlight(objectId);
      setTimeout(() => setActiveObjectHighlight(null), 3500);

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

      if (!isCollaboratingRef.current && modeRef.current === 'story') {
        simRef.current[nearest].tx = spot.x;
        simRef.current[nearest].ty = spot.y + 2;
        simRef.current[nearest].prop = 'magnifying_glass';
        simRef.current[nearest].emotion = 'curious';
        simRef.current[nearest].alertPop = '?';
        simRef.current[nearest].alertTimer = 1.4;
      }

      const clueObj = activeStory.objectClues[objectId];
      const objInfo = objectStates[objectId];

      if (clueObj) {
        sound.playCreatureChirp('cheerful_bounce');
        showSpeechBubble(
          nearest,
          `Look! Found ${clueObj.itemLabel} at the ${objInfo.name}: ${clueObj.clue}`,
          `Collected ${clueObj.itemLabel} into Studio Satchel`,
          'neural',
          5600
        );
      } else {
        sound.playClick(540);
        showSpeechBubble(
          nearest,
          `Checking the ${objInfo.name}—${objInfo.statusText}.`,
          undefined,
          'quick',
          3800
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
    showSpeechBubble('sibling', 'Awesome teamwork! Back to the room!', undefined, 'quick', 3000);

    setTimeout(() => {
      setCelebrating(false);
      CREATURE_ORDER.forEach((id) => {
        if (modeRef.current === 'cowork') {
          const spot = COWORK_SPOTS[id];
          simRef.current[id].tx = spot.x;
          simRef.current[id].ty = spot.y;
          simRef.current[id].prop = spot.prop;
        } else {
          const b = brains[id];
          const spot = OBJECT_STAND_SPOTS[b.targetObject] || OBJECT_STAND_SPOTS.woven_rug;
          const off = PERSONAL_OFFSET[id];
          simRef.current[id].tx = spot.x + off.dx;
          simRef.current[id].ty = spot.y + off.dy;
        }
      });
      onFinishTask();
    }, 1050);
  };

  const sortedIds = [...CREATURE_ORDER].sort((a, b) => renderSnapshot[a].y - renderSnapshot[b].y);

  return (
    <MotionConfig reducedMotion="user">
    <div id="creature-family-stage" className="relative w-full h-full overflow-hidden">
      <CartoonRoomBackground
        sceneAction={sceneAction}
        isCollaborating={isCollaborating}
        taskTitle={lastResponse?.taskTitle}
        objectStates={objectStates}
        activeObjectHighlight={activeObjectHighlight}
        solvedStories={solvedStories}
        onInspectObject={handleRoomObjectClick}
      />

      {/* Local-clock time-of-day lighting overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-all duration-1000"
        style={{ background: atmosphere.overlayGradient }}
      />

      {/* Soft woodland fireflies during golden hour & cozy night */}
      {atmosphere.showFireflies && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          {[
            { left: '18%', top: '34%', delay: 0 },
            { left: '36%', top: '28%', delay: 1.2 },
            { left: '41%', top: '42%', delay: 2.1 },
            { left: '68%', top: '32%', delay: 0.7 },
            { left: '84%', top: '38%', delay: 1.8 },
          ].map((f, idx) => (
            <motion.span
              key={idx}
              style={{ left: f.left, top: f.top }}
              animate={{ opacity: [0.15, 0.78, 0.15], y: [0, -10, 0] }}
              transition={{ duration: 4.5 + idx * 0.4, repeat: Infinity, delay: f.delay }}
              className="absolute w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.9)]"
            />
          ))}
        </div>
      )}

      {/* Subtle illustrated paper grain texture for storybook warmth */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.035] mix-blend-overlay"
      >
        <filter id="storybook-paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#storybook-paper-grain)" />
      </svg>

      {/* Calm warm tint overlay in Quiet Co-Work mode */}
      {mode === 'cowork' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#1a130d]/18 pointer-events-none transition-opacity duration-700"
        />
      )}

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
                    <div className="rounded-2xl bg-[#241c16]/94 backdrop-blur-md border border-amber-200/35 px-3.5 py-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.5)] text-left pointer-events-auto select-text">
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
                          {activeBubble.thoughtHint}
                        </p>
                      )}
                    </div>
                    <div className="w-3 h-3 bg-[#241c16]/94 border-r border-b border-amber-200/35 rotate-45 mx-auto -mt-1.5" />
                  </motion.div>
                )}
              </AnimatePresence>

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

      {/* Tactile Studio Satchel (shows collected gears/runes/treats to hand to the family!) */}
      {collectedItems.length > 0 && !isCollaborating && (
        <div className="fixed bottom-18 left-4 z-30 flex items-center gap-1.5 rounded-xl bg-[#181411]/88 backdrop-blur-xl border border-amber-300/30 px-3 py-2 shadow-lg">
          <Package className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="text-[11px] text-amber-100/70 mr-1">Satchel:</span>
          {collectedItems.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onUseCollectedItem(item)}
              title={`Use ${item} with the family`}
              className="px-2 py-1 rounded-md bg-amber-300/15 hover:bg-amber-300/30 border border-amber-300/40 text-[11px] font-medium text-amber-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              {item}
            </button>
          ))}
        </div>
      )}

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

      {isProcessing && (
        <div className="fixed top-28 sm:top-24 left-4 z-30 px-3.5 py-2 rounded-xl bg-[#181411]/88 backdrop-blur-xl border border-amber-200/20 text-amber-100 text-xs font-medium shadow-lg">
          All 4 brains collaborating...
        </div>
      )}

      {/* Interactive Team Task & Puzzle Dock */}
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
    </MotionConfig>
  );
};
