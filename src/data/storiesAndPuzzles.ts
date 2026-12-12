import { RoomObjectId, RoomObjectState, StoryPuzzle } from '../types';

export const INITIAL_ROOM_OBJECTS: Record<RoomObjectId, RoomObjectState> = {
  bookshelf: {
    id: 'bookshelf',
    name: 'Oak Bookshelf',
    x: 11,
    y: 57,
    statusText: 'Dusty almanacs & a brass globe',
    clueFound: false,
    collected: false,
  },
  easel: {
    id: 'easel',
    name: 'Art Easel',
    x: 24,
    y: 56,
    statusText: 'Half-painted woodland sketch',
    clueFound: false,
    collected: false,
  },
  forest_window: {
    id: 'forest_window',
    name: 'Forest Window',
    x: 37,
    y: 53,
    statusText: 'Songbirds perched outside the glass',
    clueFound: false,
    collected: false,
  },
  wall_clock: {
    id: 'wall_clock',
    name: 'Cuckoo Clock',
    x: 56,
    y: 53,
    statusText: 'Hands frozen at 3:15',
    clueFound: false,
    collected: false,
  },
  tea_table: {
    id: 'tea_table',
    name: 'Tea Table',
    x: 84,
    y: 60,
    statusText: 'Steaming chamomile pot & fern',
    clueFound: false,
    collected: false,
  },
  toy_chest: {
    id: 'toy_chest',
    name: 'Toy Chest',
    x: 73,
    y: 78,
    statusText: 'Wooden blocks & hidden trinkets',
    clueFound: false,
    collected: false,
  },
  woven_rug: {
    id: 'woven_rug',
    name: 'Woven Rug',
    x: 50,
    y: 75,
    statusText: 'Warm braided gathering circle',
    clueFound: false,
    collected: false,
  },
};

export const STORY_PUZZLES: StoryPuzzle[] = [
  {
    id: 'cuckoo_clock_mystery',
    title: 'The Stopped Cuckoo Clock',
    category: 'Mystery',
    premise:
      'The carved forest clock froze at 3:15! Three brass gears & notes were scattered across the studio furniture.',
    goal: 'Collect clues from the Bookshelf, Tea Table, and Toy Chest—then tell the family the gear order or hand them the items!',
    cluesNeeded: 3,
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
    riddlePrompt: 'In what order do the three gears click into the clock (Teal, Crimson, Gold)?',
    victoryLine: 'CLICK-WHIRR! The carved wooden cuckoo pops out singing and swings its pendulum!',
    trophyLabel: 'Working Cuckoo Clock',
  },
  {
    id: 'forest_bird_cipher',
    title: 'The Bluebird Leaf Cipher',
    category: 'Cipher',
    premise:
      'A forest bluebird tapped a coded leaf against the windowpane. Three runes around the room unlock its woodland song.',
    goal: 'Inspect the Forest Window, Art Easel, and Woven Rug to decode the 4-word woodland password!',
    cluesNeeded: 3,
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
    riddlePrompt: 'Tell the family the 4-word forest password to send back to the bluebird!',
    victoryLine: 'The bluebird outside bursts into melody and Kiki finishes her glowing woodland painting!',
    trophyLabel: 'Finished Easel Mural',
  },
  {
    id: 'acorn_feast_challenge',
    title: 'Twilight Woodland Picnic',
    category: 'Coordination',
    premise:
      'Chilly evening winds arrived early—the forest birds and squirrels outside need a warm picnic basket packed!',
    goal: 'Gather Honey Tea, Golden Acorns, and Berry Muffins from the Tea Table, Toy Chest, and Art Easel.',
    cluesNeeded: 3,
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
    riddlePrompt: 'Tell the family to pack the picnic basket once you gather the treats!',
    victoryLine: 'A cozy woodland picnic basket appears by the rug as forest birds cheer outside!',
    trophyLabel: 'Woodland Picnic Basket',
  },
  {
    id: 'impossible_tower_paradox',
    title: 'The Balanced Block Paradox',
    category: 'Logic',
    premise:
      'Barnaby bet Kiki they cannot stack Blue, Red, and Yellow giant blocks without wobbling—obeying 3 strict rules!',
    goal: 'Check the Bookshelf, Art Easel, and Toy Chest for the 3 rules, then tell them the BOTTOM-to-TOP order.',
    cluesNeeded: 3,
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
    riddlePrompt: 'From BOTTOM to TOP, what is the stable block order?',
    victoryLine: 'Zero wobbles! The rainbow block tower stands proudly on the rug!',
    trophyLabel: 'Balanced Block Tower',
  },
];
