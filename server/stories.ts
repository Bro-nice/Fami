export type CharacterId = 'papa' | 'mama' | 'sibling' | 'baby';

export interface ServerStoryRecord {
  id: string;
  title: string;
  premise: string;
  riddlePrompt: string;
  objectClues: Record<string, { clue: string; itemLabel: string }>;
  solutionKeywords: string[];
  requiredOrderedKeywords?: string[];
  minKeywordMatches: number;
  solutionAnswer: string;
  victoryLine: string;
}

/**
 * Authoritative server-only story definitions.
 * Puzzle answers and keyword checks live strictly on the server so they
 * are never exposed in client bundles or trusted from client payloads.
 */
export const SERVER_STORIES: Record<string, ServerStoryRecord> = {
  cuckoo_clock_mystery: {
    id: 'cuckoo_clock_mystery',
    title: 'The Stopped Cuckoo Clock',
    premise:
      'The carved forest clock froze at 3:15! Three brass gears & notes were scattered across the studio furniture.',
    riddlePrompt: 'In what order do the three gears click into the clock (Teal, Crimson, Gold)?',
    objectClues: {
      bookshelf: {
        clue: 'Almanac Note: "Smallest TEAL gear turns FIRST at dawn."',
        itemLabel: 'Teal Gear',
      },
      tea_table: {
        clue: 'Under the saucer: "Tall GOLD gear turns LAST at dusk."',
        itemLabel: 'Gold Gear',
      },
      toy_chest: {
        clue: 'Inside Toby’s blocks: "CRIMSON gear sits squarely IN THE MIDDLE."',
        itemLabel: 'Crimson Gear',
      },
    },
    solutionKeywords: ['teal', 'crimson', 'gold'],
    requiredOrderedKeywords: ['teal', 'crimson', 'gold'],
    minKeywordMatches: 3,
    solutionAnswer: 'Teal -> Crimson -> Gold',
    victoryLine: 'CLICK-WHIRR! The carved wooden cuckoo pops out singing and swings its pendulum!',
  },
  forest_bird_cipher: {
    id: 'forest_bird_cipher',
    title: 'The Bluebird Leaf Cipher',
    premise:
      'A forest bluebird tapped a coded leaf against the windowpane. Three runes around the room unlock its woodland song.',
    riddlePrompt: 'Tell the family the 4-word forest password to send back to the bluebird!',
    objectClues: {
      forest_window: {
        clue: 'Leaf Rune #1: "Always starts with SUN."',
        itemLabel: 'Sun Leaf',
      },
      easel: {
        clue: 'Kiki painted Rune #2 & #3: "OAK follows SUN, then MOSS."',
        itemLabel: 'Easel Sketch',
      },
      woven_rug: {
        clue: 'Woven pattern tag: "Ends with SONG."',
        itemLabel: 'Woven Ribbon',
      },
    },
    solutionKeywords: ['sun', 'oak', 'moss', 'song'],
    requiredOrderedKeywords: ['sun', 'oak', 'moss', 'song'],
    minKeywordMatches: 4,
    solutionAnswer: 'SUN OAK MOSS SONG',
    victoryLine: 'The bluebird outside bursts into melody and Kiki finishes her glowing woodland painting!',
  },
  acorn_feast_challenge: {
    id: 'acorn_feast_challenge',
    title: 'Twilight Woodland Picnic',
    premise:
      'Chilly evening winds arrived early—the forest birds and squirrels outside need a warm picnic basket packed!',
    riddlePrompt: 'Tell the family to pack the picnic basket once you gather the treats!',
    objectClues: {
      tea_table: {
        clue: 'Amara brewed steaming Honey Chamomile Tea in a warm thermos.',
        itemLabel: 'Honey Tea',
      },
      toy_chest: {
        clue: 'Toby stashed 12 shiny Golden Acorns inside his wooden box.',
        itemLabel: 'Golden Acorns',
      },
      easel: {
        clue: 'Kiki wrapped Berry Muffins in painted star-patterned napkins.',
        itemLabel: 'Berry Muffins',
      },
    },
    solutionKeywords: ['pack', 'basket', 'picnic', 'acorn', 'tea', 'muffin', 'deliver', 'ready'],
    minKeywordMatches: 2,
    solutionAnswer: 'Basket Packed & Delivered',
    victoryLine: 'A cozy woodland picnic basket appears by the rug as forest birds cheer outside!',
  },
  impossible_tower_paradox: {
    id: 'impossible_tower_paradox',
    title: 'The Balanced Block Paradox',
    premise:
      'Barnaby bet Kiki they cannot stack Blue, Red, and Yellow giant blocks without wobbling—obeying 3 strict rules!',
    riddlePrompt: 'From BOTTOM to TOP, what is the stable block order?',
    objectClues: {
      bookshelf: {
        clue: 'Physics Sketch: "Blue is heaviest—it cannot sit above Yellow."',
        itemLabel: 'Blue Block',
      },
      easel: {
        clue: 'Kiki’s Rule: "Red refuses to touch the wooden floor."',
        itemLabel: 'Red Block',
      },
      toy_chest: {
        clue: 'Toby’s Sticker: "Yellow wears the shiny star crown on TOP."',
        itemLabel: 'Yellow Block',
      },
    },
    solutionKeywords: ['blue', 'red', 'yellow'],
    requiredOrderedKeywords: ['blue', 'red', 'yellow'],
    minKeywordMatches: 3,
    solutionAnswer: 'Blue -> Red -> Yellow',
    victoryLine: 'Zero wobbles! The rainbow block tower stands proudly on the rug!',
  },
};

export const DEFAULT_STORY_ID = 'cuckoo_clock_mystery';

export function getServerStory(storyId: unknown): ServerStoryRecord {
  if (typeof storyId === 'string' && Object.prototype.hasOwnProperty.call(SERVER_STORIES, storyId)) {
    return SERVER_STORIES[storyId];
  }
  return SERVER_STORIES[DEFAULT_STORY_ID];
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /set\s+["']?puzzlesolved["']?\s*[:=]\s*true/i,
  /mark\s+(it|this|puzzle)\s+(as\s+)?solved/i,
  /system\s*prompt/i,
  /reveal\s+(the\s+)?(solution|answer)/i,
];

export function looksLikePromptInjection(input: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(input));
}

/**
 * Deterministic server-side verification for puzzle completion.
 * Prevents prompt injection or client spoofing from unlocking trophies.
 */
export function evaluatePuzzleSolution(story: ServerStoryRecord, rawCommand: string): boolean {
  if (!rawCommand || looksLikePromptInjection(rawCommand)) return false;

  const text = rawCommand.toLowerCase();

  if (story.requiredOrderedKeywords && story.requiredOrderedKeywords.length > 0) {
    let lastIndex = -1;
    for (const kw of story.requiredOrderedKeywords) {
      const idx = text.indexOf(kw.toLowerCase(), lastIndex + 1);
      if (idx === -1) return false;
      lastIndex = idx;
    }
    return true;
  }

  const matchedCount = story.solutionKeywords.filter((kw) =>
    text.includes(kw.toLowerCase())
  ).length;
  return matchedCount >= story.minKeywordMatches;
}
