import { CharacterBrainState, CreatureId, RoomObjectId, RoomObjectState, StudioMode } from '../types';

const STORAGE_KEY_V3 = 'monster_family_studio_v3';
const LEGACY_KEY_V2 = 'monster_family_studio_v2';

export interface PersistedStudioState {
  version: 3;
  mode: StudioMode;
  activeStoryIndex: number;
  solvedStories: string[];
  brains: Record<CreatureId, CharacterBrainState>;
  mutedCharacters: Record<CreatureId, boolean>;
  birdsEnabled: boolean;
  soundMuted: boolean;
  collectedItems: string[];
  objectStates?: Record<RoomObjectId, RoomObjectState>;
  publicChatHistory?: string[];
  streak?: number;
  lastSolvedDate?: string | null;
  onboardingSeen?: boolean;
}

function migrateV2ToV3(rawV2: any): Partial<PersistedStudioState> | null {
  if (!rawV2 || typeof rawV2 !== 'object') return null;
  return {
    version: 3,
    mode: rawV2.mode === 'cowork' ? 'cowork' : 'story',
    activeStoryIndex: typeof rawV2.activeStoryIndex === 'number' ? rawV2.activeStoryIndex : 0,
    solvedStories: Array.isArray(rawV2.solvedStories) ? rawV2.solvedStories : [],
    brains: rawV2.brains && typeof rawV2.brains === 'object' ? rawV2.brains : undefined,
    mutedCharacters:
      rawV2.mutedCharacters && typeof rawV2.mutedCharacters === 'object'
        ? rawV2.mutedCharacters
        : undefined,
    birdsEnabled: typeof rawV2.birdsEnabled === 'boolean' ? rawV2.birdsEnabled : true,
    soundMuted: typeof rawV2.soundMuted === 'boolean' ? rawV2.soundMuted : false,
    collectedItems: Array.isArray(rawV2.collectedItems) ? rawV2.collectedItems : [],
    publicChatHistory: [],
    streak: 0,
    lastSolvedDate: null,
    onboardingSeen: false,
  };
}

export function loadStudioState(): Partial<PersistedStudioState> | null {
  if (typeof window === 'undefined') return null;
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<PersistedStudioState>;
      if (parsed && typeof parsed === 'object') {
        return { ...parsed, version: 3 };
      }
    }

    // Migrate seamlessly from v2 without losing existing memories or trophies
    const rawV2 = window.localStorage.getItem(LEGACY_KEY_V2);
    if (rawV2) {
      const migrated = migrateV2ToV3(JSON.parse(rawV2));
      if (migrated) {
        window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(migrated));
        return migrated;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStudioState(state: Omit<PersistedStudioState, 'version'>) {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedStudioState = { ...state, version: 3 };
    window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStudioState() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY_V3);
    window.localStorage.removeItem(LEGACY_KEY_V2);
  } catch {}
}
