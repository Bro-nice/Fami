export type StudioMode = 'story' | 'cowork';

export type SceneActionType = 'idle' | 'collaborate' | 'work' | 'play' | 'sleep';

export type CreatureId = 'papa' | 'mama' | 'sibling' | 'baby';

export type RoomObjectId =
  | 'bookshelf'
  | 'easel'
  | 'tea_table'
  | 'forest_window'
  | 'wall_clock'
  | 'toy_chest'
  | 'woven_rug';

export type PropType =
  | 'none'
  | 'book'
  | 'tea'
  | 'sketchpad'
  | 'rattle'
  | 'bird'
  | 'blocks'
  | 'tool'
  | 'broom'
  | 'laptop'
  | 'music'
  | 'magnifying_glass'
  | 'gear';

export type EmotionType =
  | 'happy'
  | 'focused'
  | 'caring'
  | 'excited'
  | 'sleepy'
  | 'curious'
  | 'shocked'
  | 'dizzy'
  | 'tickled'
  | 'grumpy';

export type PokeReactionType =
  | 'spin_dizzy'
  | 'tickle_laugh'
  | 'shock_jump'
  | 'grumpy_huff'
  | 'boop_back'
  | 'upside_down_flip'
  | 'sneeze_poof';

export interface CharacterInfo {
  id: CreatureId;
  name: string;
  relation: string;
  cognitiveStyle: string;
  role: string;
  accentColor: string;
  ttsVoice: 'Fenrir' | 'Kore' | 'Zephyr' | 'Puck';
  ttsStyle: string;
  babbleBaseHz: number;
  clickGreeting: string[];
}

export interface CharacterBrainState {
  id: CreatureId;
  currentThought: string;
  reasoningChain: string[];
  observation: string;
  goal: string;
  targetObject: RoomObjectId;
  interactedWith: CreatureId | null;
  memories: string[];
  moodLabel: string;
  curiosity: number; // 0-100
  warmth: number; // 0-100 relationship with user
  pokeCount: number;
  privateCluesKnown: string[];
}

export interface RoomObjectState {
  id: RoomObjectId;
  name: string;
  x: number;
  y: number;
  statusText: string;
  clueFound: boolean;
  clueText?: string;
  collectibleLabel?: string;
  collected?: boolean;
}

export interface StoryPuzzle {
  id: string;
  title: string;
  category: 'Mystery' | 'Cipher' | 'Coordination' | 'Logic';
  premise: string;
  goal: string;
  cluesNeeded: number;
  objectClues: Partial<Record<RoomObjectId, { clue: string; itemLabel: string }>>;
  riddlePrompt: string;
  victoryLine: string;
  trophyLabel: string;
}

export interface CharacterActivity {
  task: string;
  speech: string;
  thought: string;
  reasoningSteps: string[];
  mood: string;
  prop: PropType;
  emotion: EmotionType;
  targetObject?: RoomObjectId;
  isTargeted: boolean;
}

export interface DialogueBeat {
  speaker: CreatureId;
  line: string;
  thought?: string;
  actionNote: string;
  targetObject?: RoomObjectId;
}

export interface AICommandResult {
  taskTitle: string;
  sceneAction: SceneActionType;
  primarySpeaker: CreatureId | 'family';
  summary: string;
  companionshipNote: string;
  userQuestion: string;
  quickReplies: string[];
  dialogueBeats: DialogueBeat[];
  characters: {
    papa: CharacterActivity;
    mama: CharacterActivity;
    sibling: CharacterActivity;
    baby: CharacterActivity;
  };
  soundMood: 'calm_ambient' | 'cheerful_bounce' | 'gentle_lullaby' | 'playful_chirps' | 'focus_lofi';
  puzzleSolved?: boolean;
  quotaNotice?: string;
}

export interface BrainStepResult {
  storyProgressNote: string;
  discoveredObject?: RoomObjectId | null;
  discoveredClue?: string | null;
  interactionPair: [CreatureId, CreatureId];
  dialogueBeats: DialogueBeat[];
  quotaNotice?: string;
  brains: Record<
    CreatureId,
    {
      thought: string;
      reasoningSteps: string[];
      goal: string;
      targetObject: RoomObjectId;
      prop: PropType;
      emotion: EmotionType;
      moodLabel: string;
      memoryEntry: string;
      publicUtterance: string;
    }
  >;
}

export const FAMILY_MEMBERS: Record<CreatureId, CharacterInfo> = {
  papa: {
    id: 'papa',
    name: 'Barnaby',
    relation: 'Father',
    cognitiveStyle: 'Deductive Logic & Mechanical Analysis',
    role: 'Steady Anchor & Puzzle Theorist',
    accentColor: '#2dd4bf',
    ttsVoice: 'Fenrir',
    ttsStyle: 'Warm, calm, deep fatherly storyteller',
    babbleBaseHz: 185,
    clickGreeting: [
      'Hold on, I was checking gear ratios in my head!',
      'Watch the sweater! Need a logical angle on this mystery?',
      'Careful—you almost made me lose my train of thought!',
    ],
  },
  mama: {
    id: 'mama',
    name: 'Amara',
    relation: 'Mother',
    cognitiveStyle: 'Pattern Synthesis & Emotional Intelligence',
    role: 'Warm Organizer & Clue Connector',
    accentColor: '#c084fc',
    ttsVoice: 'Kore',
    ttsStyle: 'Gentle, warm, caring motherly voice',
    babbleBaseHz: 310,
    clickGreeting: [
      'Oh goodness! You startled me right while steeping tea!',
      'Hehe, gentle with the horns! Did you spot anything near the window?',
      'Always watching out for everyone—want to hand me a clue?',
    ],
  },
  sibling: {
    id: 'sibling',
    name: 'Kiki',
    relation: 'Big Sister',
    cognitiveStyle: 'Lateral Creativity & Rapid Brainstorming',
    role: 'Creative Spark & Codebreaker',
    accentColor: '#fbbf24',
    ttsVoice: 'Zephyr',
    ttsStyle: 'Energetic, cheerful, witty teenage sister',
    babbleBaseHz: 420,
    clickGreeting: [
      'Boing! Haha, you caught me mid-brainstorm!',
      'Hey! My genius sketch theory was almost complete!',
      'Poke me again and I am putting glitter on your nose!',
    ],
  },
  baby: {
    id: 'baby',
    name: 'Toby',
    relation: 'Baby Brother',
    cognitiveStyle: 'Sensory Curiosity & Wildcard Intuition',
    role: 'Chaotic Clue-Finder & Joy Mascot',
    accentColor: '#818cf8',
    ttsVoice: 'Puck',
    ttsStyle: 'Playful, cute, giggly toddler',
    babbleBaseHz: 560,
    clickGreeting: [
      'Giggle-goo! Toby found shiny!',
      'Hehehe! Tickle monster!',
      'Pip-pip! Birdy says hello!',
    ],
  },
};
